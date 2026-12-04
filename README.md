# Pustaka Cerita

Aplikasi cerita interaktif untuk anak (HTML, CSS, JavaScript). Pilihan pembaca menentukan ending cerita.

## Menjalankan di komputer
1. Buka folder ini di VS Code.
2. Klik kanan `index.html`, pilih **Open with Live Server**.

## Memasang ilustrasi, suara, dan video asli
Aplikasi memakai emoji dan suara bawaan browser sampai berkas asli tersedia. Taruh berkas dengan nama berikut (ID adegan ada di `data/stories/*.json`):

| Jenis | Lokasi dan nama | Format |
|---|---|---|
| Sampul cerita | `assets/images/<id-cerita>/cover.webp` | webp, png, jpg |
| Ilustrasi adegan | `assets/images/<id-cerita>/<id-adegan>.webp` | webp, png, jpg, svg |
| Narasi adegan | `assets/audio/<id-cerita>/<id-adegan>.mp3` | mp3, m4a, ogg |
| Musik latar | `assets/audio/music/<id-cerita>.mp3` | mp3, m4a, ogg |
| Video ending | `assets/video/<id-cerita>/<id-ending>.mp4` | mp4, webm |
| Objek 3D | `assets/models/<nama>.glb`, lalu isi `model3d.src` di JSON | glb |

Lalu jalankan (butuh Node.js):

```
node tools/aset.mjs            # cek apa yang sudah/belum ada
node tools/aset.mjs --tulis    # pasang berkas yang ada ke JSON
node tools/aset.mjs --naskah   # buat naskah-narasi.txt untuk rekaman
```

### Saran ukuran berkas
- Gambar: lebar 1200 px, format webp, di bawah 200 KB (kompres di squoosh.app).
- Narasi: mp3 mono 64 kbps. Contoh: `ffmpeg -i rekaman.wav -ac 1 -b:a 64k s1.mp3`
- Video: mp4 H.264 720p, di bawah 5 MB. Contoh: `ffmpeg -i asli.mov -vf scale=-2:720 -c:v libx264 -crf 28 -c:a aac -b:a 96k end1.mp4`
- Model 3D: glb di bawah 5 MB.

## Menambah cerita
1. Buat `data/stories/<id>.json` (salin dari cerita yang ada).
2. Daftarkan di `data/library.json`.
3. Tambahkan path-nya ke `SHELL` di `service-worker.js` dan naikkan nama `CACHE`.

## Publikasi (hosting gratis)

### GitHub Pages
1. Buat repositori di GitHub, lalu dari folder proyek:
   ```
   git init
   git add .
   git commit -m "Versi pertama"
   git branch -M main
   git remote add origin https://github.com/<akun>/<repo>.git
   git push -u origin main
   ```
2. Di GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Setiap `git push` ke `main` akan men-deploy otomatis. Alamatnya `https://<akun>.github.io/<repo>/`.

### Netlify (tanpa Git)
Buka app.netlify.com/drop, lalu seret folder proyek ini ke halaman tersebut. Pengaturan cache sudah ada di `netlify.toml`.

## Setelah memperbarui berkas
Browser menyimpan cache lewat service worker. Naikkan nama `CACHE` di `service-worker.js` (mis. `pustaka-v5`) setiap kali ada perubahan yang harus terlihat pengguna.

## Kredit aset
Catat semua sumber dan lisensi di `CREDITS.md`.
