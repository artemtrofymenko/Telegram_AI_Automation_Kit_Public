# Telegram AI Automation Kit

Turn a Telegram-style message into a support request, review the suggested reply, and track the follow-up in a dashboard.

> My order hasn't arrived and I was charged twice!

With the default rules, the phrase **charged twice** routes this message to **Billing** with **High** priority. The suggested reply asks for an order reference and reminds the customer to leave out card details.

[Open the hosted demo](https://telegram-ai-automation-bot-kit.netlify.app/) · [Run locally](#run-locally) · [Contribute](CONTRIBUTING.md)

The hosted site may still show an earlier release. The walkthrough below starts on **Overview** with a **Billing** example.

## Try one request

1. On **Overview**, select **Billing** and then **Try this message**.
2. In **Simulator**, check the matched rule and suggested reply. Select **Add to dashboard**.
3. Open **REQ-012** in **Dashboard**. This is the first new request in a fresh tab. Set its status to **In progress**.
4. Type a fictional handoff note under **Internal notes**, select **Save notes**, then close the request.
5. In **Activity log**, search for `REQ-012`. You should see three events, newest first. The log records the note edit, status change, and request creation. It omits the message and note text.

Switch between **Day** and **Night** in the top bar. Your draft, filters and requests stay in place. Reloading returns the demo to Day.

Use **Menu** on small screens. To try a different path, pick a message in **Use cases** or a pricing question in **Sample packages**. Both open an editable draft in the simulator.

## Demo limits

- The app uses English keyword rules and reply templates. The first matching rule wins. Unmatched messages stay unassigned for human review.
- No Telegram bot, AI provider, or shared database is connected. **Copy reply** puts text on your clipboard if permission is available. You can also copy it manually. The app never sends a reply.
- Use fictional details only. Changes stay in memory in this tab. Reloading restores the 11 sample requests, their initial activity, and the default settings.
- **Settings** controls routing and priority for new simulations. **Restore defaults** resets those two switches and leaves existing requests intact.

## Run locally

Use Node.js 24 and npm. The demo needs no credentials or `.env` file.

```sh
git clone https://github.com/artemtrofymenko/Telegram_AI_Automation_Kit_Public.git
cd Telegram_AI_Automation_Kit_Public
```

To review a pull request, switch to its branch first. Run the tests from the repository root without installing dependencies.

```sh
node --test scripts/*.test.mjs
```

To start the app, use the reviewed `package-lock.json` unchanged. Follow the [48-hour dependency policy](SECURITY.md#dependency-safety) before installing packages.

```sh
npm ci --ignore-scripts
npm run dev
```

Open the local URL printed by Vite. Run `npm test` to repeat the tests or `npm run check` to run tests, type checking, linting, and a production build in order. Use `npm run preview` to inspect the built app.

## Adapt the kit

The frontend uses React, TypeScript, Vite, and Tailwind CSS.

| To change | Start here |
| --- | --- |
| Routing rules, priority and replies | [triage.ts](src/core/triage.ts) |
| Requests, status changes, notes and activity | [workspace.ts](src/core/workspace.ts) |
| Search, sorting and status counts | [inbox.ts](src/core/inbox.ts) |
| Sample requests, messages and prices | [mockData.ts](src/data/mockData.ts) |

For static hosting, run `npm run build` and publish only `dist/`. For a live integration, see **Automation flow** in the demo. Handle incoming updates, credentials, storage, and outbound replies on a separate backend. Keep secrets out of the frontend bundle and follow the [security policy](SECURITY.md) for private reporting and credential rotation.

[MIT license](LICENSE)
