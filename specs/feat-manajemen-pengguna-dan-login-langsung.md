# Manajemen Pengguna, Peran Administrator, dan Login Langsung

## Masalah & Perilaku yang Diinginkan

- **Masalah**: E-Imtihan hanya bisa dimasuki lewat SiPAKSa (SSO). Akun email/kata sandi memang
  aktif di backend, tetapi tidak ada akun yang dibuat manual dan tidak ada antarmuka untuk
  mengelolanya. Pengguna yang mencoba masuk lewat tautan E-Imtihan tidak memiliki kredensial.
- **Perilaku yang diinginkan**:
  - Administrator dapat membuat akun pengajar dengan kata sandi awal di halaman
    **Manajemen Pengguna** (`/pengguna`).
  - Pengajar dapat masuk langsung di halaman login E-Imtihan memakai email dan kata sandi.
  - Peran `admin` dan `guru` disimpan di aplikasi; hanya `admin` yang dapat mengelola pengguna.
  - Jalur SiPAKSa tetap berfungsi dan akun SSO lama otomatis berperan `guru`.

## Ruang Lingkup

### Termasuk

- Tabel `appUsers` (email, nama, peran, id akun Better Auth, audit ringkas) dengan indeks
  `by_email` dan `by_role`.
- Modul Convex `users/public` (kueri `getCurrentUser`, `listUsers`; mutasi `claimFirstAdmin`,
  `createUser`, `setUserRole`, `resetUserPassword`, `deleteUser`).
- Gerbang `requireAdmin` di sisi server dan `ADMIN_EMAILS` sebagai jalur darurat.
- Halaman `/pengguna` beserta dialog tambah pengguna, ubah peran, atur ulang kata sandi, dan
  hapus pengguna, termasuk klaim administrator pertama.
- Menu sidebar **Manajemen Pengguna** yang hanya tampil untuk administrator.
- Login lokal sebagai jalur utama, SiPAKSa sebagai alternatif di bawahnya.

### Tidak termasuk

- Pendaftaran mandiri pengajar (halaman `/signup` tetap menjelaskan bahwa akun dibuat oleh
  administrator atau lewat SiPAKSa).
- Penghapusan akun SiPAKSa di sistem sumber; penghapusan hanya pada E-Imtihan.
- Perubahan pada token, sesi ujian santri, dan modul asesmen.

## Bukti Awal

- `npx convex env get EMAIL_PASSWORD_AUTH_ENABLED` pada deployment mengembalikan `true`, sehingga
  login email/kata sandi sudah didukung backend tetapi tidak ada akun yang dikelola.
- Riwayat perubahan menunjukkan autentikasi SiPAKSa dan penguncian akses pada
  `specs/feat-sipaksa-sso-and-auth-lockdown.md`, tanpa modul manajemen pengguna.

## Berkas Utama

- `apps/convex/lib/roles.ts` — logika peran dan validasi bersama (backend, UI, tes).
- `apps/convex/schema.ts` — tabel `appUsers`.
- `apps/convex/convex.config.ts` — deklarasi `ADMIN_EMAILS`.
- `apps/convex/model/auth.ts` — `requireAuthenticatedUser`, `requireAdmin`, `getCallerRole`.
- `apps/convex/users/private/helpers.ts` — konteks Better Auth, upsert peran, cek admin lain.
- `apps/convex/users/public/queries.ts`, `apps/convex/users/public/mutations.ts`.
- `apps/app/(main)/pengguna/page.tsx` dan `UserManagementView.tsx`.
- `apps/components/app-sidebar.tsx`, `apps/components/nav-main.tsx`.
- `apps/app/login/page.tsx`, `apps/components/auth-form.tsx`, `apps/app/signup/page.tsx`.
- `apps/.env.sample` — dokumentasi `ADMIN_EMAILS`.

## Urutan Implementasi

1. Logika peran murni + tabel `appUsers` + deklarasi env.
2. Gerbang `requireAdmin` dan helper Better Auth.
3. Mutasi pengguna (buat, ubah peran, atur ulang kata sandi, hapus, klaim admin pertama).
4. Halaman dan dialog Manajemen Pengguna.
5. Menu sidebar khusus admin dan penonjolan login lokal.
6. Unit test, tes kebijakan autentikasi publik, dan pemeriksaan typecheck/lint.

## Kriteria Penerimaan

- Tamu yang membuka `/pengguna` dialihkan ke `/login`.
- Pengguna `guru` melihat kartu "Area khusus administrator" dan tidak dapat membaca daftar akun.
- Saat belum ada administrator, pengguna pertama dapat mengklaim peran admin; setelah ada satu
  admin, klaim ditolak.
- Administrator dapat membuat akun baru dan pengguna tersebut berhasil masuk lewat
  `/login` dengan email dan kata sandi awal.
- Administrator dapat mengubah peran, mengatur ulang kata sandi (sesi lama dikeluarkan), dan
  menghapus pengguna.
- Administrator tidak dapat menghapus dirinya sendiri, menghapus administrator terakhir, atau
  menurunkan administrator yang dikunci `ADMIN_EMAILS`.
- Akun SiPAKSa tanpa baris `appUsers` tetap berperan `guru` dan tidak kehilangan akses.
- Tidak ada kode teknis internal atau emoji pada teks antarmuka.

## Risiko, Keamanan, dan Kompatibilitas

- **Eskalasi peran**: klaim admin hanya diizinkan ketika belum ada admin sama sekali; peran
  selalu dibaca server dari `appUsers`/`ADMIN_EMAILS`, bukan dari argumen klien.
- **Regresi SSO**: akun SSO tetap dibuat otomatis oleh alur yang ada; modul pengguna hanya
  menambah baris peran ketika admin mengubah peran atau membuat akun.
- **Penghapusan akun SSO**: akun dapat terbentuk kembali saat pengguna masuk lewat SiPAKSa;
  hal ini dijelaskan di dialog hapus.
- **Migrasi**: hanya penambahan tabel dan indeks baru; tidak ada perubahan dokumen lama.
- **Deployment**: fungsi Convex harus disinkronkan ke deployment yang dikonfigurasi. Penyinkronan
  terakhir diblokir karena menargetkan deployment production tanpa persetujuan eksplisit.

## Validasi

- `npm run typecheck` — lulus.
- `npx eslint <berkas yang diubah>` — lulus tanpa temuan.
- `npm test` — 629 tes lulus, termasuk `user-roles.test.ts`, `user-management.test.ts`, dan
  `convex-public-authz.test.ts`.
- `npx convex dev --once` — berhasil setelah pengguna memberi izin eksplisit; deployment
  `azali:e-imtihan-at-tauhid:production` melaporkan "Convex functions ready".
- `npx convex run users/public/queries:getCurrentUser` — berjalan tanpa error (null untuk
  pemanggil tanpa identitas).
- `npx convex run users/public/queries:listUsers` — ditolak dengan pesan
  "Akses ditolak: Anda harus login untuk melakukan tindakan ini.", membuktikan fungsi terpasang
  dan gerbang autentikasi aktif di deployment.

## Dokumentasi

- `apps/.env.sample` menjelaskan `ADMIN_EMAILS` sebagai daftar administrator darurat.
- Handoff E2E tersedia di `specs/e2e/manajemen-pengguna-admin.md`.
