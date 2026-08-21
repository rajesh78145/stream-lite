const resendApiKey = process.env.RESEND_API_KEY;
const emailFrom =
  process.env.EMAIL_FROM || "Stream-Lite <onboarding@resend.dev>";

if (!resendApiKey) {
  throw new Error("RESEND_API_KEY environment variable is missing");
}

const BASE_STYLES = {
  wrapper: `
    margin: 0;
    padding: 32px 16px;
    background: #f4f5f7;
    font-family: Arial, Helvetica, sans-serif;
    color: #222222;
  `,
  card: `
    width: 100%;
    max-width: 500px;
    margin: 0 auto;
    background: #ffffff;
    border: 1px solid #e2e5e9;
    border-radius: 6px;
    overflow: hidden;
  `,
  header: `
    padding: 18px 24px;
    border-bottom: 1px solid #e5e7eb;
    background: #ffffff;
  `,
  content: `
    padding: 24px;
  `,
  footer: `
    padding: 16px 24px;
    border-top: 1px solid #eeeeee;
    background: #fafafa;
    font-size: 12px;
    line-height: 1.5;
    color: #888888;
  `,
};

const BRAND = `
  font-size: 18px;
  font-weight: 600;
  color: #155EE4;
`;

const TITLE = `
  margin: 0 0 12px;
  font-size: 20px;
  line-height: 1.3;
  font-weight: 600;
  color: #222222;
`;

const TEXT = `
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #555555;
`;

const createEmailLayout = ({ content }) => {
  return `
    <div style="${BASE_STYLES.wrapper}">
      <div style="${BASE_STYLES.card}">

        <div style="${BASE_STYLES.header}">
          <div style="${BRAND}">
            Stream-Lite
          </div>
        </div>

        <div style="${BASE_STYLES.content}">
          ${content}
        </div>

        <div style="${BASE_STYLES.footer}">
          Stream-Lite
        </div>

      </div>
    </div>
  `;
};

const createOtpEmail = ({ title, description, otp, actionText }) => {
  return createEmailLayout({
    content: `
      <h2 style="${TITLE}">
        ${title}
      </h2>

      <p style="${TEXT}; margin-bottom: 20px;">
        ${description}
      </p>

      <div
        style="
          margin-bottom: 20px;
          padding: 16px;
          border: 1px solid #e1e5ea;
          border-radius: 6px;
          background: #fafbfc;
          text-align: center;
        "
      >
        <div
          style="
            margin-bottom: 6px;
            font-size: 11px;
            color: #888888;
            letter-spacing: 0.5px;
          "
        >
          VERIFICATION CODE
        </div>

        <div
          style="
            font-size: 28px;
            line-height: 1.2;
            font-weight: 600;
            letter-spacing: 5px;
            color: #155EE4;
          "
        >
          ${otp}
        </div>
      </div>

      <p style="${TEXT}; margin-bottom: 8px;">
        This code is valid for 2 minutes.
      </p>

      <p
        style="
          margin: 0;
          font-size: 13px;
          line-height: 1.5;
          color: #777777;
        "
      >
        ${actionText}
      </p>
    `,
  });
};

const createPlanUpgradeEmail = ({
  planName,
  amount,
  paymentId,
  orderId,
  purchaseDate,
}) => {
  return createEmailLayout({
    content: `
      <h2 style="${TITLE}">
        ${planName} plan activated
      </h2>

      <p style="${TEXT}; margin-bottom: 22px;">
        Your payment was received and your plan has been updated.
      </p>

      <table
        role="presentation"
        style="
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
          font-size: 14px;
        "
      >
        <tr>
          <td
            style="
              padding: 9px 0;
              color: #777777;
              border-bottom: 1px solid #eeeeee;
            "
          >
            Plan
          </td>
          <td
            style="
              padding: 9px 0;
              text-align: right;
              font-weight: 600;
              color: #222222;
              border-bottom: 1px solid #eeeeee;
            "
          >
            ${planName}
          </td>
        </tr>

        <tr>
          <td
            style="
              padding: 9px 0;
              color: #777777;
              border-bottom: 1px solid #eeeeee;
            "
          >
            Amount
          </td>
          <td
            style="
              padding: 9px 0;
              text-align: right;
              font-weight: 600;
              color: #222222;
              border-bottom: 1px solid #eeeeee;
            "
          >
            ₹${amount}
          </td>
        </tr>

        <tr>
          <td
            style="
              padding: 9px 0;
              color: #777777;
              border-bottom: 1px solid #eeeeee;
            "
          >
            Payment ID
          </td>
          <td
            style="
              padding: 9px 0;
              text-align: right;
              color: #222222;
              border-bottom: 1px solid #eeeeee;
              word-break: break-all;
            "
          >
            ${paymentId}
          </td>
        </tr>

        <tr>
          <td
            style="
              padding: 9px 0;
              color: #777777;
              border-bottom: 1px solid #eeeeee;
            "
          >
            Order ID
          </td>
          <td
            style="
              padding: 9px 0;
              text-align: right;
              color: #222222;
              border-bottom: 1px solid #eeeeee;
              word-break: break-all;
            "
          >
            ${orderId}
          </td>
        </tr>

        <tr>
          <td
            style="
              padding: 9px 0;
              color: #777777;
            "
          >
            Date
          </td>
          <td
            style="
              padding: 9px 0;
              text-align: right;
              color: #222222;
            "
          >
            ${purchaseDate}
          </td>
        </tr>
      </table>

      <p
        style="
          margin: 0;
          font-size: 13px;
          line-height: 1.5;
          color: #777777;
        "
      >
        You can now use your ${planName} plan.
      </p>
    `,
  });
};

const sendEmail = async ({ email, subject, text, html }) => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${resendApiKey}`,
    },
    body: JSON.stringify({
      from: emailFrom,
      to: [email],
      subject,
      text,
      html,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || `Resend API error: ${response.status}`);
  }

  return data;
};

export const sendOtpEmail = async (email, otp, purpose = "login") => {
  let subject;
  let title;
  let description;
  let actionText;

  switch (purpose) {
    case "registration":
      subject = "Stream-Lite verification code";
      title = "Verify your account";
      description =
        "Enter the verification code below to finish creating your Stream-Lite account.";
      actionText =
        "If you did not create this account, you can ignore this email.";
      break;

    case "password_reset":
      subject = "Stream-Lite password reset code";
      title = "Reset your password";
      description =
        "Enter the verification code below to continue resetting your password.";
      actionText =
        "If you did not request a password reset, you can ignore this email.";
      break;

    case "login":
    default:
      subject = "Stream-Lite login verification";
      title = "Verify your login";
      description = "Enter the verification code below to complete your login.";
      actionText = "If you did not try to log in, you can ignore this email.";
      break;
  }

  const text = `${title}

${description}

Verification code: ${otp}

This code is valid for 2 minutes.

${actionText}`;

  return sendEmail({
    email,
    subject,
    text,
    html: createOtpEmail({
      title,
      description,
      otp,
      actionText,
    }),
  });
};

export const sendPlanUpgradeEmail = async ({
  email,
  planName,
  amount,
  paymentId,
  orderId,
}) => {
  const purchaseDate = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
  });

  const subject = `Stream-Lite ${planName} plan confirmation`;

  const text = `Stream-Lite plan confirmation

Your ${planName} plan is now active.

Plan: ${planName}
Amount: ₹${amount}
Payment ID: ${paymentId}
Order ID: ${orderId}
Date: ${purchaseDate}

You can now use your ${planName} plan.`;

  return sendEmail({
    email,
    subject,
    text,
    html: createPlanUpgradeEmail({
      planName,
      amount,
      paymentId,
      orderId,
      purchaseDate,
    }),
  });
};
