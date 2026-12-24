# 0001: Method dan opsi layanan lanjutan ikut dibuat

- **Tanggal:** 2026-12-24
- **Status:** Diterima

## Konteks

`@types/google-apps-script` menulis opsi method sebagai `Record<string, any>`. Paket ini hanya berisi skema, sehingga plugin OpenIDEA harus mengambil opsinya sendiri. Pengguna ingin semuanya berasal dari paket ini.

## Keputusan

1. Setiap API punya `Service` dengan `…Collection` berisi method, dan `…Options` berisi parameter opsional tiap method. Semuanya dibuat dari dokumen discovery.
2. Bentuk method mengikuti Apps Script: `resource`, parameter wajib, `mediaData`, `optionalArgs`; `delete` menjadi `remove`. Calendar juga menerima `headers`.
3. API bertambah dari 2 menjadi 19: semua yang opsinya dipakai plugin.

## Alternatif yang ditolak

- Mendeklarasikan variabel global (`Drive`, `Sheets`): bertabrakan dengan `@types/google-apps-script`.

## Dampak SemVer

Hanya menambah: MINOR, 0.3.0. Parameter wajib baru dari Google akan terbaca sebagai perubahan tipe method, sehingga masuk ke pull request.
