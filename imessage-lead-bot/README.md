# iMessage lead qualification bot with ZeroSettle

Ask how many people need access. Send smaller teams to self-service and larger teams to a sales call. The cutoff starts at 10 people. Change MIN_TEAM_SIZE to set your own. The bot reads the team size from one reply and stores no lead profile.

**Bring your own [ZeroSettle account](https://portal.zerosettle.io/imessage?start=1&utm_source=bot_templates&utm_medium=referral&utm_campaign=imessage_bots&utm_content=lead) with an active iMessage number.** Your copy runs in your own Vercel project. No API key, signing secret or shared number is included. This Node.js starter has no third-party runtime dependencies. The root page includes an interactive demo and setup instructions. Live replies require both ZeroSettle credentials.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fzerosettle%2Fdocs%2Ftree%2Fimessage-bots%2Fimessage-lead-bot&project-name=imessage-lead-bot&repository-name=imessage-lead-bot&env=ZEROSETTLE_API_KEY%2CBUSINESS_NAME%2CSALES_URL%2CSELF_SERVE_URL&envDescription=Use+your+ZeroSettle+API+key+and+business+details.+After+deployment%2C+register+%2Fapi%2Fwebhook+and+add+ZEROSETTLE_WEBHOOK_SECRET.&envLink=https%3A%2F%2Fgithub.com%2Fzerosettle%2Fdocs%2Ftree%2Fimessage-bots%2Fimessage-lead-bot%23setup&demo-title=iMessage+lead+qualification+bot+with+ZeroSettle&demo-description=Route+inquiries+by+team+size.+Bring+your+own+ZeroSettle+account+and+iMessage+number.) [All iMessage bot templates](https://github.com/zerosettle/docs/tree/imessage-bots)

## Try the demo

[Open the interactive iMessage demo](https://zerosettle-imessage-lead-bot.vercel.app/) in your browser. Choose a prompt or type a message. Edit the sample settings to update the replies, then choose **Reset demo** to start again. All previews use the same reply function as the webhook. The demo sends no messages and keeps edits in memory only. To preview locally with Python 3, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory public` from this folder and open http://127.0.0.1:8000/.

## Example conversation

> **Customer** How much does it cost?<br>
> **Bot** Orbit Sales — How many people would use the product? Reply with your team size, like “5 people” or “team of 20”.

> **Customer** 5 people<br>
> **Bot** Orbit Sales — You can get started with the self-service plan here. https://example.com/start

> **Customer** Team of 20<br>
> **Bot** Orbit Sales — For a team that size, you can book a call with sales here. https://example.com/demo

The examples use fictional data. “What languages do you support?” stays in the inbox without an automated answer.

## Setup

1. [Create a ZeroSettle account](https://portal.zerosettle.io/imessage?start=1&utm_source=bot_templates&utm_medium=referral&utm_campaign=imessage_bots&utm_content=lead) or open [Messaging](https://portal.zerosettle.io/imessage). Activate your number. Under **Settings → API key**, copy or create a key. Use a test number you control while developing. Keep the existing handler if another integration already owns this line. Saving a webhook replaces that destination and changes the secret.
2. Click **Deploy with Vercel**. In your own Vercel project, set `ZEROSETTLE_API_KEY` and the business settings before activation. Your public production URL must accept HTTPS requests without a visitor login. The demo uses fictional data and never displays your server settings or credentials.
3. In **Messaging → Who answers**, choose **You answer** and confirm. Under [Webhook](https://portal.zerosettle.io/imessage#webhook), save your production URL with `/api/webhook` appended. Copy the signing secret shown once. Store it as `ZEROSETTLE_WEBHOOK_SECRET` under **Vercel → Settings → Environment Variables → Production** and redeploy. The webhook returns 503 until both ZeroSettle values are present. Only signed inbound requests can trigger replies.
4. Use the webhook test if available. A signed test gets a 200 response without a reply. From a separate phone you control, text **How much does it cost?** to the business number. Check for one reply, then check delivery in Messaging. No test here sends a real message on its own.

### Business settings

| Variable | Value |
| --- | --- |
| `BUSINESS_NAME` | Your business name, shown at the start of each reply. |
| `SALES_URL` | Public HTTPS page to book a sales call. |
| `SELF_SERVE_URL` | Public HTTPS page for self-service signup. |
| `MIN_TEAM_SIZE` | Optional sales cutoff from 1 to 99999. Defaults to 10. |

### Vercel

Use [Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fzerosettle%2Fdocs%2Ftree%2Fimessage-bots%2Fimessage-lead-bot&project-name=imessage-lead-bot&repository-name=imessage-lead-bot&env=ZEROSETTLE_API_KEY%2CBUSINESS_NAME%2CSALES_URL%2CSELF_SERVE_URL&envDescription=Use+your+ZeroSettle+API+key+and+business+details.+After+deployment%2C+register+%2Fapi%2Fwebhook+and+add+ZEROSETTLE_WEBHOOK_SECRET.&envLink=https%3A%2F%2Fgithub.com%2Fzerosettle%2Fdocs%2Ftree%2Fimessage-bots%2Fimessage-lead-bot%23setup&demo-title=iMessage+lead+qualification+bot+with+ZeroSettle&demo-description=Route+inquiries+by+team+size.+Bring+your+own+ZeroSettle+account+and+iMessage+number.) and fill the prompted variables. If you import manually, set the Root Directory to `imessage-lead-bot` when using the full examples branch. For a standalone copy, use the root of the copy. Choose **Other** and keep the included `vercel.json`. In **Settings → Environment Variables**, add the signing secret for Production after you register the URL. Redeploy to apply it. Use the stable production domain instead of a private preview.

## Create your own version

Edit `answer(text, env)` in [public/bot.js](./public/bot.js). Return a short string for a recognized message or `null` to leave it for a person. The wrapper identifies your business in every reply. Anyone can read files under `public/`. Keep this code limited to public examples. Keep your secrets in Vercel and keep signature verification enabled. After redeploying, try the examples above with a number you control.

## Delivery and privacy

- Only signed 1:1 inbound iMessage text is considered. SMS, group chats, attachments, opt-outs, test events and the bot’s own sends are ignored. Outbound transport can follow your ZeroSettle line’s SMS fallback settings. Reply only where you have consent.
- [api/webhook.js](./api/webhook.js) verifies the raw bytes and rejects signatures outside a five-minute window. It replies to the signed sender on the originating line. It uses one ZeroSettle `Idempotency-Key` per event and message ID across retries for 24 hours. No database is required.
- A slow send stops waiting after 7.5 seconds. A 503 requests redelivery with the same key. A declined or uncertain send can require manual review in Messaging. Check the status and conversation before resending. For higher volumes or slow business logic, enqueue verified events in a durable queue before acknowledging them.
- The starter stores no messages and logs no request bodies. Check your provider’s log retention, line settings and team access before production use. Don’t publish real secrets or customer details in a fork.

[ZeroSettle iMessage API](https://zerosettle.io/imessage-api/) · [Webhook guide](https://portal.zerosettle.io/docs/webhooks-step-by-step) · [Send and retry behavior](https://portal.zerosettle.io/docs/send-a-message)
