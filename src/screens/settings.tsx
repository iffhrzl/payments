import { useEffect, useState } from "react"
import { POCKET_MAX, deletion, pocketRefill, rm, useApp } from "../store"
import { Centered, Heading, Screen } from "../layout"
import { Alert, Button, Card, Chip, Details, Dialog, Mark, SettingGroup, SettingRow, Tag, TextField } from "../ui"
import { Icon } from "../icons"
import { OtpBody, PasswordFields, formatPhone, useOtp } from "./account"

const validPhone = (p: string) => /^1\d{8,9}$/.test(p.replace(/\D/g, ""))

/* ---------- no-internet pocket ---------- */

export function PocketSettings() {
  const app = useApp()
  const { t, demo } = app
  const [low, setLow] = useState(true)
  const [below, setBelow] = useState(20)
  const [pin, setPin] = useState(true)
  const [refill, setRefill] = useState({ ...pocketRefill })
  const setR = (p: Partial<typeof pocketRefill>) => { Object.assign(pocketRefill, p); setRefill({ ...pocketRefill }) }
  const paused = demo.pocketState === "paused"
  const amount = app.pocket
  const moveOut = () => {
    app.setBalance(Math.round((app.balance + amount) * 100) / 100)
    app.setPocket(0)
    app.notify({ title: t("movedBack"), body: t("movedBackText", { a: rm(amount) }) })
  }
  return (
    <Screen back title={t("pocketSettings")}>
      <SettingGroup title={t("limitsTitle")}>
        <SettingRow title={t("limitPocket")} value={`RM${rm(POCKET_MAX)}`} />
        <SettingRow title={t("limitEach")} value="RM50.00" />
        <SettingRow title={t("limitSync")} value={t("days4")} last />
      </SettingGroup>
      <SettingGroup>
        <SettingRow title={t("lowAlert")} text={t("lowAlertText")} toggle={{ on: low, onChange: setLow }} last={!low} />
        {low && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "16px 0" }}>
            <span className="t-c12sb c-primary">{t("warnBelow")}</span>
            <div style={{ display: "flex", gap: 8 }}>
              {[10, 20, 30].map((v) => <Chip key={v} selected={below === v} onClick={() => setBelow(v)}>RM{v}.00</Chip>)}
            </div>
          </div>
        )}
      </SettingGroup>
      <SettingGroup>
        <SettingRow title={t("refillTitle")} text={t("refillText")} toggle={{ on: refill.on, onChange: (v) => setR({ on: v }) }} last={!refill.on} />
        {refill.on && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "16px 0" }}>
            <span className="t-c12sb c-primary">{t("refillBelow")}</span>
            <div style={{ display: "flex", gap: 8 }}>
              {[10, 20, 50].map((v) => <Chip key={v} selected={refill.below === v} faded={v >= refill.to} onClick={() => setR({ below: v })}>RM{v}</Chip>)}
            </div>
            <span className="t-c12sb c-primary">{t("refillTo")}</span>
            <div style={{ display: "flex", gap: 8 }}>
              {[50, 100, POCKET_MAX].map((v) => <Chip key={v} selected={refill.to === v} faded={v <= refill.below} onClick={() => setR({ to: v })}>RM{v}</Chip>)}
            </div>
            <span className="t-c12 c-secondary">{t("refillNote")}</span>
          </div>
        )}
      </SettingGroup>
      <SettingGroup>
        <SettingRow title={t("askPin")} text={t("askPinText")} toggle={{ on: pin, onChange: setPin }} last />
      </SettingGroup>
      <SettingGroup title={t("moveBack")}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "16px 0" }}>
          <span className="t-c12 c-secondary">{t("moveBackText", { a: rm(amount) })}</span>
          <Button type="secondary" size="small" disabled={!demo.online || amount <= 0 || paused} onClick={moveOut}>{t("moveBackBtn", { a: rm(amount) })}</Button>
        </div>
      </SettingGroup>
    </Screen>
  )
}

/* ---------- notifications ---------- */

export function NotifSettings() {
  const app = useApp()
  const { t } = app
  const [on, setOn] = useState({ pay: true, pocket: true, updates: true, offers: false })
  const set = (k: keyof typeof on) => (v: boolean) => setOn({ ...on, [k]: v })
  return (
    <Screen back title={t("notifSettings")}>
      <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("notifSettingsText")}</p>
      <SettingGroup>
        <SettingRow title={t("notifPayments")} text={t("notifPaymentsText")} toggle={{ on: on.pay, onChange: set("pay") }} />
        <SettingRow title={t("notifPocket")} text={t("notifPocketText")} toggle={{ on: on.pocket, onChange: set("pocket") }} />
        <SettingRow title={t("notifUpdates")} text={t("notifUpdatesText")} toggle={{ on: on.updates, onChange: set("updates") }} />
        <SettingRow title={t("offers")} text={t("notifOffersText")} toggle={{ on: on.offers, onChange: set("offers") }} last />
      </SettingGroup>
      <Alert type="info" title={t("notifSecurity")}>{t("notifSecurityText")}</Alert>
    </Screen>
  )
}

/* ---------- language ---------- */

export function Language() {
  const app = useApp()
  const { t } = app
  const langs = [["en", "English"], ["ms", "Bahasa Melayu"]] as const
  return (
    <Screen back title={t("language")}>
      <SettingGroup>
        {langs.map(([k, name], i) => (
          <SettingRow key={k} title={name} checked={app.lang === k} onClick={() => app.setLang(k)} last={i === langs.length - 1} />
        ))}
      </SettingGroup>
    </Screen>
  )
}

/* ---------- privacy and security ---------- */

export function Privacy() {
  const app = useApp()
  const { t } = app
  const [finger, setFinger] = useState(true)
  return (
    <Screen back title={t("privacy")}>
      <SettingGroup title={t("accountSection")}>
        <SettingRow icon="lock" title={t("changePassword")} onClick={() => app.go("changePassword")} />
        <SettingRow icon="phone" title={t("changePhone")} onClick={() => app.go("changePhone")} last />
      </SettingGroup>
      <SettingGroup title={t("securitySection")}>
        <SettingRow icon="key" title={t("changePin")} onClick={() => app.go("changePin")} />
        <SettingRow icon="shield" title={t("fingerprint")} text={t("fingerprintText")} toggle={{ on: finger, onChange: setFinger }} />
        <SettingRow icon="warning" title={t("reportLost")} onClick={() => app.go("supportForm", { topic: "topicLost", from: "profile" })} last />
      </SettingGroup>
      <SettingGroup>
        <SettingRow icon="trash" title={t("deleteAccount")} danger onClick={() => app.go("deleteAccount")} last />
      </SettingGroup>
    </Screen>
  )
}

export function ChangePassword() {
  const app = useApp()
  const { t } = app
  const [cur, setCur] = useState("")
  const [show, setShow] = useState(false)
  const f = PasswordFields({
    label: t("newPassword"),
    confirmLabel: t("confirmNewPassword"),
    button: t("savePassword"),
    ready: cur.length > 0,
    onDone: () => { app.back(); app.notify({ title: t("passwordChanged"), body: t("passwordUpdatedText") }) },
  })
  return (
    <Screen back title={t("changePassword")} actions={f.action}>
      <TextField label={t("currentPassword")} value={cur} onChange={setCur} placeholder={t("enterCurrentPassword")} type={show ? "text" : "password"} trailing={show ? "eye" : "eyeOff"} onTrailing={() => setShow(!show)} />
      {f.body}
    </Screen>
  )
}

export function ChangePhone() {
  const app = useApp()
  const { t } = app
  const [phone, setPhone] = useState("")
  const [err, setErr] = useState("")
  return (
    <Screen back title={t("changePhone")} actions={<Button disabled={!phone} onClick={() => (validPhone(phone) ? app.go("changePhoneOtp", { phone }) : setErr(t("phoneError")))}>{t("sendCode")}</Button>}>
      <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("changePhoneText")}</p>
      <TextField label={t("currentNumber")} prefix="+60" value="12-345 6789" readOnly />
      <TextField label={t("newPhone")} prefix="+60" value={phone} onChange={(v) => { setPhone(formatPhone(v)); setErr("") }} inputMode="tel" placeholder="12-345 6789" error={err || undefined} autoFocus />
    </Screen>
  )
}

export function ChangePhoneOtp() {
  const app = useApp()
  const { t } = app
  const phone = String(app.params.phone ?? "13-888 2020")
  const otp = useOtp(() => { app.back(); app.back(); app.notify({ title: t("phoneChanged"), body: t("phoneChangedText", { phone: phone.replace("-", " ") }) }) })
  return (
    <Screen back title={t("changePhone")}>
      <OtpBody title={t("enterCode")} phone={phone} {...otp} />
    </Screen>
  )
}

const PIN = "123456"
export function ChangePin() {
  const app = useApp()
  const { t } = app
  const [step, setStep] = useState<0 | 1 | 2>(0)
  const [pin, setPin] = useState("")
  const [first, setFirst] = useState("")
  const [err, setErr] = useState("")
  const [shake, setShake] = useState(0)
  const fail = (msg: string, to: 0 | 1 | 2) => { setErr(msg); setShake((n) => n + 1); setTimeout(() => { setPin(""); setStep(to) }, 450) }
  useEffect(() => {
    if (pin.length < 6) return
    const id = setTimeout(() => {
      if (step === 0) pin === PIN ? (setStep(1), setPin("")) : fail(t("wrongPin"), 0)
      else if (step === 1) { setFirst(pin); setPin(""); setStep(2) }
      else if (pin === first) { app.back(); app.notify({ title: t("pinChanged"), body: t("pinChangedText") }) }
      else fail(t("pinNoMatch"), 1)
    }, 200)
    return () => clearTimeout(id)
  }, [pin])
  const key = (k: string) => { setErr(""); k === "del" ? setPin(pin.slice(0, -1)) : pin.length < 6 && setPin(pin + k) }
  const title = [t("currentPin"), t("newPin"), t("confirmPin")][step]
  return (
    <Screen
      back
      title={t("changePin")}
      contentStyle={{ gap: 24, alignItems: "center" }}
      actions={
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k, i) =>
            k === "" ? <span key={i} /> : (
              <button key={i} type="button" onClick={() => key(k)} aria-label={k === "del" ? "delete" : k} className="t-h3 c-primary" style={{ height: 60, borderRadius: 12, border: 0, background: k === "del" ? "transparent" : "var(--bg-subtle)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {k === "del" ? <Icon name="back" size={24} /> : k}
              </button>
            ),
          )}
        </div>
      }
    >
      <div style={{ alignSelf: "stretch" }}>
        <Heading size="h4" title={title} text={step === 1 ? t("pinHint") : undefined} />
      </div>
      <div key={shake} className={shake ? "shake" : undefined} style={{ display: "flex", gap: 16 }}>
        {Array.from({ length: 6 }, (_, i) => <span key={i} style={{ width: 14, height: 14, borderRadius: 7, background: err && pin.length === 6 ? "var(--icon-danger)" : i < pin.length ? "var(--action-primary)" : "var(--bg-subtle)" }} />)}
      </div>
      {err && <span className="t-c12 c-danger" style={{ textAlign: "center" }}>{err}</span>}
    </Screen>
  )
}

/* ---------- delete account ---------- */

function Check({ ok, title, fix, action }: { ok: boolean; title: string; fix?: string; action?: { label: string; onClick: () => void } }) {
  return (
    <div style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border-subtle)" }}>
      <Icon name={ok ? "checkCircle" : "warning"} size={20} color={ok ? "var(--icon-success)" : "var(--icon-warning)"} />
      <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        <span className="t-b14 c-primary">{title}</span>
        {!ok && fix && <span className="t-c12 c-secondary">{fix}</span>}
        {!ok && action && <button type="button" onClick={action.onClick} className="t-c12sb c-brand" style={{ alignSelf: "flex-start", background: "none", border: 0, padding: 0 }}>{action.label}</button>}
      </div>
    </div>
  )
}

export function DeleteAccount() {
  const app = useApp()
  const { t, demo } = app
  const waiting = app.txs.filter((x) => x.status !== "confirmed").length
  const salesLeft = app.sellerReady && (app.sales.ready > 0 || app.sales.list.some((x) => x.status !== "confirmed"))
  const checks = [demo.online, waiting === 0, app.pocket <= 0, !salesLeft]
  const ok = checks.every(Boolean)
  return (
    <Screen back title={t("deleteAccount")} actions={<Button type="danger" disabled={!ok} onClick={() => app.go(app.balance > 0 ? "deleteBank" : "deletePassword")}>{t("continue")}</Button>}>
      <Heading title={t("deleteTitle")} text={t("deleteText")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="t-c12sb c-secondary">{t("deleteBefore")}</span>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Check ok={demo.online} title={t("chkOnline")} fix={t("chkOnlineFix")} />
          <Check ok={waiting === 0} title={t("chkWaiting")} fix={t("chkWaitingFix", { n: waiting })} action={demo.online ? { label: t("syncNow"), onClick: () => app.go("syncing") } : undefined} />
          <Check ok={app.pocket <= 0} title={t("chkPocket")} fix={t("chkPocketFix", { a: rm(app.pocket) })} action={{ label: t("moveItOut"), onClick: () => app.go("pocketSettings") }} />
          {app.sellerReady && <Check ok={!salesLeft} title={t("chkSales")} fix={t("chkSalesFix")} action={{ label: t("goToPayout"), onClick: () => { app.setAccount("seller"); app.root("payoutS") } }} />}
        </div>
      </div>
      <Alert type="info" title={t("deleteKeep")}>{t("deleteKeepText")}</Alert>
    </Screen>
  )
}

const BANKS = ["Maybank", "CIMB", "Bank Islam", "BSN"]
export function DeleteBank() {
  const app = useApp()
  const { t } = app
  const [bank, setBank] = useState(0)
  const [acct, setAcct] = useState("")
  const ok = acct.replace(/\D/g, "").length >= 10
  return (
    <Screen back title={t("deleteAccount")} actions={<Button disabled={!ok} onClick={() => app.go("deletePassword", { bank: BANKS[bank], acct })}>{t("continue")}</Button>}>
      <Heading title={t("deleteBankTitle", { a: rm(app.balance) })} text={t("deleteBankText")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("bank")}</span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {BANKS.map((b, i) => <Chip key={b} grow={false} selected={bank === i} onClick={() => setBank(i)}>{b}</Chip>)}
        </div>
      </div>
      <TextField label={t("accountNumber")} value={acct} onChange={(v) => setAcct(v.replace(/\D/g, "").slice(0, 16))} inputMode="numeric" placeholder="1234 5678 9012" />
      <TextField label={t("accountHolder")} value="IFFAH BINTI REZALI" readOnly helper={t("accountHolderHint")} />
    </Screen>
  )
}

export function DeletePassword() {
  const app = useApp()
  const { t } = app
  const [pw, setPw] = useState("")
  const [show, setShow] = useState(false)
  const [ask, setAsk] = useState(false)
  const date = t("closeDate")
  return (
    <Screen back title={t("deleteAccount")} actions={<Button type="danger" disabled={!pw} onClick={() => setAsk(true)}>{t("deleteAccount")}</Button>}>
      <Heading title={t("deletePwTitle")} />
      <TextField label={t("password")} value={pw} onChange={setPw} placeholder={t("enterPassword")} type={show ? "text" : "password"} trailing={show ? "eye" : "eyeOff"} onTrailing={() => setShow(!show)} autoFocus />
      {ask && (
        <Dialog
          title={t("deleteConfirmTitle")}
          onClose={() => setAsk(false)}
          actions={
            <>
              <Button type="danger" onClick={() => app.replace("deleteDone", { ...app.params })}>{t("confirmDelete")}</Button>
              <Button type="secondary" onClick={() => setAsk(false)}>{t("cancel")}</Button>
            </>
          }
        >
          {t("deleteConfirmText", { date })}
        </Dialog>
      )}
    </Screen>
  )
}

export function DeleteDone() {
  const app = useApp()
  const { t } = app
  const date = t("closeDate")
  const bank = app.params.bank as string | undefined
  const acct = String(app.params.acct ?? "")
  return (
    <Centered actions={<Button onClick={() => { deletion.pending = true; app.setAccount("buyer"); app.root("login") }}>{t("done")}</Button>}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <Mark icon="checkCircle" tone="brand-subtle" />
        <Heading center size="h3" title={t("deleteDoneTitle", { date })} text={t("deleteDoneText")} />
      </div>
      <Details rows={[[t("closesOn"), date], ...(bank ? [[t("deleteSentTo"), `${bank} ••${acct.slice(-4)}`] as [string, string]] : []), [t("reference"), "BL-DEL-3307"]]} />
    </Centered>
  )
}
