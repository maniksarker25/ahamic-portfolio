'use server';

import { getCollectionHandle, SYSTEM } from '@/lib/server/mongo';
import { clientIp } from '@/lib/server/session';
import { hit } from '@/lib/server/rate-limit';
import { getSettings } from '@/lib/data';
import type { Lead } from '@/lib/content/types';

/**
 * Public form submissions (contact, booking, newsletter).
 *
 * Every submission is saved to MongoDB first (Admin → Leads), so nothing is lost even
 * if email delivery fails. A notification is then emailed via Resend when configured:
 *
 *   RESEND_API_KEY      optional — API key from resend.com
 *   CONTACT_FROM_EMAIL  optional — verified sender, e.g. "Ahamic Website <hello@ahamicsolutions.com>"
 *
 * The recipient is "Send form submissions to" (or the contact email) in Admin → Settings.
 */

export type FormState = { status: 'idle' | 'success' | 'error'; message?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(fd: FormData, key: string, max = 200): string {
  const v = fd.get(key);
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

/** Hidden "website" field: real visitors never fill it, bots usually do. */
function isBot(fd: FormData) {
  return text(fd, 'website') !== '';
}

async function rateLimited(kind: string) {
  const { ok } = await hit(`form:${kind}:${await clientIp()}`, 5, 10 * 60);
  return !ok;
}

type LeadInput = Pick<Lead, 'type' | 'name' | 'email'> & Partial<Pick<Lead, 'company' | 'phone' | 'budget' | 'message' | 'slot'>>;

async function saveLead(input: LeadInput) {
  const col = await getCollectionHandle(SYSTEM.leads);
  const res = await col.insertOne({
    company: '', phone: '', budget: '', message: '', slot: '', note: '',
    ...input,
    status: 'new',
    emailed: false,
    createdAt: new Date()
  });
  return res.insertedId;
}

async function notify(leadId: unknown, subject: string, replyTo: string, body: Record<string, string>) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const settings = await getSettings();
  const to = settings.notifyEmail || settings.email;
  if (!to) return;

  const lines = Object.entries(body).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || `${settings.siteName} Website <onboarding@resend.dev>`,
        to: [to],
        reply_to: replyTo,
        subject,
        text: `${lines.join('\n\n')}\n\n— Saved in the admin dashboard under Leads.`
      })
    });
    if (!res.ok) {
      console.error(`[forms] Resend responded ${res.status} for "${subject}"`);
      return;
    }
    await (await getCollectionHandle(SYSTEM.leads)).updateOne({ _id: leadId as never }, { $set: { emailed: true } });
  } catch (err) {
    console.error(`[forms] Failed to reach Resend for "${subject}"`, err);
  }
}

async function failure(): Promise<FormState> {
  const { email } = await getSettings().catch(() => ({ email: '' }));
  return { status: 'error', message: `Sorry — we couldn't send that right now.${email ? ` Please email us directly at ${email}.` : ''}` };
}

const TOO_MANY: FormState = { status: 'error', message: 'Too many submissions. Please wait a few minutes and try again.' };

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { status: 'success' };

  const name = text(fd, 'name', 120);
  const email = text(fd, 'email', 200).toLowerCase();
  const message = text(fd, 'message', 5000);
  if (!name || !EMAIL_RE.test(email) || message.length < 10) {
    return { status: 'error', message: 'Please add your name, a valid email and a few details about your project.' };
  }

  try {
    if (await rateLimited('contact')) return TOO_MANY;
    const lead = { type: 'contact' as const, name, email, company: text(fd, 'company'), phone: text(fd, 'phone', 50), budget: text(fd, 'budget', 50), message };
    const id = await saveLead(lead);
    await notify(id, `New project enquiry from ${name}`, email, {
      Name: name, Email: email, Company: lead.company, Phone: lead.phone, Budget: lead.budget, 'Project details': message
    });
    return { status: 'success' };
  } catch (err) {
    console.error('[forms] contact submission failed', err);
    return failure();
  }
}

export async function submitBooking(_prev: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { status: 'success' };

  const name = text(fd, 'name', 120);
  const email = text(fd, 'email', 200).toLowerCase();
  const day = text(fd, 'day', 60);
  const time = text(fd, 'time', 30);
  if (!name || !EMAIL_RE.test(email) || !day || !time) {
    return { status: 'error', message: 'Please pick a day and time, and add your name and a valid email.' };
  }

  try {
    if (await rateLimited('booking')) return TOO_MANY;
    const slot = `${day} at ${time} (Bangladesh time, GMT+6)`;
    const id = await saveLead({ type: 'booking', name, email, slot });
    await notify(id, `Consultation request: ${day}, ${time}`, email, { Name: name, Email: email, 'Requested slot': slot });
    return { status: 'success' };
  } catch (err) {
    console.error('[forms] booking submission failed', err);
    return failure();
  }
}

export async function subscribeNewsletter(_prev: FormState, fd: FormData): Promise<FormState> {
  const thanks: FormState = { status: 'success', message: "Thanks — you're on the list." };
  if (isBot(fd)) return thanks;

  const email = text(fd, 'email', 200).toLowerCase();
  if (!EMAIL_RE.test(email)) return { status: 'error', message: 'Please enter a valid email address.' };

  try {
    if (await rateLimited('newsletter')) return TOO_MANY;
    const col = await getCollectionHandle(SYSTEM.leads);
    if (await col.findOne({ type: 'newsletter', email }, { projection: { _id: 1 } })) return thanks;
    const id = await saveLead({ type: 'newsletter', name: '', email });
    await notify(id, 'New newsletter subscriber', email, { Email: email });
    return thanks;
  } catch (err) {
    console.error('[forms] newsletter signup failed', err);
    return failure();
  }
}
