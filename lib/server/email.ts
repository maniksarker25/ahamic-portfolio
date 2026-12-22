import 'server-only';

/**
 * Transactional email via Resend's REST API (no SDK).
 *
 *   RESEND_API_KEY      API key from resend.com
 *   CONTACT_FROM_EMAIL  verified sender, e.g. "Ahamic Solutions <hello@ahamicsolutions.com>"
 *
 * Without a verified domain, Resend's test sender (onboarding@resend.dev) only delivers
 * to the Resend account's own address — invites to anyone else need CONTACT_FROM_EMAIL.
 */
export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

type Mail = { to: string; subject: string; text: string; html?: string; replyTo?: string; fromName?: string };

/** Sends an email. Returns false (and logs) instead of throwing, so callers can fall back. */
export async function sendEmail({ to, subject, text, html, replyTo, fromName = 'Website' }: Mail): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || `${fromName} <onboarding@resend.dev>`,
        to: [to],
        subject,
        text,
        ...(html ? { html } : {}),
        ...(replyTo ? { reply_to: replyTo } : {})
      })
    });
    if (!res.ok) {
      console.error(`[email] Resend responded ${res.status} for "${subject}": ${(await res.text()).slice(0, 300)}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`[email] Failed to reach Resend for "${subject}"`, err);
    return false;
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

type ActionEmail = {
  brand: string;
  heading: string;
  /** Plain-text paragraphs (escaped for HTML). */
  paragraphs: string[];
  button: { label: string; url: string };
  /** Secondary links shown under the button, e.g. the dashboard address. */
  links?: { label: string; url: string }[];
  footer: string;
};

/** A simple, client-safe HTML email with one call to action, plus its plain-text twin. */
export function actionEmail({ brand, heading, paragraphs, button, links = [], footer }: ActionEmail) {
  const p = (t: string) => `<p style="margin:0 0 16px;font-size:15px;line-height:24px;color:#334155">${esc(t)}</p>`;
  const html = `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px">
<tr><td style="padding:32px">
<p style="margin:0 0 24px;font-size:18px;font-weight:700;color:#0f172a">${esc(brand)} <span style="color:#2563eb">Admin</span></p>
<h1 style="margin:0 0 16px;font-size:20px;line-height:28px;color:#0f172a">${esc(heading)}</h1>
${paragraphs.map(p).join('')}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="border-radius:10px;background:#2563eb">
<a href="${esc(button.url)}" style="display:inline-block;padding:12px 22px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none">${esc(button.label)}</a>
</td></tr></table>
<p style="margin:0 0 16px;font-size:13px;line-height:20px;color:#64748b">If the button doesn't work, copy this link into your browser:<br><a href="${esc(button.url)}" style="color:#2563eb;word-break:break-all">${esc(button.url)}</a></p>
${links.map((l) => `<p style="margin:0 0 8px;font-size:14px;line-height:22px;color:#334155">${esc(l.label)}: <a href="${esc(l.url)}" style="color:#2563eb">${esc(l.url)}</a></p>`).join('')}
<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;line-height:18px;color:#94a3b8">${esc(footer)}</p>
</td></tr></table></td></tr></table></body></html>`;

  const text = [
    heading,
    ...paragraphs,
    `${button.label}: ${button.url}`,
    ...links.map((l) => `${l.label}: ${l.url}`),
    footer
  ].join('\n\n');

  return { html, text };
}
