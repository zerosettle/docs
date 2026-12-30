# iMessage bot templates for Vercel

Pick a Node.js starter, deploy it to your Vercel account, and connect your own [ZeroSettle iMessage number](https://portal.zerosettle.io/imessage?start=1&utm_source=bot_templates&utm_medium=referral&utm_campaign=imessage_bots). Each example includes editable reply rules and a signed webhook handler for the [public iMessage API](https://zerosettle.io/imessage-api/). No shared number or credentials are included. Try the interactive demo at the root of each deployment. It runs locally in the browser with fictional data.

## [iMessage FAQ bot](./imessage-faq-bot)

Answer questions about opening hours and directions. Leave other requests for your team.

[![Deploy FAQ bot with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fzerosettle%2Fdocs%2Ftree%2Fimessage-bots%2Fimessage-faq-bot&project-name=imessage-faq-bot&repository-name=imessage-faq-bot&env=ZEROSETTLE_API_KEY%2CBUSINESS_NAME%2CBUSINESS_HOURS%2CBUSINESS_ADDRESS&envDescription=Use+your+ZeroSettle+API+key+and+business+details.+After+deployment%2C+register+%2Fapi%2Fwebhook+and+add+ZEROSETTLE_WEBHOOK_SECRET.&envLink=https%3A%2F%2Fgithub.com%2Fzerosettle%2Fdocs%2Ftree%2Fimessage-bots%2Fimessage-faq-bot%23setup&demo-title=iMessage+FAQ+bot+with+ZeroSettle&demo-description=Share+hours+and+directions.+Bring+your+own+ZeroSettle+account+and+iMessage+number.) · [Try the demo](https://zerosettle-imessage-faq-bot.vercel.app/) · [Setup and code](https://github.com/zerosettle/docs/tree/imessage-bots/imessage-faq-bot#setup)

## [iMessage booking bot](./imessage-booking-bot)

Send your calendar link when someone wants a time. Customers choose a slot and confirm with your scheduler.

[![Deploy Booking bot with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fzerosettle%2Fdocs%2Ftree%2Fimessage-bots%2Fimessage-booking-bot&project-name=imessage-booking-bot&repository-name=imessage-booking-bot&env=ZEROSETTLE_API_KEY%2CBUSINESS_NAME%2CBOOKING_URL&envDescription=Use+your+ZeroSettle+API+key+and+business+details.+After+deployment%2C+register+%2Fapi%2Fwebhook+and+add+ZEROSETTLE_WEBHOOK_SECRET.&envLink=https%3A%2F%2Fgithub.com%2Fzerosettle%2Fdocs%2Ftree%2Fimessage-bots%2Fimessage-booking-bot%23setup&demo-title=iMessage+booking+bot+with+ZeroSettle&demo-description=Share+your+scheduling+link.+Bring+your+own+ZeroSettle+account+and+iMessage+number.) · [Try the demo](https://zerosettle-imessage-booking-bot.vercel.app/) · [Setup and code](https://github.com/zerosettle/docs/tree/imessage-bots/imessage-booking-bot#setup)

## [iMessage lead qualification bot](./imessage-lead-bot)

Ask how many people need access. Send smaller teams to self-service and larger teams to a sales call.

[![Deploy Lead qualification bot with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fzerosettle%2Fdocs%2Ftree%2Fimessage-bots%2Fimessage-lead-bot&project-name=imessage-lead-bot&repository-name=imessage-lead-bot&env=ZEROSETTLE_API_KEY%2CBUSINESS_NAME%2CSALES_URL%2CSELF_SERVE_URL&envDescription=Use+your+ZeroSettle+API+key+and+business+details.+After+deployment%2C+register+%2Fapi%2Fwebhook+and+add+ZEROSETTLE_WEBHOOK_SECRET.&envLink=https%3A%2F%2Fgithub.com%2Fzerosettle%2Fdocs%2Ftree%2Fimessage-bots%2Fimessage-lead-bot%23setup&demo-title=iMessage+lead+qualification+bot+with+ZeroSettle&demo-description=Route+inquiries+by+team+size.+Bring+your+own+ZeroSettle+account+and+iMessage+number.) · [Try the demo](https://zerosettle-imessage-lead-bot.vercel.app/) · [Setup and code](https://github.com/zerosettle/docs/tree/imessage-bots/imessage-lead-bot#setup)

## Start with your own account

1. [Create or open your ZeroSettle account](https://portal.zerosettle.io/imessage?start=1&utm_source=bot_templates&utm_medium=referral&utm_campaign=imessage_bots). Activate a number, then copy your API key from Settings.
2. Select a template above. Vercel will ask for your API key and business details when you create your project.
3. In ZeroSettle Messaging, choose **You answer**. Save your stable production URL followed by `/api/webhook`. Saving a webhook replaces any existing destination on that line.
4. Add the signing secret shown once to the Vercel production environment as `ZEROSETTLE_WEBHOOK_SECRET` and redeploy.

Only a signed inbound message can trigger a real reply. Each example contains setup instructions and fictional sample messages. Use your own business details. Your API key and signing secret belong only in your Vercel environment variables.

[ZeroSettle iMessage API](https://zerosettle.io/imessage-api/) · [Webhooks](https://portal.zerosettle.io/docs/webhooks-step-by-step) · [Sending messages](https://portal.zerosettle.io/docs/send-a-message)
