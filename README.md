# Beginner Error Translator

A paid x402 service on Stellar. Send a terminal error message and get its meaning and fix steps (answers are in Indonesian, for Indonesian beginners). Price: $0.01 per call.

## What it does for an agent
An agent sends `POST /paid` with `{"error": "..."}`. Unknown errors (404) and invalid input (400) are not charged.

## How to run
Requires Node 22+.

1. `npm ci`
2. Set your receiving address (G...) in `wasit.config.json`
3. `npm test`
4. `npm start`
5. Free check: `npx -y @wasit-dev/cli@0.8.0 run --read-only --start`

## Limitations
It only recognizes the errors listed in `src/daftar-error.mjs`. No AI model is used.

Built from wasit-labs/wasit-starter (MIT license), with AI assistance.
