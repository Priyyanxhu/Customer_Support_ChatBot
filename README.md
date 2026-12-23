# OmniFlow AI - Customer Support Email Automation

OmniFlow is a customer-support workspace with an email automation pipeline:

1. **Read** unseen inbound mail from Gmail/Google Workspace over IMAP.
2. **Classify** intent, extract entities (invoice, order, PO, ticket, amounts), score sentiment, and assign department/queue/urgency/SLA.
3. **Draft** a context-aware reply from intent playbooks (optionally refined by an LLM).
4. **Send** through Gmail SMTP when safety checks pass, or store a draft/manual reply.
5. **Track** processed emails, activity, stats, and outbound mail in local runtime storage.

## Requirements

- Node.js 20+ (tested on Node 24)
- A Gmail or Google Workspace account for live sending/receiving
- Google 2-Step Verification enabled on that account (required for App Passwords)

## Setup

Install dependencies:

```powershell
npm install
```

Copy `.env.example` to `.env` and fill in your values:

```powershell
Copy-Item .env.example .env
```

### Gmail / Google Workspace configuration

1. Enable **2-Step Verification** on the Google account.
2. Create an **App Password** at <https://myaccount.google.com/apppasswords> (name it e.g. `OmniFlow`).
3. Put the 16-character App Password in both `SMTP_PASS` and `IMAP_PASS`.
4. Set the same mailbox address in `SMTP_USER` and `IMAP_USER`:

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-account@gmail.com
SMTP_PASS=your-16-char-app-password
SMTP_FROM=Your Business Support <your-account@gmail.com>

IMAP_HOST=imap.gmail.com
IMAP_PORT=993
IMAP_SECURE=true
IMAP_USER=your-account@gmail.com
IMAP_PASS=your-16-char-app-password

EMAIL_POLL_ENABLED=true
EMAIL_POLL_INTERVAL_MS=30000
DRY_RUN=false
AUTO_SEND=true
```

> For Google Workspace domains, the admin may need to allow less-secure app access / IMAP for the account. Use a dedicated support mailbox rather than a personal account.

### Dry-run first (recommended)

Before sending real replies, validate the pipeline locally:

```dotenv
DRY_RUN=true
EMAIL_POLL_ENABLED=false
```

In dry-run mode, generated replies are written to `data/runtime/outbox.jsonl` instead of being sent. The dashboard can still classify emails, generate drafts, and simulate manual send.

To fetch and process the inbox once in dry-run mode:

```powershell
npm run poll
```

Inspect what would be sent in `data/runtime/outbox.jsonl` and `data/runtime/store.json`.

### Go live

1. Confirm the account can send via SMTP with the App Password (test through the dashboard or `POST /api/mail/test`).
2. Set `DRY_RUN=false`, `AUTO_SEND=true`, and `EMAIL_POLL_ENABLED=true` in `.env`.
3. Restart the server:

```powershell
npm start
```

Open <http://localhost:8000>, go to the **Customer Email** workspace, and click **Sync Gmail / Inbox**. New unseen emails will be fetched, processed, and auto-replied according to the safety policy. The background poller also runs every `EMAIL_POLL_INTERVAL_MS` (default 30s) while the server is up.

> Leave the server process running for polling to continue. On Windows, run `npm start` in a terminal or use a process manager such as PM2 / Task Scheduler / NSSM.

## Safety policy

Auto-send is intentionally conservative:

- Duplicate messages are skipped by `messageId`.
- Auto-generated, bulk, list, system, self-addressed, `no-reply`, and `postmaster` messages are skipped or blocked from auto-send.
- Auto-send requires intent confidence >= `AUTO_SEND_MIN_CONFIDENCE` (default `0.35`).
- At most `MAX_AUTO_REPLIES_PER_SENDER_PER_DAY` (default `3`) auto-replies per sender per 24 hours.
- Intents in `HUMAN_REVIEW_INTENTS` are stored as drafts for manual approval.
- Manual replies can be sent from the dashboard after editing the draft.
- Every reply includes a generated ticket ID (`EML-1001`, ...).

To stop auto-sending for a specific intent type, set e.g.:

```dotenv
HUMAN_REVIEW_INTENTS=compliance_request,partnership
```

## Machine learning model

The intent classifier is a custom TF-IDF + multinomial softmax regression model trained in pure Node.js (no Python required).

- Training data: `ml/training_data.json` (intents, playbooks, examples)
- Trained artifact: `models/email-model.json`
- Supported intents: `billing_dispute`, `technical_outage`, `sales_demo`, `compliance_request`, `account_escalation`, `feedback_positive`, `order_tracking`, `returns_refunds`, `account_access`, `product_inquiry`, `invoice_payment`, `partnership`, `general_support`, `unsubscribe`

Retrain after editing `ml/training_data.json`:

```powershell
npm run train
```

Or click **Train Model** in the dashboard (protected by `ADMIN_TOKEN` when configured).

Current model metrics (227 examples, 14 intents): ~97.6% held-out accuracy / macro F1.

## Optional LLM refinement

Templates are always used as a fallback. To refine drafts with an LLM, set:

```dotenv
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

Supported providers: `openai`, `gemini`, `ollama`. With `LLM_PROVIDER=ollama`, no API key is needed if Ollama is running locally. Set `LLM_REQUIRED=false` so template replies still work if the provider fails.

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Server, model, mail, and poller status |
| GET | `/api/model` | Trained model metadata and metrics |
| POST | `/api/train` | Retrain model from `ml/training_data.json` |
| GET | `/api/emails` | List processed emails |
| GET | `/api/emails/:id` | Fetch a single email record |
| POST | `/api/emails/classify` | Preview classification and draft without storing |
| POST | `/api/emails/process` | Store and process an inbound email |
| POST | `/api/emails/:id/send` | Send or update a manual reply |
| POST | `/api/emails/:id/reclassify` | Re-run intent/sentiment/draft |
| POST | `/api/inbound` | Webhook for external inbound email payloads |
| POST | `/api/mail/sync` | Poll IMAP once |
| POST | `/api/mail/test` | Verify SMTP/IMAP connectivity |
| GET/PUT | `/api/settings` | Runtime automation settings |
| GET | `/api/stats` | Processing statistics |
| GET | `/api/outbox` | Recent outbound messages |
| GET | `/api/activity` | Recent activity log |

If `ADMIN_TOKEN` is set, admin endpoints (`/api/train`, settings updates, `/api/mail/test`) require an `Authorization: Bearer <token>` header. If `WEBHOOK_SECRET` is set, `/api/inbound` requires `x-webhook-secret` or `?secret=`.

## Testing

```powershell
npm test
```

Tests use an isolated temporary runtime directory and `DRY_RUN=true`; they do not send real email.

## Project layout

```text
server.js                 Express entrypoint + poller startup
lib/config.js             .env and runtime configuration
lib/text.js               Tokenization, address parsing, quoted-text stripping
lib/trainer.js            TF-IDF softmax regression trainer
lib/classifier.js         Intent prediction, entities, sentiment
lib/drafter.js            Template + optional LLM reply drafting
lib/mailer.js             SMTP sending / dry-run outbox
lib/inbox.js              IMAP polling via imapflow + mailparser
lib/processor.js          Inbound processing and auto-send policy
lib/poller.js             Periodic poller lifecycle
lib/store.js              JSON runtime storage
lib/app.js                Express API and static allowlist
scripts/train.js          CLI trainer
scripts/poll-once.js      CLI single inbox poll
ml/training_data.json     Labeled examples and reply playbooks
models/email-model.json   Trained model artifact
tests/                    Node test suite
index.html, css/, js/     Dashboard frontend
```

## Troubleshooting

- **`Invalid login` / `EAUTH` from Gmail**: Use an App Password, not the account password. Confirm 2-Step Verification is enabled and the app password is copied without spaces.
- **No new emails fetched**: The poller reads unseen messages. Check `IMAP_USER`, `IMAP_PASS`, `IMAP_MAILBOX`, and whether messages are already marked read. In Gmail, verify IMAP access is enabled in Settings > Forwarding and POP/IMAP.
- **Replies not sending automatically**: Check `DRY_RUN=false`, `AUTO_SEND=true`, `AUTO_SEND_MIN_CONFIDENCE`, `HUMAN_REVIEW_INTENTS`, sender rate limits, and whether the sender is a `no-reply`/system address. Review `data/runtime/store.json` for `status` and `statusReason`.
- **Gmail marks auto-replies as spam**: Warm the mailbox, keep replies relevant and non-promotional, avoid sending to large lists, and respect unsubscribe requests.
- **Port already in use**: Set `PORT=8001` in `.env` or stop the process using port 8000.
- **Vercel deployment**: Vercel serverless cannot run a continuous background poller. For live Gmail automation, host `server.js` on a long-running host (VPS, Render, Railway, Fly.io) and use `POST /api/inbound` or the manual **Sync** button where a poller cannot run.
