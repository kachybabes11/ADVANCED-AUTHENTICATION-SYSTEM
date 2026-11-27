import test from "node:test"
import assert from "node:assert/strict"
import { getPasswordRequirements } from "../src/utils/passwordValidation.js"

test("password requirements update as each rule is satisfied", () => {
  const checks = getPasswordRequirements("StrongPass1!")

  assert.equal(checks.every((check) => check.met), true)
  assert.equal(getPasswordRequirements("strongpass1!").find((check) => check.id === "uppercase").met, false)
  assert.equal(getPasswordRequirements("StrongPass!").find((check) => check.id === "number").met, false)
  assert.equal(getPasswordRequirements("StrongPass1").find((check) => check.id === "symbol").met, false)
})

test("password requirements count characters and enforce the UTF-8 byte limit", () => {
  assert.equal(getPasswordRequirements("Aa1!bcde").find((check) => check.id === "length").met, true)
  assert.equal(getPasswordRequirements("Aa1!abc").find((check) => check.id === "length").met, false)
  assert.equal(getPasswordRequirements(`Aa1!${"x".repeat(69)}`).find((check) => check.id === "maxBytes").met, false)
})
