/**
 * Pesan kegagalan login yang membedakan akun belum terdaftar dari kata sandi
 * salah. `null` dipakai ketika keberadaan akun tidak dapat dipastikan (misalnya
 * pemeriksaan server gagal), sehingga pesan tetap umum.
 */
export function describeLoginFailure(accountExists: boolean | null): string {
  if (accountExists === false) {
    return "Akun dengan email ini belum terdaftar di E-Imtihan. Masuk lewat SiPAKSa terlebih dahulu, atau minta administrator membuatkan akun untuk Anda."
  }

  if (accountExists === true) {
    return "Kata sandi untuk akun ini tidak cocok. Periksa kembali, atau minta administrator mengatur ulang kata sandi Anda."
  }

  return "Email atau kata sandi tidak sesuai. Periksa kembali atau minta administrator mengatur ulang kata sandi Anda."
}
