import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import Input from "../components/Input"
import PasswordRequirements from "../components/PasswordRequirements"
import { useAuth } from "../context/AuthContext"
import { getPasswordRequirements } from "../utils/passwordValidation"

const ResetPasswordPage = () => {
  const { token = "" } = useParams()
  const navigate = useNavigate()
  const { resetPassword } = useAuth()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmTouched, setConfirmTouched] = useState(false)
  const [message, setMessage] = useState(null)
  const passwordIsValid = getPasswordRequirements(password).every((requirement) => requirement.met)
  const confirmError =
    confirmTouched && confirmPassword && password !== confirmPassword
      ? "Passwords do not match"
      : undefined

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage(null)
    setConfirmTouched(true)
    if (!passwordIsValid) {
      setMessage({ type: "error", text: "Please meet all password requirements." })
      return
    }
    if (password !== confirmPassword) {
      setMessage({ type: "error", text: "Your passwords do not match." })
      return
    }

    setIsSubmitting(true)
    try {
      const result = await resetPassword(token, password)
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
      aria-labelledby="reset-password-title"
    >
      <div className="mb-7">
        <p className="mb-3 text-[11px] font-medium tracking-[0.2em] text-[#c6ab79]">ACCOUNT RECOVERY</p>
        <h1 id="reset-password-title" className="text-3xl font-semibold tracking-tight text-[#f3eee5]">
          Choose a new password
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/55">
          Create a strong password you haven’t used before.
        </p>
      </div>

      {message?.type === "success" ? (
        <div>
          <p role="status" className="rounded-xl border border-emerald-300/20 bg-emerald-300/10 px-3.5 py-3 text-sm text-emerald-200">
            {message.text}
          </p>
          <button
            type="button"
            onClick={() => navigate("/login", { replace: true })}
            className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[#c6ab79] px-4 text-sm font-semibold text-[#171914] transition hover:bg-[#d4bd91]"
          >
            Continue to sign in
          </button>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <Input
              id="reset-password"
              label="New password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setMessage(null)
              }}
              placeholder="Create a strong password"
              autoComplete="new-password"
              required
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="text-xs font-medium text-[#c6ab79] hover:text-[#e3d1a9]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              }
            />
            <PasswordRequirements password={password} />
          </div>
          <Input
            id="reset-confirm-password"
            label="Confirm new password"
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              setMessage(null)
            }}
            onBlur={() => setConfirmTouched(true)}
            placeholder="Enter your new password again"
            autoComplete="new-password"
            error={confirmError}
            required
            trailing={
              <button
                type="button"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                className="text-xs font-medium text-[#c6ab79] hover:text-[#e3d1a9]"
                aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            }
          />
          {message && (
            <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-300/10 px-3.5 py-3 text-sm text-rose-200">
              {message.text}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-[#c6ab79] px-4 text-sm font-semibold text-[#171914] transition hover:bg-[#d4bd91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4bd91] disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? "Updating password…" : "Update password"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-white/50">
        <Link to="/login" className="font-medium text-[#d3bd91] hover:text-[#ead9b4]">Back to sign in</Link>
      </p>
    </motion.section>
  )
}

export default ResetPasswordPage
