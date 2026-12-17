import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import Onboarding, { onboardingLabels } from "./Onboarding"
import type { KycMode } from "./Onboarding"

type Language = "ms" | "en"
type Screen =
  | "home"
  | "topup"
  | "method"
  | "tap"
  | "tapfail"
  | "qr"
  | "qrexpired"
  | "scan"
  | "scanfail"
  | "limit"
  | "lowbalance"
  | "paid"
  | "received"
  | "pending"
  | "sync"
  | "syncfail"
  | "expired"
  | "merchant"
  | "receive"
  | "profile"
  | "payout"
  | "help"
type Role = "buyer" | "merchant"
type SyncMode = "ok" | "fail" | "expired"
// what the seller's code is when the buyer scans it (the prototype has no real camera)
type ScanSource = "timed" | "static" | "expired" | "invalid"
type IconName =
  | "alert"
  | "arrow"
  | "back"
  | "boat"
  | "cash"
  | "check"
  | "chevron"
  | "close"
  | "globe"
  | "help"
  | "home"
  | "merchant"
  | "nfc"
  | "pending"
  | "plus"
  | "qr"
  | "receipt"
  | "retry"
  | "shield"
  | "signal"
  | "voice"
  | "wallet"
  | "user"

/* Names live here so they are easy to swap.
   Awang / Dayang are common Sarawak Malay titles for men / women. */
const BUYER = "Dayang Salmah"
const NEIGHBOUR = "Awang Rahim"
const STALL = "Tamu Segar"
const BOAT = "Bot Ekspres Kapit"
const SELLER_SIDE = [BUYER, "Dayang Fatimah", "Awang Jali"]

const TOTAL_BALANCE = 1248.6
const OFFLINE_LIMIT = 50
const SELL_CODE_SECONDS = 120
const POCKET_MAX = 250
const SCAN_AMOUNT = 18
const SCAN_REF = "#BL-9101"

const ms = {
  code: "BM",
  language: "Bahasa Melayu",
  chooseLanguage: "Pilih bahasa",
  comingSoon: "Akan datang",
  back: "Kembali",
  online: "Ada internet",
  offline: "Tiada internet",

  navHome: "Utama",
  navPending: "Aktiviti",
  navTopUp: "Tambah",
  navPayout: "Pindah",
  navProfile: "Profil",
  accountSeller: "Akaun peniaga",
  toSeller: "Tukar ke akaun peniaga",
  toSellerHint: "Terima bayaran untuk " + STALL,
  toBuyer: "Tukar ke akaun pembeli",
  toBuyerHint: "Bayar dan lihat baki anda",
  profileLanguage: "Bahasa",
  profileHelp: "Bantuan",
  profileHelpHint: "Telefon hilang atau masalah bayaran",
  navMerchant: "Peniaga",
  logout: "Log keluar",
  logoutHint: "Anda perlu log masuk semula",
  amountRequired: "Masukkan jumlah melebihi RM0.00 untuk bayar.",
  amountPlaceholder: "0.00",
  payoutBtn: "Pindah ke baki saya",
  payoutTitle: "Pindah",
  payoutIntro:
    "Pindahkan wang jualan yang sudah disahkan ke baki peribadi anda. Wang yang masih menunggu belum boleh dipindah.",
  payoutAvail: "Boleh dipindah",
  payoutWaiting: "Masih menunggu pengesahan",
  payoutNeedNet: "Anda perlu internet untuk pindah wang. Sambung internet, kemudian kembali ke skrin ini.",
  payoutConfirm: "Pindah RM{a}",
  payoutDone: "Wang sudah dipindah",
  payoutDoneText: "RM{a} sudah masuk ke baki peribadi anda.",
  payoutNone: "Belum ada wang yang boleh dipindah. Jualan boleh dipindah selepas pembeli sambung internet dan bayaran disahkan.",
  roleBuyer: "Pembeli",
  roleSeller: "Peniaga",
  receiveTitle: "Terima",
  receiveBtn: "Terima bayaran",
  receiveAmountLabel: "Jumlah untuk dikutip",
  receiveQrHeading: "Kod QR " + STALL,
  receiveWaiting: "Menunggu pembeli…",
  receiveModeAmount: "Saya masukkan jumlah",
  receiveModeStatic: "Pembeli masukkan jumlah",
  receiveAmountHint:
    "Masukkan jumlah, kemudian jana kod. Pembeli imbas kod dan jumlah sudah tertera.",
  receiveStaticHint:
    "Pembeli imbas kod ini, kemudian masukkan jumlah sendiri. Semak jumlah di skrin anda sebelum beri barang.",
  receiveStaticNote: "Kod ini tiada tarikh tamat.",
  receiveAmountRequired: "Masukkan jumlah melebihi RM0.00 untuk jana kod.",
  receiveOverNote: "Pembeli yang tiada internet boleh bayar sehingga RM50.00 setiap kali. Jika lebih, pembeli perlu ada internet atau bayar bakinya dengan tunai.",
  receiveGenerate: "Jana kod",
  receiveRef: "Rujukan",
  receiveValid: "Kod sah selama {t}",
  receiveOneUse: "Kod ini hanya boleh dibayar sekali.",
  receiveChange: "Tukar jumlah",
  receiveExpiredTitle: "Kod sudah tamat tempoh",
  receiveExpiredText:
    "Pembeli tidak boleh bayar dengan kod ini lagi dan tiada wang dipotong. Jana kod baharu untuk jumlah yang sama.",
  receiveNewCode: "Jana kod baharu",
  statusOffline: "Tiada internet",
  statusOfflineHint: "Sambung ke internet untuk sahkan bayaran.",
  statusOnline: "Ada internet",
  statusOnlineHint: "Anda boleh sahkan bayaran sekarang.",
  confirmNow: "Sahkan sekarang",
  pendingIntroSeller: "Wang ini akan masuk selepas bayaran disahkan. Pembeli perlu sambung ke internet dalam 4 hari.",
  demoReceived: "Peniaga: bayaran diterima",
  demoSellExpired: "Peniaga: kod tamat tempoh",
  demoInternet: "Internet",
  demoOn: "Hidup",
  demoOff: "Mati",
  navHelp: "Bantuan",

  greeting: "Hai",
  totalBalance: "Jumlah baki anda",
  withInternet: "Guna bila ada internet",
  inPocket: "Dalam poket tanpa internet",
  pocketNote: "RM{p} diasingkan untuk bayaran tanpa internet. Wang ini masih milik anda.",
  offlinePocket: "Poket tanpa internet",
  readyAnywhere: "Sedia guna",
  topUp: "Tambah",
  pay: "Bayar",
  receive: "Terima",
  safetyTitle: "Had untuk keselamatan anda",
  pocketMax: "baki poket paling banyak",
  paymentMax: "setiap bayaran paling banyak",
  syncDays: "hari untuk sambung internet",
  recent: "Bayaran terkini",
  view: "Lihat",
  pendingCount: "{n} bayaran menunggu internet",
  pendingAmount: "RM{a} akan disahkan bila anda ada internet",
  allSettled: "Semua bayaran sudah disahkan",
  allSettledText: "Tiada bayaran yang menunggu.",
  borderRate: "≈ Rp 277,600",
  rateDate: "Kadar dikemas kini 18 Jun 2025",
  pausedBanner:
    "Bayaran tanpa internet dihentikan buat sementara. Hubungi bantuan.",
  pausedShort: "Dihentikan",

  topUpTitle: "Tambah baki poket",
  topUpIntro:
    "Tambah baki bila anda ada internet. Selepas itu anda boleh bayar walaupun tiada internet.",
  connectedRequired: "Anda perlu internet untuk tambah baki.",
  connectedReady: "Ada internet. Anda boleh tambah baki.",
  pocketUsage: "RM{b} daripada RM250.00 digunakan",
  chooseAmount: "Pilih jumlah",
  pocketAfter: "Baki selepas tambah",
  simulateOnline: "Demo: hidupkan internet",
  topUpButton: "Tambah",
  topUpSuccess: "Baki sudah ditambah",
  done: "Selesai",

  chooseMethod: "Bayar",
  chooseMethodIntro:
    "Imbas kod peniaga, atau pilih jumlah dan tap telefon. Anda tidak perlukan internet.",
  orTap: "Atau tap telefon",
  amountLabel: "Jumlah bayaran",
  limitNote: "Paling banyak RM50.00 setiap kali",
  tapPhones: "Tap telefon",
  tapRecommended: "Paling mudah. Sentuhkan dua telefon.",
  scanQr: "Imbas kod peniaga",
  qrFallback: "Peniaga tetapkan jumlah, atau anda taip sendiri.",
  noPin: "Tiada PIN diperlukan",
  confirmOnly: "Anda hanya sahkan jumlah bayaran.",

  tapTitle: "Tap telefon",
  tapInstruction: "Letakkan belakang telefon anda pada telefon peniaga.",
  holdStill: "Jangan alihkan telefon",
  amountToPay: "Jumlah bayaran",
  toMerchant: "kepada " + STALL,
  voiceLabel: "Dengar jumlah",
  voiceText: "Bayar {a} ringgit kepada " + STALL,
  confirmPay: "Sahkan bayaran RM{a}",
  tapDemo: "Demo: telefon tidak dikesan",
  attempt: "Percubaan {n}",

  qrTitle: "Bayar dengan kod QR",
  qrStep1: "Imbas",
  qrStep2: "Sahkan",
  qrStep3: "Resit",
  qrReceiptHeading: "Tunjuk resit ini kepada peniaga",
  merchantQr: "Kod peniaga",
  receiptQr: "Kod resit anda",
  confirmQr: "Sahkan RM{a}",
  completeQr: "Peniaga sudah imbas",
  signedReceipt: "Resit ini bertanda tangan digital dan tidak boleh diubah.",
  qrValid: "Kod sah selama {t}",
  qrDemo: "Demo: kod tamat tempoh",

  paid: "Bayaran berjaya",
  paidMessage: "Akan disahkan bila ada internet",
  paidLikeCash: "Resit disimpan di telefon anda dan telefon peniaga.",
  receiptNumber: "Resit #BL-8241",
  showMerchant: "Lihat skrin peniaga",
  goPending: "Lihat bayaran menunggu",

  received: "Bayaran diterima",
  receivedMessage: "Anda terima RM{a} daripada {name}",
  pendingUntilSync: "Wang masuk selepas bayaran disahkan",
  merchantReceipt: "Resit sudah disimpan",
  merchantSummary: "Jualan hari ini",

  pendingTitle: "Bayaran menunggu",
  pendingIntro:
    "Bayaran ini belum disahkan. Sambung ke internet dalam 4 hari.",
  syncWithin: "Sambung dalam",
  days3: "3 hari",
  days2: "2 hari",
  daysExpired: "Tamat tempoh",
  today: "Hari ini",
  yesterday: "Semalam",
  signalSimulation: "Demo: hidupkan internet",
  signalHint: "Hidupkan untuk sahkan bayaran",
  syncing: "Sedang mengesahkan…",
  emptyPending: "Tiada bayaran yang menunggu",

  settled: "Semua bayaran sudah disahkan",
  settledMessage:
    "Wang peniaga sudah masuk dan baki poket anda sudah dikemas kini.",
  pocketUpdated: "Jumlah disahkan",
  returnHome: "Kembali ke utama",

  syncFailTitle: "Hanya {n} daripada 3 bayaran disahkan",
  syncFailText:
    "Internet terputus sebelum yang lain sempat disahkan. Masih menunggu: {r}, jumlah RM{a}. Tiada bayaran dipotong dua kali. Pergi ke tempat yang ada isyarat, kemudian tekan Cuba lagi.",
  confirmedTag: "Sudah disahkan",
  syncFailSafe0: "Bayaran yang sudah disahkan tidak akan diproses lagi",
  syncFailSafe4: "Setiap bayaran ada nombor resit. Cuba semula tidak akan memotong dua kali",
  dedupeNote: "Setiap bayaran ada satu nombor resit. Jika anda dan peniaga sama-sama menghantarnya, ia dikira sekali sahaja.",
  syncFailSafe1: "Wang anda selamat",
  syncFailSafe2: "Resit masih ada di telefon anda",
  syncFailSafe3: "Anda ada 2 hari lagi untuk sambung internet",
  retry: "Cuba lagi",
  retryHint: "Cuba lagi di tempat yang isyaratnya lebih kuat.",
  contactHelp: "Hubungi bantuan",

  expiredTitle: "Satu bayaran tidak disahkan dalam 4 hari",
  expiredText:
    "Anda tidak sambung internet dalam masa 4 hari, jadi bayaran kepada " +
    BOAT +
    " (RM20.00) tidak dapat disahkan. Bayaran tanpa internet dihentikan sehingga bayaran ini disemak. Anda masih boleh bayar bila ada internet.",
  expiredSafe: "Wang anda tidak hilang. Hubungi bantuan dan kami akan menyemak bayaran ini bersama anda.",
  viewPending: "Lihat bayaran menunggu",

  tapFailTitle: "Telefon tidak bersambung",
  tapFailText:
    "Tiada wang dipotong. Dekatkan belakang kedua-dua telefon dan jangan gerak. Jika masih tidak berjaya, bayar dengan kod QR.",
  tapFailHint: "Pastikan NFC dihidupkan pada kedua-dua telefon dan tanggalkan sarung telefon yang tebal.",
  useQr: "Guna kod QR",

  qrExpiredTitle: "Kod peniaga sudah tamat tempoh",
  qrExpiredText:
    "Tiada wang dipotong. Kod peniaga hanya sah selama 2 minit. Minta peniaga jana kod baharu, kemudian imbas semula.",

  scanTitle: "Imbas kod peniaga",
  scanIntro: "Halakan kamera ke kod QR peniaga. Pegang telefon dengan stabil.",
  scanLooking: "Sedang mencari kod…",
  scanReadLabel: "Kod peniaga dibaca",
  scanSetBySeller: "Jumlah ditetapkan oleh peniaga",
  scanFixedHint:
    "Kod ini tiada jumlah. Masukkan jumlah yang peniaga beritahu anda.",
  scanFixedCheck: "Semak jumlah dengan peniaga sebelum anda sahkan.",
  scanConfirmBlank: "Sahkan",
  scanFailTitle: "Kod ini tidak dapat dibaca",
  scanFailText:
    "Kamera tidak menemui kod peniaga BorneoLink. Pastikan keseluruhan kod berada dalam bingkai, pegang telefon dengan stabil dan dekatkan sedikit. Jika masih gagal, guna tap telefon.",
  scanAgain: "Imbas semula",
  useTap: "Guna tap telefon",

  limitTitle: "Melebihi had tanpa internet",
  limitText:
    "Tanpa internet, anda boleh bayar sehingga RM50.00 setiap kali. Bayaran ini RM{a}, iaitu RM{r} terlalu banyak.",
  limitOpt1: "Bayar RM50.00 sekarang",
  limitOpt1Text: "Bayar baki RM{r} dengan tunai.",
  limitOpt2: "Bayar bila ada internet",
  limitOpt2Text: "Tunggu sehingga ada internet dan guna cara bayar biasa untuk jumlah penuh.",
  changeAmount: "Tukar jumlah",

  lowTitle: "Baki poket tidak mencukupi",
  lowText: "Poket offline anda ada RM{b}, tetapi bayaran ini RM{a}. Anda kurang RM{s}.",
  lowOpt1: "Tambah baki",
  lowOpt1Text: "Perlu internet, jadi buat bila anda dalam talian. Anda tidak boleh tambah baki tanpa internet.",
  lowOpt2: "Bayar RM{b} sekarang",
  lowOpt2Text: "Guna wang dalam poket dan bayar baki RM{s} dengan tunai.",

  collectedToday: "Dikutip hari ini",
  transactions: "8 urus niaga",
  merchantPending: "Menunggu internet",
  cashSales: "Tunai",
  digitalSales: "Digital",
  switchBuyer: "Tukar ke paparan pembeli",

  helpTitle: "Telefon hilang?",
  helpIntro: "Jangan risau. Baki poket anda boleh dikunci.",
  recovery1: "Hubungi bantuan",
  recovery1Text: "Beritahu kami nama dan nombor telefon anda.",
  recovery2: "Poket dikunci",
  recovery2Text: "Tiada sesiapa boleh guna baki anda.",
  recovery3: "Dapatkan semula baki",
  recovery3Text: "Selepas anda sahkan diri, baki dipindahkan ke telefon baharu.",
  safetyNote: "Resit bayaran yang sudah dibuat tidak akan hilang.",

  demoTitle: "Uji keadaan",
  demoTap: "Telefon tidak dikesan",
  demoQr: "Kod QR tamat tempoh",
  demoScan: "Kod peniaga diimbas",
  demoScanTimed: "Sekali guna",
  demoScanStatic: "Tetap",
  demoScanExpired: "Kod lama",
  demoScanBad: "Rosak",
  demoScanOpen: "Imbas kod peniaga",
  demoLimit: "Jumlah lebih RM50.00",
  demoLow: "Baki poket tidak cukup",
  demoFail: "Pengesahan gagal",
  demoExpired: "Tempoh 4 hari tamat",
  demoNext: "Hasil sambungan seterusnya",
  demoOk: "Berjaya",
  demoBad: "Gagal",
  demoExp: "Tamat",
  demoReset: "Mula semula",
}

type Copy = typeof ms

const en: Copy = {
  code: "EN",
  language: "English",
  chooseLanguage: "Choose language",
  comingSoon: "Coming soon",
  back: "Back",
  online: "Online",
  offline: "No internet",

  navHome: "Home",
  navPending: "Activity",
  navTopUp: "Top up",
  navPayout: "Payout",
  navProfile: "Profile",
  accountSeller: "Seller account",
  toSeller: "Switch to seller account",
  toSellerHint: "Receive payments for " + STALL,
  toBuyer: "Switch to buyer account",
  toBuyerHint: "Pay and see your balance",
  profileLanguage: "Language",
  profileHelp: "Help",
  profileHelpHint: "Lost phone or payment problems",
  navMerchant: "Seller",
  logout: "Sign out",
  logoutHint: "You will need to sign in again",
  amountRequired: "Enter an amount above RM0.00 to pay.",
  amountPlaceholder: "0.00",
  payoutBtn: "Move to my balance",
  payoutTitle: "Payout",
  payoutIntro:
    "Move confirmed sales to your personal balance. Money that is still waiting cannot be moved yet.",
  payoutAvail: "Ready to move",
  payoutWaiting: "Still waiting to be confirmed",
  payoutNeedNet: "You need internet to move money. Get online, then come back to this screen.",
  payoutConfirm: "Move RM{a}",
  payoutDone: "Money moved",
  payoutDoneText: "RM{a} is now in your personal balance.",
  payoutNone: "There is no money to move yet. Sales are ready to move once the buyers get online and the payments are confirmed.",
  roleBuyer: "Buyer",
  roleSeller: "Seller",
  receiveTitle: "Receive",
  receiveBtn: "Receive payment",
  receiveAmountLabel: "Amount to collect",
  receiveQrHeading: "QR code for " + STALL,
  receiveWaiting: "Waiting for the buyer…",
  receiveModeAmount: "I enter the amount",
  receiveModeStatic: "Buyer enters the amount",
  receiveAmountHint:
    "Enter the amount, then create a code. The buyer scans it and the amount is already filled in.",
  receiveStaticHint:
    "The buyer scans this code, then types the amount. Check the amount on your screen before handing over goods.",
  receiveStaticNote: "This code does not expire.",
  receiveAmountRequired: "Enter an amount above RM0.00 to create a code.",
  receiveOverNote: "A buyer without internet can pay up to RM50.00 each time. For more, the buyer needs internet or pays the rest in cash.",
  receiveGenerate: "Create code",
  receiveRef: "Reference",
  receiveValid: "Code valid for {t}",
  receiveOneUse: "This code can only be paid once.",
  receiveChange: "Change amount",
  receiveExpiredTitle: "This code has expired",
  receiveExpiredText:
    "The buyer can no longer pay with it and no money was taken. Create a new code for the same amount.",
  receiveNewCode: "Create new code",
  statusOffline: "No internet",
  statusOfflineHint: "Get online to confirm your payments.",
  statusOnline: "Online",
  statusOnlineHint: "You can confirm payments now.",
  confirmNow: "Confirm now",
  pendingIntroSeller: "This money arrives once the payment is confirmed. The buyer must get online within 4 days.",
  demoReceived: "Seller: payment received",
  demoSellExpired: "Seller: code expired",
  demoInternet: "Internet",
  demoOn: "On",
  demoOff: "Off",
  navHelp: "Help",

  greeting: "Hi",
  totalBalance: "Your total balance",
  withInternet: "Use when you have internet",
  inPocket: "In your no-internet pocket",
  pocketNote: "RM{p} is set aside for no-internet payments. It is still your money.",
  offlinePocket: "No-internet pocket",
  readyAnywhere: "Ready to use",
  topUp: "Add money",
  pay: "Pay",
  receive: "Receive",
  safetyTitle: "Limits to keep you safe",
  pocketMax: "most in your pocket",
  paymentMax: "most per payment",
  syncDays: "days to get online",
  recent: "Recent payments",
  view: "View",
  pendingCount: "{n} payments waiting for internet",
  pendingAmount: "RM{a} will be confirmed when you get online",
  allSettled: "All payments confirmed",
  allSettledText: "No payments are waiting.",
  borderRate: "≈ Rp 277,600",
  rateDate: "Rate updated 18 Jun 2025",
  pausedBanner: "No-internet payments are paused for now. Contact help.",
  pausedShort: "Paused",

  topUpTitle: "Add to your pocket",
  topUpIntro:
    "Add money while you have internet. After that you can pay even with no internet.",
  connectedRequired: "You need internet to add money.",
  connectedReady: "You are online. You can add money.",
  pocketUsage: "RM{b} of RM250.00 used",
  chooseAmount: "Choose amount",
  pocketAfter: "Pocket after adding",
  simulateOnline: "Demo: turn internet on",
  topUpButton: "Add",
  topUpSuccess: "Money added",
  done: "Done",

  chooseMethod: "Pay",
  chooseMethodIntro:
    "Scan the seller's code, or choose an amount and tap phones. You do not need internet.",
  orTap: "Or tap phones",
  amountLabel: "Amount to pay",
  limitNote: "Up to RM50.00 each time",
  tapPhones: "Tap phones",
  tapRecommended: "Easiest. Touch the two phones together.",
  scanQr: "Scan the seller's code",
  qrFallback: "The seller sets the amount, or you type it.",
  noPin: "No PIN needed",
  confirmOnly: "You only confirm the amount.",

  tapTitle: "Tap phones",
  tapInstruction: "Hold the back of your phone against the seller's phone.",
  holdStill: "Keep the phones still",
  amountToPay: "Amount to pay",
  toMerchant: "to " + STALL,
  voiceLabel: "Hear the amount",
  voiceText: "Pay {a} ringgit to " + STALL,
  confirmPay: "Confirm RM{a} payment",
  tapDemo: "Demo: phone not detected",
  attempt: "Try {n}",

  qrTitle: "Pay with QR code",
  qrStep1: "Scan",
  qrStep2: "Confirm",
  qrStep3: "Receipt",
  qrReceiptHeading: "Show this receipt to the seller",
  merchantQr: "Seller's code",
  receiptQr: "Your receipt code",
  confirmQr: "Confirm RM{a}",
  completeQr: "Seller has scanned it",
  signedReceipt: "This receipt is digitally signed and cannot be changed.",
  qrValid: "Code valid for {t}",
  qrDemo: "Demo: code expired",

  paid: "Payment successful",
  paidMessage: "Will be confirmed when you get online",
  paidLikeCash: "The receipt is saved on your phone and the seller's phone.",
  receiptNumber: "Receipt #BL-8241",
  showMerchant: "See seller's screen",
  goPending: "See waiting payments",

  received: "Payment received",
  receivedMessage: "You received RM{a} from {name}",
  pendingUntilSync: "The money arrives once the payment is confirmed",
  merchantReceipt: "Receipt saved",
  merchantSummary: "Today's sales",

  pendingTitle: "Waiting payments",
  pendingIntro:
    "These payments are not confirmed yet. Get online within 4 days.",
  syncWithin: "Get online in",
  days3: "3 days",
  days2: "2 days",
  daysExpired: "Expired",
  today: "Today",
  yesterday: "Yesterday",
  signalSimulation: "Demo: turn internet on",
  signalHint: "Turn on to confirm payments",
  syncing: "Confirming…",
  emptyPending: "No payments are waiting",

  settled: "All payments confirmed",
  settledMessage:
    "The sellers have their money and your pocket balance is up to date.",
  pocketUpdated: "Total confirmed",
  returnHome: "Back to home",

  syncFailTitle: "Only {n} of 3 payments were confirmed",
  syncFailText:
    "The internet dropped before the rest could be confirmed. Still waiting: {r}, RM{a} in total. Nothing was charged twice. Move to a place with signal, then tap Try again.",
  confirmedTag: "Confirmed",
  syncFailSafe0: "Payments already confirmed will not be processed again",
  syncFailSafe4: "Every payment has a receipt number, so trying again never charges twice",
  dedupeNote: "Each payment has one receipt number. If you and the seller both send it, it counts once.",
  syncFailSafe1: "Your money is safe",
  syncFailSafe2: "Your receipts are still on your phone",
  syncFailSafe3: "You have 2 days left to get online",
  retry: "Try again",
  retryHint: "Try again where the signal is stronger.",
  contactHelp: "Contact help",

  expiredTitle: "A payment was not confirmed in 4 days",
  expiredText:
    "You did not get online within 4 days, so the payment to " +
    BOAT +
    " (RM20.00) could not be confirmed. No-internet payments are paused until it is checked. You can still pay when you have internet.",
  expiredSafe: "Your money is not lost. Contact help and we will check this payment with you.",
  viewPending: "See waiting payments",

  tapFailTitle: "The phones did not connect",
  tapFailText:
    "No money was taken. Hold the backs of both phones close together and keep still. If it still fails, pay with a QR code.",
  tapFailHint: "Check that NFC is on in both phones and take off any thick phone case.",
  useQr: "Use QR code",

  qrExpiredTitle: "This seller's code has expired",
  qrExpiredText:
    "No money was taken. A seller's code only works for 2 minutes. Ask the seller to create a new code, then scan it again.",

  scanTitle: "Scan the seller's code",
  scanIntro: "Point the camera at the seller's QR code. Hold your phone steady.",
  scanLooking: "Looking for a code…",
  scanReadLabel: "Seller's code read",
  scanSetBySeller: "Amount set by the seller",
  scanFixedHint:
    "This code has no amount. Type the amount the seller told you.",
  scanFixedCheck: "Check the amount with the seller before you confirm.",
  scanConfirmBlank: "Confirm",
  scanFailTitle: "We can't read this code",
  scanFailText:
    "The camera did not find a BorneoLink seller code. Keep the whole code inside the frame, hold your phone steady and move a little closer. If it still fails, tap phones instead.",
  scanAgain: "Scan again",
  useTap: "Tap phones instead",

  limitTitle: "Over the no-internet limit",
  limitText:
    "Without internet you can pay up to RM50.00 each time. This payment is RM{a}, which is RM{r} too much.",
  limitOpt1: "Pay RM50.00 now",
  limitOpt1Text: "Pay the other RM{r} in cash.",
  limitOpt2: "Pay when online",
  limitOpt2Text: "Wait until you have internet and use the normal payment method for the full amount.",
  changeAmount: "Change amount",

  lowTitle: "Not enough in your pocket",
  lowText: "Your offline pocket has RM{b}, but this payment is RM{a}. You are RM{s} short.",
  lowOpt1: "Add money",
  lowOpt1Text: "Needs internet, so do this when you are online. You cannot add money without it.",
  lowOpt2: "Pay RM{b} now",
  lowOpt2Text: "Use what is in your pocket and pay the other RM{s} in cash.",

  collectedToday: "Collected today",
  transactions: "8 transactions",
  merchantPending: "Waiting for internet",
  cashSales: "Cash",
  digitalSales: "Digital",
  switchBuyer: "Switch to buyer view",

  helpTitle: "Lost your phone?",
  helpIntro: "Do not worry. Your pocket balance can be locked.",
  recovery1: "Contact help",
  recovery1Text: "Tell us your name and phone number.",
  recovery2: "Pocket is locked",
  recovery2Text: "No one else can use your balance.",
  recovery3: "Get your balance back",
  recovery3Text: "Once we confirm it is you, the balance moves to your new phone.",
  safetyNote: "Receipts for payments you already made are not lost.",

  demoTitle: "Test states",
  demoTap: "Phone not detected",
  demoQr: "QR code expired",
  demoScan: "Seller's code scanned",
  demoScanTimed: "One-time",
  demoScanStatic: "Fixed",
  demoScanExpired: "Old code",
  demoScanBad: "Unreadable",
  demoScanOpen: "Scan the seller's code",
  demoLimit: "Amount over RM50.00",
  demoLow: "Pocket too low",
  demoFail: "Confirmation failed",
  demoExpired: "4 days over",
  demoNext: "Next connection result",
  demoOk: "Works",
  demoBad: "Fails",
  demoExp: "Expired",
  demoReset: "Start over",
}

const copy = { ms, en }

// digits and one dot only, at most 2 decimals
const cleanAmount = (raw: string) => {
  let value = raw.replace(/,/g, ".").replace(/[^\d.]/g, "")
  const [whole, ...rest] = value.split(".")
  value = rest.length ? `${whole}.${rest.join("").slice(0, 2)}` : whole
  return value.replace(/^0+(?=\d)/, "").slice(0, 7)
}

const money = (n: number) =>
  n.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const rm = (n: number) => money(n)

// ringgit only: a comma from a Malay keypad counts as the decimal point
const fixAmountText = (raw: string) => {
  const n = parseFloat(raw)
  return Number.isFinite(n) ? n.toFixed(2) : ""
}


const fill = (text: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce(
    (result, [key, value]) => result.split(`{${key}}`).join(String(value)),
    text,
  )

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const icons: Record<IconName, ReactNode> = {
    alert: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5M12 16.5h.01" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    back: (
      <>
        <path d="M19 12H5" />
        <path d="m10 17-5-5 5-5" />
      </>
    ),
    boat: (
      <>
        <path d="m4 15 2-8h12l2 8" />
        <path d="M2 15c2 0 2 2 4 2s2-2 4-2 2 2 4 2 2-2 4-2 2 2 4 2" />
        <path d="M12 3v4" />
      </>
    ),
    cash: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 6 6 6-6 6" />,
    close: (
      <>
        <path d="m6 6 12 12" />
        <path d="M18 6 6 18" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.8 9a2.4 2.4 0 1 1 3.7 2c-1.1.7-1.5 1.2-1.5 2.2M12 17h.01" />
      </>
    ),
    home: (
      <>
        <path d="m3 11 9-8 9 8" />
        <path d="M5 10v10h14V10M9 20v-6h6v6" />
      </>
    ),
    merchant: (
      <>
        <path d="M4 10v10h16V10M3 4h18l-2 6H5Z" />
        <path d="M9 20v-5h6v5" />
      </>
    ),
    nfc: (
      <>
        <path d="M7 7v10M11 8.5v7M15 10v4M19 11v2" />
        <path d="M4 4h16v16H4z" />
      </>
    ),
    pending: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    qr: (
      <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2M20 14v3h-3v3M14 18v2" />
    ),
    receipt: (
      <>
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" />
        <path d="M9 8h6M9 12h6M9 16h3" />
      </>
    ),
    retry: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <path d="M3 4v5h5" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 5 6v5c0 4.8 2.8 8.4 7 10 4.2-1.6 7-5.2 7-10V6Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    signal: (
      <>
        <path d="M12 19h.01" />
        <path d="M8.5 15.5a5 5 0 0 1 7 0" />
        <path d="M5 12a10 10 0 0 1 14 0" />
      </>
    ),
    voice: (
      <>
        <path d="M11 5 7 9H4v6h3l4 4Z" />
        <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
      </>
    ),
    wallet: (
      <>
        <path d="M4 6h14a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V7a3 3 0 0 1 3-3h12" />
        <path d="M15 11h7v5h-7a2.5 2.5 0 0 1 0-5Z" />
      </>
    ),
  }
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
    >
      {icons[name]}
    </svg>
  )
}

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
  return <span className="avatar">{initials}</span>
}

function QrCode() {
  const cells =
    "111111101010111111110100001011100100001101110101011101101110101011101101110101000001011101101110101011101110100001010001100001111111101010101111111000000001101000001101011101101110101001110001011101011101110100010100010111011111111010101001101".split(
      "",
    )
  return (
    <div className="qr-code" role="img" aria-label="QR code">
      {cells.slice(0, 225).map((cell, index) => (
        <i className={cell === "1" ? "filled" : ""} key={index} />
      ))}
    </div>
  )
}

function Header({
  title,
  onBack,
  t,
  online,
}: {
  title?: string
  onBack?: () => void
  t: Copy
  online: boolean
}) {
  return (
    <header className="app-header">
      {onBack ? (
        <button className="round-button" onClick={onBack} aria-label={t.back}>
          <Icon name="back" size={20} />
        </button>
      ) : null}
      {title ? (
        <strong className="header-title">{title}</strong>
      ) : !onBack ? (
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span>
            Borneo<strong>Link</strong>
          </span>
        </div>
      ) : (
        <span />
      )}
      <div className="header-actions">
        <span className={`status-chip ${online ? "online" : ""}`}>
          <i />
          {online ? t.online : t.offline}
        </span>
      </div>
    </header>
  )
}

function BottomNav({
  screen,
  go,
  t,
  badge,
  role,
}: {
  screen: Screen
  go: (screen: Screen) => void
  t: Copy
  badge: number
  role: Role
}) {
  const seller = role === "merchant"
  const home: Screen = seller ? "merchant" : "home"
  const pay: Screen = seller ? "receive" : "method"
  const payScreens: Screen[] = [
    "method",
    "tap",
    "tapfail",
    "qr",
    "qrexpired",
    "scan",
    "scanfail",
    "limit",
    "lowbalance",
    "receive",
    "paid",
  ]
  const moneyTab: Screen = seller ? "payout" : "topup"
  return (
    <nav className="bottom-nav">
      <button
        className={screen === home ? "active" : ""}
        onClick={() => go(home)}
      >
        <Icon name="home" size={22} />
        <span>{t.navHome}</span>
      </button>
      <button
        className={screen === moneyTab ? "active" : ""}
        onClick={() => go(moneyTab)}
      >
        <Icon name={seller ? "cash" : "wallet"} size={22} />
        <span>{seller ? t.navPayout : t.navTopUp}</span>
      </button>
      <button
        className={`pay-tab ${payScreens.includes(screen) ? "active" : ""}`}
        onClick={() => go(pay)}
      >
        <span className="pay-circle">
          <Icon name={seller ? "qr" : "nfc"} size={24} />
        </span>
        <span>{seller ? t.receive : t.pay}</span>
      </button>
      <button
        className={screen === "pending" ? "active" : ""}
        onClick={() => go("pending")}
      >
        <Icon name="receipt" size={22} />
        <span>{t.navPending}</span>
        {badge > 0 && <i className="nav-badge">{badge}</i>}
      </button>
      <button
        className={screen === "profile" || screen === "help" ? "active" : ""}
        onClick={() => go("profile")}
      >
        <Icon name="user" size={22} />
        <span>{t.navProfile}</span>
      </button>
    </nav>
  )
}

function StateScreen({
  tone,
  icon,
  title,
  text,
  children,
}: {
  tone: "danger" | "warn"
  icon: IconName
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <div className="screen flow-screen state-screen">
      <span className={`state-icon ${tone}`}>
        <Icon name={icon} size={30} />
      </span>
      <h1>{title}</h1>
      <p className="lead">{text}</p>
      {children}
    </div>
  )
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem("borneolink-language") === "en" ? "en" : "ms"
    } catch {
      return "ms"
    }
  })
  const [screen, setScreen] = useState<Screen>("home")
  const [online, setOnline] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)
  const [topUpAmount, setTopUpAmount] = useState(50)
  const [pocketBalance, setPocketBalance] = useState(80)
  const [topUpDone, setTopUpDone] = useState(false)
  const [amount, setAmount] = useState(15)
  const [amountText, setAmountText] = useState("15.00")
  const [amountTouched, setAmountTouched] = useState(false)
  const [authed, setAuthed] = useState(false)
  const [fillTick, setFillTick] = useState(0)
  const [resetTick, setResetTick] = useState(0)
  const [kycMode, setKycMode] = useState<KycMode>("ok")
  const [moved, setMoved] = useState(0)
  const [payoutDone, setPayoutDone] = useState(false)
  const [scanSource, setScanSource] = useState<ScanSource>("timed")
  const [scanStage, setScanStage] = useState<"aim" | "read">("aim")
  const [scanKind, setScanKind] = useState<"timed" | "static">("timed")
  const [scanLeft, setScanLeft] = useState(SELL_CODE_SECONDS)
  const [tapTries, setTapTries] = useState(1)
  const [syncing, setSyncing] = useState(false)
  const [syncMode, setSyncMode] = useState<SyncMode>("ok")
  const [syncTries, setSyncTries] = useState(1)
  const [settled, setSettled] = useState(false)
  const [paused, setPaused] = useState(false)
  const [confirmed, setConfirmed] = useState(0)
  const [role, setRole] = useState<Role>("buyer")
  const [sellMode, setSellMode] = useState<"amount" | "static">("amount")
  const [sellText, setSellText] = useState("")
  const [sellTouched, setSellTouched] = useState(false)
  const [sellStep, setSellStep] = useState<"enter" | "code">("enter")
  const [sellExpiresAt, setSellExpiresAt] = useState(0)
  const [sellLeft, setSellLeft] = useState(0)
  const [sellCount, setSellCount] = useState(0)
  const [receivedAmount, setReceivedAmount] = useState(15)
  const sellAmount = parseFloat(sellText) || 0
  const sellRef = `#BL-${9100 + sellCount}`
  const t = copy[language]
  const view: Screen | "auth" = authed ? screen : "auth"

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem("borneolink-language", language)
    } catch {
      /* storage can be blocked, ignore */
    }
  }, [language])

  const go = (next: Screen) => {
    setScreen(next)
    window.scrollTo({ top: 0 })
  }

  // the camera reads a code after a moment (simulated, there is no real camera)
  useEffect(() => {
    if (screen !== "scan" || scanStage !== "aim") return
    const timer = window.setTimeout(() => {
      if (scanSource === "expired") return go("qrexpired")
      if (scanSource === "invalid") return go("scanfail")
      if (scanSource === "timed") {
        changeAmount(SCAN_AMOUNT)
        setScanLeft(SELL_CODE_SECONDS)
        if (SCAN_AMOUNT > OFFLINE_LIMIT) return go("limit")
        if (SCAN_AMOUNT > pocketBalance) return go("lowbalance")
      } else {
        changeAmount(0)
        setAmountText("")
        setAmountTouched(false)
      }
      setScanKind(scanSource)
      setScanStage("read")
    }, 1800)
    return () => window.clearTimeout(timer)
  }, [screen, scanStage, scanSource])

  // a one-time code from the seller is only valid for 2 minutes
  useEffect(() => {
    if (screen !== "scan" || scanStage !== "read" || scanKind !== "timed") return
    const timer = window.setInterval(() => {
      setScanLeft((left) => {
        if (left <= 1) {
          window.clearInterval(timer)
          window.setTimeout(() => go("qrexpired"), 0)
          return 0
        }
        return left - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [screen, scanStage, scanKind])

  // a seller's code keeps counting down even if they leave the screen
  useEffect(() => {
    if (sellStep !== "code") return
    const tick = () =>
      setSellLeft(Math.max(0, Math.ceil((sellExpiresAt - Date.now()) / 1000)))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [sellStep, sellExpiresAt])

  const generateCode = () => {
    if (sellAmount <= 0) {
      setSellTouched(true)
      return
    }
    setSellCount((n) => n + 1)
    setSellExpiresAt(Date.now() + SELL_CODE_SECONDS * 1000)
    setSellLeft(SELL_CODE_SECONDS)
    setSellStep("code")
  }

  const resetSell = () => {
    setSellStep("enter")
    setSellText("")
    setSellTouched(false)
  }

  const topUp = () => {
    if (!online) return
    setPocketBalance((balance) => Math.min(POCKET_MAX, balance + topUpAmount))
    setTopUpDone(true)
  }

  const runSync = (mode: SyncMode = syncMode) => {
    setOnline(true)
    setSyncing(true)
    window.setTimeout(() => {
      setSyncing(false)
      if (mode === "fail") {
        // connection drops after two payments went through
        setConfirmed((n) => Math.max(n, 2))
        setOnline(false)
        go("syncfail")
      } else if (mode === "expired") {
        setPaused(true)
        go("expired")
      } else {
        setConfirmed(3)
        setSettled(true)
        setPaused(false)
        go("sync")
      }
    }, 900)
  }

  const retrySync = () => {
    setSyncTries((n) => n + 1)
    setSyncMode("ok")
    runSync("ok")
  }

  const changeAmount = (value: number) => {
    setAmount(value)
    setAmountText(value.toFixed(2))
  }

  const typeAmount = (raw: string) => {
    const value = cleanAmount(raw)
    setAmountText(value)
    setAmount(parseFloat(value) || 0)
  }

  // check the rules before a payment starts
  const startPayment = () => {
    if (paused) return go("expired")
    if (amount <= 0) {
      setAmountTouched(true)
      return
    }
    if (amount > OFFLINE_LIMIT) return go("limit")
    if (amount > pocketBalance) return go("lowbalance")
    setTapTries(1)
    go("tap")
  }

  // buyer scans the seller's code: the code sets the amount, or the buyer types it
  const openScan = (source: ScanSource = "timed") => {
    if (paused) return go("expired")
    setScanSource(source)
    setScanStage("aim")
    go("scan")
  }

  const confirmScan = () => {
    if (scanKind === "static") {
      if (amount <= 0) {
        setAmountTouched(true)
        return
      }
      if (amount > OFFLINE_LIMIT) return go("limit")
      if (amount > pocketBalance) return go("lowbalance")
    }
    go("qr")
  }

  const speakPayment = () => {
    if (!("speechSynthesis" in window)) return
    window.speechSynthesis.cancel()
    const message = new SpeechSynthesisUtterance(
      fill(t.voiceText, { a: rm(amount) }),
    )
    message.lang = language === "ms" ? "ms-MY" : "en-MY"
    window.speechSynthesis.speak(message)
  }

  const resetDemo = () => {
    setOnline(false)
    setPocketBalance(80)
    changeAmount(15)
    setSettled(false)
    setConfirmed(0)
    setRole("buyer")
    setPaused(false)
    setSyncMode("ok")
    setSyncTries(1)
    setTapTries(1)
    setTopUpDone(false)
    setDemoOpen(false)
    go("home")
  }

  const jump = (action: () => void) => {
    action()
    setDemoOpen(false)
  }

  const header = (title?: string, back?: Screen) => (
    <Header
      title={title}
      onBack={back ? () => go(back) : undefined}
      t={t}
      online={online}
    />
  )

  const allItems = [
    { amount: 15 },
    { amount: 12 },
    { amount: 20 },
  ]
  const waiting = allItems.filter((_, i) => i >= confirmed)
  const waitingTotal = waiting.reduce((sum, item) => sum + item.amount, 0)
  const payoutAvailable = Math.max(0, (settled ? 126 : 79) - moved)
  const total = TOTAL_BALANCE + moved
  const homeScreen: Screen = role === "merchant" ? "merchant" : "home"
  const badge = settled ? 0 : waiting.length
  const mm = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

  const pendingItems: {
    name: string
    time: string
    amount: number
    days: string
    kind: "stall" | "person" | "boat"
    urgent?: boolean
    expired?: boolean
    idx: number
    receipt: string
  }[] = [
    {
      name: STALL,
      time: "10:42",
      amount: 15,
      days: t.days3,
      kind: "stall",
      idx: 0,
      receipt: "#BL-8241",
    },
    {
      name: NEIGHBOUR,
      time: "08:15",
      amount: 12,
      days: t.days3,
      kind: "person",
      idx: 1,
      receipt: "#BL-8238",
    },
  ]
  const yesterdayItems: typeof pendingItems = [
    {
      name: BOAT,
      time: "16:30",
      amount: 20,
      days: syncMode === "expired" ? t.daysExpired : t.days2,
      kind: "boat",
      urgent: true,
      expired: syncMode === "expired",
      idx: 2,
      receipt: "#BL-8227",
    },
  ]

  const renderItem = (source: (typeof pendingItems)[number]) => {
    const item =
      role === "merchant"
        ? { ...source, name: SELLER_SIDE[source.idx], kind: "person" as const }
        : source
    return (
    <article key={item.name}>
      {item.kind === "boat" ? (
        <span className="avatar muted">
          <Icon name="boat" size={20} />
        </span>
      ) : (
        <Avatar name={item.name} />
      )}
      <div>
        <strong>{item.name}</strong>
        <small>
          {item.time} · {item.receipt} ·{" "}
          {item.idx < confirmed ? (
            <b className="ok-text">{t.confirmedTag}</b>
          ) : item.expired ? (
            <b className="expired-text">{item.days}</b>
          ) : (
            <>
              {t.syncWithin} <b>{item.days}</b>
            </>
          )}
        </small>
      </div>
      <strong>
        {role === "merchant" ? "+" : "−"} RM{money(item.amount)}
      </strong>
      <i
        className={`pending-dot ${item.idx < confirmed ? "confirmed" : item.expired ? "expired" : item.urgent ? "urgent" : ""}`}
      />
    </article>
    )
  }

  const amountChips = [15, 30, 50, 60]

  return (
    <div className="app-shell">
      <main className="app">
        {view === "auth" && (
          <Onboarding
            language={language}
            openLanguage={() => setLanguageOpen(true)}
            onDone={() => {
              setAuthed(true)
              setScreen("home")
            }}
            fillTick={fillTick}
            resetTick={resetTick}
            kycMode={kycMode}
            setKycMode={setKycMode}
          />
        )}
        {view === "home" && (
          <>
            {header()}
            <div className="screen home-screen">
              <div className="hello-row">
                <span className="kicker">Kapit · Sarawak</span>
                <p className="hello">
                  {t.greeting}, {BUYER}
                </p>
              </div>
              <section className="main-balance">
                <div className="main-balance__top">
                  <div>
                    <span>{t.totalBalance}</span>
                    <strong>RM {money(total)}</strong>
                  </div>
                  <Icon name="wallet" size={26} />
                </div>
                <div className="split-bar" aria-hidden="true">
                  <i
                    style={{ width: `${(pocketBalance / total) * 100}%` }}
                  />
                </div>
                <div className="split-rows">
                  <span>
                    <i className="dot-main" />
                    {t.withInternet}
                    <strong>RM {money(total - pocketBalance)}</strong>
                  </span>
                  <span>
                    <i className="dot-pocket" />
                    {t.inPocket}
                    <strong>RM {pocketBalance.toFixed(2)}</strong>
                  </span>
                </div>
              </section>
              {paused && (
                <div className="banner danger">
                  <Icon name="alert" size={20} />
                  <span>{t.pausedBanner}</span>
                </div>
              )}
              <section className="pocket-card">
                <div className="pocket-card__top">
                  <div>
                    <span>{t.offlinePocket}</span>
                    <strong>RM {pocketBalance.toFixed(2)}</strong>
                  </div>
                  <span className="ready-pill">
                    <i />
                    {paused ? t.pausedShort : t.readyAnywhere}
                  </span>
                </div>
                <p className="pocket-note">
                  {fill(t.pocketNote, { p: pocketBalance })}
                </p>
                <div className="pocket-actions">
                  <button onClick={() => go("topup")}>
                    <Icon name="plus" size={20} />
                    {t.topUp}
                  </button>
                  <button className="primary" onClick={() => go("method")}>
                    <Icon name="nfc" size={20} />
                    {t.pay}
                  </button>
                </div>
              </section>
              <section className="safety-strip">
                <p>
                  <Icon name="shield" size={18} />
                  {t.safetyTitle}
                </p>
                <div>
                  <span>
                    <strong>RM250.00</strong>
                    {t.pocketMax}
                  </span>
                  <span>
                    <strong>RM50.00</strong>
                    {t.paymentMax}
                  </span>
                  <span>
                    <strong>4</strong>
                    {t.syncDays}
                  </span>
                </div>
              </section>
              <div className="section-heading">
                <h2>{t.recent}</h2>
                <button onClick={() => go("pending")}>{t.view}</button>
              </div>
              <button className="pending-preview" onClick={() => go("pending")}>
                <span className={`pending-icon ${settled ? "ok" : ""}`}>
                  <Icon name={settled ? "check" : "pending"} size={20} />
                </span>
                <span>
                  <strong>
                    {settled
                      ? t.allSettled
                      : fill(t.pendingCount, { n: waiting.length })}
                  </strong>
                  <small>
                    {settled
                      ? t.allSettledText
                      : fill(t.pendingAmount, { a: waitingTotal })}
                  </small>
                </span>
                <Icon name="chevron" size={18} />
              </button>
              <div className="conversion-line">
                <span>{t.borderRate}</span>
                <small>{t.rateDate}</small>
              </div>
            </div>
            <BottomNav screen={screen} go={go} t={t} badge={badge} role={role} />
          </>
        )}

        {view === "topup" && (
          <>
            {header(t.topUpTitle, "home")}
            <div className="screen flow-screen">
              {topUpDone ? (
                <section className="success-panel">
                  <span className="success-icon">
                    <Icon name="check" size={34} />
                  </span>
                  <h1>{t.topUpSuccess}</h1>
                  <strong className="success-amount">
                    RM {pocketBalance.toFixed(2)}
                  </strong>
                  <button
                    className="main-button"
                    onClick={() => {
                      setTopUpDone(false)
                      go("home")
                    }}
                  >
                    {t.done}
                  </button>
                </section>
              ) : (
                <>
                  <p className="lead">{t.topUpIntro}</p>
                  <div className={`banner ${online ? "ok" : "warn"}`}>
                    <Icon name={online ? "shield" : "signal"} size={20} />
                    <span>
                      {online ? t.connectedReady : t.connectedRequired}
                    </span>
                  </div>
                  <section className="usage-card">
                    <div>
                      <span>{t.offlinePocket}</span>
                      <strong>RM {pocketBalance.toFixed(2)}</strong>
                    </div>
                    <div className="progress">
                      <i
                        style={{ width: `${(pocketBalance / POCKET_MAX) * 100}%` }}
                      />
                    </div>
                    <p>{fill(t.pocketUsage, { b: pocketBalance })}</p>
                  </section>
                  <h2 className="field-title">{t.chooseAmount}</h2>
                  <div className="amount-grid">
                    {[20, 50, 100].map((value) => (
                      <button
                        className={topUpAmount === value ? "selected" : ""}
                        onClick={() => setTopUpAmount(value)}
                        key={value}
                      >
                        RM{money(value)}
                      </button>
                    ))}
                  </div>
                  <div className="after-row">
                    <span>{t.pocketAfter}</span>
                    <strong>
                      RM{" "}
                      {Math.min(POCKET_MAX, pocketBalance + topUpAmount).toFixed(
                        2,
                      )}
                    </strong>
                  </div>
                  <button
                    className="main-button"
                    disabled={!online || pocketBalance >= POCKET_MAX}
                    onClick={topUp}
                  >
                    {t.topUpButton} RM{money(topUpAmount)}
                  </button>
                </>
              )}
            </div>
            <BottomNav screen={screen} go={go} t={t} badge={badge} role={role} />
          </>
        )}

        {view === "method" && (
          <>
            {header(t.chooseMethod, "home")}
            <div className="screen flow-screen">
              <p className="lead">{t.chooseMethodIntro}</p>
              <button
                className="method-card"
                onClick={() => openScan()}
              >
                <span className="method-icon">
                  <Icon name="qr" size={26} />
                </span>
                <span>
                  <strong>{t.scanQr}</strong>
                  <small>{t.qrFallback}</small>
                </span>
                <Icon name="chevron" size={20} />
              </button>
              <p className="or-line">{t.orTap}</p>
              <section className="amount-panel">
                <span>{t.amountLabel}</span>
                <label
                  className={`amount-input ${amountTouched && amount <= 0 ? "has-error" : ""}`}
                >
                  <span>RM</span>
                  <input
                    aria-label={t.amountLabel}
                    autoComplete="off"
                    inputMode="decimal"
                    onBlur={() => setAmountText(fixAmountText(amountText))}
                    onChange={(e) => {
                      setAmountTouched(true)
                      typeAmount(e.target.value)
                    }}
                    pattern="[0-9]*[.]?[0-9]*"
                    placeholder={t.amountPlaceholder}
                    type="text"
                    value={amountText}
                  />
                </label>
                {amountTouched && amount <= 0 && (
                  <span className="field-error" role="alert">
                    {t.amountRequired}
                  </span>
                )}
                <div className="chips">
                  {amountChips.map((value) => (
                    <button
                      className={amount === value ? "selected" : ""}
                      key={value}
                      onClick={() => changeAmount(value)}
                    >
                      RM{money(value)}
                    </button>
                  ))}
                </div>
                <small>
                  {t.limitNote} · {t.offlinePocket}: RM
                  {money(pocketBalance)}
                </small>
              </section>
              <button
                className="method-card"
                onClick={() => startPayment()}
              >
                <span className="method-icon">
                  <Icon name="nfc" size={26} />
                </span>
                <span>
                  <strong>{t.tapPhones}</strong>
                  <small>{t.tapRecommended}</small>
                </span>
                <Icon name="chevron" size={20} />
              </button>
              <div className="note">
                <Icon name="shield" size={20} />
                <p>
                  <strong>{t.noPin}</strong>
                  <span>{t.confirmOnly}</span>
                </p>
              </div>
            </div>
          </>
        )}

        {view === "tap" && (
          <>
            {header(t.tapTitle, "method")}
            <div className="screen flow-screen centered">
              <p className="lead">{t.tapInstruction}</p>
              <div className="tap-visual" aria-hidden="true">
                <div className="phone">
                  <Avatar name={BUYER} />
                </div>
                <div className="nfc-waves">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="phone">
                  <Avatar name={STALL} />
                </div>
              </div>
              <p className="hold-text">
                <span className="pulse-dot" />
                {t.holdStill}
                {tapTries > 1 && <> · {fill(t.attempt, { n: tapTries })}</>}
              </p>
              <section className="payment-review">
                <span>{t.amountToPay}</span>
                <strong>RM{money(amount)}</strong>
                <small>{t.toMerchant}</small>
                <button className="voice-button" onClick={speakPayment}>
                  <Icon name="voice" size={20} />
                  {t.voiceLabel}
                </button>
              </section>
              <button className="main-button" onClick={() => go("paid")}>
                {fill(t.confirmPay, { a: rm(amount) })}
                <Icon name="check" size={20} />
              </button>
            </div>
          </>
        )}

        {view === "tapfail" && (
          <>
            {header(undefined, "method")}
            <StateScreen
              tone="danger"
              icon="alert"
              title={t.tapFailTitle}
              text={t.tapFailText}
            >
              <p className="hint">{t.tapFailHint}</p>
              <button
                className="main-button"
                onClick={() => {
                  setTapTries((n) => n + 1)
                  go("tap")
                }}
              >
                <Icon name="retry" size={20} />
                {t.retry}
              </button>
              <button className="secondary-button" onClick={() => openScan()}>
                {t.useQr}
              </button>
            </StateScreen>
          </>
        )}

        {view === "scan" && (
          <>
            {header(t.scanTitle, "method")}
            <div className="screen flow-screen">
              <div className="stepper">
                {[t.qrStep1, t.qrStep2, t.qrStep3].map((label, index) => {
                  const step = scanStage === "aim" ? 0 : 1
                  return (
                    <div
                      className={
                        index < step ? "done" : index === step ? "active" : ""
                      }
                      key={label}
                    >
                      <i>
                        {index < step ? <Icon name="check" size={13} /> : index + 1}
                      </i>
                      <span>{label}</span>
                    </div>
                  )
                })}
              </div>

              {scanStage === "aim" && (
                <>
                  <p className="lead">{t.scanIntro}</p>
                  <div className="scan-finder" aria-hidden="true">
                    <i className="corner tl" />
                    <i className="corner tr" />
                    <i className="corner bl" />
                    <i className="corner br" />
                    <i className="scan-line" />
                  </div>
                  <p className="hold-text">
                    <span className="pulse-dot" />
                    {t.scanLooking}
                  </p>
                </>
              )}

              {scanStage === "read" && scanKind === "timed" && (
                <>
                  <section className="qr-panel">
                    <span className="qr-label">{t.scanReadLabel}</span>
                    <Avatar name={STALL} />
                    <h2>{STALL}</h2>
                    <strong className="qr-amount">RM{money(amount)}</strong>
                    <small>
                      {t.scanSetBySeller} · {t.receiveRef} {SCAN_REF}
                    </small>
                    <p className={`qr-timer ${scanLeft <= 20 ? "low" : ""}`}>
                      <Icon name="pending" size={16} />
                      {fill(t.qrValid, { t: mm(scanLeft) })}
                    </p>
                    <button className="voice-button" onClick={speakPayment}>
                      <Icon name="voice" size={20} />
                      {t.voiceLabel}
                    </button>
                  </section>
                  <button className="main-button" onClick={confirmScan}>
                    {fill(t.confirmQr, { a: rm(amount) })}
                    <Icon name="check" size={20} />
                  </button>
                </>
              )}

              {scanStage === "read" && scanKind === "static" && (
                <>
                  <section className="qr-panel">
                    <span className="qr-label">{t.scanReadLabel}</span>
                    <Avatar name={STALL} />
                    <h2>{STALL}</h2>
                    <small>{t.scanFixedHint}</small>
                  </section>
                  <section className="amount-panel">
                    <span>{t.amountLabel}</span>
                    <label
                      className={`amount-input ${amountTouched && amount <= 0 ? "has-error" : ""}`}
                    >
                      <span>RM</span>
                      <input
                        aria-label={t.amountLabel}
                        autoComplete="off"
                        autoFocus
                        inputMode="decimal"
                        onBlur={() => setAmountText(fixAmountText(amountText))}
                        onChange={(e) => {
                          setAmountTouched(true)
                          typeAmount(e.target.value)
                        }}
                        pattern="[0-9]*[.]?[0-9]*"
                        placeholder={t.amountPlaceholder}
                        type="text"
                        value={amountText}
                      />
                    </label>
                    {amountTouched && amount <= 0 && (
                      <span className="field-error" role="alert">
                        {t.amountRequired}
                      </span>
                    )}
                    <small>
                      {t.limitNote} · {t.offlinePocket}: RM
                      {money(pocketBalance)}
                    </small>
                  </section>
                  <p className="soft-note">{t.scanFixedCheck}</p>
                  <button className="main-button" onClick={confirmScan}>
                    {amount > 0
                      ? fill(t.confirmQr, { a: rm(amount) })
                      : t.scanConfirmBlank}
                    <Icon name="check" size={20} />
                  </button>
                </>
              )}
            </div>
          </>
        )}

        {view === "scanfail" && (
          <>
            {header(undefined, "method")}
            <StateScreen
              tone="danger"
              icon="alert"
              title={t.scanFailTitle}
              text={t.scanFailText}
            >
              <button className="main-button" onClick={() => openScan()}>
                <Icon name="retry" size={20} />
                {t.scanAgain}
              </button>
              <button
                className="secondary-button"
                onClick={() => go("method")}
              >
                {t.useTap}
              </button>
            </StateScreen>
          </>
        )}

        {view === "qr" && (
          <>
            {header(t.qrTitle, "method")}
            <div className="screen flow-screen centered">
              <div className="stepper">
                {[t.qrStep1, t.qrStep2, t.qrStep3].map((label, index) => (
                  <div
                    className={index < 2 ? "done" : "active"}
                    key={label}
                  >
                    <i>
                      {index < 2 ? <Icon name="check" size={13} /> : index + 1}
                    </i>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              <section className="qr-panel">
                <span className="qr-label">{t.receiptQr}</span>
                <QrCode />
                <h2>{t.qrReceiptHeading}</h2>
                <p className="signed-note">
                  <Icon name="shield" size={18} />
                  {t.signedReceipt}
                </p>
              </section>
              <button className="main-button" onClick={() => go("paid")}>
                {t.completeQr}
                <Icon name="check" size={20} />
              </button>
            </div>
          </>
        )}

        {view === "qrexpired" && (
          <>
            {header(undefined, "method")}
            <StateScreen
              tone="warn"
              icon="pending"
              title={t.qrExpiredTitle}
              text={t.qrExpiredText}
            >
              <button className="main-button" onClick={() => openScan()}>
                <Icon name="retry" size={20} />
                {t.scanAgain}
              </button>
              <button
                className="secondary-button"
                onClick={() => go("method")}
              >
                {t.useTap}
              </button>
            </StateScreen>
          </>
        )}

        {view === "limit" && (
          <>
            {header(undefined, "method")}
            <StateScreen
              tone="warn"
              icon="alert"
              title={t.limitTitle}
              text={fill(t.limitText, { a: rm(amount), r: rm(amount - OFFLINE_LIMIT) })}
            >
              <div className="option-list">
                <button
                  onClick={() => {
                    changeAmount(OFFLINE_LIMIT)
                    go("method")
                  }}
                >
                  <span className="method-icon">
                    <Icon name="cash" size={22} />
                  </span>
                  <span>
                    <strong>{t.limitOpt1}</strong>
                    <small>
                      {fill(t.limitOpt1Text, { r: rm(amount - OFFLINE_LIMIT) })}
                    </small>
                  </span>
                </button>
                <button onClick={() => go("home")}>
                  <span className="method-icon">
                    <Icon name="signal" size={22} />
                  </span>
                  <span>
                    <strong>{t.limitOpt2}</strong>
                    <small>{t.limitOpt2Text}</small>
                  </span>
                </button>
              </div>
              <button
                className="secondary-button"
                onClick={() => {
                  changeAmount(15)
                  go("method")
                }}
              >
                {t.changeAmount}
              </button>
            </StateScreen>
          </>
        )}

        {view === "lowbalance" && (
          <>
            {header(undefined, "method")}
            <StateScreen
              tone="warn"
              icon="wallet"
              title={t.lowTitle}
              text={fill(t.lowText, { a: rm(amount), b: rm(pocketBalance), s: rm(amount - pocketBalance) })}
            >
              <div className="option-list">
                <button onClick={() => go("topup")}>
                  <span className="method-icon">
                    <Icon name="plus" size={22} />
                  </span>
                  <span>
                    <strong>{t.lowOpt1}</strong>
                    <small>{t.lowOpt1Text}</small>
                  </span>
                </button>
                <button
                  onClick={() => {
                    changeAmount(Math.max(pocketBalance, 1))
                    go("method")
                  }}
                >
                  <span className="method-icon">
                    <Icon name="cash" size={22} />
                  </span>
                  <span>
                    <strong>{fill(t.lowOpt2, { b: rm(pocketBalance) })}</strong>
                    <small>{fill(t.lowOpt2Text, { s: rm(amount - pocketBalance) })}</small>
                  </span>
                </button>
              </div>
              <button
                className="secondary-button"
                onClick={() => go("method")}
              >
                {t.changeAmount}
              </button>
            </StateScreen>
          </>
        )}

        {view === "paid" && (
          <>
            {header(undefined, "home")}
            <div className="screen success-screen">
              <span className="success-icon large">
                <Icon name="check" size={40} />
              </span>
              <h1>{t.paid}</h1>
              <strong className="hero-amount">RM{money(amount)}</strong>
              <p className="merchant-name">{STALL}</p>
              <div className="banner warn left">
                <Icon name="pending" size={20} />
                <span>
                  <strong>{t.paidMessage}</strong>
                  <small>{t.paidLikeCash}</small>
                </span>
              </div>
              <div className="receipt-line">
                <span>{t.receiptNumber}</span>
                <button
                  className="icon-button"
                  aria-label={t.voiceLabel}
                  onClick={speakPayment}
                >
                  <Icon name="voice" size={20} />
                </button>
              </div>
              <button className="main-button" onClick={() => go("home")}>
                {t.done}
              </button>
              <button
                className="secondary-button"
                onClick={() => go("pending")}
              >
                {t.goPending}
              </button>
            </div>
          </>
        )}

        {view === "received" && (
          <>
            {header(undefined, "merchant")}
            <div className="screen success-screen">
              <span className="success-icon large">
                <Icon name="check" size={40} />
              </span>
              <h1>{t.received}</h1>
              <strong className="hero-amount">RM{money(receivedAmount)}</strong>
              <p className="merchant-name">
                {fill(t.receivedMessage, { a: rm(receivedAmount), name: BUYER })}
              </p>
              <div className="banner warn left">
                <Icon name="pending" size={20} />
                <span>
                  <strong>{t.pendingUntilSync}</strong>
                  <small>{t.merchantReceipt}</small>
                </span>
              </div>
              <button className="main-button" onClick={() => {
                  resetSell()
                  go("merchant")
                }}>
                {t.done}
              </button>
              <button
                className="secondary-button"
                onClick={() => go("pending")}
              >
                {t.goPending}
              </button>
            </div>
          </>
        )}

        {view === "pending" && (
          <>
            {header(t.navPending)}
            <div className="screen flow-screen">
              <p className="lead">
                {role === "merchant" ? t.pendingIntroSeller : t.pendingIntro}
              </p>
              {paused && (
                <div className="banner danger">
                  <Icon name="alert" size={20} />
                  <span>{t.pausedBanner}</span>
                </div>
              )}
              <section className="sync-control">
                <span className="sync-control__icon">
                  <Icon name={online ? "signal" : "pending"} size={20} />
                </span>
                <span>
                  <strong>{online ? t.statusOnline : t.statusOffline}</strong>
                  <small>
                    {syncing
                      ? t.syncing
                      : online
                        ? t.statusOnlineHint
                        : t.statusOfflineHint}
                  </small>
                </span>
                <button
                  className="small-button"
                  onClick={() => runSync()}
                  disabled={!online || syncing || settled}
                >
                  {t.confirmNow}
                </button>
              </section>
              {settled ? (
                <div className="empty-state">
                  <Icon name="check" size={28} />
                  <p>{t.emptyPending}</p>
                </div>
              ) : (
                <>
                  <p className="date-heading">{t.today}</p>
                  <div className="payment-list">
                    {pendingItems.map(renderItem)}
                  </div>
                  <p className="date-heading">{t.yesterday}</p>
                  <div className="payment-list">
                    {yesterdayItems.map(renderItem)}
                  </div>
                </>
              )}
              <div className="receipt-safe">
                <Icon name="shield" size={20} />
                <span>{t.signedReceipt}</span>
              </div>
            </div>
            <BottomNav screen={screen} go={go} t={t} badge={badge} role={role} />
          </>
        )}

        {view === "sync" && (
          <>
            {header(undefined, "home")}
            <div className="screen success-screen">
              <span className="success-icon large">
                <Icon name="check" size={40} />
              </span>
              <h1>{t.settled}</h1>
              <p className="lead">{t.settledMessage}</p>
              <div className="settled-total">
                <strong>RM47.00</strong>
                <small>{t.pocketUpdated}</small>
              </div>
              <div className="settled-items">
                {[
                  [STALL, 15],
                  [NEIGHBOUR, 12],
                  [BOAT, 20],
                ].map(([name, value]) => (
                  <span key={name}>
                    <Icon name="check" size={16} />
                    {name} <strong>RM{money(Number(value))}</strong>
                  </span>
                ))}
              </div>
              <p className="hint">{t.dedupeNote}</p>
              <button className="main-button" onClick={() => go(homeScreen)}>
                {t.returnHome}
              </button>
            </div>
          </>
        )}

        {view === "syncfail" && (
          <>
            {header(undefined, "pending")}
            <StateScreen
              tone="danger"
              icon="alert"
              title={fill(t.syncFailTitle, { n: confirmed })}
              text={fill(t.syncFailText, { n: confirmed, r: 3 - confirmed, a: rm(waitingTotal) })}
            >
              <ul className="safe-list">
                <li>
                  <Icon name="check" size={16} />
                  {t.syncFailSafe0}
                </li>
                <li>
                  <Icon name="check" size={16} />
                  {t.syncFailSafe4}
                </li>
                <li>
                  <Icon name="check" size={16} />
                  {t.syncFailSafe1}
                </li>
                <li>
                  <Icon name="check" size={16} />
                  {t.syncFailSafe3}
                </li>
              </ul>
              <p className="hint">
                {fill(t.attempt, { n: syncTries })} · {t.retryHint}
              </p>
              <button
                className="main-button"
                onClick={retrySync}
                disabled={syncing}
              >
                <Icon name="retry" size={20} />
                {syncing ? t.syncing : t.retry}
              </button>
              <button className="secondary-button" onClick={() => go("help")}>
                {t.contactHelp}
              </button>
            </StateScreen>
          </>
        )}

        {view === "expired" && (
          <>
            {header(undefined, "pending")}
            <StateScreen
              tone="danger"
              icon="pending"
              title={t.expiredTitle}
              text={t.expiredText}
            >
              <div className="banner ok left">
                <Icon name="shield" size={20} />
                <span>{t.expiredSafe}</span>
              </div>
              <button className="main-button" onClick={() => go("help")}>
                {t.contactHelp}
              </button>
              <button
                className="secondary-button"
                onClick={() => go("pending")}
              >
                {t.viewPending}
              </button>
            </StateScreen>
          </>
        )}

        {view === "merchant" && (
          <>
            {header(t.merchantSummary)}
            <div className="screen flow-screen">
              <span className="role-pill">
                <Icon name="merchant" size={16} />
                {STALL}
              </span>
              <section className="merchant-total">
                <span>{t.collectedToday}</span>
                <strong>RM126.00</strong>
                <small>{t.transactions}</small>
              </section>
              <div className="summary-grid">
                <article>
                  <Icon name="pending" size={22} />
                  <strong>RM{settled ? "0.00" : "47.00"}</strong>
                  <span>{t.merchantPending}</span>
                </article>
                <article>
                  <Icon name="check" size={22} />
                  <strong>RM{settled ? "126.00" : "79.00"}</strong>
                  <span>{t.settled}</span>
                </article>
              </div>
              <section className="sales-breakdown">
                <h2>{t.today}</h2>
                <div>
                  <span>
                    <i className="cash-color" />
                    {t.cashSales}
                  </span>
                  <strong>RM54.00</strong>
                </div>
                <div>
                  <span>
                    <i className="digital-color" />
                    {t.digitalSales}
                  </span>
                  <strong>RM72.00</strong>
                </div>
              </section>
              <button className="main-button" onClick={() => go("receive")}>
                <Icon name="qr" size={20} />
                {t.receiveBtn}
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  setPayoutDone(false)
                  go("payout")
                }}
              >
                {t.payoutBtn}
              </button>
              <button
                className="secondary-button"
                onClick={() => go("pending")}
              >
                {t.viewPending}
              </button>
            </div>
            <BottomNav screen={screen} go={go} t={t} badge={badge} role={role} />
          </>
        )}

        {view === "payout" && (
          <>
            {header(t.payoutTitle)}
            <div className="screen flow-screen">
              {payoutDone ? (
                <section className="success-panel">
                  <span className="success-icon">
                    <Icon name="check" size={34} />
                  </span>
                  <h1>{t.payoutDone}</h1>
                  <p className="lead">
                    {fill(t.payoutDoneText, { a: money(moved) })}
                  </p>
                  <button
                    className="main-button"
                    onClick={() => go("merchant")}
                  >
                    {t.done}
                  </button>
                </section>
              ) : (
                <>
                  <p className="lead">{t.payoutIntro}</p>
                  {!online && (
                    <div className="banner warn">
                      <Icon name="signal" size={20} />
                      <span>{t.payoutNeedNet}</span>
                    </div>
                  )}
                  <section className="usage-card">
                    <div>
                      <span>{t.payoutAvail}</span>
                      <strong>RM {money(payoutAvailable)}</strong>
                    </div>
                    <p>
                      {t.payoutWaiting}: RM{settled ? "0.00" : "47.00"}
                    </p>
                  </section>
                  {payoutAvailable <= 0 && (
                    <p className="hint">{t.payoutNone}</p>
                  )}
                  <button
                    className="main-button"
                    disabled={!online || payoutAvailable <= 0}
                    onClick={() => {
                      setMoved((value) => value + payoutAvailable)
                      setPayoutDone(true)
                    }}
                  >
                    {fill(t.payoutConfirm, { a: money(payoutAvailable) })}
                  </button>
                </>
              )}
            </div>
            <BottomNav screen={screen} go={go} t={t} badge={badge} role={role} />
          </>
        )}

        {view === "receive" && (
          <>
            {header(t.receiveTitle)}
            {sellMode === "amount" && sellStep === "code" && sellLeft === 0 ? (
              <StateScreen
                tone="warn"
                icon="pending"
                title={t.receiveExpiredTitle}
                text={t.receiveExpiredText}
              >
                <button className="main-button" onClick={generateCode}>
                  <Icon name="retry" size={20} />
                  {t.receiveNewCode}
                </button>
                <button
                  className="secondary-button"
                  onClick={() => setSellStep("enter")}
                >
                  {t.receiveChange}
                </button>
              </StateScreen>
            ) : (
              <div className="screen flow-screen">
                <div className="mode-switch" role="group" aria-label={t.receiveTitle}>
                  <button
                    className={sellMode === "amount" ? "selected" : ""}
                    onClick={() => setSellMode("amount")}
                  >
                    {t.receiveModeAmount}
                  </button>
                  <button
                    className={sellMode === "static" ? "selected" : ""}
                    onClick={() => setSellMode("static")}
                  >
                    {t.receiveModeStatic}
                  </button>
                </div>

                {sellMode === "amount" && sellStep === "enter" && (
                  <>
                    <p className="lead">{t.receiveAmountHint}</p>
                    <section className="amount-panel">
                      <span>{t.receiveAmountLabel}</span>
                      <label
                        className={`amount-input ${sellTouched && sellAmount <= 0 ? "has-error" : ""}`}
                      >
                        <span>RM</span>
                        <input
                          aria-label={t.receiveAmountLabel}
                          autoComplete="off"
                          inputMode="decimal"
                          onBlur={() => setSellText(fixAmountText(sellText))}
                          onChange={(e) => {
                            setSellTouched(true)
                            setSellText(cleanAmount(e.target.value))
                          }}
                          pattern="[0-9]*[.]?[0-9]*"
                          placeholder={t.amountPlaceholder}
                          type="text"
                          value={sellText}
                        />
                      </label>
                      {sellTouched && sellAmount <= 0 && (
                        <span className="field-error" role="alert">
                          {t.receiveAmountRequired}
                        </span>
                      )}
                      {sellAmount > OFFLINE_LIMIT && (
                        <small>{t.receiveOverNote}</small>
                      )}
                    </section>
                    <button className="main-button" onClick={generateCode}>
                      {t.receiveGenerate}
                      <Icon name="arrow" size={20} />
                    </button>
                  </>
                )}

                {sellMode === "amount" && sellStep === "code" && (
                  <>
                    <section className="qr-panel">
                      <span className="qr-label">{t.merchantQr}</span>
                      <QrCode />
                      <strong className="qr-amount">RM{money(sellAmount)}</strong>
                      <small>
                        {STALL} · {t.receiveRef} {sellRef}
                      </small>
                      <p className={`qr-timer ${sellLeft <= 20 ? "low" : ""}`}>
                        <Icon name="pending" size={16} />
                        {fill(t.receiveValid, { t: mm(sellLeft) })}
                      </p>
                    </section>
                    <p className="hold-text">
                      <span className="pulse-dot" />
                      {t.receiveWaiting}
                    </p>
                    <p className="soft-note">{t.receiveOneUse}</p>
                    <button
                      className="secondary-button"
                      onClick={() => setSellStep("enter")}
                    >
                      {t.receiveChange}
                    </button>
                  </>
                )}

                {sellMode === "static" && (
                  <>
                    <p className="lead">{t.receiveStaticHint}</p>
                    <section className="qr-panel">
                      <span className="qr-label">{t.merchantQr}</span>
                      <QrCode />
                      <h2>{t.receiveQrHeading}</h2>
                      <small>{t.receiveStaticNote}</small>
                    </section>
                    <p className="hold-text">
                      <span className="pulse-dot" />
                      {t.receiveWaiting}
                    </p>
                  </>
                )}
              </div>
            )}
            <BottomNav screen={screen} go={go} t={t} badge={badge} role={role} />
          </>
        )}

        {view === "help" && (
          <>
            {header(t.navHelp, "profile")}
            <div className="screen flow-screen">
              <h1>{t.helpTitle}</h1>
              <p className="lead">{t.helpIntro}</p>
              <div className="recovery-steps">
                {[
                  [t.recovery1, t.recovery1Text],
                  [t.recovery2, t.recovery2Text],
                  [t.recovery3, t.recovery3Text],
                ].map(([title, text], index) => (
                  <article key={title}>
                    <i>{index + 1}</i>
                    <div>
                      <strong>{title}</strong>
                      <p>{text}</p>
                    </div>
                  </article>
                ))}
              </div>
              <div className="note">
                <Icon name="shield" size={20} />
                <p>
                  <span>{t.safetyNote}</span>
                </p>
              </div>
              <button className="main-button">
                <Icon name="signal" size={20} />
                {t.contactHelp}
              </button>
            </div>
          </>
        )}

        {view === "profile" && (
          <>
            {header(t.navProfile)}
            <div className="screen flow-screen">
              <section className="profile-head">
                <Avatar name={role === "merchant" ? STALL : BUYER} />
                <h1>{role === "merchant" ? STALL : BUYER}</h1>
                {role === "merchant" && (
                  <span className="role-badge">{t.accountSeller}</span>
                )}
              </section>
              <div className="option-list">
                <button
                  onClick={() => {
                    const next: Role = role === "merchant" ? "buyer" : "merchant"
                    setRole(next)
                    go(next === "merchant" ? "merchant" : "home")
                  }}
                >
                  <span className="method-icon">
                    <Icon name={role === "merchant" ? "wallet" : "merchant"} size={22} />
                  </span>
                  <span>
                    <strong>
                      {role === "merchant" ? t.toBuyer : t.toSeller}
                    </strong>
                    <small>
                      {role === "merchant" ? t.toBuyerHint : t.toSellerHint}
                    </small>
                  </span>
                </button>
                <button onClick={() => setLanguageOpen(true)}>
                  <span className="method-icon">
                    <Icon name="globe" size={22} />
                  </span>
                  <span>
                    <strong>{t.profileLanguage}</strong>
                    <small>{t.language}</small>
                  </span>
                </button>
                <button onClick={() => go("help")}>
                  <span className="method-icon">
                    <Icon name="help" size={22} />
                  </span>
                  <span>
                    <strong>{t.profileHelp}</strong>
                    <small>{t.profileHelpHint}</small>
                  </span>
                </button>
                <button
                  onClick={() => {
                    setAuthed(false)
                    setRole("buyer")
                    setScreen("home")
                  }}
                >
                  <span className="method-icon">
                    <Icon name="back" size={22} />
                  </span>
                  <span>
                    <strong>{t.logout}</strong>
                    <small>{t.logoutHint}</small>
                  </span>
                </button>
              </div>
            </div>
            <BottomNav screen={screen} go={go} t={t} badge={badge} role={role} />
          </>
        )}
      </main>

      <button className="demo-fab" onClick={() => setDemoOpen((open) => !open)}>
        {t.demoTitle}
      </button>
      {demoOpen && (
        <aside className="demo-panel">
          <strong>{t.demoTitle}</strong>
          {!authed && (
            <>
              <button onClick={() => setFillTick((n) => n + 1)}>
                {onboardingLabels(language).fill}
              </button>
              <div className="segmented wrap" role="group">
                <span>{onboardingLabels(language).kyc}</span>
                {onboardingLabels(language).modes.map(([mode, label]) => (
                  <button
                    className={kycMode === mode ? "selected" : ""}
                    key={mode}
                    onClick={() => setKycMode(mode)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button onClick={() => setResetTick((n) => n + 1)}>
                {onboardingLabels(language).restart}
              </button>
              <button
                className="reset"
                onClick={() => {
                  setAuthed(true)
                  setScreen("home")
                  setDemoOpen(false)
                }}
              >
                {onboardingLabels(language).skip}
              </button>
            </>
          )}
          {authed && (
            <>
          <button
            onClick={() =>
              jump(() => {
                setTapTries(1)
                go("tapfail")
              })
            }
          >
            {t.demoTap}
          </button>
          <button onClick={() => jump(() => go("qrexpired"))}>
            {t.demoQr}
          </button>
          <button
            onClick={() =>
              jump(() => {
                setRole("buyer")
                openScan(scanSource)
              })
            }
          >
            {t.demoScanOpen}
          </button>
          <div className="segmented wrap" role="group" aria-label={t.demoScan}>
            <span>{t.demoScan}</span>
            {(
              [
                ["timed", t.demoScanTimed],
                ["static", t.demoScanStatic],
                ["expired", t.demoScanExpired],
                ["invalid", t.demoScanBad],
              ] as [ScanSource, string][]
            ).map(([source, label]) => (
              <button
                className={scanSource === source ? "selected" : ""}
                key={source}
                onClick={() => setScanSource(source)}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={() =>
              jump(() => {
                changeAmount(60)
                go("limit")
              })
            }
          >
            {t.demoLimit}
          </button>
          <button
            onClick={() =>
              jump(() => {
                setPocketBalance(10)
                changeAmount(15)
                go("lowbalance")
              })
            }
          >
            {t.demoLow}
          </button>
          <button
            onClick={() =>
              jump(() => {
                setSyncMode("fail")
                setSyncTries(1)
                setConfirmed(2)
                setOnline(false)
                go("syncfail")
              })
            }
          >
            {t.demoFail}
          </button>
          <button
            onClick={() =>
              jump(() => {
                setSyncMode("expired")
                setPaused(true)
                go("expired")
              })
            }
          >
            {t.demoExpired}
          </button>
          <div className="segmented two" role="group" aria-label={t.demoInternet}>
            <span>{t.demoInternet}</span>
            <button
              className={online ? "selected" : ""}
              onClick={() => setOnline(true)}
            >
              {t.demoOn}
            </button>
            <button
              className={!online ? "selected" : ""}
              onClick={() => setOnline(false)}
            >
              {t.demoOff}
            </button>
          </div>
          <button
            onClick={() =>
              jump(() => {
                setRole("merchant")
                setReceivedAmount(
                  sellMode === "amount" ? sellAmount || 15 : 12.5,
                )
                go("received")
              })
            }
          >
            {t.demoReceived}
          </button>
          <button
            onClick={() =>
              jump(() => {
                setRole("merchant")
                setSellMode("amount")
                if (sellAmount <= 0) setSellText("15")
                setSellCount((n) => n + 1)
                setSellExpiresAt(Date.now() - 1000)
                setSellLeft(0)
                setSellStep("code")
                go("receive")
              })
            }
          >
            {t.demoSellExpired}
          </button>
          <div className="segmented" role="group" aria-label={t.demoNext}>
            <span>{t.demoNext}</span>
            {(
              [
                ["ok", t.demoOk],
                ["fail", t.demoBad],
                ["expired", t.demoExp],
              ] as [SyncMode, string][]
            ).map(([mode, label]) => (
              <button
                className={syncMode === mode ? "selected" : ""}
                key={mode}
                onClick={() => setSyncMode(mode)}
              >
                {label}
              </button>
            ))}
          </div>
          <button className="reset" onClick={resetDemo}>
            {t.demoReset}
          </button>
            </>
          )}
        </aside>
      )}

      {languageOpen && (
        <div className="modal-layer" onMouseDown={() => setLanguageOpen(false)}>
          <section
            className="language-sheet"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="sheet-heading">
              <h2>{t.chooseLanguage}</h2>
              <button
                className="round-button"
                aria-label={t.back}
                onClick={() => setLanguageOpen(false)}
              >
                <Icon name="close" size={20} />
              </button>
            </div>
            {(["ms", "en"] as const).map((option) => (
              <button
                className={`language-option ${
                  language === option ? "selected" : ""
                }`}
                key={option}
                onClick={() => {
                  setLanguage(option)
                  setLanguageOpen(false)
                }}
              >
                <span>
                  <strong>{copy[option].language}</strong>
                </span>
                {language === option && <Icon name="check" size={18} />}
              </button>
            ))}
            {["Iban", "Kadazandusun"].map((name) => (
              <button className="language-option future" disabled key={name}>
                <span>
                  <strong>{name}</strong>
                  <small>{t.comingSoon}</small>
                </span>
              </button>
            ))}
          </section>
        </div>
      )}
    </div>
  )
}
