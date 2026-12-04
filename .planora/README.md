# Paket produk E-Imtihan At-Tauhid

Paket perencanaan produk E-Imtihan At-Tauhid yang dibuat dengan Planora Product Kit.

## Artefak

- [Kebutuhan produk](PRD/README.md)
- [UI panduan pengalaman](UI/README.md)
- [Rencana eksekusi](EXECUTION/README.md)

## Status

Versi 0.11 — Pembaruan teks narasi bawaan resmi penguatan karakter/kokurikuler pada rapor Kurikulum Merdeka (`CHG-017`) menjadi rumusan islami pesantren: *"Alhamdulillah, ananda menunjukkan semangat beribadah, shalat berjamaah, muraja’ah, menghafal Al-Qur’an, serta menjaga adab kepada guru dan teman. Semoga Allah senantiasa membimbing ananda untuk istiqamah, mencintai Al-Qur’an, dan memberkahi setiap langkahnya."*. Versi 0.10 mencakup standarisasi baku ukuran font dan tata letak KOP ICT pada dokumen cetak rapor dan kedinasan (`CHG-016`).

## Perintah agent

- `/planora-next` — implementasikan dan verifikasi tepat satu TODO yang dependensinya sudah siap.
- `/planora-change` — revisi perilaku produk dan sinkronkan paket perencanaan sebelum implementasi.
- `/feature` — implementasikan fitur dengan scope eksplisit di luar urutan Planora Next.
- `/bug` — analisis dan perbaiki defect.
- `/chore` — lakukan maintenance tanpa mengubah perilaku produk.
- `/e2e-tester <path-spec>` — jalankan spec pengujian E2E melalui browser.

## Konteks kritis

E-Imtihan At-Tauhid adalah sistem Computer-Based Assessment (CBA) modern yang dirancang khusus untuk lingkungan pesantren dan madrasah. Fokus utama adalah integritas evaluasi santri, kemudahan pembuatan bank soal oleh asatidzah, serta antarmuka pengerjaan ujian santri yang ringan dan bebas distraksi tanpa mewajibkan registrasi akun email pribadi bagi santri.
