import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import Input from "../components/Input"
import PasswordRequirements from "../components/PasswordRequirements"
import { useAuth } from "../context/AuthContext"
import { getPasswordRequirements } from "../utils/passwordValidation"

const SignupPage = () => {
  const navigate = useNavigate()
  const { signup } = useAuth()
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmTouched, setConfirmTouched] = useState(false)
  const [message, setMessage] = useState(null)
  const requirements = getPasswordRequirements(form.password)
  const passwordIsValid = requirements.every((requirement) => requirement.met)
  const passwordsMatch = form.password === form.confirmPassword
  const confirmError =
    confirmTouched && form.confirmPassword && !passwordsMatch
      ? "Passwords do not match"
      : undefined

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setMessage(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage(null)
    setConfirmTouched(true)

    if (!passwordIsValid) {
      setMessage({ type: "error", text: "Please meet all password requirements." })
      return
    }
    if (!passwordsMatch) {
      setMessage({ type: "error", text: "Your passwords do not match." })
      return
    }

    setIsSubmitting(true)
    try {
      await signup({
        email: form.email.trim(),
        password: form.password
      })
      navigate("/verify-email", { replace: true })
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
      aria-labelledby="signup-title"
    >
      <div className="mb-7">
        <p className="mb-3 text-[11px] font-medium tracking-[0.2em] text-[#c6ab79]">CREATE YOUR ACCOUNT</p>
        <h1 id="signup-title" className="text-3xl font-semibold tracking-tight text-[#f3eee5]">
          Create account
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/55">
          Sign up to get started with your secure account.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <Input
          id="signup-email"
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

        <div>
          <Input
            id="signup-password"
            label="Password"
            type={showPassword ? "text" : "password"}
            name="password"
            value={form.password}
            onChange={updateField}
            placeholder="Create a strong password"
            autoComplete="new-password"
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

          <PasswordRequirements password={form.password} />
        </div>

        <Input
          id="signup-confirm-password"
          label="Confirm password"
          type={showConfirmPassword ? "text" : "password"}
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={updateField}
          onBlur={() => setConfirmTouched(true)}
          placeholder="Enter your password again"
          autoComplete="new-password"
          error={confirmError}
          required
          trailing={
            <button
              type="button"
              onClick={() => setShowConfirmPassword((visible) => !visible)}
              className="text-xs font-medium text-[#c6ab79] transition hover:text-[#e3d1a9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6ab79]"
              aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          }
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
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-white/50">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-[#d3bd91] hover:text-[#ead9b4]">
          Sign in
        </Link>
      </p>
    </motion.section>
  )
}

export default SignupPage
