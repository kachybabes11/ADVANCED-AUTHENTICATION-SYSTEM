import { useState } from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import Input from "../components/Input"
import { useAuth } from "../context/AuthContext"

const ForgotPasswordPage = () => {
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage(null)
    setIsSubmitting(true)
    try {
      const result = await requestPasswordReset(email.trim())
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
      aria-labelledby="forgot-password-title"
    >
      <div className="mb-7">
        <p className="mb-3 text-[11px] font-medium tracking-[0.2em] text-[#c6ab79]">ACCOUNT RECOVERY</p>
        <h1 id="forgot-password-title" className="text-3xl font-semibold tracking-tight text-[#f3eee5]">
          Forgot password?
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/55">
          Enter your email and we’ll send a link to reset your password.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <Input
          id="forgot-email"
          label="Email address"
          type="email"
          name="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setMessage(null)
          }}
          placeholder="you@example.com"
          autoComplete="email"
          maxLength={254}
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
          {isSubmitting ? "Sending link…" : "Send reset link"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-white/50">
        Remember your password? <Link to="/login" className="font-medium text-[#d3bd91] hover:text-[#ead9b4]">Sign in</Link>
      </p>
    </motion.section>
  )
}

export default ForgotPasswordPage
