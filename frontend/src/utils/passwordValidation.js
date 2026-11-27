export const getPasswordRequirements = (password) => {
  const value = typeof password === "string" ? password : ""

  return [
    { id: "length", label: "At least 8 characters", met: [...value].length >= 8 },
    { id: "uppercase", label: "One uppercase letter", met: /\p{Lu}/u.test(value) },
    { id: "lowercase", label: "One lowercase letter", met: /\p{Ll}/u.test(value) },
    { id: "number", label: "One number", met: /\p{N}/u.test(value) },
    { id: "symbol", label: "One symbol", met: /[^\p{L}\p{N}\s]/u.test(value) },
    {
      id: "maxBytes",
      label: "No more than 72 bytes",
      met: value.length > 0 && new TextEncoder().encode(value).length <= 72
    }
  ]
}
