# Arsitektur SENTRA LAB

Dokumen ini adalah versi publik/bersih dari arsitektur lingkungan. Kredensial, password, private key, dan detail akses SSH **tidak** disimpan di repo ini; dokumen operasional yang memuat hal tersebut disimpan terpisah di luar repositori.

## 1. Topologi Virtual Machine

Tiga VM dummy dalam jaringan privat laboratorium. IP berikut adalah alamat privat lab (bukan alamat produksi).

| VM | Alamat lab | Alamat host-only | Peran | vCPU | RAM | Disk |
|---|---|---|---|---|---|---|
| VM-T01 | NAT `10.0.2.15` | `192.168.56.11` | Nginx + website dummy akademik & portal, `/health`, collector Python | 2 | 2 GB | 20 GB |
| VM-T02 | NAT `10.0.2.15` | `192.168.56.12` | Nginx + website dummy layanan, `/health`, collector Python | 1 | 2 GB | 20 GB |
| VM-APP | `10.69.15.121` | `192.168.56.10` | Nginx reverse proxy 443, React SPA, Express API internal 5000, PostgreSQL internal 5432, scheduler, Docker Compose | 4 | 8 GB | 80 GB |

Catatan implementasi:

- VM-T01 dan VM-T02 berjalan di VirtualBox host lab dengan jaringan host-only `192.168.56.0/24`.
- Catatan implementasi lab (28 Des 2026): VM-T01 dijalankan dengan **1 vCPU** (bukan 2) dan VM-T01/T02 memakai `clocksource=kvm-clock tsc=unstable` karena host VirtualBox jatuh ke mode NEM (software) akibat Hyper-V/VBS aktif. Spesifikasi 2 vCPU di tabel tetap menjadi target desain; kembalikan setelah AMD-V aktif di host.
- VM-APP berada di lingkungan terpisah dan diakses lewat alamat lab `10.69.15.121`. VM target mengakses VM-APP lewat alamat tersebut (sudah terverifikasi untuk HTTPS `/healthz`).
- VM-APP tidak dapat menjangkau IP host-only `192.168.56.11/12`. Health check scheduler ke VM target memakai reverse SSH tunnel: `127.0.0.1:8081` → `VM-T01:80` (header `Host: akademik.lab.test` atau `portal.lab.test`) dan `127.0.0.1:8082` → `VM-T02:80` (header `Host: layanan.lab.test`). Port 8081/8082 di VM-APP hanya diizinkan dari jaringan Docker (`172.16.0.0/12`).
- Domain `.test` tidak menggunakan DNS publik, melainkan pemetaan `/etc/hosts`:
  - `akademik.lab.test` → `192.168.56.11`
  - `portal.lab.test` → `192.168.56.11`
  - `layanan.lab.test` → `192.168.56.12`
  - `sentra.lab.test` → `10.69.15.121` (di VM target) / `192.168.56.10` (di VM-APP)

## 2. Diagram Komponen

```text
                        +-------------------------------------------------+
                        |                    VM-APP                       |
                        |                                                 |
  Browser pengguna ----HTTPS 443---> Nginx reverse proxy                  |
                        |              |-- /            -> React SPA     |
                        |              |-- /api/       -> Express :5000  |
                        |              |-- /healthz    -> 200 JSON      |
                        |              |                                  |
                        |         Express API :5000 (internal)            |
                        |              |-- auth/RBAC                       |
                        |              |-- assets/logs/uptime/vulns/risks  |
                        |              |-- /api/ingest/logs (token agen)   |
                        |              |                                  |
                        |         PostgreSQL :5432 (internal)             |
                        |                                                 |
                        |         Scheduler (health check 30 dtk)         |
                        +--------^--------------------------^-------------+
                                 |                          |
                         HTTPS batch log         health check HTTP (tunnel 8081/8082)
                                 |                          |
                 +---------------+--------+     +-----------+-------------+
                 |        VM-T01          |     |          VM-T02         |
                 |  Nginx :80             |     |  Nginx :80              |
                 |  akademik.lab.test     |     |  layanan.lab.test       |
                 |  portal.lab.test       |     |   /health               |
                 |  /health               |     |   JSON access log       |
                 |  JSON access log       |     |   Collector Python      |
                 |  Collector Python      |     +-------------------------+
                 +------------------------+
```

## 3. Website Dummy dan Endpoint

| Aset contoh | Hostname | Unit dummy | VM target |
|---|---|---|---|
| AST-001 | `akademik.lab.test` | Unit Akademik | VM-T01 |
| AST-002 | `layanan.lab.test` | Unit Layanan | VM-T02 |
| AST-003 | `portal.lab.test` | Unit TI | VM-T01 |

Setiap situs Nginx menyediakan:

- `GET /` → halaman dummy statis.
- `GET /health` → `200 {"status":"ok","host":"<hostname>"}`.
- Access log JSON terstruktur dengan field: `timestamp`, `hostname`, `method`, `path`, `status`, `request_time`, `test_id` (dari header `X-Test-Id`).

VM-APP menyediakan:

- `GET /healthz` → `200 {"status":"ok","node":"VM-APP"}`.
- Setelah Tahap 2–4: `/` (React SPA) dan `/api/*` (Express API via reverse proxy).

## 4. Alur Data

1. **Generator trafik** mengirim request HTTP terjadwal ke website dummy.
2. **Nginx** menulis access/error log aktual di VM-T01/T02.
3. **Collector Python** melakukan tail file log, normalisasi JSON, batching, dan retry.
4. **REST API ingest** memvalidasi token agen, schema, dan deduplikasi `event_id`.
5. **PostgreSQL + dashboard** menyimpan, mengagregasi, dan memvisualisasikan data.
6. **Scheduler** melakukan health check tiap 30 detik (timeout 5 detik) melalui health tunnel (`127.0.0.1:8081` untuk VM-T01, `127.0.0.1:8082` untuk VM-T02; lihat bagian 1) dan memicu perhitungan ulang risiko.

## 5. Sumber Data dan Label Asal

| Data | Sumber | Label |
|---|---|---|
| Access log | Nginx VM-T01/T02 dari request nyata/generator | `OBSERVED_LAB` |
| Error log | Nginx; kesalahan layanan/upstream yang diuji | `OBSERVED_LAB` |
| Status HTTP & latency | Scheduler `GET /health` dan endpoint terdaftar | `OBSERVED_LAB` |
| CPU/RAM & hostname | Collector membaca statistik OS tiap 60 detik | `OBSERVED_LAB` |
| Log login | Log autentikasi terpilih tanpa password/secret | `OBSERVED_LAB` |
| Unit, aset, pemilik | Seed dan input PIC/admin, domain `.test` | `SYNTHETIC` |
| Kerentanan & CVSS demo | Skenario fiktif (`SIM-VULN-001`), skor asumsi | `SYNTHETIC` |
| Pentest & media sosial | Dokumen/akun/status demo | `SYNTHETIC` |
| Availability, trafik, risk score | Agregasi log, health check, temuan sintetis | `DERIVED_LAB` |

Label asal data wajib ditampilkan pada UI agar simulasi tidak disalahartikan sebagai kondisi keamanan institusi.

## 6. Model Data (PostgreSQL)

Tabel utama sesuai dokumen:

| Tabel | Atribut utama | Kegunaan |
|---|---|---|
| `units` | `id`, `name`, `code` | Unit dummy |
| `users` | `id`, `unit_id`, `role`, `email`, `password_hash` | Akun pengguna (N:1 unit) |
| `agents` | `id`, `vm_name`, `ip`, `token_hash`, `last_seen` | Identitas VM/collector |
| `assets` | `id`, `unit_id`, `hostname`, `ip`, `endpoint`, `criticality` | Inventaris aset (hostname unik) |
| `asset_agents` | `asset_id`, `agent_id` | Pemetaan N:M aset–agen |
| `log_events` | `id`, `event_id`, `asset_id`, `agent_id`, `event_at`, `source`, `payload`, `data_origin` | Event log |
| `uptime_checks` | `id`, `asset_id`, `checked_at`, `status`, `response_ms` | Hasil health check |
| `vulnerabilities` | `id`, `asset_id`, `sim_code`, `score`, `status`, `data_origin` | Temuan sintetis |
| `risk_assessments` | `id`, `asset_id`, `scored_at`, `risk_score`, `formula_version` | Skor risiko per aset |
| `ownership_requests` | `id`, `asset_id`, `requester_id`, `action`, `status`, `reviewer_id` | Klaim/pelepasan aset |
| `audit_logs` | `id`, `actor_id`, `action`, `entity`, `entity_id`, `created_at` | Histori aktivitas |

Kebijakan kualitas: foreign key, constraint unik pada `event_id`, index pada `asset_id` dan `event_at`, timestamp UTC. Retensi awal event mentah 30 hari; backup database harian selama pengujian.

Implementasi Tahap 2 (`db/schema.sql`, `db/seed.sql`, `docker-compose.yml`):

- ID aset dan agen berupa teks sesuai contoh dokumen (`AST-001`, `VM-T01`); `users`, `units`, dan `vulnerabilities` memakai ID numerik.
- Tiga aset dummy (`AST-001`, `AST-002`, `AST-003`) dipetakan ke agen di `asset_agents` (`VM-T01` untuk akademik & portal, `VM-T02` untuk layanan). 27 aset lain berstatus terdaftar saja.
- `assets.endpoint` berisi URL yang dicek scheduler; tiga aset terpantau memakai `http://<hostname>/health`.
- Password seed di-hash bcrypt (`pgcrypto`); `agents.token_hash` memakai SHA-256 dari token agen. Ganti nilai token/hash saat deploy.
- Jaringan Compose `internal` memakai subnet `172.28.0.0/24` (di dalam `172.16.0.0/12`) agar scheduler dapat menjangkau health tunnel VM-APP lewat `host.docker.internal`.

## 7. API dan RBAC

Endpoint sesuai dokumen:

| Metode / Endpoint | Fungsi | Akses |
|---|---|---|
| `POST /api/auth/login` | Autentikasi pengguna | Publik terbatas |
| `GET /api/auth/me` | Profil pengguna sesi aktif (`{ user }`) | Pengguna |
| `GET /api/dashboard` | Ringkasan aset dan risiko | Pengguna |
| `GET /api/assets` | Daftar aset sesuai unit/peran | Pengguna |
| `GET /api/assets/:id` | Detail aset dan histori audit (`{ data, history }`) | Pengguna |
| `POST /api/assets` | Tambah aset | Admin |
| `PATCH /api/assets/:id` | Perbarui aset sesuai izin | Admin / PIC |
| `DELETE /api/assets/:id` | Hapus aset | Admin |
| `POST /api/ingest/logs` | Terima event dari collector | Token agen |
| `GET /api/logs` | Filter event per aset dan waktu | Pengguna |
| `GET /api/uptime` | Status dan tren health check | Pengguna |
| `POST /api/vulnerabilities` | Tambah temuan sintetis | Admin / CSIRT |
| `PATCH /api/vulnerabilities/:id` | Perbarui status penanganan | Admin / PIC |
| `GET /api/risks` | Skor dan distribusi risiko | Pengguna |
| `POST /api/ownership-requests` | Pengajuan kepemilikan | PIC |
| `PATCH /api/ownership-requests/:id` | Setujui atau tolak pengajuan | Admin |
| `GET /api/audit-logs` | Riwayat aktivitas | Admin / CSIRT |

Peran: `admin` (Admin/CSIRT), `pic` (PIC Unit), `viewer`. Filter akses diterapkan di backend berdasarkan `role` dan `unit_id`, bukan hanya menyembunyikan menu di frontend.

Kontrak payload JSON API:

- Format respons: `{ data }`, `{ data, history }` (`GET /api/assets/:id`), `{ data, pagination: { page, limit, total, total_pages } }` (list), dan `{ error }` saat gagal.
- Penamaan field JSON memakai `snake_case`; nilai enum mengikuti schema database (`risk_level`: `rendah`/`sedang`/`tinggi`/`kritis`; `criticality`: `rendah`/`sedang`/`tinggi`/`sangat_tinggi`).
- Endpoint manajemen pengguna (`/api/users` untuk menu `/users` di frontend) belum diimplementasikan di backend dan masih menunggu kesepakatan bersama tim.

## 8. Model Risiko

Formula: `R = 100 × (0.50 × V + 0.30 × K + 0.20 × U)`

- `V`: nilai keparahan tertinggi dari temuan sintetis terbuka ÷ 10; jika tidak ada temuan terbuka: 0.
- `K`: kritikalitas aset (rendah 0.25; sedang 0.50; tinggi 0.75; sangat tinggi 1.00).
- `U`: proporsi health check gagal dalam 24 jam (gagal ÷ total check); jika belum ada check, skor ditandai belum tersedia.

Klasifikasi: **Rendah** 0–24.99, **Sedang** 25–49.99, **Tinggi** 50–74.99, **Kritis** 75–100. Skor dibulatkan 2 desimal.

Alur penanganan temuan: Terbuka → Ditangani → Menunggu verifikasi → Ditutup.

## 9. Kontrol Keamanan Minimum

- HTTPS dengan CA lokal laboratorium; API publik hanya lewat reverse proxy; port database tidak diekspos ke VM target.
- Hash password memakai Argon2id/bcrypt; autentikasi pengguna terpisah dari token agen; rotasi token dan rate limiting.
- Validasi schema dan ukuran batch, parameterized query, otorisasi per objek, audit perubahan, serta redaksi data sensitif dari log.
- Token agen disimpan sebagai hash di database, bukan plaintext.
- Secret deployment (`.env`, key) tidak pernah masuk repositori publik.

## 10. Modul Aplikasi

| Modul | Fungsi | Tahap |
|---|---|---|
| Dashboard | Ringkasan aset, status layanan, distribusi risiko, trafik | MVP |
| Asset Registry | CRUD aset, domain, IP, unit, penanggung jawab, histori | MVP |
| Log & Uptime | Daftar event terfilter, health check, latency, downtime | MVP |
| Vulnerability | Temuan sintetis, keparahan, status, bukti | MVP |
| Risk Assessment | Skor risiko per aset, prioritas tindak lanjut | MVP |
| Governance | Pengajuan klaim/pelepasan aset, persetujuan admin | MVP |
| User & Audit | RBAC, autentikasi, riwayat perubahan | MVP |
| Pentest & Analytics | Dokumentasi pentest dummy, agregasi statistik web | Lanjutan |
| Media Sosial | Inventaris akun resmi dummy; tanpa API eksternal | Lanjutan |
