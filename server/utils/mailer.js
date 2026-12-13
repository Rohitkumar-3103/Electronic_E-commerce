import nodemailer from 'nodemailer';

export async function sendVerificationEmail({ to, name, verifyUrl }) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass || user === 'your_gmail@gmail.com' || pass === 'your_16_char_app_password') {
    return { sent: false, reason: 'Gmail credentials not configured in server/.env' };
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });

  await transporter.sendMail({
    from: `"TechMart Electronics" <${user}>`,
    to,
    subject: 'Verify your TechMart account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #4f46e5; margin-bottom: 12px;">Welcome to TechMart, ${name}!</h2>
        <p style="color: #334155; font-size: 15px; line-height: 1.5;">
          Please click the button below to verify your email address and activate your account:
        </p>
        <p style="margin: 24px 0;">
          <a href="${verifyUrl}" style="background: #4f46e5; color: #ffffff; padding: 12px 22px; border-radius: 8px; text-decoration: none; font-weight: bold;">
            Verify Email Address
          </a>
        </p>
        <p style="color: #64748b; font-size: 13px;">
          Or copy this link into your browser:<br />
          <a href="${verifyUrl}">${verifyUrl}</a>
        </p>
      </div>
    `
  });

  return { sent: true };
}
