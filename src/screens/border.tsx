import { useEffect, useState } from "react"
import { rm, useApp } from "../store"
import type { Tx } from "../store"
import { Screen } from "../layout"
import { Alert, Button, Details, Mark, Segmented, Tag, TextField } from "../ui"
import { CameraView } from "./buyer"
import { PointsEarned } from "./points"

/* Sample rates for the prototype. A real app takes them from the bank or PayNet at the time of paying. */
export const RATES = { IDR: 3700, BND: 0.303 } // foreign units per RM1
export const idr = (n: number) => `Rp ${Math.round(n).toLocaleString("id-ID")}`
export const bnd = (n: number) => `B$${n.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const toRm = (cur: "IDR" | "BND", n: number) => Math.round((n / RATES[cur]) * 100) / 100
const MERCHANT = { name: "Warung Makan Bu Sri", place: "Entikong, Kalimantan Barat", amount: 45000 }

/* ---------- start ---------- */

export function Border() {
  const app = useApp()
  const { t, demo } = app
  const [country, setCountry] = useState(Number(app.params.country ?? 0))
  const [price, setPrice] = useState(country === 0 ? "50000" : "20.00")
  const cur = country === 0 ? "IDR" : "BND"
  const n = Number(price.replace(/[^\d.]/g, "")) || 0
  const pick = (i: number) => { setCountry(i); setPrice(i === 0 ? "50000" : "20.00") }
  return (
    <Screen
      back
      title={t("borderTitle")}
      contentStyle={{ gap: 20 }}
      actions={country === 0 ? <Button icon="receive" disabled={!demo.online} onClick={() => app.go("borderScan")}>{t("scanQris")}</Button> : undefined}
    >
      <Segmented options={[{ label: t("indonesia") }, { label: t("brunei") }]} active={country} onChange={pick} />
      {country === 0 ? (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Tag status="confirmed">{t("linkLive")}</Tag>
            <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("idIntro")}</p>
          </div>
          {!demo.online && <Alert type="offline" title={t("borderNeedsNet")}>{t("borderNeedsNetText")}</Alert>}
        </>
      ) : (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Tag status="waiting">{t("linkNotYet")}</Tag>
            <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("bnIntro")}</p>
          </div>
        </>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 16, borderRadius: 12, background: "var(--bg-subtle)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span className="t-c12sb c-primary">{t("checkPrice")}</span>
          <span className="t-c12 c-secondary">{country === 0 ? `RM1 ≈ ${idr(RATES.IDR)}` : `${bnd(1)} ≈ RM${rm(1 / RATES.BND)}`}</span>
        </div>
        <TextField label={country === 0 ? t("priceInIdr") : t("priceInBnd")} prefix={country === 0 ? "Rp" : "B$"} value={price} onChange={(v) => setPrice(v.replace(/[^\d.]/g, ""))} inputMode="decimal" />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span className="t-b14 c-secondary">{t("aboutInRinggit")}</span>
          <span className="t-amount c-primary">≈ RM{rm(toRm(cur, n))}</span>
        </div>
        <span className="t-c12 c-secondary">{t("sampleRates")}</span>
      </div>
    </Screen>
  )
}

/* ---------- scan a QRIS code ---------- */

export function BorderScan() {
  const app = useApp()
  const { t } = app
  useEffect(() => {
    const id = setTimeout(() => app.replace("borderConfirm"), 2600)
    return () => clearTimeout(id)
  }, [])
  return (
    <Screen back title={t("scanQris")} contentStyle={{ gap: 16 }}>
      <CameraView height={380} onTap={() => app.replace("borderConfirm")} />
      <span className="t-b14sb c-primary">{t("scanQrisHint")}</span>
      <span className="t-c12 c-secondary">{t("qrisLogoHint")}</span>
    </Screen>
  )
}

/* ---------- confirm ---------- */

export function BorderConfirm() {
  const app = useApp()
  const { t } = app
  const ringgit = toRm("IDR", MERCHANT.amount)
  const over = ringgit > app.balance
  return (
    <Screen
      back
      title={t("confirmPayment")}
      contentStyle={{ gap: 20 }}
      actions={<Button disabled={over} onClick={() => app.go("payPin", { amount: ringgit, name: MERCHANT.name, cross: { cur: "IDR", foreign: MERCHANT.amount, rate: RATES.IDR, place: MERCHANT.place } })}>{t("payAmount", { a: rm(ringgit) })}</Button>}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center" }}>
        <span className="t-c12 c-secondary">{t("youPayTo", { name: MERCHANT.name })}</span>
        <span className="t-amount-lg c-primary">{idr(MERCHANT.amount)}</span>
        <span className="t-b16sb c-brand">≈ RM{rm(ringgit)}</span>
        <span className="t-c12 c-secondary">{MERCHANT.place}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", background: "var(--bg-surface)", borderRadius: 12, padding: "4px 16px", border: "1px solid var(--border-subtle)" }}>
        <Details
          tight
          rows={[
            [t("priceLabel"), idr(MERCHANT.amount)],
            [t("rateLabel"), `RM1 = ${idr(RATES.IDR)}`],
            [t("fee"), "RM0.00"],
            [t("paidFrom"), t("onlineBalance")],
            [t("youPayRm"), <span className="t-amount c-brand">RM{rm(ringgit)}</span>],
          ]}
        />
      </div>
      {over ? <Alert type="error">{t("festiveOver", { a: rm(app.balance) })}</Alert> : <Alert type="info">{t("rateLocked")}</Alert>}
    </Screen>
  )
}

/* ---------- done ---------- */

export function BorderDone() {
  const app = useApp()
  const { t } = app
  const tx = app.params.tx as Tx
  const c = tx.cross!
  return (
    <Screen bar={false} contentStyle={{ padding: "64px 16px 8px", gap: 20 }} actions={<Button onClick={() => app.root("home")}>{t("done")}</Button>}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
        <Mark />
        <span className="t-h2 c-primary">{t("paymentSuccess")}</span>
        <span className="t-amount c-primary">{idr(c.foreign)}</span>
        <span className="t-b14 c-secondary">{t("paidInRinggit", { a: rm(tx.amount) })}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", background: "var(--bg-surface)", borderRadius: 12, padding: "4px 16px", border: "1px solid var(--border-subtle)" }}>
        <Details
          tight
          rows={[
            [t("receiptNo"), tx.ref],
            [t("paidTo"), tx.name],
            [t("whereLabel"), c.place],
            [t("rateLabel"), `RM1 = ${idr(c.rate)}`],
            [t("method"), "DuitNow QR · QRIS"],
            [t("amount"), <span className="t-amount c-brand">RM{rm(tx.amount)}</span>],
          ]}
        />
      </div>
      <PointsEarned tx={tx} />
    </Screen>
  )
}

/** Small helper for other screens: the foreign amount for a cross-border payment, e.g. "Rp 45.000". */
export function crossLabel(tx: Tx) {
  return tx.cross ? idr(tx.cross.foreign) : ""
}

