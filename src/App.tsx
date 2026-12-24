import { useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode } from "react"
import { makeT } from "./strings"
import type { Lang } from "./strings"
import { LANGS } from "./strings"
import { AppContext, INITIAL_GIFT, INITIAL_SALES, INITIAL_TXS, loadedOnce, readState, deletion, resetAuto, resetMarket } from "./store"
import type { AppState, Demo, Gift, Note, Route, Sales, Tx } from "./store"
import * as A from "./screens/account"
import * as B from "./screens/buyer"
import * as S from "./screens/seller"
import * as X from "./screens/settings"
import * as AU from "./screens/auto"
import * as MK from "./screens/market"
import * as F from "./screens/festive"
import * as FA from "./screens/fares"
import * as BO from "./screens/border"
import * as PT from "./screens/points"
import { INITIAL_POINTS, NEGATIVE_POINTS, syncPoints } from "./points"
import type { Points } from "./points"
import { Icon } from "./icons"
import { Toast } from "./ui"

type Entry = { route: Route; params: Record<string, unknown> }

const SCREENS: Record<Route, () => ReactNode> = {
  splash: () => <A.Splash />,
  intro: () => <A.Intro />,
  login: () => <A.Login />,
  loginOtp: () => <A.LoginOtp />,
  signupPhone: () => <A.SignupPhone />,
  signupOtp: () => <A.SignupOtp />,
  signupPassword: () => <A.SignupPassword />,
  signupMyKad: () => <A.SignupMyKad />,
  signupSelfie: () => <A.SignupSelfie />,
  signupDetails: () => <A.SignupDetails />,
  signupReview: () => <A.SignupReview />,
  resetPhone: () => <A.ResetPhone />,
  resetOtp: () => <A.ResetOtp />,
  resetNew: () => <A.ResetNew />,
  resetDone: () => <A.ResetDone />,
  profile: () => <A.Profile />,
  support: () => <A.Support />,
  supportForm: () => <A.SupportForm />,
  supportSent: () => <A.SupportSent />,
  supportCheck: () => <A.SupportCheck />,
  supportRequest: () => <A.SupportRequestScreen />,
  terms: () => <A.TermsPage />,
  privacyPolicy: () => <A.PrivacyPage />,
  offer: () => <B.OfferDetails />,
  autoTopup: () => <AU.AutoTopup />,
  autoTopupApprove: () => <AU.AutoTopupApprove />,
  topupRedirect: () => <B.TopupRedirect />,
  topupAgent: () => <B.TopupAgent />,
  pocketSettings: () => <X.PocketSettings />,
  notifSettings: () => <X.NotifSettings />,
  language: () => <X.Language />,
  privacy: () => <X.Privacy />,
  changePassword: () => <X.ChangePassword />,
  changePhone: () => <X.ChangePhone />,
  changePhoneOtp: () => <X.ChangePhoneOtp />,
  changePin: () => <X.ChangePin />,
  deleteAccount: () => <X.DeleteAccount />,
  deleteBank: () => <X.DeleteBank />,
  deletePassword: () => <X.DeletePassword />,
  deleteDone: () => <X.DeleteDone />,
  home: () => <B.Home />,
  notifications: () => <B.Notifications />,
  topup: () => <B.TopUp />,
  topupDonePocket: () => <B.TopUpDone />,
  topupDoneOnline: () => <B.TopUpDone online />,
  pay: () => <B.Pay />,
  payAmount: () => <B.PayAmount />,
  paySuccess: () => <B.PaySuccess />,
  tapFail: () => <B.TapFail />,
  codeExpired: () => <B.CodeExpired />,
  cantRead: () => <B.CantRead />,
  payOnline: () => <B.PayOnline />,
  payConfirm: () => <B.PayConfirm />,
  payPin: () => <B.PayPin />,
  payOnlineSuccess: () => <B.PaySuccess />,
  payShowCode: () => <B.PayShowCode />,
  activity: () => <B.Activity />,
  paymentDetails: () => <B.PaymentDetails />,
  syncDetails: () => <B.SyncDetails />,
  waitingLong: () => <B.WaitingLong />,
  syncing: () => <B.Syncing />,
  sellerSignIn: () => <S.SellerSignIn />,
  sellerSetup: () => <S.SellerSetup />,
  sellerStep1: () => <S.SellerStep1 />,
  sellerStep2: () => <S.SellerStep2 />,
  sellerStep3: () => <S.SellerStep3 />,
  sellerStep4: () => <S.SellerStep4 />,
  sellerReady: () => <S.SellerReady />,
  sellerHome: () => <S.SellerHome />,
  marketSummary: () => <MK.MarketSummary />,
  festive: () => <F.Festive />,
  festiveSent: () => <F.FestiveSent />,
  festiveOpen: () => <F.FestiveOpen />,
  fares: () => <FA.Fares />,
  farePay: () => <FA.FarePay />,
  fareTicket: () => <FA.FareTicket />,
  border: () => <BO.Border />,
  borderScan: () => <BO.BorderScan />,
  borderConfirm: () => <BO.BorderConfirm />,
  borderDone: () => <BO.BorderDone />,
  points: () => <PT.Points />,
  pointsItem: () => <PT.PointsItem />,
  voucherShow: () => <PT.VoucherShow />,
  pointsHelp: () => <PT.PointsHelp />,
  sellerVoucher: () => <PT.SellerVoucher />,
  receive: () => <S.Receive />,
  receiveCode: () => <S.ReceiveCode />,
  received: () => <S.Received />,
  payoutS: () => <S.PayoutS />,
  payoutDone: () => <S.PayoutDone />,
  sellerActivity: () => <S.SellerActivity />,
}

const AUTH: Route[] = ["splash", "intro", "login", "loginOtp", "signupPhone", "signupOtp", "signupPassword", "signupMyKad", "signupSelfie", "signupDetails", "signupReview", "resetPhone", "resetOtp", "resetNew", "resetDone", "support", "supportForm", "supportSent", "supportCheck", "supportRequest", "terms", "privacyPolicy"]

const NEEDS_PARAMS: Route[] = ["paySuccess", "payOnlineSuccess", "paymentDetails", "received", "waitingLong", "supportForm", "festiveSent", "fareTicket", "borderDone"]
const SELLER_ROUTES: Route[] = ["sellerHome", "receive", "receiveCode", "received", "payoutS", "payoutDone", "sellerActivity", "marketSummary", "sellerVoucher"]

const INITIAL_DEMO: Demo ={ online: true, pocketState: "normal", scan: "ok", tap: "ok", sync: "ok", buyerPays: "pocket", autoTopup: "ok", voucherScan: "ok" }

export default function App() {
  const [lang, setLang] = useState<Lang>(() => { const l = localStorage.getItem("bl-lang"); return l === "ms" || l === "zh" ? l : "en" })
  // A screen can be opened directly with a link such as …/payments/#topup
  const start = (() => {
    const h = location.hash.slice(1) as Route
    return h && h in SCREENS && !NEEDS_PARAMS.includes(h) ? h : "splash"
  })()
  const [stack, setStack] = useState<Entry[]>([{ route: start, params: {} }])
  const [demo, setDemoState] = useState<Demo>(INITIAL_DEMO)
  const [account, setAccount] = useState<"buyer" | "seller">(SELLER_ROUTES.includes(start) ? "seller" : "buyer")
  const [pocket, setPocket] = useState(45)
  const [balance, setBalance] = useState(120)
  const [txs, setTxsState] = useState<Tx[]>(INITIAL_TXS)
  const [sellerReady, setSellerReady] = useState(SELLER_ROUTES.includes(start))
  const [gift, setGiftState] = useState<Gift>(INITIAL_GIFT)
  const [sales, setSalesState] = useState<Sales>(INITIAL_SALES)
  const [points, setPoints] = useState<Points>(INITIAL_POINTS)
  // Payments earn points: straight away when confirmed, or when a no-internet payment syncs.
  const prevTxs = useRef(txs)
  useEffect(() => {
    if (prevTxs.current !== txs) setPoints((p) => syncPoints(p, prevTxs.current, txs))
    prevTxs.current = txs
  }, [txs])
  const [key, setKey] = useState(0)
  // The dark frame around the phone preview. A viewing preference, so it stays as is after "Start over".
  const [frame, setFrame] = useState(() => { try { return localStorage.getItem("bl-frame") !== "off" } catch { return true } })
  useEffect(() => {
    try { localStorage.setItem("bl-frame", frame ? "on" : "off") } catch {}
  }, [frame])
  const [note, setNote] = useState<(Note & { id: number }) | null>(null)
  const top = stack[stack.length - 1]

  useEffect(() => {
    if (location.hash.slice(1) !== top.route) history.replaceState(null, "", `#${top.route}`)
  }, [top.route])

  useEffect(() => {
    try { localStorage.setItem("bl-lang", lang) } catch {}
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang
  }, [lang])

  const appRef = useRef<AppState | null>(null)
  const app: AppState = useMemo(() => {
    const t = makeT(lang)
    return {
      lang, t, demo, account, pocket, balance, txs, gift, sellerReady, sales, points, setPoints,
      setLang,
      setDemo: (d) => setDemoState((old) => ({ ...old, ...d })),
      setAccount, setPocket, setBalance, setSellerReady,
      setTxs: (f) => setTxsState(f),
      setGift: (g) => setGiftState((old) => ({ ...old, ...g })),
      setSales: (s) => setSalesState((old) => ({ ...old, ...s })),
      params: top.params,
      route: top.route,
      go: (route, params = {}) => setStack((s) => [...s, { route, params }]),
      replace: (route, params = {}) => setStack((s) => [...s.slice(0, -1), { route, params }]),
      root: (route, params = {}) => setStack([{ route, params }]),
      back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
      notify: (n) => setNote({ ...n, id: Date.now() }),
    }
  }, [lang, demo, account, pocket, balance, txs, gift, sellerReady, sales, points, top])
  appRef.current = app

  // Going back online: the buyer's waiting payments sync, the seller's waiting sales confirm.
  const wasOnline = useRef(demo.online)
  useEffect(() => {
    const a = appRef.current!
    if (demo.online && !wasOnline.current) {
      if (a.account === "buyer" && !AUTH.includes(a.route) && a.txs.some((x) => x.status === "waiting")) a.root("syncing")
      if (a.account === "buyer" && !AUTH.includes(a.route)) AU.runPocketRefill(a)
      if (a.account === "seller") {
        const waiting = a.sales.list.filter((x) => x.status === "waiting")
        a.setSales({ list: a.sales.list.map((x) => ({ ...x, status: "confirmed" })), ready: a.sales.ready + waiting.reduce((s, x) => s + x.amount, 0) })
      }
    }
    wasOnline.current = demo.online
  }, [demo.online])

  const restart = () => {
    loadedOnce.clear(); readState.updates = false; readState.offers = false; deletion.pending = false; resetAuto(); resetMarket()
    setStack([{ route: "splash", params: {} }])
    setDemoState(INITIAL_DEMO)
    setAccount("buyer")
    setPocket(45)
    setBalance(120)
    setTxsState(INITIAL_TXS)
    setGiftState(INITIAL_GIFT)
    setSellerReady(false)
    setSalesState(INITIAL_SALES)
    prevTxs.current = INITIAL_TXS
    setPoints(INITIAL_POINTS)
    setNote(null)
    setKey((k) => k + 1)
  }

  return (
    <AppContext.Provider value={app}>
      <div className="stage">
        <div className={frame ? "phone" : "phone no-frame"}>
          <main key={`${key}-${stack.length}-${top.route}`} style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
            {SCREENS[top.route]()}
          </main>
          {note && <Toast key={note.id} note={note} onClose={() => setNote(null)} />}
        </div>
        <DemoPanel app={app} frame={frame} onFrame={setFrame} onRestart={restart} />
      </div>
    </AppContext.Provider>
  )
}

/* ---------- demo controls (not part of the app) ---------- */

const JUMPS: { label: string; route: Route; params?: Record<string, unknown>; seller?: boolean; demo?: Partial<Demo>; /** Festive money arrives after the jump */ gift?: boolean }[] = [
  { label: "Splash", route: "splash" },
  { label: "Log in", route: "login" },
  { label: "Sign up", route: "signupPhone" },
  { label: "Buyer home", route: "home" },
  { label: "Top up", route: "topup" },
  { label: "Pay (scan / tap)", route: "pay" },
  { label: "Pay with internet", route: "payOnline" },
  { label: "Activity", route: "activity" },
  { label: "Festive money", route: "festive" },
  { label: "Receive festive money", route: "home", gift: true },
  { label: "Pay a fare", route: "fares" },
  { label: "Pay across the border", route: "border" },
  { label: "Points", route: "points" },
  { label: "Seller: scan a voucher", route: "sellerVoucher", seller: true },
  { label: "Profile", route: "profile" },
  { label: "Contact support", route: "support" },
  { label: "Delete account", route: "deleteAccount" },
  { label: "Seller set-up", route: "sellerSignIn" },
  { label: "Seller home", route: "sellerHome", seller: true },
  { label: "Receive", route: "receive", seller: true },
  { label: "Shop code and today’s sales", route: "receiveCode", params: { amount: 0 }, seller: true },
  { label: "Payout", route: "payoutS", seller: true },
]

function Seg<V extends string | boolean>({ label, value, options, onChange }: { label: string; value: V; options: [V, string][]; onChange: (v: V) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span className="t-c12sb c-secondary">{label}</span>
      <div style={{ display: "flex", gap: 4, padding: 3, borderRadius: 8, background: "var(--bg-subtle)" }}>
        {options.map(([v, l]) => (
          <button key={String(v)} type="button" onClick={() => onChange(v)} className={value === v ? "t-c12sb" : "t-c12"} style={{ flex: 1, padding: "6px 4px", borderRadius: 6, border: 0, background: value === v ? "var(--bg-surface)" : "transparent", color: value === v ? "var(--text-brand)" : "var(--text-secondary)", boxShadow: value === v ? "var(--shadow-small)" : undefined }}>
            {l}
          </button>
        ))}
      </div>
    </div>
  )
}

function DemoPanel({ app, frame, onFrame, onRestart }: { app: AppState; frame: boolean; onFrame: (v: boolean) => void; onRestart: () => void }) {
  const { t, demo } = app
  const [open, setOpen] = useState(false)
  // The title and "Start over" stay in view; only the settings between them scroll.
  const body = (
    <>
      <div className="demo-head">
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span className="t-b14sb c-primary">{t("demo")}</span>
          <span className="t-c12 c-tertiary">{t("demoHint")}</span>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="demo-close" style={{ background: "none", border: 0, padding: 4 }}>
          <Icon name="close" size={20} color="var(--icon-secondary)" />
        </button>
      </div>
      <div className="demo-scroll">
        <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: 10, borderRadius: 8, background: "var(--bg-subtle)" }}>
          <span className="t-c12sb c-secondary">{t("demoCodes")}</span>
          {[[t("demoCodeVerify"), "123456"], [t("demoCodePin"), "123456"]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span className="t-c12 c-secondary">{k}</span>
              <span className="t-c12sb c-primary" style={{ letterSpacing: 1 }}>{v}</span>
            </div>
          ))}
        </div>
        <Seg label={t("language")} value={app.lang} options={LANGS} onChange={app.setLang} />
        <div className="demo-frame">
          <Seg label={t("demoFrame")} value={frame} options={[[true, t("demoFrameOn")], [false, t("demoFrameOff")]]} onChange={onFrame} />
        </div>
        <Seg label={t("demoInternet")} value={demo.online} options={[[true, t("online")], [false, t("noInternet")]]} onChange={(v) => app.setDemo({ online: v })} />
        <Seg
          label={t("demoPocket")}
          value={demo.pocketState}
          options={[["normal", t("demoPocketNormal")], ["low", t("demoPocketLow")], ["paused", t("demoPocketPaused")]]}
          onChange={(v) => {
            app.setDemo(v === "paused" ? { pocketState: v, online: false } : { pocketState: v })
            app.setPocket(v === "low" ? 8 : 45)
          }}
        />
        <Seg label={t("demoScan")} value={demo.scan} options={[["ok", t("demoScanOk")], ["expired", t("demoScanExpired")], ["unreadable", t("demoScanUnreadable")]]} onChange={(v) => app.setDemo({ scan: v })} />
        <Seg label={t("demoTap")} value={demo.tap} options={[["ok", t("demoTapOk")], ["fail", t("demoTapFail")]]} onChange={(v) => app.setDemo({ tap: v })} />
        <Seg label={t("demoSync")} value={demo.sync} options={[["ok", t("demoSyncOk")], ["fail", t("demoSyncFail")]]} onChange={(v) => app.setDemo({ sync: v })} />
        <Seg label={t("demoAuto")} value={demo.autoTopup} options={[["ok", t("demoAutoOk")], ["declined", t("demoAutoDeclined")]]} onChange={(v) => app.setDemo({ autoTopup: v })} />
        <button type="button" onClick={() => { AU.runAutoTopup(app); setOpen(false) }} className="t-c12sb c-brand" style={{ alignSelf: "flex-start", background: "none", border: 0, padding: 0 }}>{t("demoAutoRun")}</button>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span className="t-c12sb c-secondary">{t("festiveMoney")}</span>
          <button type="button" onClick={() => { F.skip48Hours(app); setOpen(false) }} className="t-c12sb c-brand" style={{ alignSelf: "flex-start", background: "none", border: 0, padding: 0 }}>{t("demoGiftRun")}</button>
        </div>
        <Seg label={t("demoBuyerPays")} value={demo.buyerPays} options={[["pocket", t("noInternetPocket")], ["online", t("onlineBalance")]]} onChange={(v) => app.setDemo({ buyerPays: v })} />
        <Seg label={t("demoPoints")} value={app.points.debt > 0 ? "neg" : "normal"} options={[["normal", t("demoPointsNormal")], ["neg", t("demoPointsNeg")]]} onChange={(v) => app.setPoints(() => (v === "neg" ? NEGATIVE_POINTS : INITIAL_POINTS))} />
        <Seg label={t("demoVoucher")} value={demo.voucherScan} options={[["ok", t("demoVoucherOk")], ["used", t("demoVoucherUsed")]]} onChange={(v) => app.setDemo({ voucherScan: v })} />
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span className="t-c12sb c-secondary">{t("demoJump")}</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {JUMPS.map((j) => (
              <button
                key={j.label}
                type="button"
                className="t-c12"
                onClick={() => {
                  if (j.seller) app.setSellerReady(true)
                  app.setAccount(j.seller ? "seller" : "buyer")
                  app.root(j.route, j.params)
                  if (j.gift) F.receiveGift(app)
                  setOpen(false)
                }}
                style={{ padding: "6px 10px", borderRadius: 999, border: "1px solid var(--border-default)", background: app.route === j.route && !j.gift ? "var(--bg-brand-subtle)" : "var(--bg-surface)", color: "var(--text-primary)" }}
              >
                {j.label}
              </button>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => { loadedOnce.clear(); app.root(app.route, app.params); setOpen(false) }} className="t-c12sb c-brand" style={{ alignSelf: "flex-start", background: "none", border: 0, padding: 0 }}>{t("demoLoading")}</button>
      </div>
      <div className="demo-foot">
        <button type="button" onClick={() => { onRestart(); setOpen(false) }} className="t-c12sb c-danger">{t("demoReset")}</button>
      </div>
    </>
  )
  return (
    <>
      <aside className="demo-side">{body}</aside>
      <button type="button" className="demo-fab" onClick={() => setOpen(true)} aria-label={t("demo")}>
        <span className="t-c12sb">Demo</span>
      </button>
      {open && (
        <div className="demo-sheet" onClick={() => setOpen(false)}>
          <div onClick={(e) => e.stopPropagation()}>{body}</div>
        </div>
      )}
    </>
  )
}
