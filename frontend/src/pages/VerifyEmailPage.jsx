import { useState } from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { useAuth } from "../context/AuthContext"
import Input from "../components/Input"

const VerifyEmailPage = () => {
  const { pendingVerificationEmail, verifyEmail } = useAuth()
  const [code, setCode] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage(null)
    if (!/^\d{6}$/.test(code)) {
      setMessage({ type: "error", text: "Enter the 6-digit code from your email." })
      return
    }

    setIsSubmitting(true)
    try {
      const result = await verifyEmail(code)
      setMessage({ type: "success", text: result.message })
    } catch (error) {
      setMessage({ type: "error", text: error.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      aria-labelledby="verify-email-title"
    >
      <div className="mb-7">
        <p className="mb-3 text-[11px] font-medium tracking-[0.2em] text-[#c6ab79]">ONE LAST STEP</p>
        <h1 id="verify-email-title" className="text-3xl font-semibold tracking-tight text-[#f3eee5]">
          Verify your email
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/55">
          Enter the 6-digit code{pendingVerificationEmail ? ` sent to ${pendingVerificationEmail}` : " sent to your email"}.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <Input
          id="verification-code"
          label="Verification code"
          name="code"
          type="text"
          value={code}
          onChange={(event) => {
            setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
            setMessage(null)
          }}
          placeholder="000000"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          className="text-center text-lg tracking-[0.45em]"
          required
        />
        {message && (
          <p
            role={message.type === "error" ? "alert" : "status"}
            className={`rounded-xl border px-3.5 py-3 text-sm ${
              message.type === "error"
                ? "border-rose-300/20 bg-rose-300/10 text-rose-200"
                : "border-emerald-300/20 bg-emerald-300/10 text-emerald-200"
            }`}
          >
            {message.text}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-[#c6ab79] px-4 text-sm font-semibold text-[#171914] transition hover:bg-[#d4bd91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4bd91] disabled:cursor-wait disabled:opacity-60"
        >
          {isSubmitting ? "Verifying…" : "Verify email"}
        </button>
      </form>

      {message?.type === "success" ? (
        <p className="mt-6 text-center text-sm text-white/50">
          Your email is verified. <Link to="/login" className="font-medium text-[#d3bd91] hover:text-[#ead9b4]">Sign in</Link>
        </p>
      ) : (
        <p className="mt-6 text-center text-sm text-white/50">
          Wrong email? <Link to="/signup" className="font-medium text-[#d3bd91] hover:text-[#ead9b4]">Create another account</Link>
        </p>
      )}
    </motion.section>
  )
}

export default VerifyEmailPage
