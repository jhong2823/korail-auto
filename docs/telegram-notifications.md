# Telegram notifications

Telegram is the simplest notification path for this project because it does not require keeping an Expo app open to obtain a push token.

## Setup

1. Open Telegram and talk to `@BotFather`.
2. Create a bot with `/newbot`.
3. Copy the bot token.
4. Send any message to your new bot.
5. Open this URL after replacing the token:

```text
https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getUpdates
```

6. Copy `message.chat.id` from the JSON response.
7. Set these values on the Oracle server in `~/korail-auto/.env`:

```bash
NOTIFICATION_PROVIDER=telegram
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
```

8. Restart the service:

```bash
sudo systemctl restart korail-auto
```

## Test

Call the tRPC test mutation with a development user id:

```powershell
$headers = @{ "x-dev-user-id" = "1001" }
Invoke-RestMethod `
  -Method Post `
  -Uri "http://140.245.77.105:3000/trpc/notifications.test" `
  -Headers $headers `
  -ContentType "application/json" `
  -Body '{"json":null}'
```

When `watch.create` finds availability, the server sends the same notification text to Telegram and records the notification as `sent` or `failed`.
