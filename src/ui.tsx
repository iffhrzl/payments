import type { CSSProperties, ReactNode } from "react"
import { Icon } from "./icons"
import type { IconName } from "./icons"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import type { Note } from "./store"
import { TODAY, loadedOnce, useApp } from "./store"

/* Components matching the BorneoLink design system in Figma. */

type ButtonType = "primary" | "accent" | "secondary" | "tertiary" | "danger"
const BTN: Record<ButtonType, { bg: string; fg: string; border?: string; pressed: string }> = {
  primary: { bg: "var(--action-primary)", fg: "var(--text-on-brand)", pressed: "var(--action-primary-pressed)" },
  accent: { bg: "var(--action-accent)", fg: "var(--text-on-accent)", pressed: "var(--action-accent-pressed)" },
  secondary: { bg: "var(--action-secondary)", fg: "var(--text-primary)", border: "var(--border-strong)", pressed: "var(--action-secondary-pressed)" },
  tertiary: { bg: "transparent", fg: "var(--text-brand)", pressed: "var(--bg-brand-subtle)" },
  danger: { bg: "var(--action-danger)", fg: "var(--text-on-brand)", pressed: "var(--action-danger-pressed)" },
}

export function Button({
  children, onClick, type = "primary", size = "large", icon, disabled, full = true, style, inline,
}: {
  children: ReactNode; onClick?: () => void; type?: ButtonType; size?: "large" | "small"; icon?: IconName
  disabled?: boolean; full?: boolean; style?: CSSProperties; inline?: boolean
}) {
  const s = BTN[type]
  const large = size === "large"
  const dis = disabled
  return (
    <button
      type="button"
      onClick={dis ? undefined : onClick}
      disabled={dis}
      className={large ? "t-b16sb" : "t-b14sb"}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
        height: inline ? "auto" : large ? 48 : 36,
        padding: inline ? 0 : large ? "0 20px" : "0 16px",
        width: full && !inline ? "100%" : undefined,
        borderRadius: 8,
        background: dis ? (type === "tertiary" ? "transparent" : "var(--bg-disabled)") : s.bg,
        color: dis ? "var(--text-disabled)" : s.fg,
        border: s.border ? `1px solid ${dis ? "var(--border-default)" : s.border}` : "1px solid transparent",
        transition: "background 120ms",
        flex: "none",
        ...style,
      }}
      onPointerDown={(e) => { if (!dis && !inline) e.currentTarget.style.background = s.pressed }}
      onPointerUp={(e) => { if (!dis && !inline) e.currentTarget.style.background = s.bg }}
      onPointerLeave={(e) => { if (!dis && !inline) e.currentTarget.style.background = dis ? "" : s.bg }}
    >
      {icon && <Icon name={icon} size={20} />}
      {children}
    </button>
  )
}

export function Link({ children, onClick, small }: { children: ReactNode; onClick?: () => void; small?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={small ? "t-c12sb c-link" : "t-b14sb c-brand"} style={{ background: "none", border: 0, padding: 0 }}>
      {children}
    </button>
  )
}

type TagStatus = "confirmed" | "waiting" | "failed" | "offline" | "info"
const TAG: Record<TagStatus, [string, string, string]> = {
  confirmed: ["var(--bg-success)", "var(--text-success)", "var(--icon-success)"],
  waiting: ["var(--bg-warning)", "var(--text-warning)", "var(--icon-warning)"],
  failed: ["var(--bg-danger)", "var(--text-danger)", "var(--icon-danger)"],
  offline: ["var(--bg-accent)", "var(--text-on-accent)", "var(--icon-brand)"],
  info: ["var(--bg-brand-subtle)", "var(--text-brand)", "var(--icon-brand)"],
}
export function Tag({ status, children, dot = true, center }: { status: TagStatus; children: ReactNode; dot?: boolean; center?: boolean }) {
  const [bg, fg, dc] = TAG[status]
  return (
    <span className="t-c12sb" style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 8px", borderRadius: 999, background: bg, color: fg, whiteSpace: "nowrap", alignSelf: center ? "center" : "flex-start" }}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: 6, background: dc, flex: "none" }} />}
      {children}
    </span>
  )
}

type AlertType = "info" | "success" | "warning" | "error" | "offline"
const ALERT: Record<AlertType, [string, string, IconName]> = {
  info: ["var(--bg-brand-subtle)", "var(--icon-brand)", "info"],
  success: ["var(--bg-success)", "var(--icon-success)", "checkCircle"],
  warning: ["var(--bg-warning)", "var(--icon-warning)", "warning"],
  error: ["var(--bg-danger)", "var(--icon-danger)", "error"],
  offline: ["var(--bg-accent)", "var(--icon-brand)", "offline"],
}
export function Alert({ type = "info", title, children, onClick }: { type?: AlertType; title?: ReactNode; children?: ReactNode; onClick?: () => void }) {
  const [bg, ic, icon] = ALERT[type]
  const Tagn = onClick ? "button" : "div"
  return (
    <Tagn type={onClick ? "button" : undefined} onClick={onClick} style={{ display: "flex", gap: 12, padding: "12px 16px", borderRadius: 12, background: bg, textAlign: "left", border: 0, width: "100%" }}>
      <Icon name={icon} size={20} color={ic} />
      <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
        {title && <div className="t-b14sb c-primary">{title}</div>}
        {children && <div className="t-c12 c-secondary">{children}</div>}
      </div>
      {onClick && <Icon name="chevron" size={20} color="var(--icon-secondary)" />}
    </Tagn>
  )
}

export type FieldState = "default" | "focused" | "filled" | "error" | "disabled" | "readonly"
export function TextField({
  label, value, onChange, placeholder, prefix, helper, error, disabled, readOnly, trailing, inputMode, type = "text", onTrailing, autoFocus, maxLength, onBlur,
}: {
  label: ReactNode; value: string; onChange?: (v: string) => void; placeholder?: string; prefix?: string; helper?: ReactNode; error?: ReactNode
  disabled?: boolean; readOnly?: boolean; trailing?: IconName; inputMode?: "decimal" | "numeric" | "tel" | "text"; type?: string; onTrailing?: () => void; autoFocus?: boolean; maxLength?: number; onBlur?: () => void
}) {
  const bd = error ? "1.5px solid var(--border-danger)" : disabled ? "1px solid var(--border-subtle)" : readOnly ? "1px solid transparent" : "1px solid var(--border-default)"
  const bg = disabled ? "var(--bg-disabled)" : readOnly ? "var(--bg-subtle)" : "var(--bg-surface)"
  const fg = disabled ? "var(--text-disabled)" : "var(--text-primary)"
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span className="t-c12sb" style={{ color: disabled ? "var(--text-disabled)" : readOnly ? "var(--text-secondary)" : "var(--text-primary)" }}>{label}</span>
      <span
        className="field"
        style={{ display: "flex", alignItems: "center", gap: 8, height: 48, padding: "0 16px", borderRadius: 8, border: bd, background: bg }}
        onFocusCapture={(e) => { if (!error) e.currentTarget.style.border = "2px solid var(--border-focus)"; e.currentTarget.style.padding = "0 15px" }}
        onBlurCapture={(e) => { e.currentTarget.style.border = bd; e.currentTarget.style.padding = "0 16px" }}
      >
        {prefix && <span className="t-b16" style={{ color: fg }}>{prefix}</span>}
        <input
          className="t-b16"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly || !onChange}
          inputMode={inputMode}
          type={type}
          autoFocus={autoFocus}
          maxLength={maxLength}
          onBlur={onBlur}
          style={{ flex: 1, minWidth: 0, border: 0, outline: 0, background: "transparent", color: fg }}
        />
        {trailing && (
          <button type="button" onClick={onTrailing} aria-label="" style={{ display: "flex", background: "none", border: 0, padding: 0 }}>
            <Icon name={trailing} size={20} color="var(--icon-secondary)" stroke={1.67} />
          </button>
        )}
      </span>
      {(error || helper) && (
        <span className="t-c12" style={{ color: error ? "var(--text-danger)" : disabled ? "var(--text-disabled)" : "var(--text-secondary)" }}>{error || helper}</span>
      )}
    </label>
  )
}

export function Chip({ children, selected, disabled, faded, onClick, grow = true }: { children: ReactNode; selected?: boolean; disabled?: boolean; faded?: boolean; onClick?: () => void; grow?: boolean }) {
  return (
    <button
      type="button"
      onClick={disabled || faded ? undefined : onClick}
      disabled={disabled || faded}
      className="t-b14sb"
      style={{
        height: 40, padding: "0 16px", borderRadius: 8, flex: grow ? 1 : "none", whiteSpace: "nowrap",
        background: disabled ? "var(--bg-disabled)" : selected ? "var(--bg-brand-subtle)" : "var(--bg-surface)",
        border: disabled ? "1px solid var(--border-subtle)" : selected ? "1.5px solid var(--border-brand)" : "1px solid var(--border-default)",
        color: disabled ? "var(--text-disabled)" : selected ? "var(--text-brand)" : "var(--text-primary)",
        opacity: faded ? 0.4 : 1,
      }}
    >
      {children}
    </button>
  )
}

export function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} onClick={() => onChange(!checked)} style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: 0, padding: 0, textAlign: "left" }}>
      <span style={{ width: 18, height: 18, borderRadius: 4, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: checked ? "var(--action-primary)" : "var(--bg-surface)", border: checked ? 0 : "1.5px solid var(--border-strong)" }}>
        {checked && <Icon name="check" size={14} color="var(--icon-on-brand)" />}
      </span>
      <span className="t-c12 c-primary">{children}</span>
    </button>
  )
}

export function PaymentOption({ icon, title, description, badge, selected, disabled, onClick, whiteIcon }: { icon: IconName; title: ReactNode; description?: ReactNode; badge?: ReactNode; selected?: boolean; disabled?: boolean; onClick?: () => void; whiteIcon?: boolean }) {
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={{
        display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 12, width: "100%", textAlign: "left",
        background: disabled ? "var(--bg-disabled)" : selected ? "var(--bg-brand-subtle)" : "var(--bg-surface)",
        border: disabled ? "1px solid var(--border-subtle)" : selected ? "2px solid var(--border-brand)" : "1px solid var(--border-default)",
        margin: selected ? 0 : undefined,
      }}
    >
      <span style={{ width: 44, height: 44, borderRadius: 8, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: whiteIcon ? "#fff" : selected ? "var(--bg-brand)" : disabled ? "var(--bg-subtle)" : "var(--bg-brand-subtle)", border: whiteIcon ? "1px solid var(--border-default)" : 0 }}>
        <Icon name={icon} size={icon === "fpx" ? 36 : 24} color={disabled ? "var(--icon-disabled)" : selected ? "var(--icon-on-brand)" : "var(--icon-brand)"} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="t-b16sb" style={{ color: disabled ? "var(--text-disabled)" : "var(--text-primary)" }}>{title}</span>
          {badge && <Tag status="info">{badge}</Tag>}
        </span>
        {description && <span className="t-c12" style={{ color: disabled ? "var(--text-disabled)" : "var(--text-secondary)" }}>{description}</span>}
      </span>
      <Icon name="chevron" size={20} color={disabled ? "var(--icon-disabled)" : "var(--icon-secondary)"} stroke={1.67} />
    </button>
  )
}

export function AppBar({ title, onBack, trailing }: { title?: ReactNode; onBack?: () => void; trailing?: ReactNode }) {
  return (
    <header style={{ display: "flex", alignItems: "center", height: 56, padding: "0 8px", borderBottom: "1px solid var(--border-subtle)", background: "var(--bg-surface)", flex: "none" }}>
      <div style={{ width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {onBack && (
          <button type="button" onClick={onBack} aria-label="Back" style={{ display: "flex", background: "none", border: 0, padding: 8 }}>
            <Icon name="back" size={24} color="var(--icon-primary)" />
          </button>
        )}
      </div>
      <h1 className="t-b16sb c-primary" style={{ flex: 1, textAlign: "center", margin: 0 }}>{title}</h1>
      <div style={{ width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>{trailing}</div>
    </header>
  )
}

export type NavKey = "home" | "money" | "pay" | "activity" | "profile"
export function BottomNav({ account, active, onGo, labels }: { account: "buyer" | "seller"; active?: NavKey; onGo: (k: NavKey) => void; labels: { home: string; topUp: string; payout: string; activity: string; profile: string; pay: string; receive: string } }) {
  const items: { key: NavKey; icon: IconName; label: string }[] = [
    { key: "home", icon: "home", label: labels.home },
    { key: "money", icon: account === "buyer" ? "topUp" : "payout", label: account === "buyer" ? labels.topUp : labels.payout },
    { key: "pay", icon: account === "buyer" ? "pay" : "receive", label: account === "buyer" ? labels.pay : labels.receive },
    { key: "activity", icon: "activity", label: labels.activity },
    { key: "profile", icon: "profile", label: labels.profile },
  ]
  return (
    <nav style={{ display: "flex", justifyContent: "space-between", padding: "10px 8px 18px", borderTop: "1px solid var(--border-subtle)", background: "var(--bg-surface)", flex: "none" }}>
      {items.map((it) =>
        it.key === "pay" ? (
          <button key={it.key} type="button" onClick={() => onGo(it.key)} aria-label={it.label} style={{ width: 72, height: 56, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: 0, padding: 0 }}>
            <span style={{ width: 52, height: 52, borderRadius: 999, background: "var(--action-accent)", border: "4px solid var(--bg-surface)", boxShadow: "var(--shadow-medium)", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "content-box" }}>
              <Icon name={it.icon} size={24} color="var(--icon-brand)" />
            </span>
          </button>
        ) : (
          <button key={it.key} type="button" onClick={() => onGo(it.key)} aria-current={active === it.key ? "page" : undefined} style={{ width: 64, height: 56, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, background: "none", border: 0, padding: 0 }}>
            <Icon name={it.icon} size={24} color={active === it.key ? "var(--icon-nav-active)" : "var(--icon-secondary)"} />
            <span className={active === it.key ? "t-c10sb" : "t-c10"} style={{ color: active === it.key ? "var(--text-nav-active)" : "var(--text-secondary)" }}>{it.label}</span>
          </button>
        ),
      )}
    </nav>
  )
}

export function TxRow({ name, meta, amount, status, statusLabel, onClick }: { name: ReactNode; meta: ReactNode; amount: string; status: "confirmed" | "waiting" | "failed"; statusLabel: ReactNode; onClick?: () => void }) {
  const Tagn = onClick ? "button" : "div"
  return (
    <Tagn type={onClick ? "button" : undefined} onClick={onClick} className="row-line" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", width: "100%", background: "var(--bg-surface)", border: 0, borderBottom: "1px solid var(--border-subtle)", textAlign: "left" }}>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
        <span className="t-b14sb c-primary">{name}</span>
        <span className="t-c12 c-secondary">{meta}</span>
      </span>
      <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
        <span className="t-b14sb c-primary" style={{ whiteSpace: "nowrap" }}>{amount}</span>
        <Tag status={status}>{statusLabel}</Tag>
      </span>
    </Tagn>
  )
}

export function List({ children }: { children: ReactNode }) {
  return <div style={{ display: "flex", flexDirection: "column", background: "var(--bg-surface)" }}>{children}</div>
}

export function Mark({ icon = "checkCircle", tone = "success", size = 80 }: { icon?: IconName; tone?: "success" | "brand" | "brand-subtle" | "danger" | "warning"; size?: number }) {
  const map = {
    success: ["var(--bg-success)", "var(--icon-success)"],
    brand: ["var(--bg-brand)", "var(--icon-on-brand)"],
    "brand-subtle": ["var(--bg-brand-subtle)", "var(--icon-brand)"],
    danger: ["var(--bg-danger)", "var(--icon-danger)"],
    warning: ["var(--bg-warning)", "var(--icon-warning)"],
  }[tone]
  return (
    <span style={{ width: size, height: size, borderRadius: 999, background: map[0], display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
      <Icon name={icon} size={size * 0.5} color={map[1]} />
    </span>
  )
}

export function ResultHeader({ type, title, children }: { type: "error" | "warning" | "success"; title: ReactNode; children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
      <Mark size={72} tone={type === "error" ? "danger" : type} icon={type === "error" ? "error" : type === "warning" ? "warning" : "checkCircle"} />
      <h2 className="t-h3 c-primary" style={{ margin: 0 }}>{title}</h2>
      <p className="t-b14 c-secondary" style={{ margin: 0 }}>{children}</p>
    </div>
  )
}

/* Label/value rows used on receipts and summaries */
export function Details({ rows, card, tight }: { rows: [ReactNode, ReactNode][]; card?: boolean; tight?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", ...(card ? { background: "var(--bg-surface)", borderRadius: 12, padding: "4px 16px" } : {}) }}>
      {rows.map(([k, v], i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: tight ? "8px 0" : "12px 0", borderBottom: i < rows.length - 1 ? "1px solid var(--border-subtle)" : 0 }}>
          <span className="t-b14 c-secondary">{k}</span>
          <span className="t-b14sb c-primary" style={{ textAlign: "right" }}>{v}</span>
        </div>
      ))}
    </div>
  )
}

export function Tabs({ tabs, active, onChange }: { tabs: ReactNode[]; active: number; onChange: (i: number) => void }) {
  return (
    <div style={{ display: "flex" }} role="tablist">
      {tabs.map((t, i) => (
        <button key={i} type="button" role="tab" aria-selected={active === i} onClick={() => onChange(i)} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, alignItems: "center", background: "none", border: 0, padding: 0 }}>
          <span className={active === i ? "t-b14sb c-brand" : "t-b14 c-secondary"}>{t}</span>
          <span style={{ alignSelf: "stretch", height: active === i ? 3 : 1, marginTop: active === i ? 0 : 2, background: active === i ? "var(--border-brand)" : "var(--border-subtle)" }} />
        </button>
      ))}
    </div>
  )
}

export function Segmented({ options, active, onChange, disabled, box }: { options: { label: ReactNode; icon?: IconName }[]; active: number; onChange: (i: number) => void; disabled?: boolean; /** keep the square style even with icons */ box?: boolean }) {
  const pill = !box && options.some((o) => o.icon)
  return (
    <div style={{ display: "flex", gap: 4, padding: 4, borderRadius: pill ? 999 : 8, background: "var(--bg-subtle)" }}>
      {options.map((o, i) => (
        <button
          key={i}
          type="button"
          onClick={() => !disabled && onChange(i)}
          className={active === i ? "t-b14sb" : "t-b14"}
          style={{
            flex: 1, height: 40, borderRadius: pill ? 999 : 4, border: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: box ? 6 : 8,
            background: active === i ? "var(--bg-surface)" : "transparent",
            color: disabled ? "var(--text-disabled)" : active === i ? (pill ? "var(--text-brand)" : "var(--text-primary)") : "var(--text-secondary)",
            boxShadow: active === i && pill ? "var(--shadow-small)" : undefined,
          }}
        >
          {o.icon && <Icon name={o.icon} size={box ? 18 : 20} stroke={box ? 2 : 1.67} color={active === i ? (pill ? "var(--icon-brand)" : "var(--icon-primary)") : "var(--icon-secondary)"} />}
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Steps({ total, current, label }: { total: number; current: number; label: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", gap: 4 }}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < current ? "var(--action-primary)" : "var(--bg-subtle)" }} />
        ))}
      </div>
      <span className="t-c12sb c-brand">{label}</span>
    </div>
  )
}

export function CodeBoxes({ value, onChange, length = 6, error, shake = 0 }: { value: string; onChange: (v: string) => void; length?: number; error?: boolean; shake?: number }) {
  return (
    <label style={{ position: "relative", display: "block" }}>
      <span key={shake} className={shake ? "shake" : undefined} style={{ display: "flex", gap: 8 }}>
        {Array.from({ length }, (_, i) => {
          const focus = i === Math.min(value.length, length - 1)
          return (
            <span key={i} className="t-h3 c-primary" style={{ flex: 1, height: 56, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-surface)", border: error ? "1.5px solid var(--border-danger)" : focus ? "2px solid var(--border-focus)" : "1px solid var(--border-default)" }}>
              {value[i] ?? ""}
            </span>
          )
        })}
      </span>
      <input
        aria-label="code"
        value={value}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        maxLength={length}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
        style={{ position: "absolute", inset: 0, opacity: 0, fontSize: 16 }}
      />
    </label>
  )
}

/** On/off switch */
export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} style={{ width: 44, height: 24, borderRadius: 12, border: 0, padding: 2, flex: "none", background: on ? "var(--action-primary)" : "var(--border-default)", display: "flex", justifyContent: on ? "flex-end" : "flex-start", transition: "background .15s" }}>
      <span style={{ width: 20, height: 20, borderRadius: 10, background: "var(--bg-surface)", boxShadow: "0 1px 2px rgb(0 0 0 / 0.2)" }} />
    </button>
  )
}

/** One row in a settings list: icon, title, optional text, and a value, switch, tick or chevron on the right */
export function SettingRow({ icon, title, text, value, toggle, checked, onClick, danger, last }: {
  icon?: IconName; title: ReactNode; text?: ReactNode; value?: ReactNode; toggle?: { on: boolean; onChange: (v: boolean) => void }; checked?: boolean; onClick?: () => void; danger?: boolean; last?: boolean
}) {
  const Tagn = onClick && !toggle ? "button" : "div"
  return (
    <Tagn type={Tagn === "button" ? "button" : undefined} onClick={toggle ? undefined : onClick} style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 0", width: "100%", background: "none", border: 0, borderBottom: last ? 0 : "1px solid var(--border-subtle)", textAlign: "left" }}>
      {icon && <Icon name={icon} size={20} color={danger ? "var(--icon-danger)" : "var(--icon-secondary)"} />}
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
        <span className={danger ? "t-b14 c-danger" : "t-b14 c-primary"}>{title}</span>
        {text && <span className="t-c12 c-secondary">{text}</span>}
      </span>
      {value && <span className="t-c12 c-secondary">{value}</span>}
      {toggle ? <Switch on={toggle.on} onChange={toggle.onChange} label={typeof title === "string" ? title : ""} /> : checked !== undefined ? (checked ? <Icon name="check" size={20} color="var(--icon-brand)" /> : null) : onClick && !danger ? <Icon name="chevron" size={20} color="var(--icon-secondary)" stroke={1.67} /> : null}
    </Tagn>
  )
}

export function SettingGroup({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {title && <span className="t-c12sb c-secondary">{title}</span>}
      <div style={{ display: "flex", flexDirection: "column", padding: "0 16px", borderRadius: 12, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>{children}</div>
    </div>
  )
}

export function ProgressBar({ value, label, animate }: { value: number; label?: ReactNode; animate?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ height: 8, borderRadius: 4, background: "var(--bg-subtle)", overflow: "hidden" }}>
        <div className={animate ? "grow" : undefined} style={{ width: `${value * 100}%`, height: 8, borderRadius: 4, background: "var(--action-primary)" }} />
      </div>
      {label && <span className="t-c12 c-secondary">{label}</span>}
    </div>
  )
}

export function Card({ children, style, tone = "surface", border = true, onClick }: { children: ReactNode; style?: CSSProperties; tone?: "surface" | "subtle" | "brand-subtle" | "disabled"; border?: boolean; onClick?: () => void }) {
  const Tagn = onClick ? "button" : "div"
  return (
    <Tagn type={onClick ? "button" : undefined} onClick={onClick} style={{ display: "flex", flexDirection: "column", gap: 12, padding: 16, borderRadius: 12, textAlign: "left", width: "100%", background: `var(--bg-${tone})`, border: border ? "1px solid var(--border-subtle)" : 0, ...style }}>
      {children}
    </Tagn>
  )
}

export function IconTile({ icon, tone = "brand-subtle", size = 40, iconSize = 24 }: { icon: IconName; tone?: "brand-subtle" | "warning" | "subtle"; size?: number; iconSize?: number }) {
  return (
    <span style={{ width: size, height: size, borderRadius: 10, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: `var(--bg-${tone})` }}>
      <Icon name={icon} size={iconSize} color={tone === "warning" ? "var(--icon-warning)" : "var(--icon-brand)"} />
    </span>
  )
}

export function Spacer() {
  return <div style={{ flex: 1 }} />
}

export function CheckList({ items, icon = "checkCircle", tone = "success" }: { items: ReactNode[]; icon?: IconName; tone?: "success" | "brand" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Icon name={icon} size={20} color={tone === "success" ? "var(--icon-success)" : "var(--icon-brand)"} />
          <span className="t-c12 c-primary">{it}</span>
        </div>
      ))}
    </div>
  )
}

/** Pop-down notification that slides in from the top of the phone and hides by itself */
export function Toast({ note, onClose }: { note: Note; onClose: () => void }) {
  useEffect(() => {
    const id = setTimeout(onClose, 6000)
    return () => clearTimeout(id)
  }, [])
  const success = note.tone !== "info"
  return (
    <div role="status" aria-live="polite" className="toast" style={{ position: "absolute", top: 8, left: 8, right: 8, zIndex: 30 }}>
      <button
        type="button"
        onClick={() => { note.onClick?.(); onClose() }}
        style={{ display: "flex", gap: 12, alignItems: "flex-start", width: "100%", padding: "12px 16px", borderRadius: 12, border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", boxShadow: "var(--shadow-large)", textAlign: "left" }}
      >
        <span style={{ width: 32, height: 32, borderRadius: 999, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: success ? "var(--bg-success)" : "var(--bg-brand-subtle)" }}>
          <Icon name={success ? "checkCircle" : "info"} size={20} color={success ? "var(--icon-success)" : "var(--icon-brand)"} />
        </span>
        <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
          <span className="t-b14sb c-primary">{note.title}</span>
          {note.body && <span className="t-c12 c-secondary">{note.body}</span>}
        </span>
        {note.onClick && <Icon name="chevron" size={20} color="var(--icon-secondary)" stroke={1.67} />}
      </button>
    </div>
  )
}

/** Bottom sheet dialog, e.g. to confirm logging out */
export function Dialog({ title, children, actions, onClose }: { title: ReactNode; children: ReactNode; actions: ReactNode; onClose: () => void }) {
  const host = document.querySelector(".phone")
  const sheet = (
    <div role="dialog" aria-modal="true" onClick={onClose} style={{ position: "absolute", inset: 0, zIndex: 20, background: "rgb(24 24 27 / 0.4)", display: "flex", alignItems: "flex-end" }}>
      <div onClick={(e) => e.stopPropagation()} className="sheet" style={{ width: "100%", padding: "24px 16px 24px", borderRadius: "16px 16px 0 0", background: "var(--bg-surface)", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 className="t-h4 c-primary" style={{ margin: 0 }}>{title}</h2>
          <p className="t-b14 c-secondary" style={{ margin: 0 }}>{children}</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{actions}</div>
      </div>
    </div>
  )
  return host ? createPortal(sheet, host) : sheet
}

/** Grey placeholder block shown while a screen loads */
export function Skeleton({ w = "100%", h = 16, r = 8, style }: { w?: number | string; h?: number; r?: number; style?: CSSProperties }) {
  return <span className="skeleton" aria-hidden="true" style={{ display: "block", width: w, height: h, borderRadius: r, flex: "none", ...style }} />
}

/** Shows a skeleton the first time a screen opens while online */
export function useFirstLoad(key: string, online: boolean, ms = 900) {
  const [loading, setLoading] = useState(() => online && !loadedOnce.has(key))
  useEffect(() => {
    if (!loading) return
    const id = setTimeout(() => { loadedOnce.add(key); setLoading(false) }, ms)
    return () => clearTimeout(id)
  }, [loading])
  return loading
}

export type Step = { title: ReactNode; time?: ReactNode; note?: ReactNode; state: "done" | "current" | "todo" | "failed" }

/** Vertical progress timeline for a payment */
export function Timeline({ steps }: { steps: Step[] }) {
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" }}>
      {steps.map((s, i) => {
        const last = i === steps.length - 1
        const doneLine = s.state === "done" && steps[i + 1]?.state === "done"
        return (
          <li key={i} style={{ display: "flex", gap: 12 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 20, flex: "none" }}>
              {s.state === "done" ? (
                <Icon name="checkCircle" size={20} color="var(--icon-success)" />
              ) : s.state === "failed" ? (
                <Icon name="error" size={20} color="var(--icon-danger)" />
              ) : (
                <span style={{ width: 20, height: 20, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${s.state === "current" ? "var(--icon-warning)" : "var(--border-default)"}`, background: "var(--bg-surface)" }}>
                  {s.state === "current" && <span style={{ width: 8, height: 8, borderRadius: 4, background: "var(--icon-warning)" }} />}
                </span>
              )}
              {!last && <span style={{ width: 2, flex: 1, minHeight: 20, margin: "4px 0", background: doneLine ? "var(--icon-success)" : "var(--border-subtle)" }} />}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2, paddingBottom: last ? 0 : 20 }}>
              <span className={s.state === "todo" ? "t-b14 c-tertiary" : s.state === "failed" ? "t-b14sb c-danger" : "t-b14sb c-primary"}>{s.title}</span>
              {s.time && <span className="t-c12 c-secondary">{s.time}</span>}
              {s.note && <span className={s.state === "todo" ? "t-c12 c-tertiary" : "t-c12 c-secondary"}>{s.note}</span>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function SkRow({ icon }: { icon?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}>
      {icon && <Skeleton w={40} h={40} r={20} />}
      <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
        <Skeleton w="55%" h={14} />
        <Skeleton w="80%" h={12} />
      </div>
      {!icon && <Skeleton w={64} h={14} />}
    </div>
  )
}

/** Loading placeholder for a list of rows, e.g. Activity or Notifications */
export function ListSkeleton({ rows = 4, icon, heading = true }: { rows?: number; icon?: boolean; heading?: boolean }) {
  return (
    <div aria-busy="true" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {heading && <Skeleton w={72} h={12} style={{ marginBottom: 4 }} />}
      {Array.from({ length: rows }, (_, i) => <SkRow key={i} icon={icon} />)}
    </div>
  )
}

/** Loading placeholder for Home */
export function HomeSkeleton({ seller }: { seller?: boolean }) {
  return (
    <div aria-busy="true" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Skeleton w={140} h={24} />
          <Skeleton w={72} h={22} r={11} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Skeleton w={40} h={40} r={20} />
          <Skeleton w={40} h={40} r={20} />
        </div>
      </div>
      <Skeleton h={seller ? 150 : 104} r={12} />
      <Skeleton h={seller ? 96 : 148} r={12} />
      {!seller && (
        <>
          <Skeleton w={120} h={18} style={{ marginTop: 8 }} />
          <div style={{ display: "flex", gap: 12 }}>
            <Skeleton w={196} h={110} r={12} />
            <Skeleton w={196} h={110} r={12} />
          </div>
        </>
      )}
      <Skeleton w={140} h={18} style={{ marginTop: 8 }} />
      <ListSkeleton rows={2} heading={false} />
    </div>
  )
}

/** Bottom sheet over the whole phone, with a title and any content */
export function Sheet({ title, children, onClose }: { title: ReactNode; children: ReactNode; onClose: () => void }) {
  const host = document.querySelector(".phone")
  const el = (
    <div role="dialog" aria-modal="true" onClick={onClose} style={{ position: "absolute", inset: 0, zIndex: 20, background: "rgb(24 24 27 / 0.4)", display: "flex", alignItems: "flex-end" }}>
      <div onClick={(e) => e.stopPropagation()} className="sheet" style={{ width: "100%", maxHeight: "90%", overflow: "auto", padding: "20px 16px 24px", borderRadius: "16px 16px 0 0", background: "var(--bg-surface)", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 className="t-h4 c-primary" style={{ margin: 0 }}>{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} style={{ display: "flex", background: "none", border: 0, padding: 4 }}><Icon name="close" size={20} color="var(--icon-secondary)" /></button>
        </div>
        {children}
      </div>
    </div>
  )
  return host ? createPortal(el, host) : el
}

export type DateRange = { kind: "thisMonth" | "lastWeek" | "last2" | "lastMonth" | "custom"; from?: Date; to?: Date }
const DAY = 86400000
export function rangeOf(r: DateRange): [Date, Date] {
  const y = TODAY.getFullYear(), m = TODAY.getMonth()
  if (r.kind === "lastWeek") return [new Date(TODAY.getTime() - 6 * DAY), TODAY]
  if (r.kind === "last2") return [new Date(TODAY.getTime() - 13 * DAY), TODAY]
  if (r.kind === "lastMonth") return [new Date(y, m - 1, 1), new Date(y, m, 0)]
  if (r.kind === "custom" && r.from && r.to) return [r.from, r.to]
  return [new Date(y, m, 1), new Date(y, m + 1, 0)]
}
export function inRange(r: DateRange, d: Date) {
  const [a, b] = rangeOf(r)
  return d.getTime() >= a.getTime() && d.getTime() <= b.getTime()
}

const MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const MONTHS_ZH = ["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"]
const MONTHS_MS = ["Januari","Februari","Mac","April","Mei","Jun","Julai","Ogos","September","Oktober","November","Disember"]

function Calendar({ from, to, onPick }: { from?: Date; to?: Date; onPick: (d: Date) => void }) {
  const app = useApp()
  const [view, setView] = useState(() => new Date(TODAY.getFullYear(), TODAY.getMonth(), 1))
  const months = app.lang === "en" ? MONTHS_EN : app.lang === "zh" ? MONTHS_ZH : MONTHS_MS
  const first = (view.getDay() + 6) % 7
  const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1))]
  const same = (a?: Date, b?: Date) => !!a && !!b && a.getTime() === b.getTime()
  const atLast = view.getFullYear() === TODAY.getFullYear() && view.getMonth() === TODAY.getMonth()
  const wk = app.lang === "en" ? ["M","T","W","T","F","S","S"] : app.lang === "zh" ? ["一","二","三","四","五","六","日"] : ["I","S","R","K","J","S","A"]
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button type="button" aria-label="Previous month" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))} style={{ display: "flex", background: "none", border: 0, padding: 8 }}><Icon name="back" size={20} /></button>
        <span className="t-b14sb c-primary">{app.lang === "zh" ? `${view.getFullYear()}年${months[view.getMonth()]}` : `${months[view.getMonth()]} ${view.getFullYear()}`}</span>
        <button type="button" aria-label="Next month" disabled={atLast} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))} style={{ display: "flex", background: "none", border: 0, padding: 8, opacity: atLast ? 0.3 : 1, transform: "scaleX(-1)" }}><Icon name="back" size={20} /></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", rowGap: 4 }}>
        {wk.map((w, i) => <span key={i} className="t-c12 c-tertiary" style={{ textAlign: "center", padding: "4px 0" }}>{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />
          const future = d.getTime() > TODAY.getTime()
          const end = same(d, from) || same(d, to)
          const mid = from && to && d > from && d < to
          return (
            <button key={i} type="button" disabled={future} onClick={() => onPick(d)} className={end ? "t-b14sb" : "t-b14"} style={{ height: 40, border: 0, borderRadius: end ? 20 : 0, background: end ? "var(--action-primary)" : mid ? "var(--bg-brand-subtle)" : "transparent", color: end ? "var(--text-on-brand)" : future ? "var(--text-disabled)" : "var(--text-primary)" }}>
              {d.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** "This month ⌄" button that opens the date range sheet, with a calendar for a custom range */
export function DateFilter({ value, onChange }: { value: DateRange; onChange: (r: DateRange) => void }) {
  const app = useApp()
  const { t } = app
  const [open, setOpen] = useState<"list" | "cal" | null>(null)
  const [from, setFrom] = useState<Date | undefined>(value.from)
  const [to, setTo] = useState<Date | undefined>(value.to)
  const fmt = (d: Date) => (app.lang === "zh" ? `${d.getMonth() + 1}月${d.getDate()}日` : `${d.getDate()} ${(app.lang === "en" ? MONTHS_EN : MONTHS_MS)[d.getMonth()].slice(0, 3)}`)
  const label = value.kind === "custom" && value.from && value.to ? `${fmt(value.from)} – ${fmt(value.to)}` : t(({ thisMonth: "thisMonth", lastWeek: "lastWeek", last2: "last2Weeks", lastMonth: "lastMonth", custom: "customRange" } as const)[value.kind])
  const opts: [DateRange["kind"], string][] = [["lastWeek", t("lastWeek")], ["last2", t("last2Weeks")], ["thisMonth", t("thisMonth")], ["lastMonth", t("lastMonth")], ["custom", t("customRange")]]
  const pick = (d: Date) => { if (!from || to) { setFrom(d); setTo(undefined) } else if (d < from) { setTo(from); setFrom(d) } else setTo(d) }
  return (
    <>
      <button type="button" onClick={() => setOpen("list")} className="t-c12 c-secondary" style={{ display: "flex", alignItems: "center", gap: 4, background: "none", border: 0, padding: 0, alignSelf: "flex-start" }}>
        {label}
        <Icon name="chevronDown" size={16} color="var(--icon-secondary)" />
      </button>
      {open === "list" && (
        <Sheet title={t("dateRange")} onClose={() => setOpen(null)}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {opts.map(([k, l], i) => (
              <button key={k} type="button" onClick={() => (k === "custom" ? setOpen("cal") : (onChange({ kind: k }), setOpen(null)))} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 0", background: "none", border: 0, borderBottom: i < opts.length - 1 ? "1px solid var(--border-subtle)" : 0, textAlign: "left" }}>
                <span className="t-b14 c-primary" style={{ flex: 1 }}>{l}</span>
                {k === "custom" ? <Icon name="chevron" size={20} color="var(--icon-secondary)" stroke={1.67} /> : value.kind === k ? <Icon name="check" size={20} color="var(--icon-brand)" /> : null}
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {open === "cal" && (
        <Sheet title={t("chooseDates")} onClose={() => setOpen(null)}>
          <span className="t-c12 c-secondary">{t("chooseDatesText")}</span>
          <Calendar from={from} to={to} onPick={pick} />
          <Button disabled={!from || !to} onClick={() => { onChange({ kind: "custom", from, to }); setOpen(null) }}>{t("apply")}{from && to ? ` · ${fmt(from)} – ${fmt(to)}` : ""}</Button>
        </Sheet>
      )}
    </>
  )
}
