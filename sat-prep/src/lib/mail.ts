// Обёртка над почтовым провайдером. Подключите Resend, SendGrid или свой SMTP —
// главное, что код всегда уходит на email, привязанный к самому пользователю
// в базе (user.email), а не на произвольный адрес, присланный с фронтенда.

type SendArgs = {
  to: string;
  subject: string;
  text: string;
};

export async function sendMail({ to, subject, text }: SendArgs) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    // Режим разработки/демо: просто печатаем в консоль, писем не шлём.
    console.log(`[DEV MAIL] to=${to} subject="${subject}"\n${text}`);
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.MAIL_FROM ?? "noreply@example.com",
      to,
      subject,
      text,
    }),
  });

  if (!res.ok) {
    throw new Error(`Mail send failed: ${res.status} ${await res.text()}`);
  }
}

export function otpEmailText(code: string, purpose: "LOGIN" | "START_TEST") {
  if (purpose === "LOGIN") {
    return `Ваш код для входа: ${code}\nОн действителен 10 минут. Никому его не передавайте.`;
  }
  return `Код подтверждения начала теста: ${code}\nВведите его в приложении, чтобы начать тестовую сессию. Код действителен 5 минут.`;
}
