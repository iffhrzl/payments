import type { CSSProperties, ReactNode } from "react"
import { AppBar, BottomNav } from "./ui"
import type { NavKey } from "./ui"
import { useApp } from "./store"

/** One phone screen: optional app bar, scrolling content, pinned actions, optional bottom nav. */
export function Screen({
  title, onBack, back, nav, actions, children, gradient, contentStyle, bar = true, trailing,
}: {
  title?: ReactNode; onBack?: () => void; back?: boolean; nav?: NavKey | "none"; actions?: ReactNode; children: ReactNode
  gradient?: boolean; contentStyle?: CSSProperties; bar?: boolean; trailing?: ReactNode
}) {
  const app = useApp()
  const { t } = app
  const onNav = (k: NavKey) => {
    const seller = app.account === "seller"
    if (k === "home") app.root(seller ? "sellerHome" : "home")
    if (k === "money") app.root(seller ? "payoutS" : "topup")
    if (k === "pay") app.go(seller ? "receive" : "pay")
    if (k === "activity") app.root(seller ? "sellerActivity" : "activity")
    if (k === "profile") app.root("profile")
  }
  return (
    <div className="screen">
      {gradient && <div className="top-gradient" />}
      {bar && (title !== undefined || onBack || back) && <AppBar title={title} onBack={onBack ?? (back ? app.back : undefined)} trailing={trailing} />}
      <div className="scroll" style={{ position: "relative" }}>
        <div className="content" style={contentStyle}>{children}</div>
      </div>
      {actions && <div className="actions">{actions}</div>}
      {nav && nav !== "none" && (
        <BottomNav
          account={app.account}
          active={nav}
          onGo={onNav}
          labels={{ home: t("navHome"), topUp: t("navTopUp"), payout: t("navPayout"), activity: t("navActivity"), profile: t("navProfile"), pay: t("navPay"), receive: t("navReceive") }}
        />
      )}
    </div>
  )
}

/** Full-page result (success/info) used for receipts like Top-up successful */
export function Centered({ children, actions }: { children: ReactNode; actions: ReactNode }) {
  return (
    <div className="screen">
      <div className="scroll">
        <div className="content" style={{ padding: "48px 24px 16px", gap: 16 }}>{children}</div>
      </div>
      <div className="actions" style={{ padding: "16px 24px" }}>{actions}</div>
    </div>
  )
}

export function Heading({ title, text, center, size = "h4" }: { title: ReactNode; text?: ReactNode; center?: boolean; size?: "h2" | "h3" | "h4" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: size === "h4" ? 4 : 8, textAlign: center ? "center" : undefined }}>
      <h2 className={`t-${size} c-primary`} style={{ margin: 0 }}>{title}</h2>
      {text && <p className={size === "h2" ? "t-b16 c-secondary" : "t-b14 c-secondary"} style={{ margin: 0 }}>{text}</p>}
    </div>
  )
}
