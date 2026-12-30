import 'server-only';
import { mkdir, writeFile } from 'node:fs/promises';
import nodemailer from 'nodemailer';
import { escapeXml } from './text.mjs';
import { SITE } from './site';

export async function sendMail(to: string, subject: string, lines: string[], action?: { label: string; url: string }) {
  const text = [...lines, ...(action ? [`${action.label}: ${action.url}`] : []), 'Press Cosmos'].join('\n\n');
  const html = `<div style="font:16px/1.6 Arial,sans-serif;color:#14151c;max-width:520px;margin:0 auto;padding:24px">
<p style="font-weight:700;font-size:18px"><img src="${escapeXml(SITE.url)}/logo-email.png" alt="Press Cosmos" width="180" height="23" style="border:0" /></p>${lines.map((l) => `<p>${escapeXml(l)}</p>`).join('')}
${action ? `<p><a href="${escapeXml(action.url)}" style="display:inline-block;background:#ff7a3d;color:#14151c;font-weight:700;padding:12px 20px;border-radius:8px;text-decoration:none">${escapeXml(action.label)}</a></p><p style="font-size:13px;color:#666">Or open this link: ${escapeXml(action.url)}</p>` : ''}
<p style="font-size:13px;color:#666">${escapeXml(SITE.url)}</p></div>`;

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    if (process.env.NODE_ENV === 'production' && !process.env.MAIL_TO_DISK) {
      console.error('Email not sent: SMTP_HOST and SMTP_USER are not set.');
      return;
    }
    await mkdir('.mail', { recursive: true });
    await writeFile(`.mail/${Date.now()}-${to.replace(/[^a-z0-9.@-]/gi, '_')}.txt`, `${subject}\n\n${text}`);
    return;
  }
  const port = Number(process.env.SMTP_PORT || 465);
  try {
    await nodemailer.createTransport({
      host: process.env.SMTP_HOST, port, secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    }).sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, text, html });
  } catch (e) {
    console.error('Email failed to send:', (e as Error).message);
  }
}
