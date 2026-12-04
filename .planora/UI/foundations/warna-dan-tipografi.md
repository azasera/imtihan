# Fondasi warna, tipografi, dan tata letak

## Palet Warna

- **Primary**: `oklch(0.511 0.096 186.391)` (Deep Teal / Pine Green) — digunakan untuk tombol utama, indikator aktif, dan aksen brand.
- **Primary Foreground**: `oklch(0.984 0.014 180.72)` (Putih sejuk).
- **Secondary**: `oklch(0.967 0.001 286.375)` (Abu-abu lembut untuk latar kartu sekunder).
- **Destructive**: `oklch(0.577 0.245 27.325)` (Merah peringatan untuk tombol batalkan atau keluar ujian).
- **Border / Divider**: Garis pembatas tipis yang tegas dan tidak mengganggu fokus baca.

## Tipografi

- Font Heading: `var(--font-heading)` (JetBrains Mono)
- Font Utama (Body): `var(--font-sans)` (Inter)
- Font Monospace (Timer & Token): `var(--font-mono)` (Geist Mono)

## Standar Tipografi Dokumen Cetak Resmi (KOP ICT)

Untuk dokumen cetak kedinasan dan lembar cetak rapor resmi Pesantren Islamic Centre At-Tauhid:

| Urutan | Identitas KOP | Ukuran Font | Format / Gaya |
| :---: | :--- | :---: | :---: |
| 1 | `PONDOK PESANTREN` | 15 pt (20 px) | Bold |
| 2 | `ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG` | 15 pt (20 px) | Bold |
| 3 | Nama unit lembaga (`SDITA`/`SMPITA`/`SMAITA`/`MTA`) | 12 pt (16 px) | Bold |
| 4 | NPSN (khusus unit sekolah) | 10 pt (13.3 px) | Regular |
| 5 | Alamat lengkap | 9 pt (12 px) | Italic |

### Aturan Teknis Tata Letak KOP ICT
- **Posisi tulisan**: Rata tengah (*center*)
- **Jarak antarbaris (*line-height*)**: 1,0–1,15
- **Warna tulisan**: Hitam pekat (`#000000`)
- **Warna kertas**: Putih bersih (`#ffffff`)
- **Garis bawah KOP**: Garis ganda atau satu garis tebal kedinasan
- **Ketebalan garis**: 1–1,5 pt
- **Jarak garis dari alamat**: 3–5 mm

## Tata Letak & Spasi

- Grid sistem 12 kolom untuk dashboard manajemen pengajar.
- Layout terfokus 1 kolom dengan sidebar nomor soal untuk ruang ujian santri.
- Halaman monitoring pengajar memakai tabel penuh pada desktop dan kartu per peserta pada tablet agar satu layar tetap terbaca tanpa horizontal scroll.
