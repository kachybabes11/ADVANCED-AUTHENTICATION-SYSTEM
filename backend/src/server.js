import dns from "node:dns"
import express from "express"
import cookieParser from "cookie-parser"
import "dotenv/config"
import mongoose from "mongoose"
import { connectDB } from "./lib/db.js"
import authRoutes from "./routes/auth.route.js"

dns.setServers(["8.8.8.8", "1.1.1.1"])

const app = express()
const PORT = Number(process.env.PORT || 7000)

app.use(cookieParser())
app.use(express.json({ limit: "10kb" }))

app.use("/api/auth", authRoutes)
app.use((req, res) => {
  return res.status(404).json({ success: false, message: "Not found" })
})
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  console.error("Unhandled request error:", error)
  const status = error?.type === "entity.too.large" ? 413 : 500
  return res.status(status).json({
    success: false,
    message: status === 413 ? "Request body is too large" : "Internal server error"
  })
})

export const startServer = async () => {
    if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
      throw new Error("JWT_SECRET must be set to at least 32 bytes")
    }
    await connectDB()
    const server = app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`)
    })
    const shutdown = (signal) => {
      console.log(`${signal} received; closing server`)
      server.close(async (error) => {
        if (error) {
          console.error("Error closing HTTP server:", error)
          process.exitCode = 1
        }
        await mongoose.disconnect()
      })
    }
    process.once("SIGINT", () => shutdown("SIGINT"))
    process.once("SIGTERM", () => shutdown("SIGTERM"))
    return server
}

startServer().catch((error) => {
  console.error("Unable to start server:", error)
  process.exitCode = 1
})