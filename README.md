# Beginner Error Translator

A paid x402 service on Stellar. Send a terminal error message and get its meaning and steps to fix it. Answers are in Indonesian, for Indonesian beginners. Price: **$0.01 per call**.

## Why this exists

Terminal error messages are usually in English and hard to read when you are just starting out. This service turns a known error into a short explanation and a list of things to try.

## How a call works

1. The client sends `POST /paid` with `{"error": "..."}`.
2. For a recognized error without payment, the service replies `402 Payment Required` with the payment terms.
3. The client signs the payment and repeats the request.
4. The service returns the answer together with the payment result.

Response shape:

```json
{
  "arti": "what the error means (Indonesian)",
  "langkah": ["first step", "second step"]
}
```

| Status | Meaning | Charged? |
| --- | --- | --- |
| 200 | Explanation returned | Yes |
| 402 | Payment required | No |
| 404 | Error not recognized | No |
| 400 | Invalid input | No |

## Requirements

- Node 22 or newer
- A Stellar address (`G...`) to receive payments

## How to run

1. `npm ci`
2. Set your receiving address in `wasit.config.json`
3. `npm test`
4. `npm start` (the service listens on port 4413)

## Web demo (testnet only)

A small local page with an input box, numbered fix steps and a history of this session's answers.

1. Run `npm start` in one terminal.
2. In a second terminal, set `STELLAR_PRIVATE_KEY` to a **testnet-only** payer key, then run `node demo/web.mjs`.
3. Open http://127.0.0.1:4500

The key is read by the local demo server and is never sent to the browser. The demo only pays testnet USDC, at most $0.01 per call. Never commit a secret key.

## Testing with Wasit

Checked with [Wasit](https://github.com/wasit-labs/wasit) 0.8.0.

| Check | Result |
| --- | --- |
| Unit tests (`npm test`) | 30/30 passed |
| Testnet, X402-01 to X402-11 | Passed ([CI run](https://github.com/rizkymhmd06/penerjemah-error-x402/actions/runs/51588850227)) |
| Mainnet read-only, X402-01 to X402-05 | Passed ([CI run](https://github.com/rizkymhmd06/penerjemah-error-x402/actions/runs/51583143571)) |

Free read-only check:

```
npx -y @wasit-dev/cli@0.8.0 run --read-only --start
```

Full report: [wasit-labs/wasit#123](https://github.com/wasit-labs/wasit/issues/123)

## Limitations

- It only recognizes the errors listed in [`src/daftar-error.mjs`](src/daftar-error.mjs).
- No AI model is used to answer.
- The web demo is for local use on testnet.

## Credits

Built from [wasit-labs/wasit-starter](https://github.com/wasit-labs/wasit-starter) (MIT license), with AI assistance.
