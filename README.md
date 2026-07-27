# eBay Listing Form (Next.js)

A Next.js/React rebuild of the eBay listing form, wired to submit into the
"eBay Automation" n8n workflow.

## How it's wired to n8n

The workflow's entry point is a **Form Trigger** node ("📦 Scan Item"), which
reads fields by their exact label text. This form's field `name` attributes
match those labels exactly:

| Form field         | n8n field name                |
|---------------------|-------------------------------|
| Product photo       | `Item Photo`                  |
| Your name            | `Your Name`                   |
| Your email           | `Your Email`                  |
| Item condition       | `Item Condition`              |
| Item weight (lbs)    | `Item Weight (lbs)`           |
| Delivery             | `Shipping or Local Pickup?` (values: `Ship` / `Local Pickup`) |
| Description          | not read by the workflow — for your own notes only |

**Do not rename these** unless the workflow's field labels change too, or the
downstream `Prepare Data` code node won't be able to find the values.

## Submission path

The browser form does **not** POST directly to n8n. It posts to this app's
own API route:

```
Browser → POST /api/submit-listing → (server) → POST to n8n Form Trigger URL
```

This keeps the n8n URL out of the browser entirely — it's only ever used
server-side, in `app/api/submit-listing/route.ts`.

## Setup

```bash
npm install
cp .env.local.example .env.local
```

Then open `.env.local` and set:

```
N8N_FORM_URL=https://<your-n8n-domain>/form/e7312cda-4bb7-4328-b50c-afb7b88c29fb
```

(Get the full domain from Luthando or from the node itself in the n8n editor.)

Run locally:

```bash
npm run dev
```

Visit http://localhost:3000

## Testing

1. Confirm `N8N_FORM_URL` is set correctly in `.env.local`.
2. Restart `npm run dev` after any `.env.local` change (Next.js only reads it on startup).
3. Submit the form with real test data.
4. Check the n8n **Executions** tab — a new execution should appear, and the
   `⚙️ Prepare Data` node's output should show real values instead of `undefined`.
5. Check your email for the listing approval request to confirm the full chain.

## Deploying

Any platform that supports Next.js API routes works (Vercel is the simplest).
Set `N8N_FORM_URL` as an environment variable in your deployment platform's
settings — do not commit `.env.local` to version control.
