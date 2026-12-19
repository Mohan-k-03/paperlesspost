import nodemailer from "nodemailer";

export function getOtpDeliveryStatus() {
  const smtpConfigured = Boolean(
    process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim(),
  );
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  const twilioConfigured = Boolean(
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
      process.env.TWILIO_AUTH_TOKEN?.trim() &&
      process.env.TWILIO_FROM_NUMBER?.trim(),
  );
  const msg91Configured = Boolean(
    process.env.MSG91_AUTH_KEY?.trim() &&
      process.env.MSG91_TEMPLATE_ID?.trim(),
  );

  return {
    emailConfigured: smtpConfigured || resendConfigured,
    emailProvider: resendConfigured
      ? "resend"
      : smtpConfigured
        ? "smtp"
        : "unconfigured",
    smsConfigured: twilioConfigured || msg91Configured,
    smsProvider: twilioConfigured
      ? "twilio"
      : msg91Configured
        ? "msg91"
        : "unconfigured",
  };
}

export async function sendEmailOtp({ to, otp, brandName = "Noel & Co." }) {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const fromAddress =
    process.env.SMTP_FROM?.trim() ||
    smtpUser ||
    "Noel & Co. <onboarding@resend.dev>";

  const subject = `${otp} is your ${brandName} verification code`;
  const text = `Your ${brandName} one-time verification code is: ${otp}\n\nThis code expires in 5 minutes. Do not share it with anyone.`;
  const html = `
    <div style="font-family: Georgia, serif; background:#FAF6F0; padding:24px; color:#23140E;">
      <div style="max-width:460px; margin:0 auto; background:#FFFFFF; border:1px solid #C89B3C; border-radius:14px; padding:24px;">
        <div style="font-size:12px; letter-spacing:2px; text-transform:uppercase; color:#8B1E24; font-weight:700;">${brandName}</div>
        <h2 style="margin:8px 0 12px; font-size:22px;">Your Verification Code</h2>
        <p style="font-family:sans-serif; font-size:14px; color:#3D261C; line-height:1.5;">
          Enter this 6-digit OTP to sign in or verify your account:
        </p>
        <div style="font-family:monospace; font-size:32px; font-weight:700; letter-spacing:8px; text-align:center; background:#FAF6F0; border:1px dashed #C89B3C; padding:14px; border-radius:10px; margin:16px 0; color:#23140E;">
          ${otp}
        </div>
        <p style="font-family:sans-serif; font-size:12px; color:#6B5B53; margin:0;">
          This code expires in 5 minutes. If you didn't request it, you can ignore this email.
        </p>
      </div>
    </div>
  `;

  if (resendKey) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [to],
        subject,
        text,
        html,
      }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        body?.message || `Email delivery failed (${response.status}).`,
      );
    }
    return { provider: "resend" };
  }

  if (smtpUser && smtpPass) {
    const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
    const smtpPort = Number(process.env.SMTP_PORT || 465);
    const secure =
      process.env.SMTP_SECURE !== undefined
        ? process.env.SMTP_SECURE === "true"
        : smtpPort === 465;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text,
      html,
    });
    return { provider: "smtp" };
  }

  throw new Error(
    "Email OTP is not configured. Set SMTP_USER & SMTP_PASS (or RESEND_API_KEY) in .env.",
  );
}

export async function sendSmsOtp({ to, otp, brandName = "Noel & Co." }) {
  const twilioSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const twilioToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const twilioFrom = process.env.TWILIO_FROM_NUMBER?.trim();

  if (twilioSid && twilioToken && twilioFrom) {
    const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`).toString(
      "base64",
    );
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          To: to,
          From: twilioFrom,
          Body: `Your ${brandName} verification code is ${otp}. Valid for 5 minutes.`,
        }),
      },
    );
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        body?.message || `Twilio SMS delivery failed (${response.status}).`,
      );
    }
    return { provider: "twilio" };
  }

  const msg91Key = process.env.MSG91_AUTH_KEY?.trim();
  const msg91TemplateId = process.env.MSG91_TEMPLATE_ID?.trim();
  if (msg91Key && msg91TemplateId) {
    const mobileDigits = to.replace(/^\+/, "");
    const url = new URL("https://control.msg91.com/api/v5/otp");
    url.searchParams.set("template_id", msg91TemplateId);
    url.searchParams.set("mobile", mobileDigits);
    url.searchParams.set("otp", otp);

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        authkey: msg91Key,
        "Content-Type": "application/json",
      },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || body?.type === "error") {
      throw new Error(
        body?.message || `MSG91 SMS delivery failed (${response.status}).`,
      );
    }
    return { provider: "msg91" };
  }

  throw new Error(
    "Mobile SMS OTP is not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN & TWILIO_FROM_NUMBER (or MSG91_AUTH_KEY & MSG91_TEMPLATE_ID) in .env.",
  );
}
