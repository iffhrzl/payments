# BorneoLink

**Pay with or without signal.** A clickable prototype of a payment app for Sabah and Sarawak, where market stalls, river boats and kampung shops often have no mobile signal.

**Try it:** https://iffhrzl.github.io/payments

**Case study:** [https://iffahrezali.framer.website](https://iffahrezali.framer.website/works/borneolink-payments-that-work-without-signal)

BorneoLink started at Make-a-thon FofKL 2026 as a 15-minute prototype. I then took it through research, low-fidelity wireframes, flows, a design system and high-fidelity screens in Figma, and rebuilt this prototype to match them.

> This is a design prototype, not a real payment app. No real money moves, and the Terms and Privacy pages are sample wording.

## The idea

People keep a small **no-internet pocket** on their phone: up to RM250, set aside from their online balance. They can then pay a seller by tapping phones or scanning a code, even with no signal. Both phones save a signed receipt, and the payment syncs by itself when either phone gets signal. The money is held for the seller from the moment the buyer pays, so a payment never expires.

## What you can try

| Area | What is in it |
| --- | --- |
| Onboarding | Splash, then three pocket intro screens you can swipe |
| Sign in and sign up | Log in, sign up with a 6-digit code (checked as soon as the last digit is typed), password rules, MyKad photo, selfie, check your details, forgot password |
| Home | Total balance, an online/no-internet dot on your avatar, the no-internet pocket, offers with their own details page, recent payments, pocket low or paused warnings |
| Top up | Fill the pocket from the online balance; top up the online balance by online banking (open the list and tick a bank) or cash at an agent (pick a nearby agent or search, then a QR and 6-digit code); top-up details with a pop-down notification |
| Festive money | From Services on Home: pick a Hari Raya, Chinese New Year, Gawai, Kaamatan, Deepavali or Christmas envelope, an amount, who to send to and a message, then confirm with the PIN. Needs internet and comes from the online balance. The person receiving it gets a notification and finds it at the top of Activity. They have 48 hours to tap the envelope open, which puts the money in their online balance; after that it goes back to the sender |
| Transport fares | From Services on Home: pick express boat, river taxi or rural bus, a route and how many passengers, then pay the conductor by tapping phones or scanning (no internet, from the pocket, up to RM50) or from the online balance. You get a digital ticket with a code to show when boarding; it is also under Payment details. Fares are samples |
| Across the border | From Services on Home. Indonesia: DuitNow QR works with Indonesia’s QRIS, so you scan a QRIS code (e.g. in Kalimantan), see the price in rupiah and in ringgit at the rate, and pay from the online balance with your PIN. Brunei: not linked yet, so it says to use cash, with a price checker from B$ to RM. Rates are samples; needs internet |
| BorneoLink Points | 1 point for every RM1 paid (stalls, online, fares, across the border). No-internet payments earn once they sync. Spend points on seller vouchers, fare vouchers, cashback (100 points = RM1) or part of an online payment. Vouchers are claimed online and then work with no internet; sellers scan them from the shop code. Points expire at the end of the 6th month, oldest first; a refund takes its points back and can take the balance below zero. Rewards are samples |
| Auto top-up | Top up the online balance on a schedule or when it runs low, approved once in the bank’s app; pause, edit or turn off; what happens when the bank declines. The pocket can also refill itself from the online balance when the phone gets signal |
| Pay | Scan a code or tap phones, enter the amount, pay with no internet; pay with internet and a PIN (a wrong PIN shakes, shows an error and clears); show my code |
| Activity | Waiting and History tabs, grouped by day, a date filter with a custom range, payment details with a progress timeline and the bank or agent used |
| Seller | Set up a seller account, receive with a one-time code or a fixed shop code, pop-down notification when paid, payout |
| Shop code and today’s sales | Receive > Buyer enters it shows the shop code with today’s sales listed live underneath, a pop-down notification for each payment, cash sales added by hand, and a summary of the day. Works with no internet; offline sales show as waiting to sync |
| Profile | No-internet pocket settings (with auto-refill), auto top-up, notification settings, language, privacy and security (password, phone number, PIN, fingerprint, delete account with a 30-day window), help and support with request tracking |
| Edge cases | Over the RM50 limit, not enough in the pocket, phones did not connect, expired or unreadable code, only some payments synced, waiting more than 4 days |

Every screen is in **English, Bahasa Melayu and Simplified Chinese (中文)**. Switch with the language button on Log in, in Profile > Language, or in the demo panel.

## Demo panel

The panel beside the phone (or the **Demo** button on small screens) lets you jump to any part of the app and set up a situation:

- Internet on or off
- Pocket normal, low or paused
- What the next scan or tap does (works, expired, can't read, fails)
- Whether syncing succeeds when you go back online
- How a buyer pays the seller
- Whether auto top-up works or the bank declines, and a button to run one now
- Receive festive money, and skip 48 hours to see unopened festive money go back to the sender
- Replay the loading placeholders, or start over
- Phone border on or off (on larger screens)

The panel also lists the codes for this demo: the 6-digit SMS code is `123456`, and so is the payment PIN (also the current PIN when changing it). Any password works.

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
  points.ts          points logic: earn, spend oldest first, refunds, sync
  strings.zh.ts      the same text in Simplified Chinese
  ui.tsx             shared components (buttons, fields, tabs, timeline, sheets…)
  icons.tsx          icon paths from the Figma design system
  layout.tsx         the phone screen shell
  screens/
    account.tsx      sign in, sign up, profile, support, terms
    buyer.tsx        home, top up, pay, activity, offers
    auto.tsx         auto top-up and pocket auto-refill
    seller.tsx       seller set-up, receive, payout
    points.tsx       BorneoLink Points: hub, rewards, vouchers, help, seller voucher scan
    border.tsx       across the border: QRIS in Indonesia, Brunei price checker
    fares.tsx        transport fares: routes, pay, ticket
    festive.tsx      festive money: envelopes, send, open
    market.tsx       today’s sales list, cash sales and the day’s summary
    settings.tsx     profile settings and delete account
public/img/          logo, onboarding, offer images and bank logos
```

### Bank logos

Each bank in the online banking list shows its logo from `public/img/banks/<id>.png`, where `<id>` is one of `maybank`, `cimb`, `publicbank`, `rhb`, `hongleong`, `bankislam`, `bsn` or `ambank`. If a file is missing, the app shows a tile in the bank's colours instead.

## Deploying

Every push to `main` builds the site and publishes it to GitHub Pages.

---

Designed by [Iffah Rezali](https://iffahrezali.framer.website).
