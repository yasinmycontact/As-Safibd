import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailInput) {
  const from =
    process.env.RESEND_FROM_EMAIL ?? "AS-SAFI <noreply@assafibd.com>";

  if (!resend) {
    console.warn("[email] RESEND_API_KEY not set; skipping email:", subject);
    return { skipped: true as const };
  }

  return resend.emails.send({
    from,
    to,
    subject,
    html,
  });
}
