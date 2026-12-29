# Rencana Kerja SENTRA LAB

Acuan: **Perancangan Aplikasi SENTRA LAB v1.0**, halaman 11 (tahapan implementasi) dan halaman 12 (skenario pengujian).

## Ringkasan Milestone

| Milestone | Fokus | Status |
|---|---|---|
| Tahap 1 — Persiapan Lab | 3 VM, host-only network, domain `.test`, Nginx, website dummy, `/health`, TLS + CA lokal, snapshot baseline | ✅ Selesai (snapshot `baseline-20261228` dibuat 28 Des 2026) |
| Tahap 2 — Backend & DB | Schema, seed, auth, RBAC, API CRUD, audit log, scheduler | Sedang berjalan (T2-01–T2-03 selesai) |
| Tahap 3 — Integrasi Data | Collector Python di T01/T02, generate request lokal, verifikasi parsing/retry/ingestion | ⬜ Belum mulai |
| Tahap 4 — Frontend | Integrasi API, dashboard, log monitoring, aset, temuan, tata kelola, risiko | ⬜ Belum mulai |
| Tahap 5 — Validasi | Uji fungsi, data, keamanan akses, integrasi antarmesin, kinerja, dokumentasi hasil | ⬜ Belum mulai |

## Prasyarat Teknis Sebelum Tahap 2

- [x] Verifikasi koneksi **VM-APP → `192.168.56.11:80` dan `192.168.56.12:80`** — tidak bisa (host-only berbeda). **Solusi (28 Des 2026):** reverse SSH health tunnel `127.0.0.1:8081` → VM-T01:80 dan `127.0.0.1:8082` → VM-T02:80, terverifikasi `GET /health` 200 untuk ketiga situs. Scheduler wajib memakai tunnel ini (dengan header `Host` sesuai aset).
- [x] Pastikan 2 anggota lain sudah menjadi collaborator repo GitHub.
- [x] Aktifkan secret scanning + push protection di GitHub (repo publik).
- [x] Siapkan `.env.example` dan strategi penyimpanan secret di luar repo.

## Tahap 0 — Konvensi & Tooling

Aturan mentor: **atomic design** untuk frontend dan **maksimal 1000 baris per file kode**. Detail ada di [`KONVENSI_KODE.md`](KONVENSI_KODE.md).

- [x] **T0-01** Dokumentasikan konvensi atomic design dan batas 1000 baris per file kode (`docs/KONVENSI_KODE.md`).
- [x] **T0-02** Buat skrip pemeriksa batas baris (`scripts/check-line-limit.js`), workflow GitHub Actions `.github/workflows/quality.yml` (gagal jika file kode > 1000 baris), dan konfigurasi `eslint.config.mjs` (`max-lines` 1000; aktif di CI saat ESLint terpasang).

## Tahap 2 — Backend & DB

### Deliverable

- `docker-compose.yml`: `db` (PostgreSQL, internal 5432), `api` (Express, internal 5000), `scheduler`, `web` (Nginx 443).
- Schema 10+ tabel: `units`, `users`, `agents`, `assets`, `asset_agents`, `log_events`, `uptime_checks`, `vulnerabilities`, `risk_assessments`, `ownership_requests`, `audit_logs`.
- Seed: 5 unit, 10 akun, 30 aset, 2 agen, temuan sintetis (`SIM-VULN-*`), password demo `password123`.
- REST API sesuai dokumen halaman 9:

| Metode / Endpoint | Fungsi | Akses |
|---|---|---|
| `POST /api/auth/login` | Autentikasi pengguna | Publik terbatas |
| `GET /api/dashboard` | Ringkasan aset dan risiko | Pengguna |
| `GET /api/assets` | Daftar aset sesuai unit/peran | Pengguna |
| `POST /api/assets` | Tambah aset | Admin |
| `PATCH /api/assets/:id` | Perbarui aset sesuai izin | Admin / PIC |
| `POST /api/ingest/logs` | Terima event dari collector | Token agen |
| `GET /api/logs` | Filter event per aset dan waktu | Pengguna |
| `GET /api/uptime` | Status dan tren health check | Pengguna |
| `POST /api/vulnerabilities` | Tambah temuan sintetis | Admin / CSIRT |
| `PATCH /api/vulnerabilities/:id` | Perbarui status penanganan | Admin / PIC |
| `GET /api/risks` | Skor dan distribusi risiko | Pengguna |
| `POST /api/ownership-requests` | Pengajuan kepemilikan | PIC |
| `PATCH /api/ownership-requests/:id` | Setujui atau tolak pengajuan | Admin |
| `GET /api/audit-logs` | Riwayat aktivitas | Admin / CSIRT |

- RBAC: `admin` (Admin/CSIRT), `pic` (PIC Unit), `viewer`; filter berdasarkan `role` dan `unit_id` di backend.
- Audit log untuk perubahan dan penolakan akses.
- Scheduler: health check tiap 30 detik, timeout 5 detik, hitung ulang risiko.
- Risiko: `R = 100 × (0.50V + 0.30K + 0.20U)`, level Rendah (0–24.99), Sedang (25–49.99), Tinggi (50–74.99), Kritis (75–100).

### Daftar Issue Awal

- [x] **T2-01** Siapkan `docker-compose.yml` (`db` + `api`, jaringan internal `172.28.0.0/24`), `.env.example`, Dockerfile backend. Layanan `scheduler` dan `web` menyusul di `T2-10`/`T2-11`.
- [x] **T2-02** Buat schema PostgreSQL (`db/schema.sql`, 11 tabel), foreign key, unique constraint `event_id`, index `asset_id`/`event_at`, timestamp UTC.
- [x] **T2-03** Buat seed (`db/seed.sql`): 5 unit, 10 user, 30 aset, 2 agen, 8 temuan sintetis, mapping `asset_agents`.
- [x] **T2-04** Implementasi login (JWT) + hash password + middleware RBAC (`admin`, `pic`, `viewer`).
- [x] **T2-05** Implementasi audit log + helper pencatatan aktivitas.
- [x] **T2-06** Implementasi API aset (GET/POST/PATCH/DELETE) dengan otorisasi unit dan histori.
- [ ] **T2-07** Implementasi `POST /api/ingest/logs`: validasi token agen, schema, ukuran batch, dedupe `event_id`, label `data_origin`.
- [ ] **T2-08** Implementasi API logs, uptime, vulnerabilities, risks (termasuk formula risiko dan level).
- [ ] **T2-09** Implementasi ownership requests (ajukan, setujui/tolak, histori).
- [ ] **T2-10** Implementasi scheduler health check 30 detik (timeout 5 detik) + hitung ulang risiko; target via health tunnel VM-APP `127.0.0.1:8081`/`8082` dengan header `Host`.
- [ ] **T2-11** Siapkan Nginx VM-APP: reverse proxy `/api/` ke `api:5000`, root SPA, HTTPS 443.

## Tahap 3 — Collector Python

- [ ] **T3-01** Collector: tail JSON log Nginx (`akademik`, `portal`, `layanan`), checkpoint offset, tangani rotasi file.
- [ ] **T3-02** Metrik OS CPU/RAM + hostname tiap 60 detik.
- [ ] **T3-03** Batching: kirim tiap 10 detik atau maksimal 100 event; retry dengan backoff; HTTPS ke API; token agen.
- [ ] **T3-04** Dedupe `event_id` di sisi collector/backend; state hanya disimpan setelah batch sukses.
- [ ] **T3-05** Deploy collector + systemd unit + env file di VM-T01 dan VM-T02; verifikasi ingestion dan retry.

## Tahap 4 — Frontend

- [ ] **T4-00** Setup struktur atomic design (`atoms/`, `molecules/`, `organisms/`, `templates/`, `pages/`, `hooks/`, `services/`, `utils/`) sesuai `docs/KONVENSI_KODE.md`.
- [ ] **T4-01** Setup React + Tailwind CSS + Recharts, layout, routing, halaman login, penanganan token.
- [ ] **T4-02** Dashboard: ringkasan aset, status layanan, distribusi risiko, trafik HTTP per jam.
- [ ] **T4-03** Aset Digital: daftar, filter, detail profil aset, CRUD sesuai role, histori.
- [ ] **T4-04** Log & Uptime: filter rentang waktu/aset, log terstruktur, status online/offline, latency.
- [ ] **T4-05** Kerentanan: filter severity/status/unit, penugasan PIC, bukti remediasi, verifikasi penutupan.
- [ ] **T4-06** Risiko: skor per aset, distribusi, level, prioritas tindak lanjut.
- [ ] **T4-07** Tata Kelola: form klaim/pelepasan, alasan, persetujuan/tolak, histori keputusan.
- [ ] **T4-08** Pengguna & Audit Log: manajemen pengguna, riwayat aktivitas.
- [ ] **T4-09** Tampilkan label asal data (`OBSERVED_LAB`, `SYNTHETIC`, `DERIVED_LAB`) pada data terkait.

## Tahap 5 — Validasi

- [ ] **F01** CRUD aset dummy + histori audit konsisten.
- [ ] **I01** 100 request HTTP bertanda ID uji → 100 event tercatat, `event_id` unik.
- [ ] **I02** Putus koneksi API sementara → batch tertahan lalu terkirim, tanpa duplikasi.
- [ ] **M01** Hentikan lalu pulihkan layanan dummy → transisi offline/online terdeteksi ≤ 60 detik.
- [ ] **R01** Ubah temuan/criticality → skor risiko sesuai formula dan level.
- [ ] **S01** PIC membuka aset unit lain → backend menolak + tercatat audit penolakan.
- [ ] **S02** Payload ingest tanpa token valid → ditolak, tidak ada event tersimpan.
- [ ] **P01** Load test 10/25/50 pengguna virtual selama 5 menit per tingkat; ukur p50/p95, throughput, error rate, CPU/RAM (target awal p95 baca ≤ 500 ms, error < 1%).
- [ ] **T5-01** Dokumentasikan hasil pengukuran di `docs/HASIL_UJI.md`.
- [ ] **T5-02** Buat snapshot baseline VM dan catatan cara menjalankan ulang sistem dari konfigurasi deployment.

## Luaran Proyek (sesuai dokumen)

1. Repository sumber frontend, backend, collector, konfigurasi deployment, migrasi database, dan seed data.
2. Dashboard yang menerima log aktual dari VM dummy, bersama skenario sintetis yang diberi label.
3. Dokumentasi arsitektur, skenario uji, hasil pengukuran, dan panduan pengoperasian laboratorium.

## Timeline

Periode: **28 Desember 2026 – 22 Januari 2027** (19 hari kerja efektif; libur 1 Januari).
Target internal: **Jumat, 15 Januari 2027**. Sisa 18–22 Januari dipakai untuk buffer, dokumentasi, dan persiapan demo.

### Milestone dan Tanggal

| Milestone | Tanggal | Kriteria selesai |
|---|---|---|
| M1 — Fondasi | Kamis, 31 Des 2026 | Kontrak API disepakati (29 Des); `docker compose up` (DB + API); schema + seed masuk; login API + halaman login terhubung; CI line-check aktif |
| M2 — Fitur inti & integrasi | Jumat, 8 Jan 2027 | Request ke website dummy tercatat di PostgreSQL lewat collector; Dashboard, Aset, Log, Kerentanan terhubung API; stack berjalan lewat HTTPS di VM-APP |
| M3 — Modul sisa & validasi | Jumat, 15 Jan 2027 | Semua modul MVP selesai; F01, I01, I02, M01, R01, S01, S02 lulus; P01 terukur; snapshot baseline dibuat |
| M4 — Penutupan | Jumat, 22 Jan 2027 | Bugfix + retest; dokumentasi final; repo bersih; demo dan laporan siap; deadline KP |

### Rencana per Minggu

| Minggu | Tanggal | Naufal — Backend & Keamanan API | Colin — Frontend & Integrasi | Fardanu — Database, Infrastruktur & Collector |
|---|---|---|---|---|
| 1 | 28–31 Des 2026 | Kontrak API + format error/pagination; login JWT + hash password + RBAC; helper audit log; CRUD aset dasar (`T2-04`–`T2-06`) | Setup React + Tailwind + Recharts; struktur atomic design (`T4-00`, `T4-01`); layout + halaman login; dashboard skeleton dengan data mock | CI line-check + ESLint (`T0-02`); `docker-compose.yml` + `.env.example`; schema + seed (`T2-01`–`T2-03`); siapkan Nginx `/api` |
| 2 | 4–8 Jan 2027 | Ingest log (token agen, dedupe `event_id`), API logs, uptime, kerentanan, risiko + formula/level, ownership, audit logs (`T2-07`–`T2-09`) | Halaman Dashboard, Aset Digital, Log & Uptime, Kerentanan terhubung API nyata; komponen atomic; label asal data (`T4-02`–`T4-05`, `T4-09`) | Deploy full stack di VM-APP; Nginx 443 SPA + `/api/` (`T2-10`, `T2-11`); scheduler 30 detik via health tunnel `127.0.0.1:8081/8082`; collector Python + systemd di T01/T02 (`T3-01`–`T3-05`) |
| 3 | 11–15 Jan 2027 | Selesaikan API governance, pengguna, audit; uji S01, S02, R01; bugfix backend; bantu F01 | Halaman Risiko, Tata Kelola, Pengguna, Audit Log; pembatasan menu per role; loading/error/empty state; F01 lewat UI (`T4-06`–`T4-08`) | Uji I01, I02, M01; load test P01 (10/25/50 VU × 5 menit); catat hasil di `docs/HASIL_UJI.md`; snapshot baseline (`T5-02`) |
| 4 | 18–22 Jan 2027 | Bugfix + retest backend; review keamanan akhir | Bugfix + retest UI; finalisasi tampilan | Finalisasi deploy + verifikasi checklist VM; dokumentasi final; rapikan repo dan issue |

### Agenda Penutupan (18–22 Jan 2027)

| Tanggal | Kegiatan |
|---|---|
| 18–19 Jan | Perbaiki bug hasil uji + retest |
| 20 Jan | Finalisasi dokumentasi (`README`, `ARSITEKTUR`, `RENCANA`, `HASIL_UJI`, panduan deploy); rapikan issue GitHub; cek tidak ada secret di repo |
| 21 Jan | Latihan demo + slide presentasi; *code freeze* kecuali bug kritis |
| 22 Jan | Deadline KP — submit laporan/demo |

### PIC Pengujian

| Skenario | PIC utama |
|---|---|
| F01 (API/CRUD), R01, S01, S02 | Naufal |
| I01, I02, M01, P01 | Fardanu |
| F01 (UI), P01 (respons halaman) | Colin |

### Ritual Tim

- Standup harian 15 menit: selesai kemarin, rencana hari ini, blocker.
- Satu issue = satu PR; review minimal 1 anggota lain sebelum merge.
- Demo internal setiap Jumat (8, 15, dan 22 Januari).
- Update `docs/HASIL_UJI.md` segera setelah pengujian dijalankan.

## Pembagian Peran

| Anggota | Peran | Kepemilikan utama | Folder / issue utama |
|---|---|---|---|
| Naufal | Backend & Keamanan API | Express, auth/RBAC, validasi, audit log, endpoint REST, ingest, test keamanan API | `backend/`, `T2-04`–`T2-09` |
| Colin | Frontend & Integrasi | React + Tailwind + Recharts, atomic design, halaman, hooks/services, label asal data | `frontend/`, `T4-00`–`T4-09` |
| Fardanu | Database, Infrastruktur & Collector (+ koordinator repo) | Schema + seed, Docker Compose, Nginx VM-APP, scheduler, collector Python T01/T02, systemd, CI line-check, load test, snapshot, dokumentasi operasional | `db/`, `collector/`, `deploy/`, `nginx/`, `docker-compose.yml`, `.github/`, `T0-02`, `T2-01`–`T2-03`, `T2-10`, `T2-11`, `T3-01`–`T3-05`, `T5-02` |

Catatan:

- Pemilik utama bukan satu-satunya yang boleh menyentuh folder; semua anggota harus bisa menjalankan stack.
- Kontrak API disepakati Naufal + Colin dan dicatat di `docs/ARSITEKTUR.md` sebelum frontend terhubung.
- PR yang menyentuh auth/RBAC/ingest wajib direview Naufal; migrasi/seed direview Fardanu; setiap PR minimal 1 reviewer.
- Fardanu sebagai pemilik repo menjadi penghubung mentor dan pengelola milestone/issue GitHub.

## Alur Kerja Git

- Branch: `feat/<fitur>`, `fix/<bug>`, `docs/<topik>`.
- Satu issue = minimal satu commit/PR; sebutkan ID issue di deskripsi PR.
- Review minimal 1 anggota sebelum merge ke `main`.
- Jangan push `.env`, key, token, atau password (lihat README bagian Keamanan).
