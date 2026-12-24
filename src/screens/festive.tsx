import { useEffect, useId, useRef, useState } from "react"
import { INITIAL_GIFT, claimBy, cleanAmount, padAmount, parseAmount, rm, splitDate, useApp } from "../store"
import type { AppState, Tx } from "../store"
import type { StringKey } from "../strings"
import { Screen } from "../layout"
import { Alert, Button, Chip, Details, ResultHeader, TextField } from "../ui"
import { newRef, nowStamp } from "./buyer"

/* ---------- festive envelopes ---------- */

export type ThemeId = "raya" | "cny" | "gawai" | "kaamatan" | "deepavali" | "christmas"
/** Packet artwork, measured in the artwork's own pixels: flap edge (side and tip), wax seal, and the V-shaped opening behind the flap. */
type Art = { w: number; h: number; flap: [side: number, tip: number]; seal: [y: number, r: number]; mouth: [side: number, tip: number]; inside: string }
type Theme = { id: ThemeId; name: StringKey; greet: StringKey; bg: string; dark: string; accent: string; art?: Art }
export const THEMES: Theme[] = [
  { id: "raya", name: "themeRaya", greet: "greetRaya", bg: "#046535", dark: "#034e24", accent: "#f5c21d", art: { w: 648, h: 922, flap: [221, 408], seal: [389, 61], mouth: [244, 485], inside: "#023318" } },
  { id: "cny", name: "themeCny", greet: "greetCny", bg: "#cc0c2d", dark: "#a5041f", accent: "#f8cd2d", art: { w: 648, h: 920, flap: [218, 406], seal: [384, 61], mouth: [241, 480], inside: "#74031a" } },
  { id: "gawai", name: "themeGawai", greet: "greetGawai", bg: "#a33a10", dark: "#6a2708", accent: "#eaa01d", art: { w: 692, h: 1008, flap: [231, 431], seal: [421, 65], mouth: [262, 520], inside: "#431804" } },
  { id: "kaamatan", name: "themeKaamatan", greet: "greetKaamatan", bg: "#0c4726", dark: "#0a4022", accent: "#d9b04a", art: { w: 576, h: 864, flap: [223, 393], seal: [354, 54], mouth: [242, 440], inside: "#062a16" } },
  { id: "deepavali", name: "themeDeepavali", greet: "greetDeepavali", bg: "#5b2a86", dark: "#45206a", accent: "#ffb02e" },
  { id: "christmas", name: "themeChristmas", greet: "greetChristmas", bg: "#1f5f3b", dark: "#174a2e", accent: "#f5d76e" },
]
export const themeOf = (id?: string) => THEMES.find((x) => x.id === id) ?? THEMES[0]

/** Simple motif for the festivals without packet artwork, drawn in the lower half of the envelope. */
function Motif({ id, c }: { id: ThemeId; c: string }) {
  const o = { fill: "none", stroke: c, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const }
  if (id === "raya")
    return (
      <g {...o}>
        <path d="M60 94 L80 118 L60 142 L40 118 Z" /><path d="M50 106 L70 130 M70 106 L50 130" />
        <path d="M24 124 L32 134 L24 144 L16 134 Z" /><path d="M96 124 L104 134 L96 144 L88 134 Z" />
        <path d="M60 142 L60 156" />
      </g>
    )
  if (id === "cny")
    return (
      <g {...o}>
        <circle cx="60" cy="122" r="20" /><rect x="53" y="115" width="14" height="14" />
        <circle cx="26" cy="146" r="8" /><circle cx="94" cy="146" r="8" /><circle cx="26" cy="102" r="3" fill={c} /><circle cx="94" cy="102" r="3" fill={c} />
      </g>
    )
  if (id === "gawai")
    return (
      <g {...o}>
        <path d="M12 104 L24 94 L36 104 L48 94 L60 104 L72 94 L84 104 L96 94 L108 104" />
        <path d="M12 124 L24 114 L36 124 L48 114 L60 124 L72 114 L84 124 L96 114 L108 124" />
        <path d="M12 144 L24 134 L36 144 L48 134 L60 144 L72 134 L84 144 L96 134 L108 144" />
        <circle cx="60" cy="114" r="3" fill={c} /><circle cx="36" cy="134" r="3" fill={c} /><circle cx="84" cy="134" r="3" fill={c} />
      </g>
    )
  if (id === "kaamatan")
    return (
      <g {...o}>
        <path d="M60 156 C60 130 56 112 44 96" /><path d="M60 156 C60 132 66 114 80 100" />
        {[[44, 104], [49, 114], [53, 124], [74, 108], [69, 118], [65, 128]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="3.5" ry="6" fill={c} stroke="none" transform={`rotate(${i < 3 ? -30 : 30} ${x} ${y})`} />)}
        <path d="M20 156 C20 140 18 130 12 122" /><path d="M100 156 C100 140 102 130 108 122" />
      </g>
    )
  if (id === "deepavali")
    return (
      <g {...o}>
        <path d="M36 128 Q60 156 84 128 Z" /><path d="M60 98 Q70 112 60 124 Q50 112 60 98 Z" fill={c} />
        <circle cx="20" cy="104" r="3" fill={c} /><circle cx="100" cy="104" r="3" fill={c} /><circle cx="24" cy="146" r="3" fill={c} /><circle cx="96" cy="146" r="3" fill={c} />
      </g>
    )
  return (
    <g {...o}>
      <path d="M60 96 L65 110 L80 110 L68 119 L72 134 L60 125 L48 134 L52 119 L40 110 L55 110 Z" fill={c} />
      {[[22, 100], [98, 104], [30, 140], [92, 144], [60, 150]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#ffffff" stroke="none" />)}
    </g>
  )
}

const img = (p: string) => `${import.meta.env.BASE_URL}img/${p}`

/** Packet drawn from artwork. `folds` adds the flap that lifts when `open` turns true. */
function ArtEnvelope({ theme, art, width, open, folds }: { theme: Theme; art: Art; width: number; open: boolean; folds: boolean }) {
  const id = useId()
  const { w, h } = art
  // Every packet is as tall as the 120 × 168 envelope; narrower artwork is centred in it.
  const box = { viewBox: `${(w - (h * 120) / 168) / 2} 0 ${(h * 120) / 168} ${h}`, width, height: (width * 168) / 120, style: { display: "block", overflow: "visible" } as const }
  const vee = ([side, tip]: [number, number]) => `M0 0 H${w} V${side} L${w / 2} ${tip} L0 ${side} Z`
  const seal = { cx: w / 2, cy: art.seal[0], r: art.seal[1] }
  const artwork = <image href={img(`festive-${theme.id}.webp`)} width={w} height={h} preserveAspectRatio="none" />
  return (
    <div aria-hidden="true" style={{ position: "relative", width, height: box.height }}>
      <svg {...box}>
        <clipPath id={`${id}b`}><rect width={w} height={h} rx={h * 0.05} /></clipPath>
        <g clipPath={`url(#${id}b)`}><rect x="2" y="2" width={w - 4} height={h - 4} fill={theme.bg} />{artwork}</g>
        {open && <path d={vee(art.mouth)} fill={art.inside} />}
      </svg>
      {folds && (
        <div className={`env-fold${open ? " is-open" : ""}`}>
          <svg {...box} className="env-face">
            <clipPath id={`${id}f`}><path d={vee(art.flap)} /><circle {...seal} /></clipPath>
            <g clipPath={`url(#${id}b)`}><g clipPath={`url(#${id}f)`}>{artwork}</g></g>
          </svg>
          <svg {...box} className="env-face env-back">
            {/* Drawn upwards, because this side only faces us once the flap has turned over. */}
            <g transform="scale(1 -1)">
              <circle {...seal} fill={theme.accent} />
              <path d={vee(art.flap)} fill={theme.dark} />
            </g>
          </svg>
        </div>
      )}
    </div>
  )
}

export function Envelope({ theme, width = 120, open = false, folds = false }: { theme: Theme; width?: number; open?: boolean; folds?: boolean }) {
  if (theme.art) return <ArtEnvelope theme={theme} art={theme.art} width={width} open={open} folds={folds} />
  return (
    <svg viewBox="0 0 120 168" width={width} height={(width * 168) / 120} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <rect x="0" y="0" width="120" height="168" rx="10" fill={theme.bg} />
      <g opacity="0.85"><Motif id={theme.id} c={theme.accent} /></g>
      <g className={`env-flap${open ? " is-open" : ""}`}>
        <path d="M0 10 Q0 0 10 0 H110 Q120 0 120 10 V40 L60 74 L0 40 Z" fill={theme.dark} />
        <circle cx="60" cy="70" r="11" fill={theme.accent} />
      </g>
    </svg>
  )
}

/* ---------- the 48-hour rule ---------- */

/** "24 December, 8:30 AM": when unopened festive money goes back to the sender */
export function claimByText(app: AppState, sent: string) {
  const d = splitDate(claimBy(sent), app.lang)
  return `${d.day}, ${d.time}`
}

/** Demo: festive money arrives, with a pop-down notification that opens it */
export function receiveGift(app: AppState) {
  app.setGift(INITIAL_GIFT)
  app.notify({ title: app.t("youGotEnvelope", { name: INITIAL_GIFT.from }), body: app.t("giftOpenBy", { d: claimByText(app, INITIAL_GIFT.sent) }), tone: "info", onClick: () => app.go("festiveOpen") })
}

/** Demo: 48 hours pass. Unopened festive money goes back to whoever sent it. */
export function skip48Hours(app: AppState) {
  const { t } = app
  const back = app.txs.filter((x) => x.gift?.claim === "open")
  const missed = app.gift.state === "new"
  if (missed) app.setGift({ state: "expired" })
  if (back.length) {
    const s = nowStamp()
    const refunds: Tx[] = back.map((x) => ({ id: `r${x.id}`, kind: "refund", name: x.name, amount: x.amount, when: s.when, day: "today", method: "balance", from: "online", to: "online", status: "confirmed", ref: newRef(), date: claimBy(x.date), gift: { ...x.gift!, claim: "returned" } }))
    const total = back.reduce((n, x) => n + x.amount, 0)
    app.setBalance(Math.round((app.balance + total) * 100) / 100)
    app.setTxs((txs) => [...refunds, ...txs.map((x) => (x.gift?.claim === "open" ? { ...x, gift: { ...x.gift, claim: "returned" as const } } : x))])
    app.notify({ title: t("giftBackTitle", { a: rm(total) }), body: t("giftBackText", { name: back.map((x) => x.gift!.to).join(", ") }), tone: "info", onClick: () => app.root("activity", { tab: 1 }) })
  } else if (missed) app.notify({ title: t("giftExpired", { name: app.gift.from }), body: t("giftExpiredText", { name: app.gift.from }), tone: "info" })
  else app.notify({ title: t("demoGiftNone"), tone: "info" })
}

/** Unopened festive money, shown at the top of Activity */
export function GiftCard() {
  const app = useApp()
  const { t, gift } = app
  if (gift.state !== "new") return null
  return (
    <button type="button" onClick={() => app.go("festiveOpen")} style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 12, border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", boxShadow: "var(--shadow-small)", textAlign: "left", width: "100%" }}>
      <Envelope theme={themeOf(gift.theme)} width={44} />
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
        <span className="t-b14sb c-primary">{t("festiveFrom", { name: gift.from })}</span>
        <span className="t-c12 c-warning">{t("giftOpenBy", { d: claimByText(app, gift.sent) })}</span>
      </span>
      <span className="t-c12sb" style={{ flex: "none", padding: "8px 16px", borderRadius: 8, background: "var(--action-primary)", color: "var(--text-on-brand)" }}>{t("openEnvelope")}</span>
    </button>
  )
}

/* ---------- compose ---------- */

const PEOPLE = [
  { name: "Mei Ling", phone: "13-555 0188" },
  { name: "Ah Kow", phone: "16-882 1043" },
  { name: "Rosnah binti Abu", phone: "19-845 2210" },
  { name: "Jimmy Lajim", phone: "11-2345 6602" },
]

export function Festive() {
  const app = useApp()
  const { t, demo } = app
  const [themeId, setThemeId] = useState<ThemeId>((app.params.theme as ThemeId) ?? "raya")
  const theme = themeOf(themeId)
  const [value, setValue] = useState("20.00")
  const [person, setPerson] = useState<number | null>(0)
  const [phone, setPhone] = useState(PEOPLE[0].phone)
  const [message, setMessage] = useState(t(theme.greet))
  const [edited, setEdited] = useState(false)
  const a = parseAmount(value)
  const over = a > app.balance
  const digits = phone.replace(/\D/g, "")
  const phoneOk = digits.length >= 9 && digits.length <= 10
  const name = person !== null ? PEOPLE[person].name : `+60 ${phone}`
  const ok = demo.online && a >= 1 && !over && phoneOk
  const pick = (id: ThemeId) => { setThemeId(id); if (!edited) setMessage(t(themeOf(id).greet)) }
  return (
    <Screen
      back
      title={t("festiveTitle")}
      contentStyle={{ gap: 20 }}
      actions={<Button disabled={!ok} onClick={() => app.go("payPin", { amount: a, name, festive: { theme: themeId, message, phone } })}>{t("sendRm", { a: rm(a || 0) })}</Button>}
    >
      {!demo.online && <Alert type="offline" title={t("festiveNeedsNet")}>{t("festiveNeedsNetText")}</Alert>}
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: 16, borderRadius: 12, background: "var(--bg-subtle)" }}>
        <Envelope theme={theme} width={84} />
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <span className="t-amount c-primary">RM{rm(a || 0)}</span>
          <span className="t-b14sb c-primary">{t("toName", { name })}</span>
          <span className="t-c12 c-secondary" style={{ overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>{message}</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("chooseEnvelope")}</span>
        <div className="h-scroll" role="radiogroup" aria-label={t("chooseEnvelope")} style={{ gap: 8 }}>
          {THEMES.map((th) => (
            <button key={th.id} type="button" role="radio" aria-checked={th.id === themeId} onClick={() => pick(th.id)} style={{ flex: "none", width: 88, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: 8, borderRadius: 12, background: "var(--bg-surface)", border: th.id === themeId ? "2px solid var(--border-brand)" : "1px solid var(--border-subtle)" }}>
              <Envelope theme={th} width={52} />
              <span className={th.id === themeId ? "t-c12sb c-primary" : "t-c12 c-secondary"} style={{ textAlign: "center" }}>{t(th.name)}</span>
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("amount")}</span>
        <div style={{ display: "flex", gap: 8 }}>
          {[10, 20, 50, 88].map((v) => <Chip key={v} selected={a === v} onClick={() => setValue(v.toFixed(2))}>RM{v}</Chip>)}
        </div>
        <TextField label={t("orType")} prefix="RM" value={value} onChange={(v) => setValue(cleanAmount(v))} onBlur={() => setValue(padAmount(value))} inputMode="decimal" helper={t("fromOnlineAvail", { a: rm(app.balance) })} error={over ? t("festiveOver", { a: rm(app.balance) }) : value && a < 1 ? t("festiveMin") : undefined} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("sendTo")}</span>
        <div className="h-scroll" style={{ gap: 8 }}>
          {PEOPLE.map((p, i) => <Chip key={p.name} grow={false} selected={person === i} onClick={() => { setPerson(i); setPhone(p.phone) }}>{p.name}</Chip>)}
        </div>
        <TextField label={t("orPhone")} prefix="+60" value={phone} onChange={(v) => { setPerson(null); setPhone(v.replace(/[^\d -]/g, "")) }} inputMode="tel" error={phone && !phoneOk ? t("phoneError") : undefined} />
      </div>
      <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("messageLabel")}</span>
        <textarea className="t-b14" value={message} maxLength={80} rows={3} onChange={(e) => { setEdited(true); setMessage(e.target.value) }} style={{ resize: "none", padding: "12px 16px", borderRadius: 8, border: "1px solid var(--border-default)", background: "var(--bg-surface)", color: "var(--text-primary)", font: "inherit" }} />
        <span className="t-c12 c-secondary" style={{ alignSelf: "flex-end" }}>{message.length}/80</span>
      </label>
    </Screen>
  )
}

/* ---------- sent ---------- */

export function FestiveSent() {
  const app = useApp()
  const { t } = app
  const tx = app.params.tx as Tx
  const g = tx.gift!
  const theme = themeOf(g.theme)
  return (
    <Screen
      bar={false}
      contentStyle={{ padding: "48px 16px 8px", gap: 20 }}
      actions={
        <>
          <Button onClick={() => app.root("home")}>{t("done")}</Button>
          <Button type="secondary" onClick={() => app.go("festiveOpen", { from: "Iffah", amount: tx.amount, theme: g.theme, message: g.message, preview: g.to, sent: tx.date, txId: tx.id })}>{t("seeTheirView", { name: g.to })}</Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
        <div className="env-send"><Envelope theme={theme} width={96} /></div>
        <span className="t-h2 c-primary">{t("festiveSent")}</span>
        <span className="t-b14 c-secondary">{t("festiveSentText", { name: g.to })}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", background: "var(--bg-surface)", borderRadius: 12, padding: "4px 16px", border: "1px solid var(--border-subtle)" }}>
        <Details
          tight
          rows={[
            [t("receiptNo"), tx.ref],
            [t("sendTo"), g.to],
            [t("chooseEnvelope"), t(theme.name)],
            [t("messageLabel"), <span style={{ textAlign: "right" }}>{g.message}</span>],
            [t("paidFrom"), t("onlineBalance")],
            [t("amount"), <span className="t-amount c-brand">RM{rm(tx.amount)}</span>],
          ]}
        />
      </div>
      <Alert type="info">{t("giftRule", { name: g.to, d: claimByText(app, tx.date), a: rm(tx.amount) })}</Alert>
    </Screen>
  )
}

/* ---------- open (what the recipient sees) ---------- */

export function FestiveOpen() {
  const app = useApp()
  const { t } = app
  // A preview shows what the other person sees; otherwise this is the festive money waiting for this user.
  const preview = app.params.preview as string | undefined
  const from = preview ? String(app.params.from) : app.gift.from
  const amount = preview ? Number(app.params.amount) : app.gift.amount
  const theme = themeOf(preview ? String(app.params.theme) : app.gift.theme)
  const message = String((preview ? app.params.message : app.gift.message) ?? t(theme.greet))
  const sent = preview ? String(app.params.sent) : app.gift.sent
  const [open, setOpen] = useState(!preview && app.gift.state === "opened")
  const needsNet = !preview && !app.demo.online && !open
  const credited = useRef(open)
  useEffect(() => {
    if (!open || credited.current) return
    credited.current = true
    const { when, date } = nowStamp()
    if (preview) {
      app.setTxs((txs) => txs.map((x) => (x.id === app.params.txId && x.gift?.claim === "open" ? { ...x, gift: { ...x.gift, claim: "opened", openedAt: date } } : x)))
      return
    }
    const tx: Tx = { id: `g${Date.now()}`, kind: "topup", name: from, amount, when, day: "today", method: "balance", from: "online", to: "online", status: "confirmed", ref: newRef(), date, gift: { theme: theme.id, message, to: "Iffah", from, dir: "in" } }
    app.setBalance(Math.round((app.balance + amount) * 100) / 100)
    app.setTxs((txs) => [tx, ...txs])
    app.setGift({ state: "opened" })
  }, [open])
  if (!preview && app.gift.state === "expired")
    return (
      <Screen back title={t("festiveMoney")} contentStyle={{ paddingTop: 48 }} actions={<Button onClick={() => app.root("home")}>{t("done")}</Button>}>
        <ResultHeader type="warning" title={t("giftExpired", { name: from })}>{t("giftExpiredText", { name: from })}</ResultHeader>
      </Screen>
    )
  return (
    <Screen
      back
      title={t("festiveMoney")}
      contentStyle={{ gap: 20, alignItems: "center", textAlign: "center" }}
      actions={open ? (
        <>
          <Button onClick={() => (preview ? app.back() : app.root("home"))}>{t("done")}</Button>
          {!preview && <Button type="secondary" onClick={() => app.notify({ title: t("thanksSent"), body: from, tone: "success" })}>{t("sayThanks")}</Button>}
        </>
      ) : <Button disabled={needsNet} onClick={() => setOpen(true)}>{t("openEnvelope")}</Button>}
    >
      {preview && <div style={{ alignSelf: "stretch", textAlign: "left" }}><Alert type="info">{t("previewNote", { name: preview })}</Alert></div>}
      {needsNet && <div style={{ alignSelf: "stretch", textAlign: "left" }}><Alert type="offline" title={t("giftNeedsNet")}>{t("giftNeedsNetText")}</Alert></div>}
      <span className="t-h4 c-primary">{t("youGotEnvelope", { name: from })}</span>
      <button type="button" aria-label={t("openEnvelope")} onClick={() => setOpen(true)} disabled={open || needsNet} className={`env-stage${open ? " is-open" : ""}`} style={{ position: "relative", border: 0, background: "none", padding: "120px 0 0", cursor: open ? "default" : "pointer" }}>
        <div className="env-card" style={{ position: "absolute", left: 10, right: 10, top: 130, padding: "16px 12px", borderRadius: 10, background: "var(--bg-surface)", boxShadow: "var(--shadow-medium)", display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
          <span className="t-amount-lg c-primary">RM{rm(amount)}</span>
          <span className="t-c12 c-secondary">{message}</span>
        </div>
        <div className="env-body"><Envelope theme={theme} width={180} open={open} folds /></div>
        {open && <span className="env-confetti" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ left: `${8 + i * 7.5}%`, background: i % 3 === 0 ? theme.accent : i % 3 === 1 ? theme.bg : "var(--action-primary)", animationDelay: `${(i % 4) * 60}ms` }} />)}</span>}
      </button>
      <span role="status" className="t-b14 c-secondary" style={{ minHeight: 20 }}>{open ? (preview ? "" : t("festiveAdded", { a: rm(amount) })) : t("tapToOpen")}</span>
      {!open && <span className="t-c12 c-secondary" style={{ marginTop: -12 }}>{t("giftOpenByLong", { d: claimByText(app, sent), name: from })}</span>}
    </Screen>
  )
}
