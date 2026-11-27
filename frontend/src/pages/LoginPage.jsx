import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import Input from "../components/Input"
import { useAuth } from "../context/AuthContext"

const LoginPage = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState(null)

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setMessage(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage(null)
    setIsSubmitting(true)

    try {
      const result = await login({
        email: form.email.trim(),
        password: form.password
      })
      if (!result.user.isVerified) {
        navigate("/verify-email", { replace: true })
      } else {
        setMessage({ type: "success", text: result.message })
      }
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
      aria-labelledby="login-title"
    >
      <div className="mb-7">
        <p className="mb-3 text-[11px] font-medium tracking-[0.2em] text-[#c6ab79]">WELCOME BACK</p>
        <h1 id="login-title" className="text-3xl font-semibold tracking-tight text-[#f3eee5]">
          Sign in
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/55">
          Enter your details to access your account.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <Input
          id="login-email"
          label="Email address"
          type="email"
          name="email"
          value={form.email}
          onChange={updateField}
          placeholder="you@example.com"
          autoComplete="email"
          maxLength={254}
          required
        />
        <Input
          id="login-password"
          label="Password"
          type={showPassword ? "text" : "password"}
          name="password"
          value={form.password}
          onChange={updateField}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="text-xs font-medium text-[#c6ab79] transition hover:text-[#e3d1a9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6ab79]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          }
        />

        <div className="-mt-2 text-right">
          <Link to="/forgot-password" className="text-xs font-medium text-[#d3bd91] hover:text-[#ead9b4]">
            Forgot password?
          </Link>
        </div>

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
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-white/50">
        New here?{" "}
        <Link to="/signup" className="font-medium text-[#d3bd91] hover:text-[#ead9b4]">
          Create an account
        </Link>
      </p>
    </motion.section>
  )
}

export default LoginPage
