import { useEffect, useState } from "react"
import type { ReactNode } from "react"

export type KycMode = "ok" | "blur" | "mismatch" | "live" | "face"
type Language = "ms" | "en"
type Step =
  | "welcome"
  | "signin"
  | "locked"
  | "forgot"
  | "forgotOtp"
  | "forgotNew"
  | "forgotDone"
  | "phone"
  | "otp"
  | "password"
  | "details"
  | "kycIntro"
  | "kycId"
  | "kycSelfie"
  | "kycManual"
  | "done"

/* Fake data used by the "fill this form" test button.
   The IC number is made up: 12 Mar 1990, Sarawak code 13, even last digit. */
export const DEMO = {
  phone: "123456789",
  otp: "123456",
  password: "Borneo2026",
  newPassword: "Sungai2027",
  name: "DAYANG SALMAH BINTI ABANG ALI",
  ic: "900312135678",
}
const OTP_CODE = DEMO.otp
const MAX_OTP_TRIES = 3
const MAX_SIGNIN_TRIES = 5
const MAX_KYC_TRIES = 3

const ms = {
  code: "BM",
  back: "Kembali",
  step: "Langkah {n} daripada 5",
  next: "Seterusnya",
  show: "Tunjuk kata laluan",
  hide: "Sembunyikan kata laluan",

  welcomeTitle: "Bayar walaupun tiada internet",
  welcomeText:
    "Untuk kampung dan kawasan luar bandar. Tap telefon atau imbas kod QR, dan bayaran disahkan bila anda ada internet.",
  signUp: "Daftar akaun",
  signIn: "Log masuk",

  signInTitle: "Log masuk",
  phoneLabel: "Nombor telefon",
  phoneHint: "Contoh: 12 345 6789",
  phoneError: "Nombor telefon tidak sah. Masukkan 9 atau 10 digit tanpa 0 di depan.",
  passwordLabel: "Kata laluan",
  signInButton: "Log masuk",
  wrongPassword: "Kata laluan salah. Tinggal {n} percubaan.",
  newHere: "Belum ada akaun?",
  haveAccount: "Sudah ada akaun?",
  forgotLink: "Lupa kata laluan?",
  forgotTitle: "Set semula kata laluan",
  forgotIntro:
    "Masukkan nombor telefon akaun anda. Kami hantar kod 6 digit melalui SMS.",
  forgotNoAccount:
    "Tiada akaun dengan nombor ini. Semak nombor anda atau daftar akaun baharu.",
  forgotNewTitle: "Pilih kata laluan baharu",
  forgotNewIntro: "Anda tidak boleh guna semula kata laluan lama.",
  forgotSame: "Ini kata laluan lama anda. Pilih kata laluan baharu.",
  forgotSave: "Simpan kata laluan",
  forgotDoneTitle: "Kata laluan sudah ditukar",
  forgotDoneText: "Log masuk dengan kata laluan baharu anda.",
  lockedTitle: "Akaun dikunci buat sementara",
  lockedText:
    "Anda salah kata laluan terlalu kerap. Untuk keselamatan, cuba lagi selepas 30 minit.",

  phoneTitle: "Apakah nombor telefon anda?",
  phoneIntro: "Kami hantar kod 6 digit melalui SMS untuk sahkan nombor ini.",
  sendCode: "Hantar kod",

  otpTitle: "Masukkan kod SMS",
  otpIntro: "Kami telah hantar kod 6 digit ke +60 {p}.",
  otpLabel: "Kod 6 digit",
  otpWrong: "Kod tidak betul. Tinggal {n} percubaan.",
  otpTooMany: "Terlalu banyak percubaan. Minta kod baharu.",
  otpShort: "Masukkan 6 digit.",
  resend: "Hantar semula kod",
  resendIn: "Hantar semula dalam {s} saat",
  verify: "Sahkan",

  passTitle: "Buat kata laluan",
  passIntro: "Anda akan guna kata laluan ini untuk log masuk.",
  passNew: "Kata laluan baharu",
  passConfirm: "Sahkan kata laluan",
  rule1: "8 hingga 64 aksara",
  rule2: "Ada huruf dan nombor",
  rule3: "Tiada ruang kosong",
  passMismatch: "Kata laluan tidak sama.",
  passMatch: "Kata laluan sama",
  passMax: "Maksimum 64 aksara.",
  passInvalid: "Kata laluan belum cukup kuat. Semak senarai di atas.",

  detailsTitle: "Maklumat anda",
  detailsIntro: "Isi seperti yang tertulis pada MyKad anda.",
  nameLabel: "Nama penuh (seperti dalam MyKad)",
  nameHint: "Contoh: AHMAD BIN ALI",
  nameError: "Guna huruf sahaja, seperti dalam MyKad. Minimum 3 aksara.",
  icLabel: "No. MyKad",
  icHint: "12 digit. Tidak perlu taip sengkang.",
  icShort: "No. MyKad mesti 12 digit.",
  icBadDate: "Tarikh lahir dalam No. MyKad tidak sah. Semak 6 digit pertama.",
  icUnder18: "Anda mesti berumur 18 tahun ke atas.",
  dobLabel: "Tarikh lahir",
  dobFrom: "Diambil daripada No. MyKad anda",
  dobWait: "Akan muncul selepas anda isi No. MyKad",

  kycIntroTitle: "Kita perlu sahkan identiti anda",
  kycIntroText:
    "Ini peraturan untuk semua dompet digital. Ia ambil kira-kira beberapa minit.",
  kycStep1: "Ambil gambar MyKad",
  kycStep1Text: "Pastikan semua tulisan jelas dan tiada silau.",
  kycStep2: "Ambil swafoto",
  kycStep2Text: "Kami pastikan anda orang sebenar dan sama seperti gambar MyKad.",
  kycStep3: "Kami semak",
  kycStep3Text: "Anda boleh guna akaun sebaik sahaja selesai.",
  kycPrivacy: "Gambar anda hanya digunakan untuk mengesahkan identiti anda.",
  start: "Mulakan",

  idTitle: "Gambar MyKad",
  idIntro: "Letakkan bahagian depan MyKad di dalam bingkai.",
  idTip1: "Cari tempat yang terang",
  idTip2: "Elakkan silau pada cip",
  idTip3: "Letak MyKad di atas permukaan rata",
  capture: "Ambil gambar",
  checkingId: "Sedang memeriksa MyKad…",
  idBlurTitle: "Gambar MyKad kabur",
  idBlurText: "Tulisan tidak dapat dibaca. Cuba di tempat yang lebih terang dan pegang telefon stabil.",
  idMismatchTitle: "Maklumat tidak sepadan",
  idMismatchText:
    "Nama atau No. MyKad pada gambar tidak sama dengan yang anda isi. Semak dan cuba lagi.",
  editDetails: "Semak maklumat saya",
  retry: "Cuba lagi",

  selfieTitle: "Swafoto",
  selfieIntro: "Letakkan muka anda di dalam bulatan. Ikut arahan di skrin.",
  prompt1: "Pandang ke depan",
  prompt2: "Kelip mata",
  prompt3: "Toleh sedikit ke kiri",
  startSelfie: "Mula",
  checkingFace: "Sedang menyemak wajah anda…",
  liveTitle: "Kami tidak dapat sahkan anda orang sebenar",
  liveText:
    "Pastikan muka anda jelas dan ikut arahan di skrin. Jangan guna gambar atau video.",
  faceTitle: "Wajah tidak sepadan dengan MyKad",
  faceText:
    "Cuba tanggalkan topi atau cermin mata dan pastikan cahaya di muka anda.",
  attempt: "Percubaan {n} daripada 3",

  manualTitle: "Kami perlu semak secara manual",
  manualText:
    "Kami tidak dapat sahkan identiti anda secara automatik. Anda boleh cuba lagi kemudian atau pergi ke kaunter pembekal untuk pengesahan.",
  backHome: "Kembali ke permulaan",

  doneTitle: "Identiti anda sudah disahkan",
  doneText: "Akaun anda sedia digunakan. Tambah baki poket anda dan mula bayar.",
  startUsing: "Mula guna BorneoLink",

  demoFill: "Isi borang ini",
  demoSkip: "Langkau ke skrin utama",
  demoRestart: "Mula semula daftar",
  demoKyc: "Hasil eKYC seterusnya",
  kOk: "Berjaya",
  kBlur: "MyKad kabur",
  kMismatch: "Maklumat tidak sepadan",
  kLive: "Gagal ujian hidup",
  kFace: "Wajah tidak sepadan",
}

type Copy = typeof ms

const en: Copy = {
  code: "EN",
  back: "Back",
  step: "Step {n} of 5",
  next: "Next",
  show: "Show password",
  hide: "Hide password",

  welcomeTitle: "Pay even without internet",
  welcomeText:
    "Made for villages and rural areas. Tap phones or scan a QR code, and the payment is confirmed when you get online.",
  signUp: "Create account",
  signIn: "Sign in",

  signInTitle: "Sign in",
  phoneLabel: "Phone number",
  phoneHint: "Example: 12 345 6789",
  phoneError: "That phone number is not valid. Enter 9 or 10 digits without the leading 0.",
  passwordLabel: "Password",
  signInButton: "Sign in",
  wrongPassword: "Wrong password. {n} tries left.",
  newHere: "No account yet?",
  haveAccount: "Already have an account?",
  forgotLink: "Forgot password?",
  forgotTitle: "Reset your password",
  forgotIntro:
    "Enter the phone number on your account. We will text you a 6-digit code.",
  forgotNoAccount:
    "We can't find an account with this number. Check the number or create an account.",
  forgotNewTitle: "Choose a new password",
  forgotNewIntro: "You cannot use your old password again.",
  forgotSame: "This is your old password. Choose a new one.",
  forgotSave: "Save password",
  forgotDoneTitle: "Your password has been changed",
  forgotDoneText: "Sign in with your new password.",
  lockedTitle: "Account locked for now",
  lockedText:
    "Too many wrong passwords. To keep you safe, try again in 30 minutes.",

  phoneTitle: "What is your phone number?",
  phoneIntro: "We will text you a 6-digit code to confirm this number.",
  sendCode: "Send code",

  otpTitle: "Enter the SMS code",
  otpIntro: "We sent a 6-digit code to +60 {p}.",
  otpLabel: "6-digit code",
  otpWrong: "That code is not right. {n} tries left.",
  otpTooMany: "Too many tries. Ask for a new code.",
  otpShort: "Enter all 6 digits.",
  resend: "Send the code again",
  resendIn: "Send again in {s} seconds",
  verify: "Confirm",

  passTitle: "Create a password",
  passIntro: "You will use this password to sign in.",
  passNew: "New password",
  passConfirm: "Confirm password",
  rule1: "8 to 64 characters",
  rule2: "Has letters and numbers",
  rule3: "No spaces",
  passMismatch: "The passwords do not match.",
  passMatch: "Passwords match",
  passMax: "Maximum 64 characters.",
  passInvalid: "Your password is not strong enough yet. Check the list above.",

  detailsTitle: "Your details",
  detailsIntro: "Fill in exactly as written on your MyKad.",
  nameLabel: "Full name (as on MyKad)",
  nameHint: "Example: AHMAD BIN ALI",
  nameError: "Use letters only, as on your MyKad. At least 3 characters.",
  icLabel: "MyKad number",
  icHint: "12 digits. No need to type the dashes.",
  icShort: "MyKad number must be 12 digits.",
  icBadDate: "The birth date in this MyKad number is not valid. Check the first 6 digits.",
  icUnder18: "You must be 18 or older.",
  dobLabel: "Date of birth",
  dobFrom: "Taken from your MyKad number",
  dobWait: "Shows up once you enter your MyKad number",

  kycIntroTitle: "We need to verify who you are",
  kycIntroText:
    "This is a rule for all digital wallets. It takes a few minutes.",
  kycStep1: "Take a photo of your MyKad",
  kycStep1Text: "Make sure all the text is clear with no glare.",
  kycStep2: "Take a selfie",
  kycStep2Text: "We check that you are a real person and match your MyKad photo.",
  kycStep3: "We check",
  kycStep3Text: "You can use your account as soon as it is done.",
  kycPrivacy: "Your photos are only used to verify your identity.",
  start: "Start",

  idTitle: "MyKad photo",
  idIntro: "Place the front of your MyKad inside the frame.",
  idTip1: "Find a bright place",
  idTip2: "Avoid glare on the chip",
  idTip3: "Put the MyKad on a flat surface",
  capture: "Take photo",
  checkingId: "Checking your MyKad…",
  idBlurTitle: "MyKad photo is blurry",
  idBlurText: "We cannot read the text. Try somewhere brighter and hold your phone steady.",
  idMismatchTitle: "Details do not match",
  idMismatchText:
    "The name or MyKad number in the photo is different from what you entered. Check it and try again.",
  editDetails: "Check my details",
  retry: "Try again",

  selfieTitle: "Selfie",
  selfieIntro: "Put your face inside the circle. Follow the prompts on screen.",
  prompt1: "Look straight ahead",
  prompt2: "Blink",
  prompt3: "Turn slightly to the left",
  startSelfie: "Start",
  checkingFace: "Checking your face…",
  liveTitle: "We could not confirm you are a real person",
  liveText:
    "Make sure your face is clear and follow the prompts. Do not use a photo or a video.",
  faceTitle: "Face does not match your MyKad",
  faceText: "Try taking off your cap or glasses and make sure your face is well lit.",
  attempt: "Try {n} of 3",

  manualTitle: "We need to check this by hand",
  manualText:
    "We could not verify your identity automatically. You can try again later or visit a provider counter to verify in person.",
  backHome: "Back to start",

  doneTitle: "Your identity is verified",
  doneText: "Your account is ready. Add money to your pocket and start paying.",
  startUsing: "Start using BorneoLink",

  demoFill: "Fill this form",
  demoSkip: "Skip to main app",
  demoRestart: "Restart sign up",
  demoKyc: "Next eKYC result",
  kOk: "Passes",
  kBlur: "MyKad blurry",
  kMismatch: "Details mismatch",
  kLive: "Liveness fails",
  kFace: "Face mismatch",
}

const copy = { ms, en }
const months = {
  ms: ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
}

const fill = (text: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce(
    (out, [k, v]) => out.split(`{${k}}`).join(String(v)),
    text,
  )

/* ---- input helpers: only let valid characters in ---- */
const onlyDigits = (value: string, max: number) =>
  value.replace(/\D/g, "").slice(0, max)

const cleanPhone = (value: string) =>
  value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 10)

const validPhone = (digits: string) => /^1\d{8,9}$/.test(digits)

const groupPhone = (digits: string) =>
  digits.replace(/^(\d{2})(\d{3})(\d{0,4}).*$/, "$1 $2 $3").trim()

const formatIc = (digits: string) =>
  digits.length > 8
    ? `${digits.slice(0, 6)}-${digits.slice(6, 8)}-${digits.slice(8)}`
    : digits.length > 6
      ? `${digits.slice(0, 6)}-${digits.slice(6)}`
      : digits

/* The date of birth is the first 6 digits of a MyKad (YYMMDD),
   so we read it instead of asking the person to type it again. */
function birthFromIc(ic: string): Date | null {
  if (ic.length < 6) return null
  const yy = Number(ic.slice(0, 2))
  const mm = Number(ic.slice(2, 4))
  const dd = Number(ic.slice(4, 6))
  const year = yy <= new Date().getFullYear() % 100 ? 2000 + yy : 1900 + yy
  const date = new Date(year, mm - 1, dd)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== mm - 1 ||
    date.getDate() !== dd
  )
    return null
  return date
}

const ageOf = (birth: Date) => {
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  if (
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())
  )
    age -= 1
  return age
}

const validName = (value: string) =>
  value.trim().length >= 3 && /^[A-Za-z @'./-]+$/.test(value.trim())

const passRules = (value: string) => ({
  length: value.length >= 8 && value.length <= 64,
  mix: /[A-Za-z]/.test(value) && /\d/.test(value),
  space: value.length > 0 && !/\s/.test(value),
})

function Svg({ children, size = 22 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
    >
      {children}
    </svg>
  )
}
const Check = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <path d="m5 12 4 4L19 6" />
  </Svg>
)
const Alert = ({ size = 30 }: { size?: number }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5M12 16.5h.01" />
  </Svg>
)

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <label className={`field ${error ? "has-error" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? (
        <span className="field-error" role="alert">
          <Alert size={16} />
          {error}
        </span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </label>
  )
}

// open eye = password is visible, closed eyelid with lashes = hidden
function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="22"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width="22"
    >
      {open ? (
        <>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="M3 10c2.2 3.6 5.6 5.5 9 5.5s6.8-1.9 9-5.5" />
          <path d="M12 15.5v3" />
          <path d="m7.4 14.2-1.4 2.6" />
          <path d="m16.6 14.2 1.4 2.6" />
          <path d="m3.6 12.3-1.8 1.6" />
          <path d="m20.4 12.3 1.8 1.6" />
        </>
      )}
    </svg>
  )
}

function PasswordInput({
  value,
  onChange,
  t,
  autoComplete,
}: {
  value: string
  onChange: (value: string) => void
  t: Copy
  autoComplete: string
}) {
  const [visible, setVisible] = useState(false)
  return (
    <span className="input-row has-action">
      <input
        autoComplete={autoComplete}
        maxLength={64}
        onChange={(event) => onChange(event.target.value)}
        type={visible ? "text" : "password"}
        value={value}
      />
      <button
        aria-label={visible ? t.hide : t.show}
        aria-pressed={visible}
        className="input-action"
        onClick={() => setVisible((v) => !v)}
        type="button"
      >
        <EyeIcon open={visible} />
      </button>
    </span>
  )
}

export default function Onboarding({
  language,
  openLanguage,
  onDone,
  fillTick,
  resetTick,
  kycMode,
  setKycMode,
}: {
  language: Language
  openLanguage: () => void
  onDone: () => void
  fillTick: number
  resetTick: number
  kycMode: KycMode
  setKycMode: (mode: KycMode) => void
}) {
  const t = copy[language]
  const [step, setStep] = useState<Step>("welcome")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [otpTries, setOtpTries] = useState(0)
  const [resendLeft, setResendLeft] = useState(0)
  const [pass, setPass] = useState("")
  const [pass2, setPass2] = useState("")
  const [name, setName] = useState("")
  const [ic, setIc] = useState("")
  const [signPhone, setSignPhone] = useState("")
  const [signPass, setSignPass] = useState("")
  const [signTries, setSignTries] = useState(0)
  const [fPhone, setFPhone] = useState("")
  const [fOtp, setFOtp] = useState("")
  const [fOtpTries, setFOtpTries] = useState(0)
  const [fPass, setFPass] = useState("")
  const [fPass2, setFPass2] = useState("")
  const [saved, setSaved] = useState({ phone: DEMO.phone, pass: DEMO.password })
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState<"id" | "face" | null>(null)
  const [prompt, setPrompt] = useState(0)
  const [kycTries, setKycTries] = useState(1)
  const [idFail, setIdFail] = useState<"blur" | "mismatch" | null>(null)
  const [faceFail, setFaceFail] = useState<"live" | "face" | null>(null)

  const go = (next: Step) => {
    setSubmitted(false)
    setStep(next)
    window.scrollTo({ top: 0 })
  }

  // "fill this form" button from the test menu
  useEffect(() => {
    if (fillTick === 0) return
    if (step === "signin") {
      setSignPhone(saved.phone)
      setSignPass(saved.pass)
    }
    if (step === "forgot") setFPhone(saved.phone)
    if (step === "forgotOtp") setFOtp(DEMO.otp)
    if (step === "forgotNew") {
      setFPass(DEMO.newPassword)
      setFPass2(DEMO.newPassword)
    }
    if (step === "phone") setPhone(DEMO.phone)
    if (step === "otp") setOtp(DEMO.otp)
    if (step === "password") {
      setPass(DEMO.password)
      setPass2(DEMO.password)
    }
    if (step === "details") {
      setName(DEMO.name)
      setIc(DEMO.ic)
    }
  }, [fillTick])

  // resend countdown
  useEffect(() => {
    if (resendLeft <= 0) return
    const timer = window.setTimeout(() => setResendLeft((s) => s - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendLeft])

  const stepNumber: Partial<Record<Step, number>> = {
    phone: 1,
    otp: 2,
    password: 3,
    details: 4,
    kycIntro: 5,
    kycId: 5,
    kycSelfie: 5,
  }
  const backTarget: Partial<Record<Step, Step>> = {
    signin: "welcome",
    forgot: "signin",
    forgotOtp: "forgot",
    forgotNew: "forgotOtp",
    phone: "welcome",
    otp: "phone",
    password: "otp",
    details: "password",
    kycIntro: "details",
    kycId: "kycIntro",
    kycSelfie: "kycId",
  }

  /* ---- sign in ---- */
  const submitSignIn = () => {
    setSubmitted(true)
    if (!validPhone(signPhone) || signPass.length === 0) return
    if (signPhone !== saved.phone || signPass !== saved.pass) {
      const tries = signTries + 1
      setSignTries(tries)
      if (tries >= MAX_SIGNIN_TRIES) go("locked")
      return
    }
    setSignTries(0)
    onDone()
  }

  /* ---- forgot password: phone number, SMS code, new password ---- */
  const submitForgot = () => {
    setSubmitted(true)
    if (!validPhone(fPhone) || fPhone !== saved.phone) return
    setFOtp("")
    setFOtpTries(0)
    setResendLeft(30)
    go("forgotOtp")
  }
  const submitForgotOtp = () => {
    setSubmitted(true)
    if (fOtpTries >= MAX_OTP_TRIES || fOtp.length < 6) return
    if (fOtp !== OTP_CODE) {
      setFOtpTries((n) => n + 1)
      return
    }
    setFPass("")
    setFPass2("")
    go("forgotNew")
  }
  const fRules = passRules(fPass)
  const fPassOk = fRules.length && fRules.mix && fRules.space
  const fSame = fPass.length > 0 && fPass === saved.pass
  const submitForgotNew = () => {
    setSubmitted(true)
    if (!fPassOk || fPass !== fPass2 || fSame) return
    setSaved({ phone: saved.phone, pass: fPass })
    setSignPhone(saved.phone)
    setSignPass("")
    setSignTries(0)
    go("forgotDone")
  }

  /* ---- sign up ---- */
  const submitPhone = () => {
    setSubmitted(true)
    if (!validPhone(phone)) return
    setOtp("")
    setOtpTries(0)
    setResendLeft(30)
    go("otp")
  }
  const submitOtp = () => {
    setSubmitted(true)
    if (otpTries >= MAX_OTP_TRIES || otp.length < 6) return
    if (otp !== OTP_CODE) {
      setOtpTries((n) => n + 1)
      return
    }
    go("password")
  }
  const rules = passRules(pass)
  const passOk = rules.length && rules.mix && rules.space
  const submitPassword = () => {
    setSubmitted(true)
    if (!passOk || pass !== pass2) return
    setSaved({ phone, pass })
    go("details")
  }
  const birth = birthFromIc(ic)
  const icError =
    ic.length > 0 && ic.length < 12
      ? submitted
        ? t.icShort
        : undefined
      : ic.length >= 6 && !birth
        ? t.icBadDate
        : birth && ageOf(birth) < 18
          ? t.icUnder18
          : undefined
  const nameError = submitted && !validName(name) ? t.nameError : undefined
  const icRequired = submitted && ic.length === 0 ? t.icShort : undefined
  const submitDetails = () => {
    setSubmitted(true)
    if (!validName(name) || ic.length !== 12 || !birth || ageOf(birth) < 18)
      return
    go("kycIntro")
  }

  /* ---- eKYC (simulated: there is no real camera in this prototype) ---- */
  const failKyc = () => {
    setKycTries(kycTries + 1)
    if (kycTries >= MAX_KYC_TRIES) window.setTimeout(() => go("kycManual"), 0)
    setKycMode("ok")
  }
  const captureId = () => {
    setIdFail(null)
    setBusy("id")
    window.setTimeout(() => {
      setBusy(null)
      if (kycMode === "blur" || kycMode === "mismatch") {
        setIdFail(kycMode)
        failKyc()
      } else {
        go("kycSelfie")
      }
    }, 1400)
  }
  const startSelfie = () => {
    setFaceFail(null)
    setPrompt(1)
    window.setTimeout(() => setPrompt(2), 900)
    window.setTimeout(() => setPrompt(3), 1800)
    window.setTimeout(() => {
      setPrompt(0)
      setBusy("face")
    }, 2700)
    window.setTimeout(() => {
      setBusy(null)
      if (kycMode === "live" || kycMode === "face") {
        setFaceFail(kycMode)
        failKyc()
      } else {
        go("done")
      }
    }, 4000)
  }

  const restart = () => {
    setPhone("")
    setOtp("")
    setPass("")
    setPass2("")
    setName("")
    setIc("")
    setKycTries(1)
    setIdFail(null)
    setFaceFail(null)
    go("welcome")
  }

  useEffect(() => {
    if (resetTick > 0) restart()
  }, [resetTick])

  const number = stepNumber[step]
  const back = backTarget[step]

  return (
    <div className="auth">
      {step !== "welcome" && step !== "done" && step !== "forgotDone" && (
        <header className="auth-header">
          {back ? (
            <button
              className="round-button"
              onClick={() => go(back)}
              aria-label={t.back}
            >
              <Svg size={20}>
                <path d="M19 12H5" />
                <path d="m10 17-5-5 5-5" />
              </Svg>
            </button>
          ) : (
            <span />
          )}
          {number && (
            <span className="step-label">{fill(t.step, { n: number })}</span>
          )}
          <button className="language-button" onClick={openLanguage}>
            {t.code}
          </button>
        </header>
      )}
      {number && (
        <div className="step-bar" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <i className={n <= number ? "on" : ""} key={n} />
          ))}
        </div>
      )}

      {step === "welcome" && (
        <div className="screen welcome">
          <div className="welcome-top">
            <button className="language-button" onClick={openLanguage}>
              {t.code}
            </button>
          </div>
          <div className="welcome-body">
            <span className="brand-mark big" aria-hidden="true" />
            <h1>{t.welcomeTitle}</h1>
            <p className="lead">{t.welcomeText}</p>
          </div>
          <button className="main-button" onClick={() => go("phone")}>
            {t.signUp}
          </button>
          <button className="secondary-button" onClick={() => go("signin")}>
            {t.signIn}
          </button>
        </div>
      )}

      {step === "signin" && (
        <form
          className="screen flow-screen"
          onSubmit={(event) => {
            event.preventDefault()
            submitSignIn()
          }}
          noValidate
        >
          <h1>{t.signInTitle}</h1>
          <Field
            label={t.phoneLabel}
            hint={t.phoneHint}
            error={
              submitted && !validPhone(signPhone) ? t.phoneError : undefined
            }
          >
            <span className="input-row">
              <span className="prefix">+60</span>
              <input
                autoComplete="tel-national"
                inputMode="numeric"
                onChange={(e) => setSignPhone(cleanPhone(e.target.value))}
                pattern="[0-9]*"
                placeholder="12 345 6789"
                type="tel"
                value={groupPhone(signPhone)}
              />
            </span>
          </Field>
          <Field
            label={t.passwordLabel}
            error={
              signTries > 0
                ? fill(t.wrongPassword, { n: MAX_SIGNIN_TRIES - signTries })
                : undefined
            }
          >
            <PasswordInput
              autoComplete="current-password"
              onChange={setSignPass}
              t={t}
              value={signPass}
            />
          </Field>
          <button
            className="text-link"
            onClick={() => {
              setFPhone(signPhone)
              go("forgot")
            }}
            type="button"
          >
            {t.forgotLink}
          </button>
          <button className="main-button" type="submit">
            {t.signInButton}
          </button>
          <p className="switch-line">
            {t.newHere}{" "}
            <button type="button" onClick={() => go("phone")}>
              {t.signUp}
            </button>
          </p>
        </form>
      )}

      {step === "locked" && (
        <div className="screen flow-screen state-screen">
          <span className="state-icon danger">
            <Alert />
          </span>
          <h1>{t.lockedTitle}</h1>
          <p className="lead">{t.lockedText}</p>
          <button
            className="secondary-button"
            onClick={() => {
              setSignTries(0)
              go("welcome")
            }}
          >
            {t.back}
          </button>
        </div>
      )}

      {step === "forgot" && (
        <form
          className="screen flow-screen"
          onSubmit={(event) => {
            event.preventDefault()
            submitForgot()
          }}
          noValidate
        >
          <h1>{t.forgotTitle}</h1>
          <p className="lead">{t.forgotIntro}</p>
          <Field
            label={t.phoneLabel}
            hint={t.phoneHint}
            error={
              submitted && !validPhone(fPhone)
                ? t.phoneError
                : submitted && fPhone !== saved.phone
                  ? t.forgotNoAccount
                  : undefined
            }
          >
            <span className="input-row">
              <span className="prefix">+60</span>
              <input
                autoComplete="tel-national"
                inputMode="numeric"
                onChange={(e) => setFPhone(cleanPhone(e.target.value))}
                pattern="[0-9]*"
                placeholder="12 345 6789"
                type="tel"
                value={groupPhone(fPhone)}
              />
            </span>
          </Field>
          <button className="main-button" type="submit">
            {t.sendCode}
          </button>
          {submitted && validPhone(fPhone) && fPhone !== saved.phone && (
            <p className="switch-line">
              {t.newHere}{" "}
              <button
                type="button"
                onClick={() => {
                  setPhone(fPhone)
                  go("phone")
                }}
              >
                {t.signUp}
              </button>
            </p>
          )}
        </form>
      )}

      {step === "forgotOtp" && (
        <form
          className="screen flow-screen"
          onSubmit={(event) => {
            event.preventDefault()
            submitForgotOtp()
          }}
          noValidate
        >
          <h1>{t.otpTitle}</h1>
          <p className="lead">{fill(t.otpIntro, { p: groupPhone(fPhone) })}</p>
          <Field
            label={t.otpLabel}
            error={
              fOtpTries >= MAX_OTP_TRIES
                ? t.otpTooMany
                : fOtpTries > 0
                  ? fill(t.otpWrong, { n: MAX_OTP_TRIES - fOtpTries })
                  : submitted && fOtp.length < 6
                    ? t.otpShort
                    : undefined
            }
          >
            <input
              autoComplete="one-time-code"
              className="otp-input"
              inputMode="numeric"
              maxLength={6}
              onChange={(e) => setFOtp(onlyDigits(e.target.value, 6))}
              pattern="[0-9]*"
              type="text"
              value={fOtp}
            />
          </Field>
          <button
            className="main-button"
            disabled={fOtpTries >= MAX_OTP_TRIES}
            type="submit"
          >
            {t.verify}
          </button>
          <button
            className="secondary-button"
            disabled={resendLeft > 0}
            onClick={() => {
              setFOtp("")
              setFOtpTries(0)
              setSubmitted(false)
              setResendLeft(30)
            }}
            type="button"
          >
            {resendLeft > 0
              ? fill(t.resendIn, { s: resendLeft })
              : t.resend}
          </button>
        </form>
      )}

      {step === "forgotNew" && (
        <form
          className="screen flow-screen"
          onSubmit={(event) => {
            event.preventDefault()
            submitForgotNew()
          }}
          noValidate
        >
          <h1>{t.forgotNewTitle}</h1>
          <p className="lead">{t.forgotNewIntro}</p>
          <Field
            label={t.passNew}
            error={
              fSame
                ? t.forgotSame
                : submitted && !fPassOk
                  ? t.passInvalid
                  : fPass.length >= 64
                    ? t.passMax
                    : undefined
            }
          >
            <PasswordInput
              autoComplete="new-password"
              onChange={setFPass}
              t={t}
              value={fPass}
            />
          </Field>
          <ul className="rules">
            {[
              [fRules.length, t.rule1],
              [fRules.mix, t.rule2],
              [fRules.space, t.rule3],
            ].map(([ok, label]) => (
              <li className={ok ? "ok" : ""} key={String(label)}>
                <Check />
                {label}
              </li>
            ))}
          </ul>
          <Field
            label={t.passConfirm}
            error={
              fPass2.length > 0 &&
              fPass2 !== fPass &&
              (submitted || fPass2.length >= fPass.length)
                ? t.passMismatch
                : undefined
            }
            hint={fPass2.length > 0 && fPass2 === fPass ? t.passMatch : undefined}
          >
            <PasswordInput
              autoComplete="new-password"
              onChange={setFPass2}
              t={t}
              value={fPass2}
            />
          </Field>
          <button className="main-button" type="submit">
            {t.forgotSave}
          </button>
        </form>
      )}

      {step === "forgotDone" && (
        <div className="screen success-screen">
          <span className="success-icon large">
            <Check size={40} />
          </span>
          <h1>{t.forgotDoneTitle}</h1>
          <p className="lead">{t.forgotDoneText}</p>
          <button className="main-button" onClick={() => go("signin")}>
            {t.signIn}
          </button>
        </div>
      )}

      {step === "phone" && (
        <form
          className="screen flow-screen"
          onSubmit={(event) => {
            event.preventDefault()
            submitPhone()
          }}
          noValidate
        >
          <h1>{t.phoneTitle}</h1>
          <p className="lead">{t.phoneIntro}</p>
          <Field
            label={t.phoneLabel}
            hint={t.phoneHint}
            error={submitted && !validPhone(phone) ? t.phoneError : undefined}
          >
            <span className="input-row">
              <span className="prefix">+60</span>
              <input
                autoComplete="tel-national"
                inputMode="numeric"
                onChange={(e) => setPhone(cleanPhone(e.target.value))}
                pattern="[0-9]*"
                placeholder="12 345 6789"
                type="tel"
                value={groupPhone(phone)}
              />
            </span>
          </Field>
          <button className="main-button" type="submit">
            {t.sendCode}
          </button>
          <p className="switch-line">
            {t.haveAccount}{" "}
            <button type="button" onClick={() => go("signin")}>
              {t.signIn}
            </button>
          </p>
        </form>
      )}

      {step === "otp" && (
        <form
          className="screen flow-screen"
          onSubmit={(event) => {
            event.preventDefault()
            submitOtp()
          }}
          noValidate
        >
          <h1>{t.otpTitle}</h1>
          <p className="lead">{fill(t.otpIntro, { p: groupPhone(phone) })}</p>
          <Field
            label={t.otpLabel}
            error={
              otpTries >= MAX_OTP_TRIES
                ? t.otpTooMany
                : otpTries > 0
                  ? fill(t.otpWrong, { n: MAX_OTP_TRIES - otpTries })
                  : submitted && otp.length < 6
                    ? t.otpShort
                    : undefined
            }
          >
            <input
              autoComplete="one-time-code"
              className="otp-input"
              inputMode="numeric"
              maxLength={6}
              onChange={(e) => setOtp(onlyDigits(e.target.value, 6))}
              pattern="[0-9]*"
              type="text"
              value={otp}
            />
          </Field>
          <button
            className="main-button"
            disabled={otpTries >= MAX_OTP_TRIES}
            type="submit"
          >
            {t.verify}
          </button>
          <button
            className="secondary-button"
            disabled={resendLeft > 0}
            onClick={() => {
              setOtp("")
              setOtpTries(0)
              setSubmitted(false)
              setResendLeft(30)
            }}
            type="button"
          >
            {resendLeft > 0
              ? fill(t.resendIn, { s: resendLeft })
              : t.resend}
          </button>
        </form>
      )}

      {step === "password" && (
        <form
          className="screen flow-screen"
          onSubmit={(event) => {
            event.preventDefault()
            submitPassword()
          }}
          noValidate
        >
          <h1>{t.passTitle}</h1>
          <p className="lead">{t.passIntro}</p>
          <Field
            label={t.passNew}
            error={
              submitted && !passOk
                ? t.passInvalid
                : pass.length >= 64
                  ? t.passMax
                  : undefined
            }
          >
            <PasswordInput
              autoComplete="new-password"
              onChange={setPass}
              t={t}
              value={pass}
            />
          </Field>
          <ul className="rules">
            {[
              [rules.length, t.rule1],
              [rules.mix, t.rule2],
              [rules.space, t.rule3],
            ].map(([ok, label]) => (
              <li className={ok ? "ok" : ""} key={String(label)}>
                <Check />
                {label}
              </li>
            ))}
          </ul>
          <Field
            label={t.passConfirm}
            error={
              pass2.length > 0 && pass2 !== pass && (submitted || pass2.length >= pass.length)
                ? t.passMismatch
                : undefined
            }
            hint={pass2.length > 0 && pass2 === pass ? t.passMatch : undefined}
          >
            <PasswordInput
              autoComplete="new-password"
              onChange={setPass2}
              t={t}
              value={pass2}
            />
          </Field>
          <button className="main-button" type="submit">
            {t.next}
          </button>
        </form>
      )}

      {step === "details" && (
        <form
          className="screen flow-screen"
          onSubmit={(event) => {
            event.preventDefault()
            submitDetails()
          }}
          noValidate
        >
          <h1>{t.detailsTitle}</h1>
          <p className="lead">{t.detailsIntro}</p>
          <Field label={t.nameLabel} hint={t.nameHint} error={nameError}>
            <input
              autoCapitalize="characters"
              autoComplete="name"
              maxLength={100}
              onChange={(e) =>
                setName(e.target.value.replace(/[^A-Za-z @'./-]/g, "").toUpperCase())
              }
              type="text"
              value={name}
            />
          </Field>
          <Field
            label={t.icLabel}
            hint={t.icHint}
            error={icError ?? icRequired}
          >
            <input
              inputMode="numeric"
              maxLength={14}
              onChange={(e) => setIc(onlyDigits(e.target.value, 12))}
              pattern="[0-9]*"
              placeholder="000000-00-0000"
              type="text"
              value={formatIc(ic)}
            />
          </Field>
          <div className="field readonly">
            <span className="field-label">{t.dobLabel}</span>
            <span className="readonly-value">
              {birth
                ? `${birth.getDate()} ${months[language][birth.getMonth()]} ${birth.getFullYear()}`
                : "—"}
            </span>
            <span className="field-hint">{birth ? t.dobFrom : t.dobWait}</span>
          </div>
          <button className="main-button" type="submit">
            {t.next}
          </button>
        </form>
      )}

      {step === "kycIntro" && (
        <div className="screen flow-screen">
          <h1>{t.kycIntroTitle}</h1>
          <p className="lead">{t.kycIntroText}</p>
          <div className="recovery-steps">
            {[
              [t.kycStep1, t.kycStep1Text],
              [t.kycStep2, t.kycStep2Text],
              [t.kycStep3, t.kycStep3Text],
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
          <p className="hint">{t.kycPrivacy}</p>
          <button className="main-button" onClick={() => go("kycId")}>
            {t.start}
          </button>
        </div>
      )}

      {step === "kycId" && (
        <div className="screen flow-screen">
          <h1>{t.idTitle}</h1>
          <p className="lead">{t.idIntro}</p>
          <div className={`viewfinder ${busy === "id" ? "busy" : ""}`}>
            <div className="id-card" aria-hidden="true">
              <i className="chip" />
              <i className="photo" />
              <i className="line l1" />
              <i className="line l2" />
              <i className="line l3" />
            </div>
          </div>
          {busy === "id" ? (
            <p className="checking">
              <span className="pulse-dot" />
              {t.checkingId}
            </p>
          ) : idFail ? (
            <div className="banner danger" role="alert">
              <Alert size={20} />
              <span>
                <strong>
                  {idFail === "blur" ? t.idBlurTitle : t.idMismatchTitle}
                </strong>
                <small>
                  {idFail === "blur" ? t.idBlurText : t.idMismatchText}
                </small>
                <small>{fill(t.attempt, { n: Math.min(kycTries, 3) })}</small>
              </span>
            </div>
          ) : (
            <ul className="tips">
              <li>{t.idTip1}</li>
              <li>{t.idTip2}</li>
              <li>{t.idTip3}</li>
            </ul>
          )}
          <button
            className="main-button"
            disabled={busy === "id"}
            onClick={captureId}
          >
            {idFail ? t.retry : t.capture}
          </button>
          {idFail === "mismatch" && (
            <button className="secondary-button" onClick={() => go("details")}>
              {t.editDetails}
            </button>
          )}
        </div>
      )}

      {step === "kycSelfie" && (
        <div className="screen flow-screen">
          <h1>{t.selfieTitle}</h1>
          <p className="lead">{t.selfieIntro}</p>
          <div className={`oval-wrap ${prompt > 0 || busy ? "busy" : ""}`}>
            <div className="oval" aria-hidden="true">
              <i className="head" />
              <i className="shoulders" />
            </div>
          </div>
          {prompt > 0 ? (
            <p className="prompt" aria-live="polite">
              {[t.prompt1, t.prompt2, t.prompt3][prompt - 1]}
            </p>
          ) : busy === "face" ? (
            <p className="checking">
              <span className="pulse-dot" />
              {t.checkingFace}
            </p>
          ) : faceFail ? (
            <div className="banner danger" role="alert">
              <Alert size={20} />
              <span>
                <strong>
                  {faceFail === "live" ? t.liveTitle : t.faceTitle}
                </strong>
                <small>{faceFail === "live" ? t.liveText : t.faceText}</small>
                <small>{fill(t.attempt, { n: Math.min(kycTries, 3) })}</small>
              </span>
            </div>
          ) : null}
          <button
            className="main-button"
            disabled={prompt > 0 || busy === "face"}
            onClick={startSelfie}
          >
            {faceFail ? t.retry : t.startSelfie}
          </button>
        </div>
      )}

      {step === "kycManual" && (
        <div className="screen flow-screen state-screen">
          <span className="state-icon warn">
            <Alert />
          </span>
          <h1>{t.manualTitle}</h1>
          <p className="lead">{t.manualText}</p>
          <button className="secondary-button" onClick={restart}>
            {t.backHome}
          </button>
        </div>
      )}

      {step === "done" && (
        <div className="screen success-screen">
          <span className="success-icon large">
            <Check size={40} />
          </span>
          <h1>{t.doneTitle}</h1>
          <p className="lead">{t.doneText}</p>
          <button className="main-button" onClick={onDone}>
            {t.startUsing}
          </button>
        </div>
      )}

    </div>
  )
}

export const onboardingLabels = (language: Language) => {
  const t = copy[language]
  return {
    fill: t.demoFill,
    skip: t.demoSkip,
    restart: t.demoRestart,
    kyc: t.demoKyc,
    modes: [
      ["ok", t.kOk],
      ["blur", t.kBlur],
      ["mismatch", t.kMismatch],
      ["live", t.kLive],
      ["face", t.kFace],
    ] as [KycMode, string][],
  }
}
