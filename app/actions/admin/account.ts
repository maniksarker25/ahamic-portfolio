'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import {
  admins, endSession, hashPassword, PASSWORD_MIN, requireAdmin, requireOwner, startSession, verifyPassword
} from '@/lib/server/session';
import { toObjectId } from '@/lib/server/serialize';
import { hit } from '@/lib/server/rate-limit';
import { logActivity } from '@/lib/server/activity';

export type FormResult = { ok?: boolean; error?: string; message?: string };

const password = z.string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`)
  .max(200)
  .refine((p) => /[a-zA-Z]/.test(p) && /[0-9]/.test(p), 'Use both letters and numbers.');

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
    password,
    role: z.enum(['admin', 'owner'])
  }).safeParse({ name: fd.get('name'), email: fd.get('email'), password: fd.get('password'), role: fd.get('role') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const col = await admins();
  if (await col.findOne({ email: parsed.data.email })) return { error: 'An admin with this email already exists.' };

  await col.insertOne({
    email: parsed.data.email,
    name: parsed.data.name,
    role: parsed.data.role,
    passwordHash: await hashPassword(parsed.data.password),
    tokenVersion: 0,
    active: true,
    createdAt: new Date()
  });
  await logActivity(me, 'admins.create', parsed.data.email);
  revalidatePath('/admin-dashboard/admins');
  return { ok: true, message: `${parsed.data.name} can now sign in.` };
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
  await logActivity(me, 'admins.delete', deleted?.email ?? id);
  revalidatePath('/admin-dashboard/admins');
  return { ok: true };
}

export async function resetAdminPassword(id: string, newPassword: string): Promise<FormResult> {
  const me = await requireOwner();
  const objectId = toObjectId(id);
  const parsed = password.safeParse(newPassword);
  if (!objectId) return { error: 'Admin not found.' };
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const res = await (await admins()).updateOne(
    { _id: objectId },
    { $set: { passwordHash: await hashPassword(parsed.data) }, $inc: { tokenVersion: 1 } }
  );
  if (!res.matchedCount) return { error: 'Admin not found.' };
  await logActivity(me, 'admins.reset_password', id);
  return { ok: true, message: 'Password reset. They have been signed out everywhere.' };
}
