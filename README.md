# Undangan Digital — Luxury Editorial & Tactile Motion

Undangan pernikahan digital berbasis **Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · GSAP ScrollTrigger · Lenis · Lucide React**.

## Menjalankan

```bash
npm run dev      # pengembangan → http://localhost:3000
npm run build    # build statis → folder out/
npm run preview:pages   # coba hasil build seperti GitHub Pages (build dulu dengan NEXT_PUBLIC_BASE_PATH=/undangan-digital)
npm run lint
```

## Online (GitHub Pages)

Situs: **https://pernikahan-caessa-arsyiil.online/** — tautan tamu: `https://pernikahan-caessa-arsyiil.online/?to=Budi+Santoso`

Domain dibeli di Hostinger dan diarahkan ke GitHub Pages (A `@` → 185.199.108–111.153, CNAME `www` → arsyiil.github.io). Alamatnya diatur di Settings → Pages; `configure-pages` di workflow membacanya otomatis.

Setiap `git push` ke `main` otomatis dibangun & diterbitkan oleh `.github/workflows/deploy.yml`.
Gambar di `/public` dipanggil lewat `asset("/...")` (`src/lib/asset.ts`) agar awalan alamat (bila situs kembali ke github.io/undangan-digital) ikut terpasang.

## Nama tamu personal

Tambahkan `?to=` di URL:

```
https://domain-anda.com/?to=Budi+Santoso
https://domain-anda.com/?to=Keluarga%20Pratama
```

Tanpa parameter, tampil `defaultGuestName` ("Tamu Undangan"). Nama tamu juga mengisi otomatis form RSVP & ucapan.

## Undangan untuk klien berikutnya

Cukup ubah **`src/config/wedding.config.ts`**:

| Bagian | Field |
| --- | --- |
| Mempelai & keluarga | `groom*`, `bride*`, `coupleTitle`, `hashtag` |
| Pembuka & ayat | `greeting`, `introText`, `verseText`, `verseSource` |
| Musik | `musicUrl` (taruh mp3 di `public/audio/`). Jika gagal dimuat/diblokir → musik ambient Web Audio otomatis |
| Kisah cinta | `story[]` |
| Waktu & lokasi | `eventDateIso` (countdown + kalender), `calendar*`, `events[]` |
| Dresscode & rundown | `dresscode`, `rundown[]` |
| Foto & video | `photos` (gerbang, cover, pria, wanita), `gallery[]` (9 slot), `coupleVideos` (video mempelai, opsional) |
| Footage / filter / live | `footage` (mp4 atau tautan YouTube), `weddingFilter`, `liveStream` (`embedUrl` opsional) |
| Hadiah, RSVP, ucapan | `gifts[]`, `giftAddress`, `rsvpEnabled`, `initialWishes[]` |
| Tema | `theme` (10 warna, font, skala, letter case) |

Font dimuat di `src/lib/fonts.ts`; hanya font tema yang dimuat agar halaman ringan.

> Form RSVP, konfirmasi hadiah, dan ucapan saat ini tersimpan di state browser (simulasi). Sambungkan ke API/Google Sheet/database bila diperlukan — titik sambungnya ditandai komentar "Simulasi" di `Rsvp.tsx` dan `Gift.tsx`, serta fungsi `submit` di `Wishes.tsx`.

## Struktur

```
src/
├─ app/                     layout.tsx (font & metadata), page.tsx, globals.css (variabel tema), icon.svg
├─ config/                  wedding.config.ts (DATA), theme.presets.ts (preset warna, font, CSS vars)
├─ context/                 WeddingContext.tsx (config, nama tamu, status gerbang, variabel tema)
├─ lib/                     calendar.ts (.ics & Google Calendar), fonts.ts, format.ts, useNow.ts, useIsClient.ts
└─ components/
   ├─ WeddingApp.tsx        susunan provider + gerbang + konten
   ├─ audio/                MusicProvider (fade-in + fallback Web Audio), MusicToggle
   ├─ motion/               SmoothScrollProvider (Lenis↔GSAP), PaperGrain (tekstur kertas)
   ├─ sections/             EnvelopeGate, InvitationContent, DesktopCover + 15 seksi
   └─ ui/                   Modal, Toast, Reveal (pop up), MagneticButton, SectionHeading, ArchPhoto, icons
```

## Catatan lingkungan

Proyek ini sengaja diletakkan di `~/Projects`, di luar folder yang disinkronkan iCloud. Di dalam `~/Documents` (iCloud Drive), iCloud mengosongkan file `node_modules` sehingga Node dan `next dev` macet. Jangan pindahkan proyek kembali ke folder iCloud.

## Latar halaman krem

Setiap halaman dibungkus `CreamPage`; halaman ayat, footage, dan penutup memakai `tone="red"` (`public/images/red-page-top.webp` / `red-page-bottom.webp`, kertas `#F6E3D9`). Halaman krem (`src/components/motion/CreamPage.tsx`): gambar kertas cat air dibelah dua pita, `public/images/cream-page-top.webp` (menempel di atas halaman) dan `cream-page-bottom.webp` (di bawah), dengan warna kertas `#F2E8DD` + tanda air songket di antaranya. Latar ikut bergulir bersama halaman. Untuk mengganti gambar, buat ulang kedua pita dari gambar 9:16 yang baru (atas ±48%, bawah ±43%, tepi dalam dipudarkan) lalu naikkan `?v=N` di `CreamPage.tsx`.

## Ornamen

Ornamen (WebP transparan) ada di `public/ornaments/` dan didaftarkan di `src/config/ornaments.ts`. Untuk mengganti, timpa file dengan nama yang sama lalu naikkan `?v=N` di daftar itu.

Ornamen bergaya **Adat Palembang Minimalis** (cat air burgundi encer + tinta emas antik) ada di `public/ornaments/palembang/` dan dibuat ulang dengan `node scripts/palembang-ornaments.js <folder-keluaran> [nama,...]`. Ornamen lain dipotong dari lembar ornamen milik klien.

| File | Posisi |
|---|---|
| `side-left.webp`, `side-right.webp` | Kolom bunga + lengkung emas di sudut atas cover & penutup |
| `palembang/lakuer-corner.webp` | Sudut ukiran Lakuer di seksi ayat (4 sudut), footage, dan panel cover desktop |
| `palembang/lakuer-divider.webp` | Pemisah di bawah setiap judul seksi |
| `peony-buds.webp` | Di atas "Save the Date" |
| `sprig-pink.webp`, `flowers-pink.webp` | Sudut kartu Akad / Resepsi |
| `leaf-*.webp`, `fern*.webp`, `twig.webp`, `babys-breath.webp` | Cadangan (belum dipakai) |

Semua ornamen memakai komponen `Ornament` (pop up setiap kali terlihat, lalu bergoyang perlahan).
