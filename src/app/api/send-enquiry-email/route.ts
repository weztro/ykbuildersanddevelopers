import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

interface EnquiryEmailPayload {
  fullName: string;
  phone: string;
  email: string;
  interestedService: string;
  projectLocation?: string;
  approximateBudget?: string;
  message?: string;
  isTest?: boolean;
  // Optional overrides when testing directly from /admin
  testConfig?: {
    enabled?: boolean;
    recipientEmail?: string;
    subjectPrefix?: string;
    smtpHost?: string;
    smtpPort?: number;
    smtpUser?: string;
    smtpAppPassword?: string;
    sendAutoReplyToClient?: boolean;
    autoReplySubject?: string;
    autoReplyMessage?: string;
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function fetchPublicEmailConfig(): Promise<{
  enabled?: boolean;
  recipientEmail?: string;
  subjectPrefix?: string;
  sendAutoReplyToClient?: boolean;
  autoReplySubject?: string;
  autoReplyMessage?: string;
}> {
  const projectId =
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "yk-builders";
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/siteSettings/email`,
      { cache: "no-store" }
    );
    if (!res.ok) return {};
    const doc = (await res.json()) as {
      fields?: Record<
        string,
        { stringValue?: string; booleanValue?: boolean }
      >;
    };
    const f = doc.fields || {};
    return {
      enabled: f.enabled?.booleanValue,
      recipientEmail: f.recipientEmail?.stringValue,
      subjectPrefix: f.subjectPrefix?.stringValue,
      sendAutoReplyToClient: f.sendAutoReplyToClient?.booleanValue,
      autoReplySubject: f.autoReplySubject?.stringValue,
      autoReplyMessage: f.autoReplyMessage?.stringValue,
    };
  } catch {
    return {};
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as EnquiryEmailPayload;
    const publicCfg = await fetchPublicEmailConfig();

    const enabled =
      body.testConfig?.enabled ?? publicCfg.enabled ?? true;
    if (!enabled) {
      return NextResponse.json({
        sent: false,
        reason: "Email notifications are disabled in Admin settings.",
      });
    }

    const smtpHost =
      body.testConfig?.smtpHost || process.env.SMTP_HOST || "smtp.gmail.com";
    const smtpPort = Number(
      body.testConfig?.smtpPort || process.env.SMTP_PORT || 465
    );
    const smtpUser =
      body.testConfig?.smtpUser || process.env.SMTP_USER || "";
    const smtpPass =
      body.testConfig?.smtpAppPassword || process.env.SMTP_PASS || "";

    const recipientEmail =
      body.testConfig?.recipientEmail ||
      publicCfg.recipientEmail ||
      process.env.ENQUIRY_RECIPIENT_EMAIL ||
      "ykbuildersofficial@gmail.com";

    if (!smtpUser || !smtpPass) {
      return NextResponse.json(
        {
          sent: false,
          reason:
            "SMTP_USER and SMTP_PASS (Gmail App Password) are not configured on the server yet.",
        },
        { status: body.isTest ? 400 : 200 }
      );
    }

    const subjectPrefix =
      body.testConfig?.subjectPrefix ||
      publicCfg.subjectPrefix ||
      "[YK Builders Enquiry]";

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const htmlBody = `
      <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
        <div style="background:#0A2342;color:#ffffff;padding:20px 24px;">
          <h2 style="margin:0;font-size:18px;color:#D4AF37;">YK Builders &amp; Developers</h2>
          <p style="margin:4px 0 0;font-size:13px;color:#cbd5e1;">${
            body.isTest ? "Test Email Notification" : "New Website Enquiry"
          }</p>
        </div>
        <div style="padding:24px;background:#ffffff;color:#172033;font-size:14px;line-height:1.6;">
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:6px 0;color:#64748b;width:150px;">Full Name:</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(body.fullName || "")}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Phone:</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(body.phone || "")}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Email:</td><td style="padding:6px 0;">${escapeHtml(body.email || "")}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Interested Service:</td><td style="padding:6px 0;font-weight:600;color:#123B6D;">${escapeHtml(body.interestedService || "")}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Project Location:</td><td style="padding:6px 0;">${escapeHtml(body.projectLocation || "Not specified")}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Approx. Budget:</td><td style="padding:6px 0;">${escapeHtml(body.approximateBudget || "Not specified")}</td></tr>
          </table>
          <div style="margin-top:16px;padding:14px;background:#F5F8FC;border-radius:8px;">
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">Message:</div>
            <div>${escapeHtml(body.message || "No additional message.")}</div>
          </div>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"YK Builders Website" <${smtpUser}>`,
      to: recipientEmail,
      replyTo: body.email || undefined,
      subject: `${subjectPrefix} ${body.interestedService || "General"} — ${body.fullName}`,
      html: htmlBody,
    });

    const shouldAutoReply =
      !body.isTest &&
      (body.testConfig?.sendAutoReplyToClient ??
        publicCfg.sendAutoReplyToClient ??
        false) &&
      Boolean(body.email);

    if (shouldAutoReply) {
      const autoReplySubject =
        publicCfg.autoReplySubject ||
        "We received your enquiry — YK Builders & Developers";
      const autoReplyMessage =
        publicCfg.autoReplyMessage ||
        "Thank you for contacting YK Builders & Developers. Our team will get back to you within one business day.";

      await transporter.sendMail({
        from: `"YK Builders & Developers" <${smtpUser}>`,
        to: body.email,
        subject: autoReplySubject,
        html: `
          <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
            <h2 style="margin:0 0 12px;color:#0A2342;">Thank You, ${escapeHtml(body.fullName)}</h2>
            <p style="color:#172033;font-size:14px;line-height:1.6;">${escapeHtml(autoReplyMessage)}</p>
            <p style="margin-top:20px;font-size:12px;color:#64748B;">YK Builders &amp; Developers</p>
          </div>
        `,
      });
    }

    return NextResponse.json({ sent: true });
  } catch (err: unknown) {
    const msg = (err as { message?: string })?.message || "Email send error";
    return NextResponse.json(
      { sent: false, reason: msg },
      { status: 500 }
    );
  }
}
