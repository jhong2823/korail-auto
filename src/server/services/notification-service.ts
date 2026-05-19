export type NotificationDeliveryStatus = "queued" | "sent" | "failed";

export type SendNotificationInput = {
  title: string;
  body: string;
  buttons?: NotificationButton[];
};

export type NotificationButton = {
  text: string;
  url: string;
};

export type SendNotificationResult = {
  status: NotificationDeliveryStatus;
  provider: "telegram" | "none";
  error?: string;
};

type TelegramSendMessageResponse = {
  ok: boolean;
  description?: string;
};

export class NotificationService {
  async send(input: SendNotificationInput): Promise<SendNotificationResult> {
    if (process.env.NOTIFICATION_PROVIDER !== "telegram") {
      return { status: "queued", provider: "none" };
    }

    return this.sendTelegram(input);
  }

  private async sendTelegram(input: SendNotificationInput): Promise<SendNotificationResult> {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      return {
        status: "failed",
        provider: "telegram",
        error: "TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are required.",
      };
    }

    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `*${escapeTelegramMarkdown(input.title)}*\n${escapeTelegramMarkdown(input.body)}`,
        parse_mode: "MarkdownV2",
        disable_web_page_preview: true,
        reply_markup: input.buttons
          ? {
              inline_keyboard: input.buttons.map((button) => [{ text: button.text, url: button.url }]),
            }
          : undefined,
      }),
    });

    if (!response.ok) {
      return {
        status: "failed",
        provider: "telegram",
        error: `Telegram HTTP ${response.status}`,
      };
    }

    const data = (await response.json()) as TelegramSendMessageResponse;

    if (!data.ok) {
      return {
        status: "failed",
        provider: "telegram",
        error: data.description ?? "Telegram rejected the message.",
      };
    }

    return { status: "sent", provider: "telegram" };
  }
}

function escapeTelegramMarkdown(value: string): string {
  return value.replace(/[_*[\]()~`>#+\-=|{}.!]/g, "\\$&");
}
