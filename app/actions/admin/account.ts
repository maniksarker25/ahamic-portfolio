'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import {
  admins, endSession, hashPassword, requireAdmin, requireOwner, startSession, verifyPassword
} from '@/lib/server/session';
import { issueAdminToken, revokeAdminTokens, setPasswordUrl } from '@/lib/server/admin-tokens';
import { passwordSchema as password, sendInviteEmail, sendResetEmail } from '@/lib/server/admin-mail';
import { toObjectId } from '@/lib/server/serialize';
import { hit } from '@/lib/server/rate-limit';
import { logActivity } from '@/lib/server/activity';

/** `link` is set only when an email couldn't be sent, so the owner can share it privately instead. */
export type FormResult = { ok?: boolean; error?: string; message?: string; link?: string };

/* ── Own account ─────────────────────────────────────────────────────────── */

export async function changePassword(_prev: FormResult, fd: FormData): Promise<FormResult> {
  const me = await requireAdmin();
  const limit = await hit(`password:${me.id}`, 5, 15 * 60);
  if (!limit.ok) return { error: 'Too many attempts. Please wait 15 minutes.' };

  const parsed = z.object({ current: z.string().min(1).max(200), next: password, confirm: z.string() })
    .refine((v) => v.next === v.confirm, { message: 'The new passwords do not match.', path: ['confirm'] })
    .safeParse({ current: fd.get('current'), next: fd.get('next'), confirm: fd.get('confirm') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const col = await admins();
  const admin = await col.findOne({ _id: toObjectId(me.id)! });
  if (!admin || !(await verifyPassword(parsed.data.current, admin.passwordHash))) {
    return { error: 'Your current password is incorrect.' };
  }

  // Bumping tokenVersion signs out every other session; this one gets a fresh token.
  const updated = await col.findOneAndUpdate(
    { _id: admin._id },
    { $set: { passwordHash: await hashPassword(parsed.data.next) }, $inc: { tokenVersion: 1 } },
    { returnDocument: 'after' }
  );
  await startSession(updated!);
  await logActivity(me, 'account.password');
  return { ok: true, message: 'Password updated. Other devices have been signed out.' };
}

export async function updateProfile(_prev: FormResult, fd: FormData): Promise<FormResult> {
  const me = await requireAdmin();
  const parsed = z.string().trim().min(1, 'Enter your name.').max(80).safeParse(fd.get('name'));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await (await admins()).updateOne({ _id: toObjectId(me.id)! }, { $set: { name: parsed.data } });
  revalidatePath('/admin-dashboard', 'layout');
  return { ok: true, message: 'Profile saved.' };
}

export async function signOutEverywhere() {
  const me = await requireAdmin();
  await (await admins()).updateOne({ _id: toObjectId(me.id)! }, { $inc: { tokenVersion: 1 } });
  await endSession();
  await logActivity(me, 'account.signout_all');
  redirect('/admin-dashboard/login');
}

/* ── Team admins (owner only) ────────────────────────────────────────────── */

export async function createAdmin(_prev: FormResult, fd: FormData): Promise<FormResult> {
  const me = await requireOwner();
  const parsed = z.object({
    name: z.string().trim().min(1, 'Enter a name.').max(80),
    email: z.string().trim().toLowerCase().max(200).pipe(z.email('Enter a valid email.')),
    role: z.enum(['admin', 'owner'])
  }).safeParse({ name: fd.get('name'), email: fd.get('email'), role: fd.get('role') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!(await hit(`invite:${me.id}`, 20, 60 * 60)).ok) return { error: 'Too many invites in the last hour. Please wait a while.' };

  const col = await admins();
  if (await col.findOne({ email: parsed.data.email })) return { error: 'An admin with this email already exists.' };

  // No password yet: the new admin chooses it from the emailed one-time link.
  const { insertedId } = await col.insertOne({
    ...parsed.data,
    passwordHash: '',
    tokenVersion: 0,
    active: true,
    createdAt: new Date(),
    invitedAt: new Date(),
    invitedBy: me.email
  });
  const raw = await issueAdminToken(insertedId, 'invite');
  const sent = await sendInviteEmail(parsed.data, me.name, raw);
  await logActivity(me, sent ? 'admins.invite' : 'admins.invite_email_failed', parsed.data.email);
  revalidatePath('/admin-dashboard/admins');

  return sent
    ? { ok: true, message: `Invitation sent to ${parsed.data.email}. The link expires in 48 hours.` }
    : { ok: true, message: `${parsed.data.name} was added, but the invitation email could not be sent. Share this one-time link with them privately (it expires in 48 hours):`, link: setPasswordUrl(raw) };
}

/**
 * Emails an admin a one-time link: a fresh invite if they never set a password, otherwise a
 * password reset. Their current password keeps working until the link is used.
 */
export async function sendAccessLink(id: string): Promise<FormResult> {
  const me = await requireOwner();
  const objectId = toObjectId(id);
  if (!objectId) return { error: 'Admin not found.' };
  if (!(await hit(`invite:${me.id}`, 20, 60 * 60)).ok) return { error: 'Too many emails in the last hour. Please wait a while.' };

  const admin = await (await admins()).findOne({ _id: objectId });
  if (!admin) return { error: 'Admin not found.' };
  if (!admin.active) return { error: 'Enable this admin first.' };

  const invite = !admin.passwordHash;
  const raw = await issueAdminToken(admin._id, invite ? 'invite' : 'reset');
  const sent = invite ? await sendInviteEmail(admin, me.name, raw) : await sendResetEmail(admin, raw);
  await logActivity(me, invite ? 'admins.reinvite' : 'admins.reset_link', admin.email);

  const what = invite ? 'invitation' : 'password reset link';
  const expires = invite ? '48 hours' : '1 hour';
  return sent
    ? { ok: true, message: `A new ${what} was sent to ${admin.email}. It expires in ${expires}.` }
    : { ok: true, message: `The email could not be sent. Share this one-time ${what} with ${admin.email} privately (it expires in ${expires}):`, link: setPasswordUrl(raw) };
}

async function lastActiveOwner(excludingId: string) {
  const count = await (await admins()).countDocuments({ role: 'owner', active: true, _id: { $ne: toObjectId(excludingId)! } });
  return count === 0;
}

export async function setAdminActive(id: string, active: boolean): Promise<FormResult> {
  const me = await requireOwner();
  const objectId = toObjectId(id);
  if (!objectId || typeof active !== 'boolean') return { error: 'Admin not found.' };
  if (id === me.id) return { error: 'You cannot deactivate yourself.' };
  if (!active && await lastActiveOwner(id)) return { error: 'At least one active owner is required.' };

  // Deactivating also revokes their sessions.
  await (await admins()).updateOne({ _id: objectId }, { $set: { active }, $inc: { tokenVersion: 1 } });
  if (!active) await revokeAdminTokens(objectId); // a pending invite/reset link stops working too
  await logActivity(me, active ? 'admins.activate' : 'admins.deactivate', id);
  revalidatePath('/admin-dashboard/admins');
  return { ok: true };
}

export async function deleteAdmin(id: string): Promise<FormResult> {
  const me = await requireOwner();
  const objectId = toObjectId(id);
  if (!objectId) return { error: 'Admin not found.' };
  if (id === me.id) return { error: 'You cannot delete your own account.' };
  if (await lastActiveOwner(id)) return { error: 'At least one active owner is required.' };

  const deleted = await (await admins()).findOneAndDelete({ _id: objectId });
  await revokeAdminTokens(objectId);
  await logActivity(me, 'admins.delete', deleted?.email ?? id);
  revalidatePath('/admin-dashboard/admins');
  return { ok: true };
}
