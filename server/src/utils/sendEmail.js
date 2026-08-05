import nodemailer from 'nodemailer';
import AppError from './AppError.js';

export const sendVerificationEmail = async ({ email, name, token }) => {
  const requiredSettings = ['EMAIL_HOST', 'EMAIL_PORT', 'EMAIL_USER', 'EMAIL_PASS', 'EMAIL_FROM'];
  const missingSettings = requiredSettings.filter((setting) => !process.env[setting]);
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email?token=${token}`;

  if (missingSettings.length) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`SMTP is not configured. Development verification link for ${email}: ${verifyUrl}`);
      return { verificationUrl: verifyUrl };
    }

    throw new AppError(
      'Email delivery is not configured. Add your SMTP settings to server/.env, then request a new verification email.',
      503
    );
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Verify your email address',
    text: `Hi ${name}, verify your account: ${verifyUrl}`,
    html: `<p>Hi ${name},</p><p>Welcome! Please verify your email by clicking the link below. It expires in 24 hours.</p><p><a href="${verifyUrl}">Verify email address</a></p>`
  });

  return {};
};
