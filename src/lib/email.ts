import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPrice } from "@/lib/format";
import type { Address } from "@/lib/orders";

// Literal copies of the brand colors in globals.css (email clients can't read CSS variables).
const BRAND = "#1d4ed8";
const BRAND_DARK = "#1e3a8a";

const transport = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    })
  : null;

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendOrderConfirmation(orderId: string, origin: string) {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { items: true, user: true },
  });
  const address = order.shippingAddress as Address;

  // Shipping isn't snapshotted; total = subtotal + shipping, so derive it.
  const subtotal = order.items.reduce(
    (sum, it) => sum + Number(it.priceSnapshot) * it.quantity,
    0
  );
  const shipping = Number(order.total) - subtotal;
  const shippingText = shipping < 0.005 ? "Δωρεάν" : formatPrice(shipping);
  const number = order.id.slice(-8);
  const url = `${origin}/orders/${order.id}`;
  const date = formatDate(order.createdAt);
  const subject = `Η παραγγελία σου #${number} επιβεβαιώθηκε`;

  const text = [
    `Γεια σου ${order.user.name},`,
    "",
    `Ευχαριστούμε για την παραγγελία σου! Η παραγγελία #${number} (${date}) επιβεβαιώθηκε.`,
    "",
    ...order.items.map(
      (it) =>
        `${it.quantity}× ${it.productNameSnapshot} (${it.sellerNameSnapshot}) — ${formatPrice(it.priceSnapshot)}/τεμ.`
    ),
    "",
    `Υποσύνολο: ${formatPrice(subtotal)}`,
    `Μεταφορικά: ${shippingText}`,
    `Σύνολο: ${formatPrice(order.total)}`,
    "",
    "Διεύθυνση αποστολής:",
    address.fullName,
    `${address.street}, ${address.city} ${address.postalCode}`,
    address.phone,
    "",
    `Παρακολούθηση παραγγελίας: ${url}`,
    "",
    "Tzampas.gr",
  ].join("\n");

  const td = "padding:8px;border-bottom:1px solid #e5e7eb;";
  const rows = order.items
    .map(
      (it) => `<tr>
<td style="${td}">${esc(it.productNameSnapshot)}</td>
<td style="${td}color:#6b7280;">${esc(it.sellerNameSnapshot)}</td>
<td style="${td}text-align:center;">${it.quantity}</td>
<td style="${td}text-align:right;white-space:nowrap;">${esc(formatPrice(it.priceSnapshot))}</td>
</tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="el"><head><meta charset="utf-8"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111827;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 0;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:8px;overflow:hidden;">
<tr><td style="background:${BRAND};padding:20px 24px;color:#ffffff;font-size:22px;font-weight:bold;">Tzampas.gr</td></tr>
<tr><td style="padding:24px;font-size:14px;line-height:1.5;">
<h1 style="margin:0 0 8px;font-size:20px;">Η παραγγελία σου επιβεβαιώθηκε!</h1>
<p style="margin:0 0 16px;">Γεια σου ${esc(order.user.name)}, ευχαριστούμε για την παραγγελία σου.</p>
<p style="margin:0 0 16px;color:#6b7280;">Παραγγελία <strong style="color:#111827;">#${esc(number)}</strong> · ${esc(date)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
<tr style="background:#f9fafb;color:#6b7280;font-size:12px;text-align:left;">
<th style="${td}">Προϊόν</th><th style="${td}">Κατάστημα</th><th style="${td}text-align:center;">Ποσ.</th><th style="${td}text-align:right;">Τιμή</th>
</tr>
${rows}
<tr><td colspan="3" style="padding:8px;text-align:right;color:#6b7280;">Υποσύνολο</td><td style="padding:8px;text-align:right;white-space:nowrap;">${esc(formatPrice(subtotal))}</td></tr>
<tr><td colspan="3" style="padding:8px;text-align:right;color:#6b7280;">Μεταφορικά</td><td style="padding:8px;text-align:right;white-space:nowrap;">${esc(shippingText)}</td></tr>
<tr><td colspan="3" style="padding:8px;text-align:right;font-weight:bold;">Σύνολο</td><td style="padding:8px;text-align:right;font-weight:bold;white-space:nowrap;">${esc(formatPrice(order.total))}</td></tr>
</table>
<h2 style="margin:24px 0 8px;font-size:16px;">Διεύθυνση αποστολής</h2>
<p style="margin:0;color:#4b5563;">${esc(address.fullName)}<br>${esc(address.street)}, ${esc(address.city)} ${esc(address.postalCode)}<br>${esc(address.phone)}</p>
<p style="margin:24px 0 0;text-align:center;">
<a href="${esc(url)}" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:6px;">Παρακολούθηση παραγγελίας</a>
</p>
</td></tr>
<tr><td style="background:${BRAND_DARK};padding:12px 24px;color:#ffffff;font-size:12px;text-align:center;">Tzampas.gr · Σύγκριση τιμών</td></tr>
</table>
</td></tr>
</table>
</body></html>`;

  const mail = { from: process.env.MAIL_FROM, to: order.user.email, subject, text, html };
  if (!transport) {
    console.log(`[email] SMTP_HOST unset, not sending.\nTo: ${mail.to}\nSubject: ${subject}\n\n${text}`);
    return mail;
  }
  await transport.sendMail(mail);
  return mail;
}
