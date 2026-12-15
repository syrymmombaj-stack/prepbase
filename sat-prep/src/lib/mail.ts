type SendArgs = { to: string; subject: string; text: string };

export async function sendMail({ to, subject, text }: SendArgs) {
  const apiKey = process.env.SENDGRID_API_KEY;
  const from = process.env.MAIL_FROM;

  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[DEV MAIL] to=${to} subject="${subject}"\n${text}`);
      return;
    }
    throw new Error("Email is not configured: SENDGRID_API_KEY and MAIL_FROM are required.");
  }

  const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from },
      subject,
      content: [{ type: "text/plain", value: text }],
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`SendGrid email failed: ${response.status} ${details}`);
  }
}

export function otpEmailText(code: string, purpose: "LOGIN" | "START_TEST") {
  if (purpose === "LOGIN") {
    return `Ваш код для входа: ${code}\nОн действителен 10 минут. Никому его не передавайте.`;
  }
  return `Код подтверждения начала теста: ${code}\nВведите его в приложении, чтобы начать тестовую сессию. Код действителен 5 минут.`;
}
