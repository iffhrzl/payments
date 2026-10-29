import { useEffect, useState, type ReactNode } from "react"

type Language = "ms" | "en"
type Screen = "home" | "topup" | "method" | "tap" | "qr" | "paid" | "received" | "pending" | "sync" | "merchant" | "help"
type IconName = "arrow" | "back" | "bank" | "boat" | "cash" | "check" | "chevron" | "close" | "help" | "home" | "language" | "merchant" | "nfc" | "pending" | "plus" | "qr" | "receipt" | "shield" | "signal" | "sync" | "voice" | "wallet"

const copy = {
  ms: {
    code: "BM",
    language: "Bahasa Malaysia",
    online: "Online",
    offline: "Offline — bayaran masih boleh",
    buyer: "Pembeli",
    greeting: "Selamat pagi, Mak Liza",
    totalBalance: "Jumlah baki",
    offlinePocket: "Poket Offline",
    readyAnywhere: "Sedia digunakan tanpa internet",
    topUp: "Tambah nilai",
    payOffline: "Bayar offline",
    receive: "Terima",
    safetyTitle: "Had keselamatan anda",
    pocketMax: "Poket maks.",
    paymentMax: "Bayaran maks.",
    syncDays: "Hari untuk sync",
    recent: "Aktiviti terkini",
    pendingCount: "3 bayaran menunggu sync",
    pendingAmount: "RM47.00 belum diselesaikan",
    view: "Lihat",
    borderRate: "≈ Rp 277,600",
    rateDate: "Kadar dikemas kini 18 Jun 2025",
    navHome: "Utama",
    navPending: "Menunggu",
    navMerchant: "Peniaga",
    navHelp: "Bantuan",
    chooseLanguage: "Pilih bahasa",
    comingSoon: "Akan datang",
    close: "Tutup",
    back: "Kembali",
    topUpTitle: "Tambah Poket Offline",
    topUpIntro: "Pilih jumlah untuk disimpan bagi kegunaan tanpa signal.",
    connectedRequired: "Internet diperlukan untuk tambah nilai",
    connectedReady: "Sambungan selamat tersedia",
    pocketUsage: "RM80 daripada RM250 digunakan",
    chooseAmount: "Pilih jumlah",
    topUpButton: "Tambah",
    pocketAfter: "Baki selepas tambah nilai",
    simulateOnline: "Simulasi sambung internet",
    topUpSuccess: "Poket Offline sudah ditambah",
    done: "Selesai",
    chooseMethod: "Cara bayar offline",
    chooseMethodIntro: "Kedua-dua telefon tidak perlukan signal.",
    tapPhones: "Tap telefon",
    tapRecommended: "NFC · Paling mudah",
    scanQr: "Imbas QR",
    qrFallback: "Untuk telefon tanpa NFC",
    noPin: "Tiada PIN untuk bayaran kecil",
    confirmOnly: "Anda hanya perlu semak dan sahkan.",
    tapTitle: "Dekatkan telefon",
    tapInstruction: "Sentuhkan belakang telefon anda dengan telefon peniaga.",
    holdStill: "Pegang sekejap sehingga bergetar",
    amountToPay: "Jumlah bayaran",
    toMerchant: "kepada Tamu Segar",
    voiceLabel: "Baca jumlah dengan suara",
    voiceText: "Bayar lima belas ringgit kepada Tamu Segar",
    confirmPay: "Sahkan bayar RM15",
    tapDemo: "Simulasi telefon sudah disentuh",
    qrTitle: "Bayar dengan QR",
    qrStep1: "Peniaga tunjuk QR",
    qrStep2: "Pembeli imbas & sahkan",
    qrStep3: "Peniaga imbas resit",
    merchantQr: "QR peniaga",
    scanMerchant: "Mak Liza imbas kod ini",
    continueScan: "Kod sudah diimbas",
    confirmQr: "Sahkan bayaran RM15",
    receiptQr: "QR resit bertandatangan",
    merchantScan: "Peniaga imbas untuk simpan resit",
    completeQr: "Peniaga sudah imbas",
    signedReceipt: "Resit disahkan pada kedua-dua telefon",
    paid: "Sudah dibayar",
    paidMessage: "Akan sync apabila salah satu telefon kembali online",
    paidLikeCash: "Bayaran anda selamat seperti menyerahkan wang tunai.",
    receiptNumber: "Resit #BL-8241",
    showMerchant: "Tunjuk paparan peniaga",
    goPending: "Lihat bayaran menunggu",
    received: "Bayaran diterima",
    receivedMessage: "Anda menerima RM15 daripada Mak Liza",
    pendingUntilSync: "Menunggu sehingga sync",
    merchantReceipt: "Resit bertandatangan disimpan pada telefon ini.",
    merchantSummary: "Ringkasan peniaga",
    pendingTitle: "Bayaran menunggu",
    pendingIntro: "Selamat pada telefon anda. Sync apabila ada signal.",
    syncWithin: "Sync dalam",
    days3: "3 hari",
    days2: "2 hari",
    days1: "1 hari",
    today: "Hari ini",
    yesterday: "Semalam",
    signalSimulation: "Simulasi signal kembali",
    signalHint: "Hidupkan untuk selesaikan semua bayaran.",
    syncing: "Sedang sync resit selamat…",
    settled: "3 bayaran selesai",
    settledMessage: "Semua wang sudah dipindahkan dengan selamat.",
    pocketUpdated: "Baki Poket Offline dikemas kini",
    returnHome: "Kembali ke utama",
    collectedToday: "Dikumpul offline hari ini",
    transactions: "5 bayaran",
    merchantPending: "3 menunggu sync",
    cashSales: "Tunai",
    digitalSales: "Poket Offline",
    viewPending: "Lihat yang menunggu",
    switchBuyer: "Kembali ke pembeli",
    helpTitle: "Telefon hilang atau rosak?",
    helpIntro: "Wang anda masih boleh dipulihkan.",
    recovery1: "Log masuk pada telefon baharu",
    recovery1Text: "Gunakan nombor telefon dan pengesahan identiti anda.",
    recovery2: "Tempoh keselamatan",
    recovery2Text:
      "Tunggu 4 hari supaya resit offline lama boleh diselaraskan.",
    recovery3: "Baki dipulihkan",
    recovery3Text: "Baki yang belum digunakan masuk ke Poket Offline baharu.",
    contactHelp: "Hubungi bantuan melalui SMS",
    safetyNote: "Jangan kongsi kod pengesahan anda dengan sesiapa.",
  },
  en: {
    code: "EN",
    language: "English",
    online: "Online",
    offline: "Offline — payments still work",
    buyer: "Buyer",
    greeting: "Good morning, Mak Liza",
    totalBalance: "Total balance",
    offlinePocket: "Offline Pocket",
    readyAnywhere: "Ready to use without internet",
    topUp: "Top up",
    payOffline: "Pay offline",
    receive: "Receive",
    safetyTitle: "Your safety limits",
    pocketMax: "Pocket max.",
    paymentMax: "Payment max.",
    syncDays: "Days to sync",
    recent: "Recent activity",
    pendingCount: "3 payments waiting to sync",
    pendingAmount: "RM47.00 not yet settled",
    view: "View",
    borderRate: "≈ Rp 277,600",
    rateDate: "Rate last updated 18 Jun 2025",
    navHome: "Home",
    navPending: "Pending",
    navMerchant: "Merchant",
    navHelp: "Help",
    chooseLanguage: "Choose language",
    comingSoon: "Coming soon",
    close: "Close",
    back: "Back",
    topUpTitle: "Top up Offline Pocket",
    topUpIntro: "Choose an amount to keep for use without signal.",
    connectedRequired: "Internet is required to top up",
    connectedReady: "Secure connection available",
    pocketUsage: "RM80 of RM250 used",
    chooseAmount: "Choose amount",
    topUpButton: "Add",
    pocketAfter: "Balance after top up",
    simulateOnline: "Simulate internet connection",
    topUpSuccess: "Offline Pocket topped up",
    done: "Done",
    chooseMethod: "How to pay offline",
    chooseMethodIntro: "Neither phone needs a signal.",
    tapPhones: "Tap phones",
    tapRecommended: "NFC · Easiest",
    scanQr: "Scan QR",
    qrFallback: "For phones without NFC",
    noPin: "No PIN for small payments",
    confirmOnly: "Simply review and confirm.",
    tapTitle: "Bring phones together",
    tapInstruction: "Touch the back of your phone to the merchant's phone.",
    holdStill: "Hold still until the phones vibrate",
    amountToPay: "Payment amount",
    toMerchant: "to Tamu Segar",
    voiceLabel: "Read amount aloud",
    voiceText: "Pay fifteen ringgit to Tamu Segar",
    confirmPay: "Confirm RM15 payment",
    tapDemo: "Simulate phones touching",
    qrTitle: "Pay with QR",
    qrStep1: "Merchant shows QR",
    qrStep2: "Buyer scans & confirms",
    qrStep3: "Merchant scans receipt",
    merchantQr: "Merchant QR",
    scanMerchant: "Mak Liza scans this code",
    continueScan: "Code scanned",
    confirmQr: "Confirm RM15 payment",
    receiptQr: "Signed receipt QR",
    merchantScan: "Merchant scans to store the receipt",
    completeQr: "Merchant has scanned",
    signedReceipt: "Receipt signed on both phones",
    paid: "Paid",
    paidMessage: "Will sync when either phone is back online",
    paidLikeCash: "Your payment is secure, just like handing over cash.",
    receiptNumber: "Receipt #BL-8241",
    showMerchant: "Show merchant view",
    goPending: "View pending payments",
    received: "Payment received",
    receivedMessage: "You received RM15 from Mak Liza",
    pendingUntilSync: "Pending until sync",
    merchantReceipt: "A signed receipt is stored on this phone.",
    merchantSummary: "Merchant summary",
    pendingTitle: "Pending payments",
    pendingIntro: "Safe on your phone. Sync when you have signal.",
    syncWithin: "Sync within",
    days3: "3 days",
    days2: "2 days",
    days1: "1 day",
    today: "Today",
    yesterday: "Yesterday",
    signalSimulation: "Simulate signal returns",
    signalHint: "Turn on to settle all payments.",
    syncing: "Syncing secure receipts…",
    settled: "3 payments settled",
    settledMessage: "All money has been transferred safely.",
    pocketUpdated: "Offline Pocket balance updated",
    returnHome: "Return home",
    collectedToday: "Collected offline today",
    transactions: "5 payments",
    merchantPending: "3 waiting to sync",
    cashSales: "Cash",
    digitalSales: "Offline Pocket",
    viewPending: "View pending payments",
    switchBuyer: "Return to buyer",
    helpTitle: "Lost or broken phone?",
    helpIntro: "Your money can still be recovered.",
    recovery1: "Sign in on a new phone",
    recovery1Text: "Use your phone number and identity verification.",
    recovery2: "Safety waiting period",
    recovery2Text: "Wait 4 days so old offline receipts can sync.",
    recovery3: "Balance is restored",
    recovery3Text: "Unused funds move into your new Offline Pocket.",
    contactHelp: "Contact support by SMS",
    safetyNote: "Never share your verification code with anyone.",
  },
} as const

function Icon({ name, size = 26 }: { name: IconName size?: number }) {
  const icons: Record<IconName, ReactNode> = {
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
    bank: (
      <>
        <path d="m3 9 9-5 9 5" />
        <path d="M5 10h14M7 10v7m5-7v7m5-7v7M4 20h16" />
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
    language: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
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
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    qr: (
      <>
        <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2M20 14v3h-3v3M14 18v2" />
      </>
    ),
    receipt: (
      <>
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" />
        <path d="M9 8h6M9 12h6M9 16h3" />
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
        <path
          d="M5 17h.01M2 13a5 5 0 0 1 6 0M-1 9a9 9 0 0 1 12 0"
          transform="translate(5)"
        />
      </>
    ),
    sync: (
      <>
        <path d="M20 7h-5V2" />
        <path d="M20 7a8 8 0 0 0-14-2M4 17h5v5" />
        <path d="M4 17a8 8 0 0 0 14 2" />
      </>
    ),
    voice: (
      <>
        <path d="M11 5 7 9H4v6h3l4 4Z" />
        <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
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

function HornbillMascot({
  size = 96,
  mood = "happy",
}: {
  size?: number
  mood?: "happy" | "help"
}) {
  return (
    <svg
      aria-label="BorneoLink hornbill mascot"
      className="hornbill"
      height={size}
      viewBox="0 0 150 150"
      width={size}
    >
      <ellipse cx="76" cy="137" rx="47" ry="8" fill="#173f38" opacity=".12" />
      <path
        d="M47 74c-9 19-7 45 7 57 14 11 40 9 50-6 9-14 4-38-8-50-14-13-41-15-49-1Z"
        fill="#2f7462"
        stroke="#173f38"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M54 91c5 24 19 38 39 38 8-12 7-30-2-40-10-11-28-10-37 2Z"
        fill="#f5e4b2"
        stroke="#173f38"
        strokeWidth="4"
      />
      <path
        d="M79 106c-15-13-30-9-33 2 6 13 18 21 32 22 8-7 8-17 1-24Z"
        fill="#ad613d"
        stroke="#173f38"
        strokeWidth="4"
      />
      <path
        d="m53 119-21 14 29 1"
        fill="none"
        stroke="#173f38"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M73 66c-1-19 9-37 27-39 20-2 34 14 28 31-5 16-24 26-40 22-8-2-14-7-15-14Z"
        fill="#f7f3e9"
        stroke="#173f38"
        strokeWidth="5"
      />
      <path
        d="M93 33c5-15 24-20 34-10 4 4 5 10 2 15-11-4-23-5-36-5Z"
        fill="#e9845f"
        stroke="#173f38"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M111 46c14-5 28-3 35 4-7 16-25 24-47 18l12-22Z"
        fill="#e5b74b"
        stroke="#173f38"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M112 56c11-2 20-1 27 1"
        fill="none"
        stroke="#fff3c9"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="103" cy="46" r="6" fill="#173f38" />
      <circle cx="101" cy="44" r="2" fill="white" />
      {mood === "help" ? (
        <>
          <path
            d="M55 61c-7-12-19-10-22-2-2 7 3 12 10 13"
            fill="#7fb7d1"
            stroke="#173f38"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <text
            x="39"
            y="67"
            fill="#173f38"
            fontFamily="Manrope, sans-serif"
            fontSize="15"
            fontWeight="800"
          >
            ?
          </text>
        </>
      ) : (
        <path
          d="M91 55c3 3 7 3 10 0"
          fill="none"
          stroke="#173f38"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
      <path
        d="M57 84c8-6 16-7 23-4"
        fill="none"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
        opacity=".55"
      />
      <path
        d="M37 136h66"
        fill="none"
        stroke="#6f4d3d"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M65 132v-7m18 7v-7"
        stroke="#173f38"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CuteAvatar({
  kind,
  size = 48,
}: {
  kind: "liza" | "rahim" | "merchant"
  size?: number
}) {
  const palette = {
    liza: { bg: "#f5d8c7", cloth: "#ad613d", shirt: "#e5b74b" },
    rahim: { bg: "#d8e8e4", cloth: "#2f7462", shirt: "#7fb7d1" },
    merchant: { bg: "#f4e3ad", cloth: "#6f4d3d", shirt: "#e9845f" },
  }[kind]
  return (
    <svg
      aria-hidden="true"
      className="cute-avatar"
      height={size}
      viewBox="0 0 64 64"
      width={size}
    >
      <circle
        cx="32"
        cy="32"
        r="29"
        fill={palette.bg}
        stroke="#173f38"
        strokeWidth="3"
      />
      {kind === "merchant" && (
        <path
          d="M16 22h32l-5-9H21Z"
          fill="#e5b74b"
          stroke="#173f38"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {kind === "liza" && (
        <path
          d="M14 38c0-19 7-29 19-29 13 0 19 12 18 31-11-8-26-8-37-2Z"
          fill={palette.cloth}
          stroke="#173f38"
          strokeWidth="3"
        />
      )}
      <circle
        cx="32"
        cy="30"
        r="14"
        fill="#c98763"
        stroke="#173f38"
        strokeWidth="3"
      />
      {kind !== "liza" && (
        <path
          d="M19 27c1-12 8-17 16-15 7 1 11 7 11 13-9-4-18-3-27 2Z"
          fill={palette.cloth}
          stroke="#173f38"
          strokeWidth="3"
        />
      )}
      <circle cx="27" cy="30" r="2" fill="#173f38" />
      <circle cx="38" cy="30" r="2" fill="#173f38" />
      <circle cx="26.5" cy="29.5" r=".7" fill="white" />
      <circle cx="37.5" cy="29.5" r=".7" fill="white" />
      <path
        d="M28 37c3 2 6 2 9 0"
        fill="none"
        stroke="#173f38"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M13 61c2-13 10-19 19-19s18 7 20 19"
        fill={palette.shirt}
        stroke="#173f38"
        strokeWidth="3"
      />
      <path
        d="M18 18c3-5 8-8 13-8"
        fill="none"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".55"
      />
    </svg>
  )
}

function QrCode() {
  const cells =
    "111111101010111111110100001011100100001101110101011101101110101011101101110101000001011101101110101011101110100001010001100001111111101010101111111000000001101000001101011101101110101001110001011101011101110100010100010111011111111010101001101".split(
      "",
    )
  return (
    <div className="qr-code" aria-label="QR code">
      {cells.slice(0, 225).map((cell, index) => (
        <i className={cell === "1" ? "filled" : ""} key={index} />
      ))}
    </div>
  )
}

function Header({
  title,
  onBack,
  language,
  setLanguageOpen,
  online,
}: {
  title?: string
  onBack?: () => void
  language: Language
  setLanguageOpen: () => void
  online: boolean
}) {
  const t = copy[language]
  return (
    <header className="app-header">
      {onBack ? (
        <button className="round-button" onClick={onBack} aria-label={t.back}>
          <Icon name="back" size={23} />
        </button>
      ) : !title ? (
        <div className="brand">
          <span className="brand-mark">
            <i />
            <i />
            <i />
          </span>
          <span>
            Borneo<strong>Link</strong>
          </span>
        </div>
      ) : null}
      {title && <strong className="header-title">{title}</strong>}
      <div className="header-actions">
        <span className={`status-chip ${online ? "online" : ""}`}>
          <i />
          {online ? t.online : t.offline}
        </span>
        <button className="language-button" onClick={setLanguageOpen}>
          {t.code}
        </button>
      </div>
    </header>
  )
}

function BottomNav({
  screen,
  go,
  t,
}: {
  screen: Screen
  go: (screen: Screen) => void
  t: typeof copy.ms | typeof copy.en
}) {
  const items: [Screen, IconName, string][] = [
    ["home", "home", t.navHome],
    ["pending", "pending", t.navPending],
    ["merchant", "merchant", t.navMerchant],
    ["help", "help", t.navHelp],
  ]
  return (
    <nav className="bottom-nav">
      {items.map(([target, icon, label]) => (
        <button
          className={screen === target ? "active" : ""}
          key={target}
          onClick={() => go(target)}
        >
          <Icon name={icon} size={24} />
          <span>{label}</span>
          {target === "pending" && <i className="nav-badge">3</i>}
        </button>
      ))}
    </nav>
  )
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    (localStorage.getItem("borneolink-language") ??
      localStorage.getItem("sungaipay-language")) === "en"
      ? "en"
      : "ms",
  )
  const [screen, setScreen] = useState<Screen>("home")
  const [online, setOnline] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const [topUpAmount, setTopUpAmount] = useState(50)
  const [pocketBalance, setPocketBalance] = useState(80)
  const [topUpDone, setTopUpDone] = useState(false)
  const [qrStep, setQrStep] = useState(0)
  const [syncing, setSyncing] = useState(false)
  const t = copy[language]

  useEffect(() => {
    document.documentElement.lang = language
    localStorage.setItem("borneolink-language", language)
  }, [language])

  const go = (next: Screen) => {
    setScreen(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const topUp = () => {
    if (!online) return
    setPocketBalance((amount) => Math.min(250, amount + topUpAmount))
    setTopUpDone(true)
  }

  const runSync = () => {
    setOnline(true)
    setSyncing(true)
    window.setTimeout(() => {
      setSyncing(false)
      go("sync")
    }, 900)
  }

  const speakPayment = () => {
    if (!("speechSynthesis" in window)) return
    window.speechSynthesis.cancel()
    const message = new SpeechSynthesisUtterance(t.voiceText)
    message.lang = language === "ms" ? "ms-MY" : "en-MY"
    window.speechSynthesis.speak(message)
  }

  const standardHeader = (title?: string, back: Screen = "home") => (
    <Header
      title={title}
      onBack={() => go(back)}
      language={language}
      setLanguageOpen={() => setLanguageOpen(true)}
      online={online}
    />
  )

  return (
    <div className="app-shell">
      <main className="app">
        {screen === "home" && (
          <>
            <Header
              language={language}
              setLanguageOpen={() => setLanguageOpen(true)}
              online={online}
            />
            <div className="motif-band">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="screen home-screen">
              <div className="hello-row">
                <div>
                  <span>Kapit · Sarawak</span>
                  <p className="hello">{t.greeting}</p>
                </div>
                <HornbillMascot size={88} />
              </div>
              <section className="main-balance">
                <div>
                  <span>{t.totalBalance}</span>
                  <strong>RM 1,248.60</strong>
                </div>
                <Icon name="wallet" size={32} />
              </section>
              <section className="pocket-card">
                <div className="pocket-card__top">
                  <span className="pocket-icon">
                    <Icon name="shield" size={26} />
                  </span>
                  <div>
                    <span>{t.offlinePocket}</span>
                    <strong>RM {pocketBalance.toFixed(2)}</strong>
                  </div>
                  <span className="ready-pill">
                    <i />
                    {t.readyAnywhere}
                  </span>
                </div>
                <div className="pocket-actions">
                  <button onClick={() => go("topup")}>
                    <Icon name="plus" size={22} />
                    {t.topUp}
                  </button>
                  <button className="primary" onClick={() => go("method")}>
                    <Icon name="nfc" size={23} />
                    {t.payOffline}
                  </button>
                  <button onClick={() => go("merchant")}>
                    <Icon name="qr" size={22} />
                    {t.receive}
                  </button>
                </div>
              </section>
              <section className="safety-strip">
                <p>
                  <Icon name="shield" size={20} />
                  {t.safetyTitle}
                </p>
                <div>
                  <span>
                    <strong>RM250</strong>
                    {t.pocketMax}
                  </span>
                  <span>
                    <strong>RM50</strong>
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
                <span className="pending-icon">
                  <Icon name="pending" size={24} />
                </span>
                <span>
                  <strong>{t.pendingCount}</strong>
                  <small>{t.pendingAmount}</small>
                </span>
                <Icon name="chevron" size={20} />
              </button>
              <div className="conversion-line">
                <span>{t.borderRate}</span>
                <small>{t.rateDate}</small>
              </div>
            </div>
            <BottomNav screen={screen} go={go} t={t} />
          </>
        )}

        {screen === "topup" && (
          <>
            {standardHeader(t.topUpTitle)}
            <div className="screen flow-screen">
              {topUpDone ? (
                <section className="success-panel compact">
                  <span className="success-icon">
                    <Icon name="check" size={38} />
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
                  <div
                    className={`connection-notice ${online ? "connected" : ""}`}
                  >
                    <Icon name={online ? "shield" : "signal"} size={23} />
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
                      <i style={{ width: `${(pocketBalance / 250) * 100}%` }} />
                    </div>
                    <p>{t.pocketUsage.replace("80", String(pocketBalance))}</p>
                  </section>
                  <h2 className="field-title">{t.chooseAmount}</h2>
                  <div className="amount-grid">
                    {[20, 50, 100].map((amount) => (
                      <button
                        className={topUpAmount === amount ? "selected" : ""}
                        onClick={() => setTopUpAmount(amount)}
                        key={amount}
                      >
                        RM{amount}
                      </button>
                    ))}
                  </div>
                  <div className="after-row">
                    <span>{t.pocketAfter}</span>
                    <strong>
                      RM {Math.min(250, pocketBalance + topUpAmount).toFixed(2)}
                    </strong>
                  </div>
                  {!online && (
                    <button
                      className="signal-toggle"
                      onClick={() => setOnline(true)}
                    >
                      <span>
                        <Icon name="signal" size={22} />
                        {t.simulateOnline}
                      </span>
                      <i />
                    </button>
                  )}
                  <button
                    className="main-button"
                    disabled={!online || pocketBalance >= 250}
                    onClick={topUp}
                  >
                    {t.topUpButton} RM{topUpAmount}
                  </button>
                </>
              )}
            </div>
          </>
        )}

        {screen === "method" && (
          <>
            {standardHeader(t.chooseMethod)}
            <div className="screen flow-screen">
              <p className="lead">{t.chooseMethodIntro}</p>
              <div className="offline-reassurance">
                <Icon name="shield" size={24} />
                <span>{t.offline}</span>
              </div>
              <button
                className="method-card featured"
                onClick={() => go("tap")}
              >
                <span className="method-icon">
                  <Icon name="nfc" size={38} />
                </span>
                <span>
                  <strong>{t.tapPhones}</strong>
                  <small>{t.tapRecommended}</small>
                </span>
                <Icon name="chevron" size={24} />
              </button>
              <button
                className="method-card"
                onClick={() => {
                  setQrStep(0)
                  go("qr")
                }}
              >
                <span className="method-icon">
                  <Icon name="qr" size={36} />
                </span>
                <span>
                  <strong>{t.scanQr}</strong>
                  <small>{t.qrFallback}</small>
                </span>
                <Icon name="chevron" size={24} />
              </button>
              <div className="no-pin-note">
                <Icon name="shield" size={23} />
                <p>
                  <strong>{t.noPin}</strong>
                  <span>{t.confirmOnly}</span>
                </p>
              </div>
              <div className="limit-reminder">
                <span>{t.paymentMax}</span>
                <strong>RM50</strong>
              </div>
            </div>
          </>
        )}

        {screen === "tap" && (
          <>
            {standardHeader(t.tapTitle, "method")}
            <div className="screen flow-screen centered">
              <p className="lead">{t.tapInstruction}</p>
              <div className="tap-animation">
                <div className="phone phone-buyer">
                  <CuteAvatar kind="liza" size={60} />
                  <i />
                </div>
                <div className="nfc-waves">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="phone phone-merchant">
                  <CuteAvatar kind="merchant" size={60} />
                  <i />
                </div>
              </div>
              <p className="hold-text">
                <span className="pulse-dot" />
                {t.holdStill}
              </p>
              <section className="payment-review">
                <span>{t.amountToPay}</span>
                <strong>RM15.00</strong>
                <small>{t.toMerchant}</small>
                <button
                  className="voice-button"
                  aria-label={t.voiceLabel}
                  onClick={speakPayment}
                >
                  <Icon name="voice" size={24} />
                  {t.voiceLabel}
                </button>
              </section>
              <button className="main-button" onClick={() => go("paid")}>
                {t.confirmPay}
                <Icon name="check" size={22} />
              </button>
              <button className="demo-link" onClick={() => go("paid")}>
                {t.tapDemo}
              </button>
            </div>
          </>
        )}

        {screen === "qr" && (
          <>
            {standardHeader(t.qrTitle, "method")}
            <div className="screen flow-screen centered">
              <div className="stepper">
                {[t.qrStep1, t.qrStep2, t.qrStep3].map((label, index) => (
                  <div className={index <= qrStep ? "active" : ""} key={label}>
                    <i>
                      {index < qrStep ? (
                        <Icon name="check" size={15} />
                      ) : (
                        index + 1
                      )}
                    </i>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              <section className="qr-panel">
                <span className="qr-label">
                  {qrStep === 2 ? t.receiptQr : t.merchantQr}
                </span>
                <QrCode />
                <h2>{qrStep === 2 ? t.merchantScan : t.scanMerchant}</h2>
                {qrStep === 2 && (
                  <p className="signed-note">
                    <Icon name="shield" size={20} />
                    {t.signedReceipt}
                  </p>
                )}
              </section>
              {qrStep === 0 && (
                <button className="main-button" onClick={() => setQrStep(1)}>
                  {t.continueScan}
                  <Icon name="arrow" size={22} />
                </button>
              )}
              {qrStep === 1 && (
                <button className="main-button" onClick={() => setQrStep(2)}>
                  {t.confirmQr}
                  <Icon name="check" size={22} />
                </button>
              )}
              {qrStep === 2 && (
                <button className="main-button" onClick={() => go("paid")}>
                  {t.completeQr}
                  <Icon name="check" size={22} />
                </button>
              )}
            </div>
          </>
        )}

        {screen === "paid" && (
          <>
            {standardHeader(undefined, "home")}
            <div className="screen success-screen">
              <div className="receipt-motif">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <span className="success-icon large">
                <Icon name="check" size={48} />
              </span>
              <p className="success-kicker">{t.signedReceipt}</p>
              <h1>{t.paid}</h1>
              <strong className="hero-amount">RM15.00</strong>
              <p className="merchant-name">Tamu Segar</p>
              <div className="pending-status">
                <Icon name="pending" size={24} />
                <span>
                  <strong>{t.paidMessage}</strong>
                  <small>{t.paidLikeCash}</small>
                </span>
              </div>
              <div className="receipt-line">
                <span>{t.receiptNumber}</span>
                <button
                  className="voice-button icon-only"
                  aria-label={t.voiceLabel}
                  onClick={speakPayment}
                >
                  <Icon name="voice" size={25} />
                </button>
              </div>
              <button className="main-button" onClick={() => go("received")}>
                {t.showMerchant}
                <Icon name="arrow" size={22} />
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

        {screen === "received" && (
          <>
            {standardHeader(undefined, "paid")}
            <div className="screen success-screen merchant-success">
              <span className="role-pill">
                <Icon name="merchant" size={20} />
                {t.navMerchant}
              </span>
              <span className="success-icon large">
                <Icon name="check" size={48} />
              </span>
              <h1>{t.received}</h1>
              <strong className="hero-amount">RM15.00</strong>
              <p className="merchant-name">Mak Liza</p>
              <div className="pending-status gold">
                <Icon name="pending" size={24} />
                <span>
                  <strong>{t.receivedMessage}</strong>
                  <small>{t.pendingUntilSync}</small>
                </span>
              </div>
              <p className="signed-receipt-line">
                <Icon name="receipt" size={23} />
                {t.merchantReceipt}
              </p>
              <button className="main-button" onClick={() => go("merchant")}>
                {t.merchantSummary}
                <Icon name="arrow" size={22} />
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

        {screen === "pending" && (
          <>
            <Header
              title={t.pendingTitle}
              onBack={() => go("home")}
              language={language}
              setLanguageOpen={() => setLanguageOpen(true)}
              online={online}
            />
            <div className="screen flow-screen">
              <p className="lead">{t.pendingIntro}</p>
              <section className="sync-control">
                <span className="sync-control__icon">
                  <Icon name={online ? "signal" : "sync"} size={25} />
                </span>
                <span>
                  <strong>{t.signalSimulation}</strong>
                  <small>{syncing ? t.syncing : t.signalHint}</small>
                </span>
                <button
                  className={`switch ${online ? "on" : ""}`}
                  onClick={runSync}
                  disabled={syncing}
                >
                  <i />
                </button>
              </section>
              <p className="date-heading">{t.today}</p>
              <div className="payment-list">
                <article>
                  <span className="illustrated-avatar">
                    <CuteAvatar kind="merchant" size={48} />
                  </span>
                  <div>
                    <strong>Tamu Segar</strong>
                    <small>
                      10:42 · {t.syncWithin} <b>{t.days3}</b>
                    </small>
                  </div>
                  <strong>− RM15</strong>
                  <i className="pending-dot" />
                </article>
                <article>
                  <span className="illustrated-avatar">
                    <CuteAvatar kind="rahim" size={48} />
                  </span>
                  <div>
                    <strong>Abang Rahim</strong>
                    <small>
                      08:15 · {t.syncWithin} <b>{t.days3}</b>
                    </small>
                  </div>
                  <strong>− RM12</strong>
                  <i className="pending-dot" />
                </article>
              </div>
              <p className="date-heading">{t.yesterday}</p>
              <div className="payment-list">
                <article>
                  <span className="avatar-gold">
                    <Icon name="boat" size={23} />
                  </span>
                  <div>
                    <strong>Bot Ekspres Kapit</strong>
                    <small>
                      16:30 · {t.syncWithin} <b>{t.days2}</b>
                    </small>
                  </div>
                  <strong>− RM20</strong>
                  <i className="pending-dot urgent" />
                </article>
              </div>
              <div className="receipt-safe">
                <Icon name="shield" size={24} />
                <span>{t.signedReceipt}</span>
              </div>
            </div>
            <BottomNav screen={screen} go={go} t={t} />
          </>
        )}

        {screen === "sync" && (
          <>
            <Header
              language={language}
              setLanguageOpen={() => setLanguageOpen(true)}
              online={true}
            />
            <div className="screen success-screen sync-success">
              <div className="signal-celebration">
                <i />
                <i />
                <i />
                <span className="mascot-celebration">
                  <HornbillMascot size={118} />
                </span>
              </div>
              <h1>{t.settled}</h1>
              <p>{t.settledMessage}</p>
              <div className="settled-total">
                <span>RM47.00</span>
                <small>{t.pocketUpdated}</small>
              </div>
              <div className="settled-items">
                <span>
                  <Icon name="check" size={20} />
                  Tamu Segar <strong>RM15</strong>
                </span>
                <span>
                  <Icon name="check" size={20} />
                  Abang Rahim <strong>RM12</strong>
                </span>
                <span>
                  <Icon name="check" size={20} />
                  Bot Ekspres Kapit <strong>RM20</strong>
                </span>
              </div>
              <button className="main-button" onClick={() => go("home")}>
                {t.returnHome}
              </button>
            </div>
          </>
        )}

        {screen === "merchant" && (
          <>
            <Header
              title={t.merchantSummary}
              language={language}
              setLanguageOpen={() => setLanguageOpen(true)}
              online={online}
            />
            <div className="screen flow-screen merchant-screen">
              <span className="role-pill">
                <Icon name="merchant" size={20} />
                {t.navMerchant}
              </span>
              <section className="merchant-total">
                <span>{t.collectedToday}</span>
                <strong>RM126.00</strong>
                <small>{t.transactions}</small>
              </section>
              <div className="summary-grid">
                <article>
                  <Icon name="pending" size={27} />
                  <strong>RM47</strong>
                  <span>{t.merchantPending}</span>
                </article>
                <article>
                  <Icon name="check" size={27} />
                  <strong>RM79</strong>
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
                  <strong>RM54</strong>
                </div>
                <div>
                  <span>
                    <i className="digital-color" />
                    {t.digitalSales}
                  </span>
                  <strong>RM72</strong>
                </div>
              </section>
              <button className="main-button" onClick={() => go("pending")}>
                {t.viewPending}
                <Icon name="chevron" size={22} />
              </button>
              <button className="secondary-button" onClick={() => go("home")}>
                {t.switchBuyer}
              </button>
            </div>
            <BottomNav screen={screen} go={go} t={t} />
          </>
        )}

        {screen === "help" && (
          <>
            <Header
              title={t.navHelp}
              language={language}
              setLanguageOpen={() => setLanguageOpen(true)}
              online={online}
            />
            <div className="screen flow-screen help-screen">
              <span className="help-illustration">
                <HornbillMascot size={116} mood="help" />
              </span>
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
              <div className="safety-warning">
                <Icon name="shield" size={23} />
                {t.safetyNote}
              </div>
              <button className="main-button">
                <Icon name="signal" size={22} />
                {t.contactHelp}
              </button>
            </div>
            <BottomNav screen={screen} go={go} t={t} />
          </>
        )}
      </main>

      {languageOpen && (
        <div className="modal-layer" onMouseDown={() => setLanguageOpen(false)}>
          <section
            className="language-sheet"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="sheet-handle" />
            <div className="sheet-heading">
              <h2>{t.chooseLanguage}</h2>
              <button
                className="round-button"
                onClick={() => setLanguageOpen(false)}
              >
                <Icon name="close" size={22} />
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
                  <small>{option === "ms" ? "Malay" : "Bahasa Inggeris"}</small>
                </span>
                {language === option && (
                  <i>
                    <Icon name="check" size={18} />
                  </i>
                )}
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
