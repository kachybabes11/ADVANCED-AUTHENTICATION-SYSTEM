import test from "node:test"
import assert from "node:assert/strict"
import { isValidEmail, isValidPassword, normalizeEmail } from "../src/utils/authValidation.js"

test("email validation accepts and normalizes a standard address", () => {
  assert.equal(isValidEmail("  User@example.com "), true)
  assert.equal(normalizeEmail("  User@example.com "), "user@example.com")
})

test("email validation rejects malformed and oversized addresses", () => {
  assert.equal(isValidEmail("not-an-email"), false)
  assert.equal(isValidEmail(`${"a".repeat(250)}@example.com`), false)
})

test("password validation enforces length, character classes, and bcrypt's UTF-8 byte limit", () => {
  assert.equal(isValidPassword("StrongPass1!"), true)
  assert.equal(isValidPassword("weakpass1!"), false)
  assert.equal(isValidPassword("StrongPass!"), false)
  assert.equal(isValidPassword("StrongPass1" + "é".repeat(31)), false)
})
