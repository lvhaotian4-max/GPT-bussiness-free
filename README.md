# GPT Business Free

[中文文档](README_ZH.md) | **English**

A lightweight browser DevTools console script for generating a **ChatGPT Business (Team) first-month-free** (`team-1-month-free`) checkout session link on `chatgpt.com`.

> [!NOTE]
> This script **only creates an unpaid checkout session** using your currently logged-in `chatgpt.com` session. Nothing is charged or subscribed until you manually complete payment on the checkout page.

## Preview

![Checkout Preview](assets/preview.png)

## Features

- **Automatic Auth & Region Detection**: Reads your active `/api/auth/session` token and `/backend-api/me` profile to match your account country and currency automatically.
- **Eligibility Preflight Check**: Verifies whether your account is eligible for the `team-1-month-free` promo before creating a checkout session.
- **Shareable Hosted Link or In-App Checkout**: Supports both `hosted` (`pay.openai.com` long link) and `custom` (in-app `/checkout` page) UI modes.
- **Clipboard Copy & Auto Redirect**: Automatically copies the generated checkout link to your clipboard and opens the checkout page.

## Usage

1. Open [chatgpt.com](https://chatgpt.com) in your browser and make sure you are signed in.
2. Open Browser DevTools (`F12` or `Ctrl+Shift+I` / `Cmd+Option+I`) and switch to the **Console** tab (ensure the context is the **top** frame, not an iframe).
3. Copy the entire contents of [`script.js`](script.js), paste it into the console, and press `Enter`.
   - If your browser blocks pasting into DevTools for the first time, type `allow pasting` and press `Enter`, then paste again.
4. Wait a moment for the script to print the session summary table and `LINK:` in the console. If `openCheckout` is `true`, the page will redirect to the checkout page showing **Total due today: $0.00** (or equivalent in your local currency).

> [!IMPORTANT]
> Creating a new checkout session immediately expires any previous session. Run the script once and complete or use the generated link right away.

## Configuration

You can customize the `CONFIG` object at the top of [`script.js`](script.js) before running:

| Option | Default | Description |
| --- | --- | --- |
| `seats` | `5` | Number of seats (minimum `2`). |
| `interval` | `'month'` | Billing interval: `'month'` or `'year'`. |
| `promo` | `'team-1-month-free'` | Promo campaign ID. |
| `currency` | `null` | `null` infers currency from your account country; or specify a code like `'USD'`, `'JPY'`, `'EUR'`. |
| `uiMode` | `'hosted'` | `'hosted'` for a shareable `pay.openai.com` link, or `'custom'` for the in-app `/checkout` page. |
| `copyLink` | `true` | Whether to copy the generated link to the clipboard. |
| `openCheckout` | `true` | Whether to navigate to the checkout URL automatically. |

## Disclaimer

- This project is for educational and personal testing purposes only.
- Promo eligibility is determined by OpenAI's backend (`/backend-api/promo_campaign/check_coupon`) and may vary by account, region, or campaign availability.
- After the first free month, standard per-seat pricing applies unless you cancel before renewal.

## License

[MIT](LICENSE)
