# Hasil Pengujian SENTRA LAB

Acuan: **Perancangan Aplikasi SENTRA LAB v1.0**, halaman 12 — Skenario pengujian dan kriteria penerimaan.

> Status awal: seluruh pengujian **belum dijalankan** karena aplikasi (Tahap 2–4) belum dibangun. Isi kolom hasil setelah pengujian dilakukan.

## Tabel Hasil

| ID | Skenario | Kriteria penerimaan | Status | Hasil / Angka | Tanggal | Penguji |
|---|---|---|---|---|---|---|
| F01 | CRUD: tambah, edit, hapus aset dummy | Data dan histori audit konsisten | ⬜ Belum | — | — | — |
| I01 | Ingestion: buat 100 request HTTP lokal bertanda ID uji | 100 event berlabel ID uji tercatat; `event_id` unik | ⬜ Belum | — | — | — |
| I02 | Gangguan API: putus koneksi collector sementara | Batch tertahan lalu terkirim; tidak ada duplikasi | ⬜ Belum | — | — | — |
| M01 | Uptime: hentikan layanan dummy, lalu pulihkan | Transisi offline/online terdeteksi dalam 60 detik (2 interval check) | ⬜ Belum | — | — | — |
| R01 | Risiko: ubah temuan/criticality dan hitung ulang | Skor sesuai formula dan level risiko | ⬜ Belum | — | — | — |
| S01 | Otorisasi: PIC membuka aset milik unit lain | Akses ditolak backend; tercatat audit penolakan | ⬜ Belum | — | — | — |
| S02 | Token agen: kirim payload tanpa token valid | API menolak tanpa menyimpan event | ⬜ Belum | — | — | — |
| P01 | Load test: 10, 25, 50 pengguna virtual selama 5 menit per tingkat | Ukur p50/p95 latency, throughput, error rate, CPU/RAM. Target awal p95 baca ≤ 500 ms dan error < 1% | ⬜ Belum | — | — | — |

Keterangan status: ⬜ Belum diuji · 🟡 Sedang diuji · ✅ Lulus · ❌ Gagal

## Detail Pencatatan

### F01 — CRUD Aset
- Langkah: login admin → tambah aset dummy → edit → hapus.
- Bukti: respons API, isi tabel `assets`, baris `audit_logs` terkait.
- Hasil: _(isi setelah uji)_

### I01 — Ingestion 100 Request
- Langkah: kirim 100 request dengan header `X-Test-Id: I01-...` ke website dummy, tunggu collector mengirim batch.
- Bukti: jumlah event dengan label ID uji = 100, tidak ada duplikat `event_id`.
- Hasil: _(isi setelah uji)_

### I02 — Gangguan API
- Langkah: hentikan API sementara, kirim request, nyalakan API kembali.
- Bukti: batch tertahan, terkirim setelah API pulih, jumlah event sesuai tanpa duplikasi.
- Hasil: _(isi setelah uji)_

### M01 — Uptime
- Langkah: hentikan layanan dummy (mis. Nginx target), tunggu scheduler, lalu pulihkan.
- Bukti: `uptime_checks` menunjukkan transisi `online → offline → online` dalam ≤ 60 detik.
- Hasil: _(isi setelah uji)_

### R01 — Risiko
- Langkah: ubah status temuan/criticality, hitung ulang risiko.
- Bukti: `risk_score` sesuai `100 × (0.50V + 0.30K + 0.20U)` dan level sesuai rentang.
- Hasil: _(isi setelah uji)_

### S01 — Otorisasi
- Langkah: login PIC unit A, akses aset unit B.
- Bukti: HTTP 403 dari backend, baris audit penolakan tercatat.
- Hasil: _(isi setelah uji)_

### S02 — Token Agen
- Langkah: `POST /api/ingest/logs` tanpa token / token salah.
- Bukti: ditolak (401/400), jumlah event tidak bertambah.
- Hasil: _(isi setelah uji)_

### P01 — Load Test
- Tingkat: 10, 25, 50 pengguna virtual; durasi 5 menit per tingkat.
- Metrik: p50, p95 latency, throughput, error rate, CPU/RAM.
- Target awal: p95 baca ≤ 500 ms, error rate < 1%.
- Hasil: _(isi setelah uji)_

## Kumpulan Perintah Uji (diisi setelah aplikasi tersedia)

> Bagian ini diisi dengan perintah/perkakas aktual (curl, skrip load test, query SQL) setelah Tahap 2–4 selesai, agar pengujian dapat diulang.
