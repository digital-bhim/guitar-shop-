# Nepal Guitar House

A Next.js storefront for browsing instruments, managing a cart and placing cash-on-delivery orders.

## Features

- Product catalog, search, filters and cart
- Checkout with customer and delivery details
- Server-side price validation
- Google Sheets order register with dashboard formatting
- Store and customer order-confirmation emails
- Working contact form with email acknowledgements

## Local setup

Install dependencies and copy the environment template:

```bash
npm install
copy .env.example .env.local
npm run dev
```

Set these values in `.env.local` and in the hosting provider's environment settings:

- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_PRIVATE_KEY`
- `GOOGLE_SHEET_ID`
- `GMAIL_USER`
- `GMAIL_APP_PASSWORD`
- `STORE_EMAIL`

Share the target Google Sheet with `GOOGLE_SERVICE_ACCOUNT_EMAIL` as an Editor. The first successful order creates and formats an `Orders` tab without changing unrelated tabs.

## Validation

```bash
npm run lint
npm run build
```

Credentials belong only in `.env.local` or the deployment environment. Never commit them to Git.
