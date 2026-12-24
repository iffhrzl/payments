import { useEffect, useRef, useState } from "react"
import { autoTopup, deletion, shiftDate, splitDate, supportRequests, useApp } from "../store"
import type { SupportRequest } from "../store"
import type { StringKey } from "../strings"
import { Centered, Heading, Screen } from "../layout"
import { Alert, Button, Card, Checkbox, CodeBoxes, Details, Dialog, Link, Mark, PaymentOption, ProgressBar, Spacer, Steps, Tag, TextField, Timeline } from "../ui"
import type { Step } from "../ui"
import { Icon } from "../icons"
import type { IconName } from "../icons"

const img = (p: string) => `${import.meta.env.BASE_URL}img/${p}`
const DEMO_CODE = "123456"

export function formatPhone(d: string) {
  const s = d.replace(/\D/g, "").slice(0, 10)
  if (s.length <= 2) return s
  if (s.length <= 5) return `${s.slice(0, 2)}-${s.slice(2)}`
  return `${s.slice(0, 2)}-${s.slice(2, 5)} ${s.slice(5)}`
}
const validPhone = (p: string) => /^1\d{8,9}$/.test(p.replace(/\D/g, ""))

function useCountdown(seconds: number, key?: unknown) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => setLeft(seconds), [seconds, key])
  useEffect(() => {
    if (left <= 0) return
    const id = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(id)
  }, [left])
  return [left, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`] as const
}
export { useCountdown }

/* ---------- splash + intro ---------- */

export function Logo({ size = 36, radius = 8 }: { size?: number; radius?: number }) {
  return (
    <span style={{ width: size, height: size, borderRadius: radius, background: "#fff", border: size < 60 ? "1px solid #e3e8e5" : 0, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
      <img src={img("logo.png")} alt="" style={{ width: size * 0.83, height: size * 0.83, objectFit: "contain" }} />
    </span>
  )
}

export function Splash() {
  const app = useApp()
  useEffect(() => {
    const id = setTimeout(() => app.replace("intro"), 1800)
    return () => clearTimeout(id)
  }, [])
  return (
    <button type="button" onClick={() => app.replace("intro")} className="screen" style={{ background: "var(--bg-brand)", border: 0, padding: 0, overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
      <span style={{ position: "absolute", left: 150, top: -120, width: 360, height: 360, borderRadius: 999, background: "var(--bg-accent)", opacity: 0.2, filter: "blur(40px)" }} />
      <span style={{ position: "absolute", left: -140, bottom: -96, width: 300, height: 300, borderRadius: 999, background: "var(--bg-accent)", opacity: 0.1, filter: "blur(40px)" }} />
      <span style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <Logo size={96} radius={24} />
        <span className="t-display c-on-brand">BorneoLink</span>
        <span className="t-b16 c-on-brand" style={{ opacity: 0.9 }}>{app.t("tagline")}</span>
      </span>
    </button>
  )
}

export function Intro() {
  const app = useApp()
  const { t } = app
  const [page, setPage] = useState(0)
  const pages = [
    [t("intro1Title"), t("intro1Text")],
    [t("intro2Title"), t("intro2Text")],
    [t("intro3Title"), t("intro3Text")],
  ]
  const last = page === 2
  const [dx, setDx] = useState(0)
  const start = useRef<number | null>(null)
  const drag = (x: number) => {
    if (start.current === null) return
    let d = x - start.current
    if (page === 0 && d > 0) d = 0 // first screen: only swipe right to left
    if (last && d < 0) d = 0
    setDx(d)
  }
  const release = () => {
    if (start.current === null) return
    if (dx < -50 && !last) setPage(page + 1)
    else if (dx > 50 && page > 0) setPage(page - 1)
    start.current = null
    setDx(0)
  }
  return (
    <Screen
      contentStyle={{ padding: "48px 24px 16px", flex: 1 }}
      actions={
        <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "0 8px" }}>
          <Button onClick={() => (last ? app.go("signupPhone") : setPage(page + 1))}>{last ? t("createAccount") : t("next")}</Button>
          <Button type="tertiary" onClick={() => app.go("login")}>{last ? t("logIn") : t("skip")}</Button>
        </div>
      }
    >
      <div
        onPointerDown={(e) => { start.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => drag(e.clientX)}
        onPointerUp={release}
        onPointerCancel={release}
        style={{ flex: 1, display: "flex", overflow: "hidden", margin: "0 -24px", touchAction: "pan-y", userSelect: "none", cursor: start.current === null ? "grab" : "grabbing" }}
      >
        <div style={{ display: "flex", flex: "none", width: "300%", transform: `translateX(calc(${-page * 100 / 3}% + ${dx}px))`, transition: start.current === null ? "transform 280ms ease" : "none" }}>
          {pages.map(([title, text], i) => (
            <div key={i} aria-hidden={i !== page} style={{ width: `${100 / 3}%`, padding: "0 24px", display: "flex", flexDirection: "column", gap: 16 }}>
              <img src={img(`intro-${i + 1}.jpg`)} alt="" draggable={false} style={{ width: "100%", aspectRatio: "342 / 300", objectFit: "cover", borderRadius: 16 }} />
              <Spacer />
              <h2 className="t-h2 c-primary" style={{ margin: 0, textAlign: "center" }}>{title}</h2>
              <p className="t-b16 c-secondary" style={{ margin: 0, textAlign: "center" }}>{text}</p>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
        {pages.map((_, i) => (
          <button key={i} type="button" aria-label={`${i + 1}`} onClick={() => setPage(i)} style={{ width: i === page ? 24 : 8, height: 8, borderRadius: 4, border: 0, padding: 0, background: i === page ? "var(--action-primary)" : "var(--border-default)", transition: "width 200ms" }} />
        ))}
      </div>
    </Screen>
  )
}

/* ---------- log in / sign up (same layout) ---------- */

function BrandTop() {
  const app = useApp()
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 20 }}>
        <button type="button" onClick={() => app.go("support")} className="t-c12sb c-brand" style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: 0, padding: "8px 0" }}>
          <Icon name="help" size={16} />
          {app.t("help")}
        </button>
        <button type="button" onClick={() => app.setLang(app.lang === "en" ? "ms" : app.lang === "ms" ? "zh" : "en")} className="t-c12sb c-brand" style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: 0, padding: "8px 0" }}>
          <Icon name="globe" size={16} />
          {app.t("langName")}
        </button>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Logo />
        <span className="t-h4 c-brand">BorneoLink</span>
      </div>
    </div>
  )
}

function Terms() {
  const app = useApp()
  const { t } = app
  const parts = t("terms").split(/(\{terms\}|\{privacy\})/)
  return (
    <p className="t-c12 c-secondary" style={{ margin: 0, textAlign: "center" }}>
      {parts.map((p, i) => p === "{terms}" ? <a key={i} href="#terms" onClick={(e) => { e.preventDefault(); app.go("terms") }} className="c-link" style={{ fontWeight: 600 }}>{t("termsLink")}</a> : p === "{privacy}" ? <a key={i} href="#privacy" onClick={(e) => { e.preventDefault(); app.go("privacyPolicy") }} className="c-link" style={{ fontWeight: 600 }}>{t("privacyLink")}</a> : p)}
    </p>
  )
}

function AuthLayout({ children, actions }: { children: React.ReactNode; actions: React.ReactNode }) {
  return (
    <Screen contentStyle={{ padding: "48px 16px 24px", gap: 24 }} actions={actions}>
      <BrandTop />
      {children}
    </Screen>
  )
}

export function Login() {
  const app = useApp()
  const { t } = app
  const [phone, setPhone] = useState("12-345 6789")
  const [pw, setPw] = useState("")
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(false)
  const [err, setErr] = useState("")
  const submit = () => {
    if (!validPhone(phone)) return setErr(t("phoneError"))
    if (pw.length < 1) return setErr(t("wrongLogin"))
    app.go("loginOtp", { phone })
  }
  return (
    <AuthLayout
      actions={
        <>
          <Button onClick={submit}>{t("logIn")}</Button>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, paddingTop: 0 }}>
            <div style={{ display: "flex", justifyContent: "center", gap: 4 }}>
              <span className="t-b14 c-secondary">{t("newHere")}</span>
              <Link onClick={() => app.go("signupPhone")}>{t("createAccount")}</Link>
            </div>
            <Terms />
          </div>
        </>
      }
    >
      <Heading size="h2" title={t("logIn")} text={t("logInIntro")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <TextField label={t("phoneNumber")} prefix="+60" value={phone} onChange={(v) => { setPhone(formatPhone(v)); setErr("") }} inputMode="tel" error={err === t("phoneError") ? err : undefined} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <TextField label={t("password")} value={pw} onChange={(v) => { setPw(v); setErr("") }} placeholder={t("enterPassword")} type={show ? "text" : "password"} trailing={show ? "eye" : "eyeOff"} onTrailing={() => setShow(!show)} error={err && err !== t("phoneError") ? err : undefined} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Checkbox checked={remember} onChange={setRemember}>{t("rememberMe")}</Checkbox>
            <Link small onClick={() => app.go("resetPhone")}>{t("forgotPassword")}</Link>
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}

export function SignupPhone() {
  const app = useApp()
  const { t } = app
  const [phone, setPhone] = useState("12-345 6789")
  const [err, setErr] = useState("")
  return (
    <AuthLayout
      actions={
        <>
          <Button onClick={() => (validPhone(phone) ? app.go("signupOtp", { phone }) : setErr(t("phoneError")))}>{t("sendCode")}</Button>
          <div style={{ display: "flex", justifyContent: "center", gap: 4 }}>
            <span className="t-b14 c-secondary">{t("haveAccount")}</span>
            <Link onClick={() => app.go("login")}>{t("logIn")}</Link>
          </div>
          <Terms />
        </>
      }
    >
      <Heading size="h2" title={t("createAccount")} text={t("signUpIntro")} />
      <TextField label={t("phoneNumber")} prefix="+60" value={phone} onChange={(v) => { setPhone(formatPhone(v)); setErr("") }} inputMode="tel" error={err || undefined} autoFocus />
    </AuthLayout>
  )
}

export function OtpBody({ title, phone, code, setCode, err, bad, shake, big }: { title: string; phone: string; code: string; setCode: (s: string) => void; err: string; bad?: boolean; shake?: number; big?: boolean }) {
  const app = useApp()
  const { t } = app
  const [n, setN] = useState(0)
  const [left, label] = useCountdown(big ? 0 : 42, n)
  return (
    <>
      <Heading size={big ? "h2" : "h4"} title={title} text={t("sentCodeTo", { phone })} />
      <CodeBoxes value={code} onChange={setCode} error={bad} shake={shake} />
      {err && <span className="t-c12 c-danger">{err}</span>}
      {big || left <= 0 ? (
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span className="t-b14 c-secondary">{t("didntGet")}</span>
          <Link onClick={() => setN(n + 1)}>{t("resendCode")}</Link>
        </div>
      ) : (
        <span className="t-c12 c-tertiary">{t("resendIn", { t: label })}</span>
      )}
    </>
  )
}

/** Checks the code as soon as the 6th digit is typed. A wrong code shows the error, shakes and clears the boxes, and keeps the keyboard open. */
export function useOtp(onOk: () => void) {
  const { t } = useApp()
  const [code, setCode] = useState("")
  const [err, setErr] = useState("")
  const [bad, setBad] = useState(false)
  const [shake, setShake] = useState(0)
  useEffect(() => {
    if (code.length < 6) return
    if (code === DEMO_CODE) {
      const id = setTimeout(onOk, 250)
      return () => clearTimeout(id)
    }
    setErr(t("wrongCode"))
    setBad(true)
    setShake((n) => n + 1)
    const id = setTimeout(() => { setCode(""); setBad(false) }, 450)
    return () => clearTimeout(id)
  }, [code])
  return { code, setCode: (c: string) => { setCode(c); if (c) setErr("") }, err, bad, shake }
}

export function LoginOtp() {
  const app = useApp()
  const otp = useOtp(() => { app.root("home"); if (deletion.pending) { deletion.pending = false; app.notify({ title: app.t("deleteCancelled"), body: app.t("deleteCancelledText") }) } })
  return (
    <Screen back title=" " contentStyle={{ padding: "24px 16px", gap: 24 }}>
      <OtpBody big title={app.t("checkPhone")} phone={String(app.params.phone ?? "12-345 6789").replace("-", " ")} {...otp} />
    </Screen>
  )
}

export function SignupOtp() {
  const app = useApp()
  const { t } = app
  const otp = useOtp(() => app.go("signupPassword"))
  return (
    <Screen back title={t("createAccount")}>
      <Steps total={4} current={1} label={t("stepOf", { n: 1, label: t("stepVerify") })} />
      <OtpBody title={t("enterCode")} phone={String(app.params.phone ?? "12-345 6789")} {...otp} />
    </Screen>
  )
}

export function PasswordFields({ label, confirmLabel, onDone, button, ready = true }: { label: string; confirmLabel: string; onDone: () => void; button: string; ready?: boolean }) {
  const { t } = useApp()
  const [pw, setPw] = useState("")
  const [pw2, setPw2] = useState("")
  const [show, setShow] = useState(false)
  const [show2, setShow2] = useState(false)
  const rules: [boolean, string][] = [[pw.length >= 8, t("rule8")], [/\d/.test(pw), t("ruleNumber")], [/[A-Z]/.test(pw), t("ruleCapital")]]
  const ok = rules.every((r) => r[0]) && pw === pw2
  return {
    body: (
      <>
        <TextField label={label} value={pw} onChange={setPw} placeholder="••••••••" type={show ? "text" : "password"} trailing={show ? "eye" : "eyeOff"} onTrailing={() => setShow(!show)} autoFocus />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {rules.map(([met, text]) => (
            <div key={text} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Icon name={met ? "checkCircle" : "info"} size={16} color={met ? "var(--icon-success)" : "var(--text-tertiary)"} />
              <span className={`t-c12 ${met ? "c-primary" : "c-tertiary"}`}>{text}</span>
            </div>
          ))}
        </div>
        <TextField label={confirmLabel} value={pw2} onChange={setPw2} placeholder={t("typeAgain")} type={show2 ? "text" : "password"} trailing={show2 ? "eye" : "eyeOff"} onTrailing={() => setShow2(!show2)} error={pw2 && pw2 !== pw && pw2.length >= pw.length ? t("passwordsDontMatch") : undefined} />
      </>
    ),
    action: <Button onClick={onDone} disabled={!ok || !ready}>{button}</Button>,
  }
}

export function SignupPassword() {
  const app = useApp()
  const { t } = app
  const f = PasswordFields({ label: t("password"), confirmLabel: t("confirmPassword"), onDone: () => app.go("signupMyKad"), button: t("continue") })
  return (
    <Screen back title={t("createAccount")} actions={f.action}>
      <Steps total={4} current={2} label={t("stepOf", { n: 2, label: t("stepPassword") })} />
      <Heading title={t("createPassword")} />
      {f.body}
    </Screen>
  )
}

function IllustrationBox({ icon, height = 210, ring = 96, border = true }: { icon: IconName; height?: number; ring?: number; border?: boolean }) {
  return (
    <div style={{ height, borderRadius: 16, background: "var(--bg-brand-subtle)", border: border ? "1px solid var(--border-brand)" : 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ width: ring, height: ring, borderRadius: 999, background: "var(--bg-surface)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} size={ring * 0.42} color="var(--icon-brand)" />
      </span>
    </div>
  )
}
export { IllustrationBox }

export function SignupMyKad() {
  const app = useApp()
  const { t } = app
  return (
    <Screen
      back
      title={t("verifyIdentity")}
      actions={
        <>
          <Button onClick={() => app.go("signupSelfie")}>{t("takePhoto")}</Button>
          <Button type="secondary" onClick={() => app.go("signupSelfie")}>{t("uploadGallery")}</Button>
        </>
      }
    >
      <Steps total={4} current={3} label={t("stepOf", { n: 3, label: t("stepMyKad") })} />
      <Heading title={t("myKadTitle")} text={t("myKadText")} />
      <IllustrationBox icon="shield" />
      <Alert type="info" title={t("myKadTipsTitle")}>{t("myKadTips")}</Alert>
    </Screen>
  )
}

function SelfieBody({ onDone }: { onDone: () => void }) {
  const { t } = useApp()
  const [started, setStarted] = useState(false)
  useEffect(() => {
    if (!started) return
    const id = setTimeout(onDone, 2400)
    return () => clearTimeout(id)
  }, [started])
  return {
    body: (
      <>
        <Spacer />
        <div style={{ display: "flex", justifyContent: "center" }}>
          <span className={started ? "pulse" : undefined} style={{ position: "relative", width: 220, height: 220, borderRadius: 999, background: "var(--bg-brand-subtle)", border: "1px solid var(--border-brand)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="profile" size={88} color="var(--icon-brand)" stroke={1.5} />
          </span>
        </div>
        <Spacer />
        {started && <ProgressBar value={0.6} animate label={t("checkingYou")} />}
      </>
    ),
    action: <Button onClick={() => setStarted(true)} disabled={started}>{t("start")}</Button>,
  }
}

export function SignupSelfie() {
  const app = useApp()
  const { t } = app
  const s = SelfieBody({ onDone: () => app.go("signupDetails") })
  return (
    <Screen back title={t("verifyIdentity")} actions={s.action} contentStyle={{ minHeight: "100%" }}>
      <Steps total={4} current={4} label={t("stepOf", { n: 4, label: t("stepSelfie") })} />
      <Heading title={t("selfieTitle")} text={t("selfieText")} />
      {s.body}
    </Screen>
  )
}

export function SignupDetails() {
  const app = useApp()
  const { t } = app
  return (
    <Screen
      back
      title={t("checkDetails")}
      actions={
        <>
          <Button onClick={() => app.go("signupReview")}>{t("confirmDetails")}</Button>
          <Button type="secondary" onClick={app.back}>{t("editDetails")}</Button>
        </>
      }
    >
      <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("checkDetailsText")}</p>
      <Details
        rows={[
          [t("fullName"), "Iffah binti Rezali"],
          [t("myKadNo"), "880312-12-XXXX"],
          [t("dob"), "12 Mar 1988"],
          [t("address"), "Kg. Tamparuli, Sabah"],
          [t("photoMatch"), <Tag status="confirmed">{t("matched")}</Tag>],
        ]}
      />
    </Screen>
  )
}

export function SignupReview() {
  const app = useApp()
  const { t } = app
  return (
    <Centered actions={<Button onClick={() => app.root("home")}>{t("goHome")}</Button>}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
        <Mark tone="brand" icon="info" />
        <Heading center size="h3" title={t("reviewTitle")} text={t("reviewText")} />
      </div>
      <Alert type="info" title={t("reviewAlertTitle")}>{t("reviewAlertText")}</Alert>
    </Centered>
  )
}

/* ---------- reset password ---------- */

export function ResetPhone() {
  const app = useApp()
  const { t } = app
  const [phone, setPhone] = useState("12-345 6789")
  const [err, setErr] = useState("")
  return (
    <Screen back title={t("resetPassword")} actions={<Button onClick={() => (validPhone(phone) ? app.go("resetOtp", { phone }) : setErr(t("phoneError")))}>{t("sendCode")}</Button>}>
      <Heading title={t("forgotTitle")} text={t("forgotText")} />
      <TextField label={t("phoneNumber")} prefix="+60" value={phone} onChange={(v) => { setPhone(formatPhone(v)); setErr("") }} inputMode="tel" error={err || undefined} autoFocus />
    </Screen>
  )
}

export function ResetOtp() {
  const app = useApp()
  const { t } = app
  const otp = useOtp(() => app.go("resetNew"))
  return (
    <Screen back title={t("resetPassword")}>
      <OtpBody title={t("enterCode")} phone={String(app.params.phone ?? "12-345 6789")} {...otp} />
    </Screen>
  )
}

export function ResetNew() {
  const app = useApp()
  const { t } = app
  const f = PasswordFields({ label: t("newPassword"), confirmLabel: t("confirmNewPassword"), onDone: () => app.go("resetDone"), button: t("savePassword") })
  return (
    <Screen back title={t("newPassword")} actions={f.action}>
      <Heading title={t("chooseNewPassword")} />
      {f.body}
    </Screen>
  )
}

export function ResetDone() {
  const app = useApp()
  const { t } = app
  return (
    <Centered actions={<Button onClick={() => app.root("login")}>{t("logIn")}</Button>}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <Mark />
        <Heading center size="h3" title={t("passwordChanged")} text={t("passwordChangedText")} />
      </div>
    </Centered>
  )
}

/* ---------- profile + lost phone ---------- */

export function Profile() {
  const app = useApp()
  const { t } = app
  const seller = app.account === "seller"
  const [ask, setAsk] = useState(false)
  const rows: { icon: IconName; label: string; onClick: () => void; brand?: boolean; danger?: boolean; value?: string }[] = [
    seller
      ? { icon: "home", label: t("switchBuyer"), brand: true, onClick: () => { app.setAccount("buyer"); app.root("home") } }
      : { icon: "briefcase", label: t("switchSeller"), brand: true, onClick: () => (app.sellerReady ? (app.setAccount("seller"), app.root("sellerHome")) : app.go("sellerSignIn")) },
    ...(seller ? [] : [{ icon: "wallet" as IconName, label: t("pocketSettings"), onClick: () => app.go("pocketSettings") }, { icon: "topUp" as IconName, label: t("autoTopup"), value: autoTopup.on ? (autoTopup.paused ? t("autoPaused") : t("autoOn")) : t("autoOff"), onClick: () => app.go("autoTopup") }]),
    { icon: "bell", label: t("notifications"), onClick: () => app.go("notifSettings") },
    { icon: "globe", label: t("language"), value: t("langName"), onClick: () => app.go("language") },
    { icon: "lock", label: t("privacy"), onClick: () => app.go("privacy") },
    { icon: "help", label: t("helpSupport"), onClick: () => app.go("support", { from: "profile" }) },
    { icon: "back", label: t("logOut"), danger: true, onClick: () => setAsk(true) },
  ]
  return (
    <Screen title={t("profile")} nav="profile">
      <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <span className="t-b14sb c-on-brand" style={{ width: 48, height: 48, borderRadius: 24, background: "var(--bg-brand)", display: "flex", alignItems: "center", justifyContent: "center" }}>IR</span>
        <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
          <span className="t-b14sb c-primary">{seller ? "Tamu Segar" : "Iffah Rezali"}</span>
          <span className="t-c12 c-secondary">+60 12-345 6789</span>
        </span>
        <Tag status={seller ? "info" : "confirmed"}>{seller ? t("seller") : t("verified")}</Tag>
      </Card>
      <div style={{ display: "flex", flexDirection: "column", padding: "0 16px", borderRadius: 12, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
        {rows.map((r, i) => (
          <button key={r.label} type="button" onClick={r.onClick} style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 0", background: "none", border: 0, borderBottom: i < rows.length - 1 ? "1px solid var(--border-subtle)" : 0, textAlign: "left" }}>
            <Icon name={r.icon} size={20} color={r.danger ? "var(--icon-danger)" : r.brand ? "var(--icon-brand)" : "var(--icon-secondary)"} />
            <span className={r.brand ? "t-b14sb c-brand" : r.danger ? "t-b14 c-danger" : "t-b14 c-primary"} style={{ flex: 1 }}>{r.label}</span>
            {r.value && <span className="t-c12 c-secondary">{r.value}</span>}
            {!r.danger && <Icon name="chevron" size={20} color="var(--icon-secondary)" stroke={1.67} />}
          </button>
        ))}
      </div>
      {ask && (
        <Dialog
          title={t("logOutTitle")}
          onClose={() => setAsk(false)}
          actions={
            <>
              <Button type="danger" onClick={() => { app.setAccount("buyer"); app.root("login") }}>{t("logOut")}</Button>
              <Button type="secondary" onClick={() => setAsk(false)}>{t("cancel")}</Button>
            </>
          }
        >
          {t("logOutText")}
        </Dialog>
      )}
    </Screen>
  )
}

const TOPICS = [
  ["topicLost", "topicLostText", "tap"],
  ["topicFrozen", "topicFrozenText", "lock"],
  ["topicBlocked", "topicBlockedText", "shield"],
  ["topicLogin", "topicLoginText", "profile"],
  ["topicPayment", "topicPaymentText", "wallet"],
  ["topicOther", "topicOtherText", "help"],
] as const

function RequestRow({ r, last }: { r: SupportRequest; last?: boolean }) {
  const app = useApp()
  const { t } = app
  const d = splitDate(r.date, app.lang)
  return (
    <button type="button" onClick={() => app.go("supportRequest", { ref: r.ref })} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", background: "none", border: 0, borderBottom: last ? 0 : "1px solid var(--border-subtle)", textAlign: "left", width: "100%" }}>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
        <span className="t-b14sb c-primary">{t(r.topic as StringKey)}</span>
        <span className="t-c12 c-secondary">{r.ref} · {d.day}</span>
      </span>
      <Tag status={r.status === "resolved" ? "confirmed" : "waiting"}>{r.status === "resolved" ? t("stResolved") : t("inProgress")}</Tag>
      <Icon name="chevron" size={20} color="var(--icon-secondary)" stroke={1.67} />
    </button>
  )
}

export function Support() {
  const app = useApp()
  const { t } = app
  const inApp = app.params.from === "profile"
  return (
    <Screen back title={t("contactSupport")}>
      {inApp && supportRequests.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="t-c12sb c-secondary">{t("yourRequests")}</span>
          <div style={{ display: "flex", flexDirection: "column", padding: "0 16px", borderRadius: 12, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
            {supportRequests.map((r, i) => <RequestRow key={r.ref} r={r} last={i === supportRequests.length - 1} />)}
          </div>
        </div>
      )}
      <Heading title={t("supportTitle")} text={t("supportText")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {TOPICS.filter(([k]) => !(app.params.from === "profile" && k === "topicLogin")).map(([k, d, icon]) => (
          <PaymentOption key={k} icon={icon} title={t(k)} description={t(d)} onClick={() => app.go("supportForm", { topic: k, from: app.params.from })} />
        ))}
      </div>
      {!inApp && (
        <div style={{ display: "flex", justifyContent: "center", gap: 4 }}>
          <span className="t-b14 c-secondary">{t("checkRequest")}</span>
          <Link onClick={() => app.go("supportCheck")}>{t("checkStatusLink")}</Link>
        </div>
      )}
    </Screen>
  )
}

export function SupportForm() {
  const app = useApp()
  const { t } = app
  const topic = (app.params.topic as (typeof TOPICS)[number][0]) ?? "topicOther"
  const inApp = app.params.from === "profile"
  const [id, setId] = useState("")
  const [phone, setPhone] = useState(inApp ? "12-345 6789" : "")
  const [what, setWhat] = useState("")
  const ok = (inApp || id.replace(/\W/g, "").length >= 6) && phone.replace(/\D/g, "").length >= 9
  return (
    <Screen back title={t("contactSupport")} actions={<Button disabled={!ok} onClick={() => app.replace("supportSent", { topic, from: app.params.from, phone })}>{t("sendRequest")}</Button>}>
      <TextField label={t("topic")} value={t(topic)} readOnly />
      {!inApp && <TextField label={t("idNumber")} value={id} onChange={setId} placeholder="950612-13-5520" />}
      <TextField label={t("reachYou")} prefix="+60" value={phone} onChange={(v) => setPhone(formatPhone(v))} inputMode="tel" placeholder="12-345 6789" helper={t("reachYouHint")} />
      <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("whatHappened")}</span>
        <textarea value={what} onChange={(e) => setWhat(e.target.value)} placeholder={t("whatHappenedHint")} rows={4} className="t-b16" style={{ padding: "12px 16px", borderRadius: 8, border: "1px solid var(--border-default)", resize: "none", outline: "none", color: "var(--text-primary)" }} />
      </label>
    </Screen>
  )
}

let nextRef = 2041
export function SupportSent() {
  const app = useApp()
  const { t } = app
  const lost = app.params.topic === "topicLost"
  const inApp = app.params.from === "profile"
  const [ref] = useState(() => {
    const r = `BL-SUP-${nextRef++}`
    supportRequests.unshift({ ref: r, topic: String(app.params.topic ?? "topicOther"), date: "23 Dec 2026, 12:32 AM", status: "checking", phone: String(app.params.phone ?? "12-345 6789") })
    return r
  })
  return (
    <Centered
      actions={
        <>
          <Button onClick={() => app.root(app.params.from === "profile" ? "profile" : "login")}>{t("done")}</Button>
          <Button type="secondary" icon="help">{t("callSupport")}</Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <Mark />
        <Heading center size="h3" title={t("requestSent")} text={t("requestSentText")} />
      </div>
      <Details rows={[[t("topic"), t((app.params.topic as (typeof TOPICS)[number][0]) ?? "topicOther")], [t("reference"), ref]]} />
      <p className="t-c12 c-secondary" style={{ margin: 0, textAlign: "center" }}>{inApp ? t("trackInApp") : t("trackLoggedOut")}</p>
      <Alert type="info" title={t("whileWait")}>{lost ? t("whileWaitLost") : t("whileWaitOther")}</Alert>
    </Centered>
  )
}

export function SupportCheck() {
  const app = useApp()
  const { t } = app
  const [ref, setRef] = useState("")
  const [phone, setPhone] = useState("")
  const [err, setErr] = useState("")
  const check = () => {
    const r = supportRequests.find((x) => x.ref.toUpperCase() === ref.trim().toUpperCase())
    if (!r) return setErr(t("refNotFound"))
    app.go("supportRequest", { ref: r.ref })
  }
  return (
    <Screen back title={t("checkTitle")} actions={<Button disabled={!ref || phone.replace(/\D/g, "").length < 9} onClick={check}>{t("checkStatus")}</Button>}>
      <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("checkText")}</p>
      <TextField label={t("reference")} value={ref} onChange={(v) => { setRef(v.toUpperCase()); setErr("") }} placeholder="BL-SUP-2041" error={err || undefined} autoFocus />
      <TextField label={t("reachYou")} prefix="+60" value={phone} onChange={(v) => setPhone(formatPhone(v))} inputMode="tel" placeholder="12-345 6789" />
    </Screen>
  )
}

export function SupportRequestScreen() {
  const app = useApp()
  const { t } = app
  const r = supportRequests.find((x) => x.ref === app.params.ref) ?? supportRequests[0]
  const at = (date: string) => { const d = splitDate(date, app.lang); return `${d.day}, ${d.time}` }
  const done = r.status === "resolved"
  const steps: Step[] = [
    { title: t("stReceived"), time: at(r.date), state: "done" },
    done ? { title: t("stChecking"), time: at(shiftDate(r.date, 60 * 20)), state: "done" } : { title: t("stChecking"), note: t("stCheckingNote", { phone: r.phone.replace("-", " ") }), state: "current" },
    done ? { title: t("stResolved"), time: at(shiftDate(r.date, 60 * 26)), note: r.topic === "topicPayment" ? t("resolvedNote") : undefined, state: "done" } : { title: t("stResolved"), state: "todo" },
  ]
  return (
    <Screen back title={t("requestDetails")} actions={<Button type="secondary" icon="help">{t("callSupport")}</Button>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="t-c12 c-secondary">{r.ref}</span>
        <span className="t-h4 c-primary">{t(r.topic as StringKey)}</span>
        <div><Tag status={done ? "confirmed" : "waiting"}>{done ? t("stResolved") : t("inProgress")}</Tag></div>
      </div>
      <Card style={{ gap: 16 }}>
        <span className="t-b14sb c-primary">{t("progress")}</span>
        <Timeline steps={steps} />
      </Card>
    </Screen>
  )
}

function Legal({ title, sections }: { title: string; sections: [StringKey, StringKey][] }) {
  const app = useApp()
  const { t } = app
  return (
    <Screen back title={title} contentStyle={{ gap: 20 }}>
      <span className="t-c12 c-tertiary">{t("lastUpdated")}</span>
      <Alert type="info">{t("sampleNote")}</Alert>
      {sections.map(([h, p]) => (
        <section key={h} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h2 className="t-b16sb c-primary" style={{ margin: 0 }}>{t(h)}</h2>
          <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t(p)}</p>
        </section>
      ))}
    </Screen>
  )
}

export function TermsPage() {
  const { t } = useApp()
  return <Legal title={t("termsLink")} sections={[["t1h", "t1p"], ["t2h", "t2p"], ["t3h", "t3p"], ["t4h", "t4p"], ["t5h", "t5p"], ["t6h", "t6p"]]} />
}

export function PrivacyPage() {
  const { t } = useApp()
  return <Legal title={t("privacyLink")} sections={[["p1h", "p1p"], ["p2h", "p2p"], ["p3h", "p3p"], ["p4h", "p4p"], ["p5h", "p5p"]]} />
}
