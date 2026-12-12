# E2E: Total Leger Nilai Tanpa Angka Koma Panjang

- Work item: bug perbaikan tampilan total leger nilai rapor
- Status: Pending
- Recommendation: Recommended
- Expected behavior source: laporan pengguna (screenshot kolom Total menampilkan
  `121.80000000000001` dan `117.1999999999999`) serta helper `roundScoreTotal`
  di `apps/lib/rapor-utils.ts`.

## Defect

Kolom **Total** pada tab Leger Nilai menjumlahkan nilai mapel berdesimal tanpa
pembulatan, sehingga artefak floating point tampil (mis. `121.80000000000001`).
Perbaikan membulatkan total ke dua desimal di backend, tabel halaman, dan ekspor
Excel.

## Recommendation

Recommended. Akar masalah dan pembulatan sudah dicakup unit test, tetapi
penerimaan akhir berupa tampilan tabel di browser sehingga perlu konfirmasi
visual pada data nyata.

## Environment

- Aplikasi: E-Imtihan (Next.js + Convex), data rapor produksi atau salinan lokal.
- Akun: guru/administrator yang bisa membuka menu Rapor dan memilih kelas.

## Prerequisites

- Minimal satu kelas dengan santri yang memiliki nilai mapel berdesimal
  (contoh pemicu: dua nilai `88.7` dan `33.1` menghasilkan `121.80000000000001`).

## Scenarios

1. Buka menu Rapor, pilih kelas dan periode yang punya nilai berdesimal.
2. Buka tab **Leger Nilai**, pilih filter **Leger Diniyah**.
   - Ekspektasi: kolom Total hanya menampilkan maksimal dua desimal
     (mis. `121.8`), tidak ada deret angka koma panjang.
3. Pilih filter **Leger Umum**, lalu **Semua Mapel**.
   - Ekspektasi: total di kedua filter juga bulat rapi; Rerata dan Rank tetap
     konsisten (tidak berubah urutan).
4. Klik **Ekspor Leger Excel**, buka file hasil unduhan.
   - Ekspektasi: kolom Total di Excel bernilai sama dengan tabel browser,
     tidak mengandung artefak floating point.
5. Regresi: simpan satu nilai mapel lalu kembuka tab Leger Nilai.
   - Ekspektasi: total ter-update dan tetap bulat.

## Evidence

- (kosong, diisi saat eksekusi `/e2e-tester`)
