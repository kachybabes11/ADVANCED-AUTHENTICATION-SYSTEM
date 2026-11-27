import "dotenv/config"
import crypto from "node:crypto"
import { User } from "../models/user.model.js"
import { generateTokenAndSetCookie } from "../utils/generateTokenandSetCookie.js"
import { generateVerificationToken } from "../utils/generateCode.js"
import { isValidEmail, isValidPassword, normalizeEmail } from "../utils/authValidation.js"
import {
  sendVerificationEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordResetSuccessEmail
} from "../mailtrap/email.js"

const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000
const VERIFICATION_TTL_MS = 15 * 60 * 1000
const genericResetResponse = {
  success: true,
  message: "If an account exists for that email, a password reset link has been sent"
}

export const signup = async (req, res) => {
  try {
    const { email, password } = req.body ?? {}
    if (!isValidEmail(email) || !isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid email and a password with at least 8 characters, uppercase and lowercase letters, a number, a symbol, and no more than 72 UTF-8 bytes"
      })
    }

    const normalizedEmail = normalizeEmail(email)
    const user = new User({
      email: normalizedEmail,
      password,
      verificationToken: generateVerificationToken(),
      verificationTokenExpiresAt: new Date(Date.now() + VERIFICATION_TTL_MS)
    })
    await user.save()

    try {
      await sendVerificationEmail(user.email, user.verificationToken)
    } catch (error) {
      try {
        await User.deleteOne({ _id: user._id })
      } catch (cleanupError) {
        console.error("Unable to remove account after verification email failure:", cleanupError)
        return res.status(500).json({ success: false, message: "Unable to create account" })
      }
      console.error("Unable to send verification email:", error)
      return res.status(502).json({ success: false, message: "Unable to send verification email" })
    }

    generateTokenAndSetCookie(res, user._id.toString())
    return res.status(201).json({
      success: true,
      message: "Account created. Check your email for the verification code.",
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified,
        lastLogin: user.lastLogin
      }
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: "An account with this email already exists" })
    }
    console.error("Error during signup:", error)
    return res.status(500).json({ success: false, message: "Unable to create account" })
  }
}

export const verifyEmail = async (req, res) => {
  try {
    const { code } = req.body ?? {}
    if (typeof code !== "string" || !/^\d{6}$/.test(code.trim())) {
      return res.status(400).json({ success: false, message: "A valid verification code is required" })
    }

    const user = await User.findOne({
      verificationToken: code.trim(),
      verificationTokenExpiresAt: { $gt: new Date() }
    })
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired verification code" })
    }

    user.isVerified = true
    user.verificationToken = undefined
    user.verificationTokenExpiresAt = undefined
    await user.save()

    try {
      await sendWelcomeEmail(user.email, user.name)
    } catch (error) {
      console.error("Email verified, but welcome email could not be sent:", error)
    }

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
      user: { id: user._id, email: user.email, isVerified: user.isVerified }
    })
  } catch (error) {
    console.error("Error during email verification:", error)
    return res.status(500).json({ success: false, message: "Unable to verify email" })
  }
}

export const signin = async (req, res) => {
  try {
    const { email, password } = req.body ?? {}
    if (!isValidEmail(email) || typeof password !== "string" || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" })
    }

    const user = await User.findOne({ email: normalizeEmail(email) }).select("+password")
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid credentials" })
    }

    user.lastLogin = new Date()
    await user.save()
    generateTokenAndSetCookie(res, user._id.toString())

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified,
        lastLogin: user.lastLogin
      }
    })
  } catch (error) {
    console.error("Error during login:", error)
    return res.status(500).json({ success: false, message: "Unable to log in" })
  }
}

export const forgotPassword = async (req, res) => {
  const { email } = req.body ?? {}
  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: "A valid email is required" })
  }

  try {
    const user = await User.findOne({ email: normalizeEmail(email) })
    if (!user) return res.status(200).json(genericResetResponse)

    const resetToken = crypto.randomBytes(32).toString("hex")
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex")
    user.resetPasswordExpiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS)
    await user.save()

    const clientUrl = process.env.CLIENT_URL
    if (!clientUrl) throw new Error("CLIENT_URL is missing from environment variables")
    const resetUrl = new URL(`/reset-password/${resetToken}`, clientUrl)
    if (resetUrl.protocol !== "https:" && resetUrl.protocol !== "http:") {
      throw new Error("CLIENT_URL must use HTTP or HTTPS")
    }
    await sendPasswordResetEmail(user.email, resetUrl.toString())
    return res.status(200).json(genericResetResponse)
  } catch (error) {
    console.error("Error requesting password reset:", error)
    return res.status(500).json({ success: false, message: "Unable to process password reset request" })
  }
}

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params
    const { password } = req.body ?? {}
    if (!/^[a-f0-9]{64}$/i.test(token ?? "") || !isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message: "A valid reset token and a password meeting all password requirements are required"
      })
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex")
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpiresAt: { $gt: new Date() }
    })
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired reset token" })
    }

    user.password = password
    user.resetPasswordToken = undefined
    user.resetPasswordExpiresAt = undefined
    await user.save()

    try {
      await sendPasswordResetSuccessEmail(user.email)
    } catch (error) {
      console.error("Password was reset, but confirmation email could not be sent:", error)
    }

    return res.status(200).json({ success: true, message: "Password changed successfully" })
  } catch (error) {
    console.error("Error resetting password:", error)
    return res.status(500).json({ success: false, message: "Unable to reset password" })
  }
}

export const checkAuth = (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      email: req.user.email,
      isVerified: req.user.isVerified,
      lastLogin: req.user.lastLogin
    }
  })
}

export const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/"
  })
  return res.status(200).json({ success: true, message: "Logged out successfully" })
}
