import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { AuthApiError, authGet, authRequest } from "../lib/authApi"

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState("")
  const [status, setStatus] = useState("loading")
  const [authError, setAuthError] = useState("")

  const refreshAuth = useCallback(async () => {
    setStatus("loading")
    setAuthError("")
    try {
      const result = await authGet("check-auth")
      setUser(result.user)
      if (result.user.isVerified) {
        setPendingVerificationEmail("")
        setStatus("authenticated")
      } else {
        setPendingVerificationEmail(result.user.email)
        setStatus("needs-verification")
      }
    } catch (error) {
      setUser(null)
      if (error instanceof AuthApiError && error.status === 401) {
        setPendingVerificationEmail("")
        setStatus("anonymous")
      } else {
        setAuthError(error.message)
        setStatus("error")
      }
    }
  }, [])

  useEffect(() => {
    void refreshAuth()
  }, [refreshAuth])

  const signup = useCallback(async (credentials) => {
    const result = await authRequest("signup", credentials)
    setUser(result.user)
    setPendingVerificationEmail(result.user.email)
    setStatus("needs-verification")
    setAuthError("")
    return result
  }, [])

  const login = useCallback(async (credentials) => {
    const result = await authRequest("login", credentials)
    setUser(result.user)
    setPendingVerificationEmail(result.user.isVerified ? "" : result.user.email)
    setStatus(result.user.isVerified ? "authenticated" : "needs-verification")
    setAuthError("")
    return result
  }, [])

  const verifyEmail = useCallback(async (code) => {
    const result = await authRequest("verify-email", { code })
    setUser((currentUser) => ({ ...currentUser, ...result.user }))
    setPendingVerificationEmail("")
    setStatus("authenticated")
    setAuthError("")
    return result
  }, [])

  const requestPasswordReset = useCallback((email) =>
    authRequest("forgot-password", { email }), [])

  const resetPassword = useCallback((token, password) =>
    authRequest(`reset-password/${encodeURIComponent(token)}`, { password }), [])

  const logout = useCallback(async () => {
    await authRequest("logout", {})
    setUser(null)
    setPendingVerificationEmail("")
    setStatus("anonymous")
    setAuthError("")
  }, [])

  const value = useMemo(() => ({
    user,
    pendingVerificationEmail,
    status,
    authError,
    signup,
    login,
    verifyEmail,
    requestPasswordReset,
    resetPassword,
    logout,
    refreshAuth
  }), [
    user,
    pendingVerificationEmail,
    status,
    authError,
    signup,
    login,
    verifyEmail,
    requestPasswordReset,
    resetPassword,
    logout,
    refreshAuth
  ])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within an AuthProvider")
  return context
}
