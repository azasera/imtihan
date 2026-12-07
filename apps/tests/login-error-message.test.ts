import { describe, it } from "node:test"
import assert from "node:assert/strict"

const { describeLoginFailure } = (await import(
  new URL("../lib/login-error-message.ts", import.meta.url).href
)) as typeof import("../lib/login-error-message")

describe("Pesan kegagalan login", () => {
  it("mengarahkan ke SiPAKSa saat akun belum terdaftar", () => {
    const message = describeLoginFailure(false)
    assert.match(message, /belum terdaftar/i)
    assert.match(message, /SiPAKSa/i)
    assert.doesNotMatch(message, /kata sandi untuk akun ini tidak cocok/i)
  })

  it("menyebut kata sandi tidak cocok untuk akun yang ada", () => {
    const message = describeLoginFailure(true)
    assert.match(message, /kata sandi untuk akun ini tidak cocok/i)
    assert.match(message, /administrator/i)
    assert.doesNotMatch(message, /belum terdaftar/i)
  })

  it("memakai pesan umum saat keberadaan akun tidak dapat dipastikan", () => {
    const message = describeLoginFailure(null)
    assert.match(message, /email atau kata sandi tidak sesuai/i)
    assert.doesNotMatch(message, /belum terdaftar/i)
    assert.doesNotMatch(message, /kata sandi untuk akun ini tidak cocok/i)
  })
})
