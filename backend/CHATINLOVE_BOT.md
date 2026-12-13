# Resume ChatInLove bot

The bot is served by the existing Express backend.

| Item | Value |
| --- | --- |
| Bot | Resume (`@resume_bot`) |
| Bot user ID | `f4a6044c-ac44-4885-bb82-b083854ecef7` |
| Webhook URL | `https://<public-host>/api/bot-webhook/chatinlove` |
| Health URL | `https://<public-host>/api/bot-webhook/health` |
| Outbound API | `POST https://chartinlovebackend.onrender.com/api/bot-api/sendMessage` |

## Configure

Copy the values in `.env.example` to the backend `.env` and set a real
`CHATINLOVE_BOT_TOKEN`. The service always sends that value in the
`X-Bot-Token` header for both `getMe` and `sendMessage` requests.

Set `RESUME_APP_URL` to the public HTTPS URL served by Cloudflare. The bot uses
it in its Create Resume and Templates replies.

To receive Register, Login, and Create Resume notifications, message
`@resume_bot` with `/chatid` from the administrator's ChatInLove account. Put
the returned value in `CHATINLOVE_NOTIFICATION_CHAT_ID` and recreate the
backend container. Notifications contain the username, resume title where
relevant, and a UTC timestamp; they never include passwords, tokens, or email.

If ChatInLove can attach a custom request header, set a high-entropy
`CHATINLOVE_WEBHOOK_SECRET` and configure it as `X-Webhook-Secret`. A webhook
with a configured secret is rejected unless the header matches. The header is
optional because the provided ChatInLove webhook contract does not require a
signature field.

## Delivery behavior

- A valid webhook is validated then acknowledged with HTTP 200 before any
  outbound API work, meeting the five-second callback limit.
- `updateId` is the MongoDB-backed idempotency key; duplicate deliveries do
  not send duplicate replies.
- Updates from Resume itself or any marked bot sender are recorded as ignored,
  preventing reply loops.
- Outbound calls time out, retry transient failures, honor `Retry-After`, and
  are retried by a MongoDB-backed worker after process restarts.
- The retry record stores delivery metadata and the generated reply, not the
  inbound message text. Records expire after 14 days.

## Smoke test

Replace the host and secret, then send a sample update:

```powershell
$payload = @{
  updateId = 'upd_local_001'
  message = @{
    messageId = 'msg_local_001'
    chatId = 'conv_local_001'
    conversationId = 'conv_local_001'
    sender = @{ id = 'user_local_001'; name = 'John' }
    text = '/start'
    callbackData = $null
    sentAt = '2026-10-07T14:30:00Z'
  }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod `
  -Method Post `
  -Uri 'https://<public-host>/api/bot-webhook/chatinlove' `
  -ContentType 'application/json' `
  -Headers @{ 'X-Webhook-Secret' = '<secret>' } `
  -Body $payload
```

The expected immediate response is `{ "ok": true, "updateId": "upd_local_001" }`.
