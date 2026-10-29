import { useEffect, useState, type ReactNode } from "react"

type IconName = "activity" | "arrow" | "bluetooth" | "check" | "chevron" | "close" | "eye" | "home" | "map" | "pay" | "plus" | "qr" | "receive" | "shield" | "signal" | "user" | "wallet"
type Language = "ms" | "en"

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
    bluetooth: (
      <>
        <path d="m7 7 10 10-5 4V3l5 4L7 17" />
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
    return savedLanguage === "en" ? "en" : "ms"
  })
  const [activeTab, setActiveTab] =
    useState<"home" | "agents" | "activity" | "profile">("home")
  const [balanceVisible, setBalanceVisible] = useState(true)
  const [sheet, setSheet] = useState<"pay" | "wallets" | "language" | null>(
    null,
  )
  const [queued, setQueued] = useState(false)
  const t = copy[language]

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
            <div className="large-map">
              <span className="map-road map-road--one" />
              <span className="map-road map-road--two" />
              <span className="map-road map-road--three" />
              <span className="agent-pin agent-pin--large">
                <Icon name="wallet" size={21} />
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
                <p>{t.openUntil}</p>
              </div>
              <Icon name="chevron" size={18} />
            </article>
            <article className="location-card">
              <span className="location-card__icon location-card__icon--muted">
                <Icon name="wallet" size={21} />
              </span>
              <div>
                <h3>Gerai Koperasi Belia</h3>
                <p>Ejen BSN · 3.8 km</p>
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
              ["Kedai Runcit Murni", t.groceries, "− RM 18.50", t.pendingSync],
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
          {(["ms", "en"] as const).map((languageOption) => (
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
                <strong>{copy[languageOption].languageName}</strong>
                <small>
                  {languageOption === "ms" ? "Malay" : "Bahasa Inggeris"}
                </small>
              </span>
              {languageOption === language && (
                <span className="check-circle">
                  <Icon name="check" size={15} />
                </span>
              )}
            </button>
          ))}
        </BottomSheet>
      )}
    </div>
  )
}
