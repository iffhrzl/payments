import { useEffect, useState, type ReactNode } from "react"

type IconName = "activity" | "arrow" | "bank" | "bell" | "bluetooth" | "cash" | "check" | "chevron" | "close" | "eye" | "home" | "map" | "pay" | "plus" | "qr" | "receive" | "shield" | "signal" | "user" | "wallet" | "warning" | "wifi"
type Language = "ms" | "en" | "ms-sw" | "ms-sb" | "iban" | "kadazan"

const copy = {
  ms: {
    code: "BM",
    languageName: "Bahasa Melayu",
    profileLabel: "Buka profil",
    weakConnection: "Sambungan lemah",
    offlineReady: "Offline Pay sedia digunakan",
    protected: "Dilindungi",
    greeting: "Selamat pagi, Aisyah",
    moneyOnePlace: "Semua wang anda,|satu tempat.",
    balanceToggle: "Tunjuk atau sembunyikan baki",
    availableBalance: "Jumlah baki tersedia",
    walletsCount: "3 dompet",
    quickActions: "Tindakan pantas",
    whatToDo: "Apa yang anda mahu buat?",
    pay: "Bayar",
    receive: "Terima",
    topUp: "Tambah nilai",
    scanQr: "Imbas QR",
    paymentSaved: "Bayaran RM 18.50 disimpan",
    sendWhenOnline: "Akan dihantar apabila talian kembali",
    pendingPayments: "2 bayaran menunggu",
    autoSync: "Disimpan selamat · Sync automatik",
    nearest: "Terdekat · 1.2 km",
    needCash: "Perlu wang tunai?",
    agentOpen: "Kedai Runcit Murni ialah Ejen BSN dan dibuka sekarang.",
    viewDirections: "Lihat arah",
    cashServices: "Cash-in & cash-out",
    nearbyAgents: "Ejen berdekatan",
    offlineMap: "Peta ini tersedia walaupun tanpa internet.",
    openUntil: "Ejen BSN · Buka hingga 7:00 malam",
    paymentRecord: "Rekod pembayaran",
    activity: "Aktiviti",
    recordsSafe: "Semua rekod selamat",
    transactionsSync: "2 transaksi akan diselaraskan",
    today: "Hari ini",
    groceries: "Barangan dapur",
    pendingSync: "Menunggu sync",
    electricityBill: "Bil elektrik",
    complete: "Selesai",
    aidPayment: "Bayaran diterima",
    yourAccount: "Akaun anda",
    profile: "Profil",
    languageVoice: "Bahasa & suara",
    linkedWallets: "Dompet yang dipautkan",
    offlineSecurity: "Keselamatan Offline Pay",
    smsHelp: "Bantuan melalui SMS",
    home: "Utama",
    agents: "Ejen",
    mainNavigation: "Navigasi utama",
    payOffline: "Bayar tanpa internet",
    close: "Tutup",
    payTo: "Bayar kepada",
    amount: "Jumlah",
    safeToContinue: "Selamat untuk diteruskan",
    tokenNote: "Token disulitkan dan sah untuk satu bayaran sahaja.",
    savePayOffline: "Simpan & bayar offline",
    bluetoothNote: "Bluetooth akan digunakan. Tiada caj data.",
    linkedAccounts: "Akaun dipautkan",
    yourWallets: "Dompet anda",
    linkNewAccount: "Pautkan akaun baharu",
    easyToUnderstand: "Mudah difahami",
    chooseLanguage: "Pilih bahasa",
    languageDescription: "Pilihan anda akan disimpan pada peranti ini.",
    notifications: "Pemberitahuan",
    paymentNeedsAttention: "1 bayaran perlukan perhatian",
    paymentFailed: "Bayaran tidak berjaya",
    paymentFailedDetail: "RM 18.50 · Kedai Runcit Murni",
    choosePaymentMethod: "Pilih cara bayaran lain untuk selesaikan sekarang.",
    resolvePayment: "Selesaikan bayaran",
    wifiRecovery: "Sambung semula & selaraskan",
    wifiRecoveryDetail:
      "Pergi ke lokasi Wi-Fi terdekat untuk memproses transaksi 24 jam terakhir.",
    wifiAvailable: "Wi-Fi percuma tersedia",
    syncLastDay: "Selaras transaksi 24 jam",
    getDirections: "Dapatkan arah",
    connectivityPoints: "Lokasi sambungan",
    cashAndWifi: "Ejen BSN · Wi-Fi · Buka hingga 7:00 malam",
    wifiOnly: "Hab MySRBN · Wi-Fi komuniti",
    pendingPayment: "Bayaran tertunda",
    couldNotComplete: "Bayaran ini tidak dapat diselesaikan secara automatik.",
    selectAnotherMethod: "Pilih cara bayaran",
    cash: "Bayar tunai",
    cashDetail: "Tunjukkan rujukan ini kepada peniaga",
    qrPayment: "Imbas DuitNow QR",
    qrDetail: "Cuba semula menggunakan QR peniaga",
    bankTransfer: "Pindahan bank",
    bankDetail: "Bayar terus daripada akaun bank",
    methodUpdated: "Cara bayaran dikemas kini",
    methodUpdatedDetail: "Bayaran tertunda telah diselesaikan.",
  },
  en: {
    code: "EN",
    languageName: "English",
    profileLabel: "Open profile",
    weakConnection: "Weak connection",
    offlineReady: "Offline Pay is ready",
    protected: "Protected",
    greeting: "Good morning, Aisyah",
    moneyOnePlace: "All your money,|in one place.",
    balanceToggle: "Show or hide balance",
    availableBalance: "Total available balance",
    walletsCount: "3 wallets",
    quickActions: "Quick actions",
    whatToDo: "What would you like to do?",
    pay: "Pay",
    receive: "Receive",
    topUp: "Top up",
    scanQr: "Scan QR",
    paymentSaved: "RM 18.50 payment saved",
    sendWhenOnline: "Will be sent when your connection returns",
    pendingPayments: "2 payments pending",
    autoSync: "Stored securely · Syncs automatically",
    nearest: "Nearest · 1.2 km",
    needCash: "Need cash?",
    agentOpen: "Kedai Runcit Murni is a BSN Agent and is open now.",
    viewDirections: "View directions",
    cashServices: "Cash-in & cash-out",
    nearbyAgents: "Nearby agents",
    offlineMap: "This map is available without an internet connection.",
    openUntil: "BSN Agent · Open until 7:00 PM",
    paymentRecord: "Payment history",
    activity: "Activity",
    recordsSafe: "All records are secure",
    transactionsSync: "2 transactions will be synced",
    today: "Today",
    groceries: "Groceries",
    pendingSync: "Pending sync",
    electricityBill: "Electricity bill",
    complete: "Complete",
    aidPayment: "Payment received",
    yourAccount: "Your account",
    profile: "Profile",
    languageVoice: "Language & voice",
    linkedWallets: "Linked wallets",
    offlineSecurity: "Offline Pay security",
    smsHelp: "Help via SMS",
    home: "Home",
    agents: "Agents",
    mainNavigation: "Main navigation",
    payOffline: "Pay without internet",
    close: "Close",
    payTo: "Pay to",
    amount: "Amount",
    safeToContinue: "Safe to continue",
    tokenNote: "This encrypted token is valid for one payment only.",
    savePayOffline: "Save & pay offline",
    bluetoothNote: "Bluetooth will be used. No data charges.",
    linkedAccounts: "Linked accounts",
    yourWallets: "Your wallets",
    linkNewAccount: "Link a new account",
    easyToUnderstand: "Easy to understand",
    chooseLanguage: "Choose language",
    languageDescription: "Your choice will be saved on this device.",
    notifications: "Notifications",
    paymentNeedsAttention: "1 payment needs attention",
    paymentFailed: "Payment unsuccessful",
    paymentFailedDetail: "RM 18.50 · Kedai Runcit Murni",
    choosePaymentMethod: "Choose another way to complete it now.",
    resolvePayment: "Resolve payment",
    wifiRecovery: "Reconnect & sync",
    wifiRecoveryDetail:
      "Visit the nearest Wi-Fi location to process transactions from the last 24 hours.",
    wifiAvailable: "Free Wi-Fi available",
    syncLastDay: "Sync 24-hour transactions",
    getDirections: "Get directions",
    connectivityPoints: "Connectivity points",
    cashAndWifi: "BSN Agent · Wi-Fi · Open until 7:00 PM",
    wifiOnly: "MySRBN Hub · Community Wi-Fi",
    pendingPayment: "Pending payment",
    couldNotComplete: "This payment could not be completed automatically.",
    selectAnotherMethod: "Choose a payment method",
    cash: "Pay with cash",
    cashDetail: "Show this reference to the merchant",
    qrPayment: "Scan DuitNow QR",
    qrDetail: "Try again using the merchant's QR code",
    bankTransfer: "Bank transfer",
    bankDetail: "Pay directly from your bank account",
    methodUpdated: "Payment method updated",
    methodUpdatedDetail: "The pending payment has been resolved.",
  },
} as const

const localizedCopy = {
  ...copy,
  "ms-sw": {
    ...copy.ms,
    code: "SWK",
    languageName: "Bahasa Melayu Sarawak",
    weakConnection: "Line sik berapa kuat",
    offlineReady: "Offline Pay sedia dipake",
    greeting: "Selamat pagi, Aisyah",
    moneyOnePlace: "Semua duit kitak,|satu tempat.",
    balanceToggle: "Tunjuk atau sorok baki",
    availableBalance: "Jumlah baki yang ada",
    whatToDo: "Kitak mok polah apa?",
    sendWhenOnline: "Akan dihantar bila line ada gik",
    pendingPayments: "2 bayaran gik nunggu",
    autoSync: "Disimpan selamat · Sync automatik",
    needCash: "Perlu duit tunai?",
    agentOpen: "Kedai Runcit Murni ialah Ejen BSN dan buka kinek tok.",
    viewDirections: "Peda arah",
    offlineMap: "Peta tok boleh dipake walaupun sikda internet.",
    openUntil: "Ejen BSN · Buka sampai 7:00 malam",
    recordsSafe: "Semua rekod disimpan selamat",
    transactionsSync: "2 transaksi akan diselaraskan",
    yourAccount: "Akaun kitak",
    linkedWallets: "Dompet yang dipaut",
    smsHelp: "Bantuan nengah SMS",
    payOffline: "Bayar tanpa internet",
    safeToContinue: "Selamat untuk diteruskan",
    tokenNote: "Token tok disulitkan dan sah untuk satu bayaran aja.",
    savePayOffline: "Simpan & bayar offline",
    bluetoothNote: "Bluetooth akan dipake. Sikda caj data.",
    yourWallets: "Dompet kitak",
    languageDescription: "Pilihan kitak akan disimpan dalam peranti tok.",
  },
  "ms-sb": {
    ...copy.ms,
    code: "SBH",
    languageName: "Bahasa Melayu Sabah",
    weakConnection: "Line kurang kuat",
    offlineReady: "Offline Pay sedia digunakan bah",
    greeting: "Selamat pagi, Aisyah",
    moneyOnePlace: "Semua duit kamu,|satu tempat.",
    balanceToggle: "Tunjuk atau sorok baki",
    availableBalance: "Jumlah baki yang ada",
    whatToDo: "Kamu mau buat apa?",
    sendWhenOnline: "Akan dihantar bila line ada balik",
    pendingPayments: "2 bayaran masih menunggu",
    autoSync: "Disimpan selamat · Sync sendiri",
    needCash: "Perlu duit tunai?",
    agentOpen: "Kedai Runcit Murni ialah Ejen BSN dan buka sekarang.",
    viewDirections: "Tengok arah",
    offlineMap: "Peta ini boleh guna walaupun tiada internet.",
    openUntil: "Ejen BSN · Buka sampai 7:00 malam",
    recordsSafe: "Semua rekod selamat",
    transactionsSync: "2 transaksi akan diselaraskan",
    yourAccount: "Akaun kamu",
    languageVoice: "Bahasa & suara",
    linkedWallets: "Dompet yang dipaut",
    smsHelp: "Bantuan guna SMS",
    safeToContinue: "Selamat untuk teruskan",
    tokenNote: "Token ini disulitkan dan sah untuk satu bayaran saja.",
    bluetoothNote: "Bluetooth akan digunakan. Tiada caj data.",
    yourWallets: "Dompet kamu",
    languageDescription: "Pilihan kamu akan disimpan dalam telefon ini.",
  },
  iban: {
    ...copy.ms,
    code: "IB",
    languageName: "Iban",
    profileLabel: "Buka profil",
    weakConnection: "Sambung lemah",
    offlineReady: "Offline Pay udah besedia",
    protected: "Dilindung",
    greeting: "Selamat pagi, Aisyah",
    moneyOnePlace: "Semua duit nuan,|ba siti tempat.",
    balanceToggle: "Pandang tauka dilung baki",
    availableBalance: "Penyampau duit ti bisi",
    walletsCount: "3 dompet",
    quickActions: "Pengawa jampat",
    whatToDo: "Nama ti deka dikereja nuan?",
    pay: "Mayar",
    receive: "Nerima",
    topUp: "Nambah duit",
    scanQr: "Scan QR",
    paymentSaved: "Pemayar RM 18.50 udah disimpan",
    sendWhenOnline: "Deka dikirum lebuh sambung data pulai",
    pendingPayments: "2 pemayar nganti",
    autoSync: "Disimpan enggau selamat · Sync otomatis",
    nearest: "Pemadu semak · 1.2 km",
    needCash: "Beguna duit tunai?",
    agentOpen: "Kedai Runcit Murni nya Ejen BSN lalu diatu tebuka.",
    viewDirections: "Peda jalai",
    nearbyAgents: "Ejen ti semak",
    offlineMap: "Peta tu ulih dikena taja pen nadai internet.",
    openUntil: "Ejen BSN · Buka nyentuk 7:00 malam",
    paymentRecord: "Rekod pemayar",
    recordsSafe: "Semua rekod likun",
    transactionsSync: "2 transaksi deka di-sync",
    today: "Saritu",
    groceries: "Utai dapur",
    pendingSync: "Nganti sync",
    electricityBill: "Bil karan",
    complete: "Udah tembu",
    aidPayment: "Pemayar diterima",
    yourAccount: "Akaun nuan",
    languageVoice: "Jaku & suara",
    linkedWallets: "Dompet ti disambung",
    offlineSecurity: "Pengelikun Offline Pay",
    smsHelp: "Bantu nengah SMS",
    home: "Rumah",
    mainNavigation: "Navigasi utama",
    payOffline: "Mayar nadai internet",
    payTo: "Mayar ngagai",
    amount: "Penyampau",
    safeToContinue: "Selamat diteruska",
    tokenNote: "Token tu dienkrip lalu semina ulih dikena sekali.",
    savePayOffline: "Simpan & mayar offline",
    bluetoothNote: "Bluetooth deka dikena. Nadai caj data.",
    linkedAccounts: "Akaun ti disambung",
    yourWallets: "Dompet nuan",
    linkNewAccount: "Sambung akaun baru",
    easyToUnderstand: "Senang ditemu reti",
    chooseLanguage: "Pilih jaku",
    languageDescription: "Pilihan nuan deka disimpan ba peranti tu.",
  },
  kadazan: {
    ...copy.ms,
    code: "KDZ",
    languageName: "Kadazandusun",
    weakConnection: "Sambungan au kotuhod",
    offlineReady: "Offline Pay nopongo no",
    protected: "Kinolumisan",
    greeting: "Kopivosian do kosuabon, Aisyah",
    moneyOnePlace: "Kavi do siin nu,|id iso buuk.",
    balanceToggle: "Popotuduk toi koinsosod baki",
    availableBalance: "Kavi do baki haro",
    quickActions: "Maan do papad",
    whatToDo: "Nunu ot kengaran nu maan?",
    pay: "Bayad",
    receive: "Ongozo",
    topUp: "Tambah nilai",
    scanQr: "Imbas QR",
    paymentSaved: "Bayaran RM 18.50 nokosimpan",
    sendWhenOnline: "Ihampai soira sumambung vagu",
    pendingPayments: "2 bayaran po minintong",
    autoSync: "Nokosimpan do osunong · Sync automatik",
    nearest: "Somok · 1.2 km",
    needCash: "Haro no siin tunai?",
    agentOpen: "Kedai Runcit Murni nopo nga Ejen BSN om poingkakat baino.",
    viewDirections: "Intang do salaap",
    nearbyAgents: "Ejen somok",
    offlineMap: "Ouli do peta diti minsanko aiso internet.",
    openUntil: "Ejen BSN · Poingkakat gisom 7:00 minsosodop",
    paymentRecord: "Rekod bayaran",
    recordsSafe: "Kavi rekod nokolumison",
    transactionsSync: "2 transaksi nga i-sync",
    today: "Baino",
    groceries: "Barang kadai",
    pendingSync: "Minintong sync",
    complete: "Nopongo",
    aidPayment: "Nongoi no bayaran",
    yourAccount: "Akaun nu",
    languageVoice: "Boros om bungo",
    linkedWallets: "Dompet nokosambung",
    offlineSecurity: "Kolumison Offline Pay",
    smsHelp: "Kopoboroso mantad SMS",
    home: "Walai",
    payOffline: "Bayad minsanko aiso internet",
    payTo: "Bayad kumaa",
    amount: "Awin",
    safeToContinue: "Osonong poinsuang",
    tokenNote: "Token diti nokolumison om iso bayaran no po.",
    savePayOffline: "Simpan & bayad offline",
    bluetoothNote: "Bluetooth nopo nga momomoburu. Aiso caj data.",
    linkedAccounts: "Akaun nokosambung",
    yourWallets: "Dompet nu",
    linkNewAccount: "Sambung akaun wagu",
    easyToUnderstand: "Arapat koilo",
    chooseLanguage: "Piliho boros",
    languageDescription: "Pilihan nu nga nokosimpan id telefon diti.",
  },
} as const

function Icon({ name, size = 24 }: { name: IconName size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    activity: (
      <>
        <path d="M4 19V9" />
        <path d="M10 19V5" />
        <path d="M16 19v-7" />
        <path d="M22 19V8" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    bank: (
      <>
        <path d="m3 9 9-5 9 5" />
        <path d="M5 10h14" />
        <path d="M7 10v7M12 10v7M17 10v7" />
        <path d="M4 20h16" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    bluetooth: (
      <>
        <path d="m7 7 10 10-5 4V3l5 4L7 17" />
      </>
    ),
    cash: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <circle cx="12" cy="12" r="3" />
        <path d="M7 9H5v2M17 15h2v-2" />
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
    eye: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    home: (
      <>
        <path d="m3 11 9-8 9 8" />
        <path d="M5 10v10h14V10" />
        <path d="M9 20v-6h6v6" />
      </>
    ),
    map: (
      <>
        <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" />
        <path d="M9 3v15" />
        <path d="M15 6v15" />
      </>
    ),
    pay: (
      <>
        <path d="M4 7h16v10H4z" />
        <path d="M4 10h16" />
        <path d="M8 14h2" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),
    qr: (
      <>
        <path d="M4 4h6v6H4z" />
        <path d="M14 4h6v6h-6z" />
        <path d="M4 14h6v6H4z" />
        <path d="M14 14h2" />
        <path d="M20 14v3h-3v3" />
        <path d="M14 18v2" />
      </>
    ),
    receive: (
      <>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M5 20h14" />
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
        <path d="M5 17h.01" />
        <path d="M2 13a5 5 0 0 1 6 0" />
        <path d="M-1 9a9 9 0 0 1 12 0" transform="translate(5)" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    wallet: (
      <>
        <path d="M4 6h14a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V7a3 3 0 0 1 3-3h12" />
        <path d="M15 11h7v5h-7a2.5 2.5 0 0 1 0-5Z" />
      </>
    ),
    warning: (
      <>
        <path d="M12 3 2.8 20h18.4Z" />
        <path d="M12 9v5M12 17h.01" />
      </>
    ),
    wifi: (
      <>
        <path d="M4 10a12 12 0 0 1 16 0" />
        <path d="M7 14a7.5 7.5 0 0 1 10 0" />
        <path d="M10.5 17.5a2.3 2.3 0 0 1 3 0" />
        <path d="M12 20h.01" />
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
      {paths[name]}
    </svg>
  )
}

function QuickAction({
  icon,
  label,
  onClick,
  emphasis = false,
}: {
  icon: IconName
  label: string
  onClick: () => void
  emphasis?: boolean
}) {
  return (
    <button
      className={`quick-action ${emphasis ? "quick-action--primary" : ""}`}
      onClick={onClick}
    >
      <span className="quick-action__icon">
        <Icon name={icon} size={22} />
      </span>
      <span>{label}</span>
    </button>
  )
}

function BottomSheet({
  children,
  onClose,
}: {
  children: ReactNode
  onClose: () => void
}) {
  return (
    <div className="sheet-layer" role="presentation" onMouseDown={onClose}>
      <section
        aria-modal="true"
        className="sheet"
        role="dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="sheet__handle" />
        {children}
      </section>
    </div>
  )
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const savedLanguage = localStorage.getItem("borneolink-language")
    return ["ms", "en", "ms-sw", "ms-sb", "iban", "kadazan"].includes(
      savedLanguage ?? "",
    )
      ? savedLanguage as Language
      : "ms"
  })
  const [activeTab, setActiveTab] =
    useState<"home" | "agents" | "activity" | "profile">("home")
  const [balanceVisible, setBalanceVisible] = useState(true)
  const [sheet, setSheet] =
    useState<"pay" | "wallets" | "language" | "pending" | null>(null)
  const [queued, setQueued] = useState(false)
  const [paymentResolved, setPaymentResolved] = useState(false)
  const t = localizedCopy[language]

  useEffect(() => {
    document.documentElement.lang = language
    localStorage.setItem("borneolink-language", language)
  }, [language])

  const queuePayment = () => {
    setQueued(true)
    setSheet(null)
  }

  return (
    <div className="app-shell">
      <main className="app">
        <header className="topbar">
          <button
            className="brand"
            onClick={() => setActiveTab("home")}
            aria-label="Borneo Link home"
          >
            <span className="brand__mark">
              <span />
            </span>
            <span>
              Borneo<span>Link</span>
            </span>
          </button>
          <div className="topbar__actions">
            <button
              className="notification-button"
              onClick={() =>
                paymentResolved ? setActiveTab("activity") : setSheet("pending")
              }
              aria-label={t.notifications}
            >
              <Icon name="bell" size={19} />
              {!paymentResolved && <span />}
            </button>
            <button
              className="language-button"
              onClick={() => setSheet("language")}
              aria-label={t.chooseLanguage}
            >
              {t.code}
            </button>
            <button
              className="avatar"
              aria-label={t.profileLabel}
              onClick={() => setActiveTab("profile")}
            >
              AH
            </button>
          </div>
        </header>

        {activeTab === "home" && (
          <div className="screen">
            <section className="connection-card">
              <div className="connection-card__top">
                <span className="connection-icon">
                  <Icon name="signal" size={20} />
                </span>
                <div>
                  <p className="eyebrow">{t.weakConnection}</p>
                  <p className="connection-detail">{t.offlineReady}</p>
                </div>
                <span className="status-pill">
                  <span /> {t.protected}
                </span>
              </div>
              <div className="connection-line">
                <span className="connection-line__active" />
                <span className="connection-line__active" />
                <span />
                <span />
              </div>
            </section>

            {!paymentResolved && (
              <button
                className="payment-alert"
                onClick={() => setSheet("pending")}
              >
                <span className="payment-alert__icon">
                  <Icon name="warning" size={19} />
                </span>
                <span>
                  <strong>{t.paymentNeedsAttention}</strong>
                  <small>
                    {t.paymentFailedDetail} · {t.paymentFailed}
                  </small>
                </span>
                <Icon name="chevron" size={18} />
              </button>
            )}

            {paymentResolved && (
              <div className="payment-alert payment-alert--resolved">
                <span className="payment-alert__icon">
                  <Icon name="check" size={19} />
                </span>
                <span>
                  <strong>{t.methodUpdated}</strong>
                  <small>{t.methodUpdatedDetail}</small>
                </span>
              </div>
            )}

            <section className="welcome">
              <div>
                <p className="welcome__hello">{t.greeting}</p>
                <h1>
                  {t.moneyOnePlace.split("|")[0]}
                  <br />
                  {t.moneyOnePlace.split("|")[1]}
                </h1>
              </div>
              <button
                className="icon-button"
                onClick={() => setBalanceVisible((visible) => !visible)}
                aria-label={t.balanceToggle}
              >
                <Icon name="eye" size={20} />
              </button>
            </section>

            <section className="balance-card">
              <div className="balance-card__heading">
                <div>
                  <p className="balance-label">{t.availableBalance}</p>
                  <p className="balance-value">
                    {balanceVisible ? "RM 1,248.60" : "RM ••••••"}
                  </p>
                </div>
                <button
                  className="wallet-count"
                  onClick={() => setSheet("wallets")}
                >
                  {t.walletsCount} <Icon name="chevron" size={15} />
                </button>
              </div>
              <div className="wallet-row">
                <div className="wallet-item">
                  <span className="wallet-logo wallet-logo--spay">S</span>
                  <span>
                    <strong>S PAY</strong>
                    <small>RM 620.40</small>
                  </span>
                </div>
                <div className="wallet-item">
                  <span className="wallet-logo wallet-logo--sabah">S</span>
                  <span>
                    <strong>Sabah Pay</strong>
                    <small>RM 388.20</small>
                  </span>
                </div>
                <div className="wallet-item wallet-item--bank">
                  <span className="wallet-logo wallet-logo--bank">B</span>
                  <span>
                    <strong>BSN</strong>
                    <small>RM 240.00</small>
                  </span>
                </div>
              </div>
            </section>

            <section className="actions-section">
              <div className="section-title">
                <div>
                  <p className="eyebrow">{t.quickActions}</p>
                  <h2>{t.whatToDo}</h2>
                </div>
              </div>
              <div className="quick-actions">
                <QuickAction
                  emphasis
                  icon="pay"
                  label={t.pay}
                  onClick={() => setSheet("pay")}
                />
                <QuickAction
                  icon="receive"
                  label={t.receive}
                  onClick={() => setSheet("pay")}
                />
                <QuickAction
                  icon="plus"
                  label={t.topUp}
                  onClick={() => setSheet("wallets")}
                />
                <QuickAction
                  icon="qr"
                  label={t.scanQr}
                  onClick={() => setSheet("pay")}
                />
              </div>
            </section>

            {queued && (
              <button
                className="queued-card queued-card--success"
                onClick={() => setActiveTab("activity")}
              >
                <span className="queued-card__icon">
                  <Icon name="check" size={20} />
                </span>
                <span>
                  <strong>{t.paymentSaved}</strong>
                  <small>{t.sendWhenOnline}</small>
                </span>
                <Icon name="chevron" size={18} />
              </button>
            )}

            {!queued && (
              <button
                className="queued-card"
                onClick={() => setActiveTab("activity")}
              >
                <span className="queued-card__icon">
                  <Icon name="bluetooth" size={21} />
                </span>
                <span>
                  <strong>{t.pendingPayments}</strong>
                  <small>{t.autoSync}</small>
                </span>
                <Icon name="chevron" size={18} />
              </button>
            )}

            <section className="agent-card">
              <div className="agent-card__map">
                <span className="map-road map-road--one" />
                <span className="map-road map-road--two" />
                <span className="map-dot map-dot--one" />
                <span className="map-dot map-dot--two" />
                <span className="agent-pin">
                  <Icon name="wallet" size={18} />
                </span>
              </div>
              <div className="agent-card__content">
                <span className="agent-card__tag">{t.nearest}</span>
                <h3>{t.needCash}</h3>
                <p>{t.agentOpen}</p>
                <button
                  className="text-button"
                  onClick={() => setActiveTab("agents")}
                >
                  {t.viewDirections} <Icon name="arrow" size={17} />
                </button>
              </div>
            </section>
          </div>
        )}

        {activeTab === "agents" && (
          <div className="screen secondary-screen">
            <p className="eyebrow">{t.cashServices}</p>
            <h1>{t.nearbyAgents}</h1>
            <p className="screen-intro">{t.offlineMap}</p>
            <section className="reconnect-card">
              <span className="reconnect-card__icon">
                <Icon name="wifi" size={22} />
              </span>
              <div>
                <h3>{t.wifiRecovery}</h3>
                <p>{t.wifiRecoveryDetail}</p>
              </div>
            </section>
            <div className="map-filter-row">
              <span className="map-filter map-filter--active">
                <Icon name="wifi" size={14} /> {t.connectivityPoints}
              </span>
              <span className="map-filter">
                <Icon name="wallet" size={14} /> {t.agents}
              </span>
            </div>
            <div className="large-map">
              <span className="map-road map-road--one" />
              <span className="map-road map-road--two" />
              <span className="map-road map-road--three" />
              <span className="agent-pin agent-pin--large">
                <Icon name="wallet" size={21} />
              </span>
              <span className="wifi-pin">
                <Icon name="wifi" size={18} />
              </span>
              <span className="user-pin">
                <span />
              </span>
              <div className="map-distance">1.2 km · 4 min</div>
            </div>
            <article className="location-card">
              <span className="location-card__icon">
                <Icon name="wallet" size={21} />
              </span>
              <div>
                <h3>Kedai Runcit Murni</h3>
                <p>{t.cashAndWifi}</p>
                <span className="location-status">
                  <i /> {t.wifiAvailable}
                </span>
              </div>
              <Icon name="chevron" size={18} />
            </article>
            <article className="location-card">
              <span className="location-card__icon location-card__icon--muted">
                <Icon name="wallet" size={21} />
              </span>
              <div>
                <h3>Hab Komuniti MySRBN</h3>
                <p>{t.wifiOnly} · 3.8 km</p>
                <span className="location-status">
                  <i /> {t.syncLastDay}
                </span>
              </div>
              <Icon name="chevron" size={18} />
            </article>
          </div>
        )}

        {activeTab === "activity" && (
          <div className="screen secondary-screen">
            <p className="eyebrow">{t.paymentRecord}</p>
            <h1>{t.activity}</h1>
            <div className="sync-banner">
              <Icon name="shield" size={20} />
              <span>
                <strong>{t.recordsSafe}</strong>
                <small>{t.transactionsSync}</small>
              </span>
            </div>
            <p className="date-label">{t.today}</p>
            {[
              [
                "Kedai Runcit Murni",
                t.groceries,
                "− RM 18.50",
                paymentResolved ? t.complete : t.pendingSync,
              ],
              ["Sarawak Energy", t.electricityBill, "− RM 84.20", t.complete],
              ["Bantuan STR", t.aidPayment, "+ RM 300.00", t.complete],
            ].map(([title, detail, amount, status], index) => (
              <article className="transaction" key={title}>
                <span
                  className={`transaction__icon transaction__icon--${index}`}
                >
                  <Icon name={index === 2 ? "receive" : "pay"} size={20} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>
                    {detail} · {status}
                  </p>
                </div>
                <strong className={index === 2 ? "amount-positive" : ""}>
                  {amount}
                </strong>
              </article>
            ))}
          </div>
        )}

        {activeTab === "profile" && (
          <div className="screen secondary-screen">
            <p className="eyebrow">{t.yourAccount}</p>
            <h1>{t.profile}</h1>
            <div className="profile-card">
              <span className="profile-avatar">AH</span>
              <div>
                <h3>Aisyah Hassan</h3>
                <p>Kampung Pangkalan Kuud, Sabah</p>
              </div>
            </div>
            {[
              t.languageVoice,
              t.linkedWallets,
              t.offlineSecurity,
              t.smsHelp,
            ].map((item, index) => (
              <button
                className="settings-row"
                key={item}
                onClick={() => index === 0 && setSheet("language")}
              >
                <span className="settings-row__icon">
                  <Icon
                    name={
                      index === 1 ? "wallet" : index === 2 ? "shield" : "user"
                    }
                    size={20}
                  />
                </span>
                <span>{item}</span>
                <Icon name="chevron" size={18} />
              </button>
            ))}
          </div>
        )}

        <nav className="bottom-nav" aria-label={t.mainNavigation}>
          {([
            ["home", "home", t.home],
            ["agents", "map", t.agents],
            ["activity", "activity", t.activity],
            ["profile", "user", t.profile],
          ] as const).map(([tab, icon, label]) => (
            <button
              key={tab}
              className={activeTab === tab ? "active" : ""}
              onClick={() => setActiveTab(tab)}
            >
              <span>
                <Icon name={icon} size={22} />
              </span>
              {label}
            </button>
          ))}
        </nav>
      </main>

      {sheet === "pay" && (
        <BottomSheet onClose={() => setSheet(null)}>
          <div className="sheet__header">
            <div>
              <p className="eyebrow">Offline Pay</p>
              <h2>{t.payOffline}</h2>
            </div>
            <button
              className="icon-button"
              onClick={() => setSheet(null)}
              aria-label={t.close}
            >
              <Icon name="close" size={20} />
            </button>
          </div>
          <div className="offline-illustration">
            <span className="offline-phone">
              <Icon name="user" size={24} />
            </span>
            <span className="offline-waves">
              <i />
              <i />
              <i />
            </span>
            <span className="offline-phone offline-phone--merchant">
              <Icon name="wallet" size={24} />
            </span>
          </div>
          <div className="pay-summary">
            <span>{t.payTo}</span>
            <strong>Kedai Runcit Murni</strong>
            <span>{t.amount}</span>
            <strong className="pay-summary__amount">RM 18.50</strong>
          </div>
          <div className="secure-note">
            <Icon name="shield" size={19} />
            <p>
              <strong>{t.safeToContinue}</strong>
              <br />
              {t.tokenNote}
            </p>
          </div>
          <button className="primary-button" onClick={queuePayment}>
            {t.savePayOffline} <Icon name="arrow" size={19} />
          </button>
          <p className="sheet__footnote">{t.bluetoothNote}</p>
        </BottomSheet>
      )}

      {sheet === "pending" && (
        <BottomSheet onClose={() => setSheet(null)}>
          <div className="sheet__header">
            <div>
              <p className="eyebrow">{t.pendingPayment}</p>
              <h2>{t.paymentFailed}</h2>
            </div>
            <button
              className="icon-button"
              onClick={() => setSheet(null)}
              aria-label={t.close}
            >
              <Icon name="close" size={20} />
            </button>
          </div>
          <div className="failed-payment-summary">
            <span className="failed-payment-summary__icon">
              <Icon name="warning" size={22} />
            </span>
            <div>
              <strong>Kedai Runcit Murni</strong>
              <small>{t.couldNotComplete}</small>
            </div>
            <strong>RM 18.50</strong>
          </div>
          <p className="payment-method-title">{t.selectAnotherMethod}</p>
          {([
            ["cash", t.cash, t.cashDetail],
            ["qr", t.qrPayment, t.qrDetail],
            ["bank", t.bankTransfer, t.bankDetail],
          ] as const).map(([icon, title, detail]) => (
            <button
              className="payment-method"
              key={icon}
              onClick={() => {
                setPaymentResolved(true)
                setSheet(null)
              }}
            >
              <span className="payment-method__icon">
                <Icon name={icon} size={21} />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
              <Icon name="chevron" size={18} />
            </button>
          ))}
          <button
            className="wifi-route-button"
            onClick={() => {
              setSheet(null)
              setActiveTab("agents")
            }}
          >
            <Icon name="wifi" size={18} />
            <span>
              <strong>{t.wifiRecovery}</strong>
              <small>{t.syncLastDay}</small>
            </span>
            <Icon name="arrow" size={18} />
          </button>
        </BottomSheet>
      )}

      {sheet === "wallets" && (
        <BottomSheet onClose={() => setSheet(null)}>
          <div className="sheet__header">
            <div>
              <p className="eyebrow">{t.linkedAccounts}</p>
              <h2>{t.yourWallets}</h2>
            </div>
            <button
              className="icon-button"
              onClick={() => setSheet(null)}
              aria-label={t.close}
            >
              <Icon name="close" size={20} />
            </button>
          </div>
          {[
            "S PAY GLOBAL · RM 620.40",
            "Sabah Pay · RM 388.20",
            "BSN · RM 240.00",
          ].map((wallet, index) => (
            <button className="wallet-sheet-row" key={wallet}>
              <span
                className={`wallet-logo wallet-logo--${
                  index === 0 ? "spay" : index === 1 ? "sabah" : "bank"
                }`}
              >
                {index === 2 ? "B" : "S"}
              </span>
              <strong>{wallet}</strong>
              <Icon name="chevron" size={18} />
            </button>
          ))}
          <button className="secondary-button">
            <Icon name="plus" size={19} /> {t.linkNewAccount}
          </button>
        </BottomSheet>
      )}

      {sheet === "language" && (
        <BottomSheet onClose={() => setSheet(null)}>
          <div className="sheet__header">
            <div>
              <p className="eyebrow">{t.easyToUnderstand}</p>
              <h2>{t.chooseLanguage}</h2>
              <p className="language-description">{t.languageDescription}</p>
            </div>
            <button
              className="icon-button"
              onClick={() => setSheet(null)}
              aria-label={t.close}
            >
              <Icon name="close" size={20} />
            </button>
          </div>
          {(["ms", "ms-sw", "ms-sb", "iban", "kadazan", "en"] as const).map(
            (languageOption) => (
              <button
                className={`language-row ${
                  languageOption === language ? "selected" : ""
                }`}
                key={languageOption}
                onClick={() => {
                  setLanguage(languageOption)
                  setSheet(null)
                }}
              >
                <span>
                  <strong>{localizedCopy[languageOption].languageName}</strong>
                  <small>
                    {languageOption === "ms"
                      ? "Bahasa kebangsaan"
                      : languageOption === "en"
                        ? "English"
                        : languageOption === "ms-sw"
                          ? "Sarawak"
                          : languageOption === "ms-sb"
                            ? "Sabah"
                            : languageOption === "iban"
                              ? "Jaku Iban"
                              : "Boros Kadazandusun"}
                  </small>
                </span>
                {languageOption === language && (
                  <span className="check-circle">
                    <Icon name="check" size={15} />
                  </span>
                )}
              </button>
            ),
          )}
        </BottomSheet>
      )}
    </div>
  )
}
