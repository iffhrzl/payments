# BorneoLink

**Pay with or without signal.** A clickable prototype of a payment app for Sabah and Sarawak, where market stalls, river boats and kampung shops often have no mobile signal.

**Try it:** https://iffhrzl.github.io/payments

**Case study:** https://iffahrezali.framer.website

BorneoLink started at Make-a-thon FofKL 2026 as a 15-minute prototype. I then took it through research, low-fidelity wireframes, flows, a design system and high-fidelity screens in Figma, and rebuilt this prototype to match them.

> This is a design prototype, not a real payment app. No real money moves, and the Terms and Privacy pages are sample wording.

## The idea

People keep a small **no-internet pocket** on their phone: up to RM250, set aside from their online balance. They can then pay a seller by tapping phones or scanning a code, even with no signal. Both phones save a signed receipt, and the payment syncs by itself when either phone gets signal. The money is held for the seller from the moment the buyer pays, so a payment never expires.

## What you can try

| Area | What is in it |
| --- | --- |
| Sign in and sign up | Log in, sign up with a 6-digit code (checked as soon as the last digit is typed), password rules, MyKad photo, selfie, check your details, forgot password |
| Home | Total balance, the no-internet pocket, offers, recent payments, pocket low or paused warnings |
| Top up | Fill the pocket from the online balance; top up the online balance by online banking (choose a bank) or cash at an agent (QR and 6-digit code) |
| Pay | Scan a code or tap phones, enter the amount, pay with no internet; pay with internet and a PIN; show my code |
| Activity | Waiting and History tabs, grouped by day, a date filter with a custom range, payment details with a progress timeline |
| Seller | Set up a seller account, receive with a one-time code or a fixed shop code, pop-down notification when paid, payout |
| Profile | No-internet pocket settings, notification settings, language, privacy and security (password, phone number, PIN, fingerprint, delete account with a 30-day window), help and support with request tracking |
| Edge cases | Over the RM50 limit, not enough in the pocket, phones did not connect, expired or unreadable code, only some payments synced, waiting more than 4 days |

Every screen is in **English, Bahasa Melayu and Simplified Chinese (中文)**. Switch with the language button on Log in, in Profile > Language, or in the demo panel.

## Demo panel

The panel beside the phone (or the **Demo** button on small screens) lets you jump to any part of the app and set up a situation:

- Internet on or off
- Pocket normal, low or paused
- What the next scan or tap does (works, expired, can't read, fails)
- Whether syncing succeeds when you go back online
- How a buyer pays the seller
- Replay the loading placeholders, or start over

Some handy codes: the 6-digit SMS code is `123456`, and so is the current PIN when changing it. Any password works.

## Run it locally

You need Node.js 22 and pnpm 10.

```bash
pnpm install
pnpm dev
```

Then open the address it prints. `pnpm build` makes a production build in `dist/`.

## How it is built

- React 19, TypeScript and Vite
- Tailwind CSS v4 for global styles, with design tokens as CSS variables that match the Figma variables
- No backend: all data lives in memory and resets when you reload

```
src/
  App.tsx            screens, navigation and the demo panel
  store.tsx          app state, sample payments and helpers
  strings.ts         every piece of text, in English and Bahasa Melayu
  strings.zh.ts      the same text in Simplified Chinese
  ui.tsx             shared components (buttons, fields, tabs, timeline, sheets…)
  icons.tsx          icon paths from the Figma design system
  layout.tsx         the phone screen shell
  screens/
    account.tsx      sign in, sign up, profile, support, terms
    buyer.tsx        home, top up, pay, activity
    seller.tsx       seller set-up, receive, payout
    settings.tsx     profile settings and delete account
public/img/          logo, onboarding and offer images
```

### Bank logos

The bank list in online banking shows each bank's colours as a placeholder. To show a real logo, add a square PNG at `public/img/banks/<id>.png`, where `<id>` is one of `maybank`, `cimb`, `publicbank`, `rhb`, `hongleong`, `bankislam`, `bsn` or `ambank`.

## Deploying

Every push to `main` builds the site and publishes it to GitHub Pages.

---

Designed by [Iffah Rezali](https://iffahrezali.framer.website).
