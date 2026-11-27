export const normalizeEmail = (email) => email.trim().toLowerCase()

export const isValidEmail = (email) =>
  typeof email === "string" &&
  email.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

export const isValidPassword = (password) =>
  typeof password === "string" &&
  [...password].length >= 8 &&
  Buffer.byteLength(password, "utf8") <= 72 &&
  /\p{Lu}/u.test(password) &&
  /\p{Ll}/u.test(password) &&
  /\p{N}/u.test(password) &&
  /[^\p{L}\p{N}\s]/u.test(password)
