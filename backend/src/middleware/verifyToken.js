import jwt from "jsonwebtoken"
import { User } from "../models/user.model.js"

export const verifyToken = async (req, res, next) => {
  const token = req.cookies?.token
  if (!token) {
    return res.status(401).json({ success: false, message: "Unauthorized" })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    if (typeof payload !== "object" || typeof payload.userId !== "string") {
      return res.status(401).json({ success: false, message: "Unauthorized" })
    }

    const user = await User.findById(payload.userId)
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" })

    req.user = user
    return next()
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ success: false, message: "Unauthorized" })
    }
    return next(error)
  }
}