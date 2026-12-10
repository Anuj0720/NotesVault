const nodemailer = require("nodemailer");

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  if (!process.env.SMTP_HOST) {
    console.warn(
      "SMTP_HOST is not set - emails will be logged to the console instead of sent."
    );
    return null;
  }

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
}

async function sendMail({ to, subject, html }) {
  const t = getTransporter();

  // Dev fallback: no SMTP configured yet - just log it so the flow is
  // still testable without setting up a real email provider.
  if (!t) {
    console.log("--- Email (SMTP not configured, logging instead) ---");
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(html);
    console.log("------------------------------------------------------");
    return;
  }

  await t.sendMail({
    from: process.env.EMAIL_FROM || "NoteVault <no-reply@notevault.app>",
    to,
    subject,
    html,
  });
}

module.exports = { sendMail };
