# Naskah Narasi dan Prompt Musik

Teks di bawah sama persis dengan teks di layar, jadi rekaman akan cocok dengan yang dibaca anak. Catatan intonasi hanya untuk pengisi suara.

## Tips merekam
- Pakai ruangan tenang dan berkarpet atau berbantal (hindari ruangan kosong yang bergema). Mikrofon ponsel 10-15 cm dari mulut, sedikit di samping agar napas "p" dan "b" tidak meletup.
- Bacalah seperti bercerita pada anak: tempo sedikit lebih lambat dari bicara biasa, artikulasi jelas.
- Sisakan jeda sekitar 0,5 detik di awal dan akhir, lalu potong di Audacity.
- Tiap adegan satu berkas, durasi biasanya di bawah 15 detik.
- Samakan volume (Audacity: Effect, Normalize), lalu kompres: `ffmpeg -i s1.wav -ac 1 -b:a 64k s1.mp3`
- Kalau memakai suara AI (TTS), pilih suara bahasa Indonesia yang hangat, kecepatan 0,9x, dan bacakan catatan intonasi sebagai arahan.
- Nama berkas mengikuti baris **Simpan sebagai**, lalu jalankan `node tools/aset.mjs --tulis`.

## Petualangan di Hutan Ajaib

### s1
Simpan sebagai: `assets/audio/hutan-ajaib/s1.mp3`

> Suatu pagi, Kiko menemukan peta tua di bawah pohon besar.

*Intonasi:* Tenang dan hangat, seperti membuka dongeng. Nada naik sedikit pada "peta tua".

### s2
Simpan sebagai: `assets/audio/hutan-ajaib/s2.mp3`

> Di peta ada dua jalan. Kiko harus memilih!

*Intonasi:* Penuh rasa ingin tahu. Berhenti sejenak sebelum "Kiko harus memilih!", tekankan kata "memilih".

### s3a
Simpan sebagai: `assets/audio/hutan-ajaib/s3a.mp3`

> Di tepi sungai, Kiko bertemu kura-kura yang kelaparan. Kiko membawa satu bekal.

*Intonasi:* Iba pada "kelaparan", lalu melambat di "satu bekal" agar anak merasakan dilemanya.

### s3b
Simpan sebagai: `assets/audio/hutan-ajaib/s3b.mp3`

> Gua itu gelap sekali. Terdengar suara kepak sayap di atas kepala Kiko.

*Intonasi:* Suara direndahkan dan pelan seperti berbisik. Kepak sayap boleh ditirukan. Jangan sampai menakutkan.

### s4
Simpan sebagai: `assets/audio/hutan-ajaib/s4.mp3`

> Kiko pulang dan makan malam bersama keluarga. Ia merasa ada yang kurang.

*Intonasi:* Datar dan sedikit murung. Kalimat terakhir lebih lambat.

### e1 (ending: Sahabat Baru)
Simpan sebagai: `assets/audio/hutan-ajaib/e1.mp3`

> Kura-kura memberi Kiko sebuah kerang ajaib. Kini mereka bersahabat!

*Intonasi:* Riang dan hangat, tempo naik. Tersenyum saat merekam supaya suara terdengar cerah.

### e2 (ending: Cahaya di Dalam Gua)
Simpan sebagai: `assets/audio/hutan-ajaib/e2.mp3`

> Kunang-kunang menerangi gua dan menunjukkan harta karun berkilau.

*Intonasi:* Takjub. Tahan napas sejenak di "gua", lalu cerah di "berkilau".

### e3 (ending: Pulang dengan Cerita)
Simpan sebagai: `assets/audio/hutan-ajaib/e3.mp3`

> Kiko tidur nyenyak sambil bermimpi tentang petualangan berikutnya.

*Intonasi:* Pelan seperti pengantar tidur, volume menurun di akhir.

## Si Kancil dan Sungai Buaya

### k1
Simpan sebagai: `assets/audio/si-kancil/k1.mp3`

> Si Kancil haus sekali. Ia ingin menyeberangi sungai, tetapi sungai itu penuh buaya.

*Intonasi:* Lelah dan haus, tarik napas panjang sebelum "haus sekali". Nada naik di "penuh buaya".

### k2
Simpan sebagai: `assets/audio/si-kancil/k2.mp3`

> Buaya-buaya mengintip dari air. Apa yang akan Kancil lakukan?

*Intonasi:* Berbisik dan waspada. Pertanyaan di akhir diucapkan terbuka, seolah bertanya pada anak.

### k3a
Simpan sebagai: `assets/audio/si-kancil/k3a.mp3`

> Kancil berkata, "Raja akan membagi daging! Berbarislah!" Buaya-buaya pun berbaris di sungai.

*Intonasi:* Kutipan Kancil dengan suara licik dan ceria (senyum nakal). Kalimat buaya berbaris dibaca lebih cepat.

### k3b
Simpan sebagai: `assets/audio/si-kancil/k3b.mp3`

> Bangau mau membantu, tetapi ia meminta Kancil berjanji untuk jujur.

*Intonasi:* Suara bangau lembut dan bijak. Lambatkan "berjanji untuk jujur".

### k4
Simpan sebagai: `assets/audio/si-kancil/k4.mp3`

> Kancil duduk dan berpikir. Ternyata menipu tidak membuat hatinya tenang.

*Intonasi:* Pelan dan merenung, seperti berbicara pada diri sendiri.

### e1 (ending: Seberang yang Sepi)
Simpan sebagai: `assets/audio/si-kancil/e1.mp3`

> Kancil sampai di seberang, tetapi buaya-buaya marah dan tak mau lagi percaya padanya.

*Intonasi:* Sedih ringan dan lambat, tanpa nada menyalahkan.

### e2 (ending: Sahabat Bangau)
Simpan sebagai: `assets/audio/si-kancil/e2.mp3`

> Bangau membawa Kancil terbang melintasi sungai. Mereka jadi sahabat.

*Intonasi:* Gembira dan lapang, seperti sedang terbang.

### e3 (ending: Hati yang Tenang)
Simpan sebagai: `assets/audio/si-kancil/e3.mp3`

> Kancil minta maaf dan mencari jalan lain. Malam itu ia tidur dengan tenang.

*Intonasi:* Tenang dan lega, napas panjang di akhir.

## Misi Menyelamatkan Bumi

### b1
Simpan sebagai: `assets/audio/misi-bumi/b1.mp3`

> Bumi kepanasan! Robot Bibi mendatangi Rani dan meminta bantuannya.

*Intonasi:* Mendesak tapi bersahabat. Seru pada "Bumi kepanasan!".

### b2
Simpan sebagai: `assets/audio/misi-bumi/b2.mp3`

> Di pantai ada sampah menumpuk, dan di dekatnya ada tanah kosong yang gersang.

*Intonasi:* Prihatin, tempo sedang, jangan terlalu dramatis.

### b3a
Simpan sebagai: `assets/audio/misi-bumi/b3a.mp3`

> Teman-teman datang membawa karung. Ada plastik, kertas, dan kaleng.

*Intonasi:* Semangat gotong royong, cepat dan ceria.

### b3b
Simpan sebagai: `assets/audio/misi-bumi/b3b.mp3`

> Warga membawa bibit pohon, tetapi tanahnya sangat kering.

*Intonasi:* Penuh harap. Melambat pada "sangat kering".

### b4
Simpan sebagai: `assets/audio/misi-bumi/b4.mp3`

> Bibi berkata, "Tidak apa-apa. Kesalahan bisa diperbaiki. Ayo coba cara yang lebih baik!"

*Intonasi:* Suara Bibi: robot yang ramah, agak datar tapi hangat. Naik semangat pada "Ayo".

### e1 (ending: Pantai Bersih)
Simpan sebagai: `assets/audio/misi-bumi/e1.mp3`

> Sampah dipilah dan didaur ulang. Penyu kembali bermain di pantai.

*Intonasi:* Bangga dan ceria.

### e2 (ending: Hutan Kecil)
Simpan sebagai: `assets/audio/misi-bumi/e2.mp3`

> Pohon-pohon tumbuh subur tanpa memboroskan air. Udara jadi sejuk.

*Intonasi:* Sejuk dan lega, tempo santai.

### e3 (ending: Belajar dari Kesalahan)
Simpan sebagai: `assets/audio/misi-bumi/e3.mp3`

> Rani dan Bibi mencoba lagi dengan cara yang lebih baik, dan berhasil.

*Intonasi:* Hangat dan penuh tekad.

## Prompt musik latar

Cocok untuk generator musik AI (Suno, Udio, ElevenLabs Music, Stable Audio) atau sebagai arahan untuk musisi. Semua instrumental dan dibuat bisa berulang (loop). Pilih durasi 60-90 detik, ekspor mp3 128 kbps. Pastikan awal dan akhir lagu menyambung mulus supaya loop tidak terdengar putus.

### Musik utama tiap cerita
Simpan sebagai `assets/audio/music/<id-cerita>.mp3`. Alat `aset.mjs --tulis` akan memasangnya otomatis.

**hutan-ajaib**
```
Instrumental children's adventure music, whimsical and curious, marimba, pizzicato strings, soft flute, light hand percussion, major key, 100 BPM, gentle and playful, seamless loop, no vocals
```
**si-kancil**
```
Instrumental Indonesian folk-inspired children's story music, gentle gamelan-style metallophones, soft bamboo suling flute, light kendang percussion, playful and warm, 90 BPM, seamless loop, no vocals
```
**misi-bumi**
```
Instrumental uplifting nature and science music for kids, bright acoustic guitar, ukulele, soft synth pads, light hand claps, hopeful and energetic, 105 BPM, seamless loop, no vocals
```

### Musik suasana (opsional, dipakai bersama)
Simpan di `assets/audio/music/`. Lalu isi field `music` di adegan yang diinginkan, misalnya `"music": "assets/audio/music/tegang.mp3"`.

**tegang.mp3**
```
Instrumental mild suspense for children, low pizzicato, quiet marimba tremolo, mysterious but playful and never scary, no sudden loud sounds, 80 BPM, seamless loop, no vocals
```
**tenang.mp3**
```
Instrumental calm lullaby for children, music box, soft harp, warm pad, dreamy, 60 BPM, seamless loop, no vocals
```

Usulan penempatan:

| Adegan | Musik |
|---|---|
| hutan-ajaib: s3b | tegang |
| hutan-ajaib: e3 | tenang |
| si-kancil: k2 | tegang |
| si-kancil: e3 | tenang |
| misi-bumi: b2 | tegang |
| misi-bumi: e3 | tenang |

Musik berganti dengan efek pudar silang sekitar 1 detik (di iPhone/iPad, pengaturan volume lewat kode tidak didukung Safari, jadi musik berganti langsung). Volume musik bawaan 40 persen supaya narasi tetap jelas.

Efek suara saat memilih tombol saat ini dibuat langsung oleh kode (bunyi "ting"), jadi tidak perlu berkas.

Catat sumber dan lisensi musik di `CREDITS.md`, termasuk syarat penggunaan layanan AI yang kamu pakai.
