# SENTRA LAB — Sentra-Lab-DSTI

**Sistem Manajemen Aset Digital dan Risiko Keamanan Siber**

Rancangan full stack web development berbasis server virtual dummy: website simulasi menghasilkan log aktual, collector mengirim data secara berkala, dan web platform menyajikan API, basis data, serta dashboard.

Dokumen acuan: **Perancangan Aplikasi SENTRA LAB v1.0 (22 Desember 2026)** — 12 halaman.

## Anggota

1. Fardanu Fibri Alfarizi
2. Muhammad Naufal Adinata
3. Colin Madani Suprayogo

## Status Proyek

| Tahap | Aktivitas | Status |
|---|---|---|
| 1 | Persiapan lab: 3 VM, jaringan, domain `.test`, Nginx, website dummy, `/health`, TLS + CA lokal | ✅ Selesai |
| 2 | Backend & DB: schema, seed, auth, RBAC, API CRUD, audit log | ⬜ Belum |
| 3 | Integrasi data: collector Python di VM target, ingestion, retry | ⬜ Belum |
| 4 | Frontend: SPA React + Tailwind + Recharts terhubung ke API | ⬜ Belum |
| 5 | Validasi: F01, I01, I02, M01, R01, S01, S02, P01 | ⬜ Belum |

## Stack Teknologi

| Lapisan | Teknologi | Fungsi |
|---|---|---|
| Frontend | React + Tailwind CSS + Recharts | Navigasi, tabel, form, grafik |
| Backend | Node.js + Express | REST API, autentikasi, RBAC |
| Database | PostgreSQL 16 | Data relasional dan event laboratorium |
| Collector | Python | Tail log, metrics CPU/RAM, batch HTTPS |
| Scheduler | Worker Node.js / cron | HTTP health check tiap 30 detik (timeout 5 detik) |
| Infrastruktur | Ubuntu Server, Docker Compose, Nginx | Deploy, reverse proxy 443, isolasi jaringan |

## Arsitektur Singkat

- **VM-T01** — Nginx + website dummy `akademik.lab.test` & `portal.lab.test`, `/health`, JSON access log, collector Python.
- **VM-T02** — Nginx + website dummy `layanan.lab.test`, `/health`, JSON access log, collector Python.
- **VM-APP** — Nginx reverse proxy HTTPS 443 dengan CA lokal, React SPA, Express API (internal `:5000`), PostgreSQL (internal `:5432`), scheduler, Docker Compose.

Alur data: `Generator trafik → Nginx (JSON access log) → Collector Python (batch HTTPS) → REST API ingest (validasi token & dedupe) → PostgreSQL → Dashboard`.

Detail lengkap ada di [`docs/ARSITEKTUR.md`](docs/ARSITEKTUR.md).

## Struktur Repositori

```text
sentra-lab/
├── backend/            # Express API, auth, RBAC, scheduler
├── frontend/           # React + Tailwind CSS + Recharts
├── collector/          # Collector Python untuk VM-T01 & VM-T02
├── db/                 # Schema, migrasi, seed PostgreSQL
├── nginx/              # Konfigurasi reverse proxy 443 & SPA
├── deploy/             # Script deploy, systemd unit, CA lokal
├── docs/
│   ├── ARSITEKTUR.md   # Arsitektur teknis (tanpa kredensial)
│   ├── RENCANA.md      # Rencana kerja, milestone, pembagian tugas
│   └── HASIL_UJI.md    # Hasil pengujian F01–P01
├── .env.example        # Template environment (tanpa secret asli)
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Rencana dan Pengujian

- Rencana kerja & milestone: [`docs/RENCANA.md`](docs/RENCANA.md)
- Konvensi kode (atomic design + batas 1000 baris): [`docs/KONVENSI_KODE.md`](docs/KONVENSI_KODE.md)
- Kriteria dan hasil uji: [`docs/HASIL_UJI.md`](docs/HASIL_UJI.md)

## Keamanan Repositori

Repositori ini **publik**. Aturan wajib:

- **Jangan pernah commit** `.env` asli, private key (`*.key`, `*.pem`), password SSH/sudo, token agen asli, JWT secret, password database, dump/backup database, atau sertifikat private CA.
- Gunakan `.env.example` dengan placeholder; nilai asli diisi saat deploy.
- Kredensial akun demo seed hanya untuk lab dummy; jangan dipakai di lingkungan nyata.
- File dokumentasi operasional VM yang memuat kredensial disimpan **di luar repositori**.

## Alur Kontribusi

1. Buat branch dari `main`: `feat/<nama-fitur>`, `fix/<nama-bug>`, atau `docs/<topik>`.
2. Commit perubahan dengan pesan jelas.
3. Buka Pull Request, minta minimal 1 anggota lain melakukan review.
4. Merge ke `main` setelah disetujui.
5. Update issue terkait dan catat hasil pengujian di `docs/HASIL_UJI.md`.
