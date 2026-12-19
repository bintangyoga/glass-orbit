<!-- figdiff:start (added by figdiff init; rerun with --force to update) -->
# Design files in this repository: notes for Claude

The rules for the `.figcraft` design files, including asking "design first?" before you build UI, are in `AGENTS.md`, shared with other coding agents:

@AGENTS.md

In a Claude Code cloud session, `.claude/hooks/session-start.sh` installs `figcraft-cli` and `figdiff` when the session starts and puts them on the `PATH`. If `figcraft-cli --version` fails, say so and stop any design work; code only work does not need it.
<!-- figdiff:end -->

## Workflow kerja (Deleget)

Semua pekerjaan di repo ini dilacak di Deleget. Kalau belum ada tiketnya, buat dulu (Deleget MCP) sebelum mulai.

- Workspace: `Kinarya Digital`, project: `Glass Orbit`, kode tiket: `GORB` (contoh `GORB-12`)
- Pemilik dan pemberi persetujuan: Bintang
- Branch dasar untuk PR: `main`

### Siklus

| Tahap | Kolom Deleget | Yang dilakukan | Skill |
| --- | --- | --- | --- |
| Inbox | backlog (Antrean) | Catat permintaan sebagai tiket | Deleget MCP |
| Plan | backlog (Antrean) | Interview, tulis spec singkat: tujuan, batasan, definisi selesai | grill-me, to-spec, write-spec, wayfinder |
| **Gate 1** | | **Tunggu Bintang menyetujui spec** (beri label `keputusan` kalau ada) | |
| Tiket | todo (Belum dikerjain) | Pecah spec jadi tiket kecil dengan dependensi | to-tickets |
| Eksekusi | in_progress (Lagi jalan) | Satu branch per tiket, kerjakan dengan test | feature-dev, implement, tdd |
| Review | in_review (Lagi direview) | Review otomatis, perbaiki temuan, buka PR | code-review, pr-review-toolkit |
| **Gate 2** | in_review | **Tunggu Bintang menyetujui merge, deploy, atau rilis** | |
| Publish | done (Kelar) | Merge, deploy atau rilis, tempel link PR/deploy di tiket | commit-commands, deploy-checklist |
| Retro | done | Catat apa yang perlu diubah di workflow | retro |

Nama kolom bisa berbeda per project: cek dengan `get_project_options` dan pakai kolom sesuai kategorinya. Tiket kecil (typo, bug ringan, update dependency) boleh langsung ke todo dengan satu kalimat spec.

### Aturan

- Nama branch: `GORB-<nomor>-<judul-singkat>`. Pesan commit dan judul PR menyebut kode tiket.
- Setiap pindah tahap: update kolom tiket dan tambahkan komentar singkat (apa yang selesai, link PR/deploy).
- Tugas yang hanya bisa dikerjakan Bintang (tanda tangan, login, bayar, setujui) jadi tiket dengan label `langkah-bintang` kalau label itu ada.
- Merge ke `main` dan rilis npm (workflow publish) hanya setelah Gate 2 disetujui.
- Jalankan scan Claude Security sebelum rilis besar dan setiap ada perubahan pada auth, pembayaran, atau data pengguna.
- Komentar kode 1-2 baris, maksimal 3 baris kalau memang perlu.

### Perintah dan definisi selesai

- Install: `npm ci`
- Docs (dev): `npm run docs`
- Test: `npm test`
- Lint: `npm run lint`
- Build: `npm run build`
- Regenerasi skill: `npm run skill --workspace=packages/cli`

Selesai berarti: `npm test`, `npm run lint` dan `npm run build` lulus, temuan review sudah diperbaiki atau dicatat di tiket, dan link PR serta hasil deploy/rilis tercatat di tiket Deleget.
