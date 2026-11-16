# AKSARA – Aplikasi Kehadiran Siswa dan Rekapitulasi

AKSARA (Aplikasi Kehadiran Siswa dan Rekapitulasi) merupakan aplikasi administrasi kehadiran siswa berbasis web yang dikembangkan untuk SMKS Al Kirom Seputih Mataram.

Aplikasi ini dirancang untuk membantu pengelolaan data sekolah, pencatatan kehadiran siswa, pemantauan kedisiplinan, serta penyusunan rekapitulasi dan laporan absensi. AKSARA juga mengintegrasikan teknologi Face Recognition untuk mendukung proses identifikasi wajah siswa dalam pencatatan kehadiran.

## Fitur Utama

- **Autentikasi Pengguna:** Login dan pengaturan hak akses berdasarkan peran pengguna.
- **Dashboard:** Menampilkan ringkasan informasi dan statistik kehadiran siswa.
- **Data Siswa:** Pengelolaan informasi siswa.
- **Data Guru:** Pengelolaan informasi guru.
- **Data Kelas:** Pengelolaan kelas siswa.
- **Data Mata Pelajaran:** Pengelolaan mata pelajaran.
- **Pembagian Tugas Guru:** Pengaturan tugas mengajar berdasarkan guru, kelas, dan mata pelajaran.
- **Jadwal Pelajaran:** Pengelolaan jadwal kegiatan pembelajaran.
- **Absensi Harian:** Pencatatan kehadiran siswa secara umum.
- **Absensi Mata Pelajaran:** Pencatatan kehadiran berdasarkan kegiatan pembelajaran.
- **Face Recognition:** Identifikasi wajah siswa menggunakan InsightFace.
- **Rekapitulasi Absensi:** Penyajian data kehadiran berdasarkan periode dan kelas.
- **Laporan:** Penyajian dan ekspor informasi kehadiran.
- **Pengaturan:** Pengelolaan konfigurasi aplikasi.

## Hak Akses Pengguna

Aplikasi AKSARA memiliki tiga jenis pengguna:

| Pengguna | Hak Akses |
|---|---|
| Admin | Mengelola data utama, akun pengguna, pengaturan, dan administrasi aplikasi. |
| Guru | Mengakses fasilitas pembelajaran, pencatatan absensi, jadwal, serta informasi kehadiran sesuai penugasan. |
| Kepala Sekolah | Memantau dashboard, jadwal, rekapitulasi, dan laporan. |

## Teknologi yang Digunakan

### 1. Frontend

- React.js
- JavaScript
- Vite
- Tailwind CSS
- Lucide React
- SweetAlert2

Frontend bertanggung jawab dalam menampilkan antarmuka aplikasi, menerima input pengguna, dan berkomunikasi dengan Backend melalui REST API.

### 2. Backend

- Node.js
- Express.js
- MySQL2
- JSON Web Token (JWT)
- BcryptJS
- CORS
- Dotenv

Backend bertanggung jawab dalam pengolahan data, autentikasi pengguna, pengaturan hak akses, serta komunikasi dengan Database MySQL.

### 3. Database

- MySQL

Database digunakan untuk menyimpan data pengguna, siswa, guru, kelas, mata pelajaran, jadwal, absensi, profil wajah, pengaturan, dan dokumen publik.

### 4. Face Recognition Service

- Python
- FastAPI
- Uvicorn
- InsightFace
- Buffalo L (`buffalo_l`)
- ONNX Runtime
- OpenCV
- NumPy
- Pydantic

Face Recognition Service digunakan untuk melakukan deteksi wajah, ekstraksi face embedding, normalisasi embedding, dan perbandingan kemiripan wajah.

## Struktur Folder Proyek

Proyek AKSARA dikembangkan menjadi tiga bagian utama yang terpisah.

```text
H:\absen-protoype\
│
├── absensi-siswa\                 # Frontend
│   ├── public\
│   ├── src\
│   ├── package.json
│   └── vite.config.js
│
├── absensi-siswa-backend\         # Backend
│   ├── src\
│   │   └── server.js
│   ├── .env
│   ├── package.json
│   └── ...
│
├── face-service\                 # Face Recognition Service
│   ├── .venv\
│   ├── main.py
│   ├── requirements.txt
│   └── README.md
│
└── README.md                      # Dokumentasi utama AKSARA
```

## Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan perangkat telah memiliki:

- Node.js dan npm.
- Python.
- MySQL Server.
- Git (opsional).
- Browser seperti Google Chrome.
- Visual Studio Code atau editor kode lainnya.

## Instalasi dan Konfigurasi

### 1. Persiapan Database MySQL

Pastikan MySQL Server sudah berjalan.

Buat database sesuai nama database yang digunakan pada konfigurasi Backend.

Selanjutnya, impor struktur database AKSARA beserta data awal menggunakan file SQL yang tersedia dalam proyek.

Database AKSARA memiliki tabel utama:

```text
users
students
classes
subjects
teacher_subjects
class_schedules
attendance
subject_attendance
student_face_profiles
settings
public_documents
```

Pastikan konfigurasi koneksi Database pada file `.env` Backend sudah sesuai dengan pengaturan MySQL lokal.

### 2. Instalasi dan Menjalankan Backend

Backend menggunakan Node.js dan Express.js sebagai layanan utama aplikasi.

Buka terminal PowerShell baru, kemudian jalankan perintah:

Masuk ke folder Backend:

```powershell
cd H:\absen-protoype\absensi-siswa-backend
```

Instal dependensi:

```powershell
npm install
```

Pastikan file `.env` sudah tersedia dan konfigurasi database, JWT, serta port server sudah sesuai dengan kebutuhan aplikasi.

Jalankan Backend:

```powershell
npm run dev
```

Backend berjalan pada port 5000 sesuai konfigurasi pengembangan aplikasi.

### 3. Instalasi dan Menjalankan Frontend

Frontend menggunakan React.js dan Vite.

Buka terminal PowerShell baru, kemudian jalankan:

Masuk ke folder Frontend:

```powershell
cd H:\absen-protoype\absensi-siswa
```

Instal dependensi:

```powershell
npm install
```

Jalankan Frontend:

```powershell
npm run dev
```

Setelah berhasil, Vite akan menampilkan alamat lokal aplikasi pada terminal, biasanya:

```text
http://localhost:5173
```

Buka alamat tersebut melalui browser untuk mengakses aplikasi AKSARA.

Pastikan konfigurasi alamat API pada Frontend sudah mengarah ke Backend yang berjalan pada port 5000.

### 4. Instalasi dan Menjalankan Face Recognition Service

Face Recognition Service menggunakan Python dan FastAPI.

Buka terminal PowerShell baru, kemudian jalankan:

Masuk ke folder Face Recognition:

```powershell
cd H:\absen-protoype\face-service
```

Buat virtual environment apabila belum tersedia:

```powershell
py -m venv .venv
```

Aktifkan virtual environment:

```powershell
& ".\.venv\Scripts\Activate.ps1"
```

Instal dependensi:

```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Jalankan Face Recognition Service:

```powershell
uvicorn main:app --reload --port 8001
```

Apabila berhasil, layanan Face Recognition akan berjalan pada port 8001.

Alamat layanan:

| Keterangan | Alamat |
|---|---|
| API Service | http://127.0.0.1:8001 |
| Swagger UI | http://127.0.0.1:8001/docs |
| ReDoc | http://127.0.0.1:8001/redoc |
| Health Check | http://127.0.0.1:8001/health |

Pastikan konfigurasi alamat Face Recognition pada Backend juga mengarah ke service yang berjalan pada port 8001.

## Cara Menjalankan Seluruh Aplikasi AKSARA

Untuk menjalankan aplikasi AKSARA secara lokal, diperlukan empat komponen yang aktif, yaitu MySQL, Backend, Frontend, dan Face Recognition Service.

Jalankan dengan urutan berikut:

**1. Jalankan MySQL**

Pastikan MySQL Server sudah aktif dan database AKSARA dapat diakses.

**2. Jalankan Backend**

Buka terminal pertama:

```powershell
cd H:\absen-protoype\absensi-siswa-backend
npm run dev
```

**3. Jalankan Frontend**

Buka terminal kedua:

```powershell
cd H:\absen-protoype\absensi-siswa
npm run dev
```

**4. Jalankan Face Recognition Service**

Buka terminal ketiga:

```powershell
cd H:\absen-protoype\face-service
& ".\.venv\Scripts\Activate.ps1"
uvicorn main:app --reload --port 8001
```

**5. Akses Aplikasi**

Buka browser dan kunjungi:

```text
http://localhost:5173
```

Pastikan ketiga layanan aplikasi tetap berjalan selama digunakan.

## Arsitektur Sistem

Aplikasi AKSARA menggunakan pendekatan Client-Server dengan pemisahan Frontend, Backend, Database, dan layanan Face Recognition.

Alur komunikasi sistem:

```text
                  USER
                    |
                    v
              FRONTEND
             React + Vite
                    |
                    v
                BACKEND
           Node.js + Express
                    |
             +------+------+
             |             |
             v             v
          MYSQL       FACE SERVICE
         DATABASE      Python + FastAPI
                            |
                            v
                         INSIGHTFACE
                         BUFFALO L
```

Frontend berkomunikasi dengan Backend untuk mengelola data dan menjalankan fungsi aplikasi. Backend berkomunikasi dengan MySQL untuk penyimpanan data serta dengan Face Recognition Service untuk memproses identifikasi wajah siswa.

## Implementasi Face Recognition

Proses pengenalan wajah pada AKSARA dilakukan melalui beberapa tahapan:

1. Pengambilan gambar wajah menggunakan kamera.
2. Validasi format dan ukuran citra.
3. Deteksi wajah menggunakan InsightFace.
4. Ekstraksi karakteristik wajah dalam bentuk face embedding.
5. Normalisasi embedding menggunakan L2 Normalization.
6. Perbandingan kemiripan menggunakan Cosine Similarity.
7. Penentuan hasil pencocokan berdasarkan threshold.
8. Hasil identifikasi digunakan untuk mendukung pencatatan kehadiran siswa.

Konfigurasi Face Recognition:

| Parameter | Nilai |
|---|---|
| Model | Buffalo L |
| Library | InsightFace |
| Runtime | ONNX Runtime |
| Provider | CPUExecutionProvider |
| Detection Size | 320 × 320 piksel |
| Image Format | JPEG dan PNG |
| Maximum Image Size | 5 MB |
| Maximum Image Dimension | 1920 piksel |
| Minimum Face Size | 60 × 60 piksel |
| Threshold Demonstrasi | 0.45 |

**Catatan:** Threshold 0.45 merupakan konfigurasi demonstrasi yang belum melalui kalibrasi untuk menentukan tingkat akurasi operasional. Sistem juga belum dilengkapi liveness detection atau anti-spoofing.

## API Face Recognition

Face Recognition Service menyediakan beberapa endpoint:

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/health` | Memeriksa status layanan dan kesiapan model. |
| POST | `/analyze` | Mendeteksi wajah dan menghasilkan face embedding. |
| POST | `/compare` | Membandingkan dua citra wajah. |

Dokumentasi endpoint dapat diakses melalui Swagger UI pada:

```text
http://127.0.0.1:8001/docs
```

## Pengembangan dan Pengujian

Pengembangan aplikasi AKSARA dilakukan dengan memisahkan implementasi antarmuka pengguna, pengolahan data, penyimpanan database, dan layanan pengenalan wajah.

Pengujian aplikasi dapat dilakukan pada beberapa bagian, meliputi:

- Pengujian autentikasi dan hak akses pengguna.
- Pengujian pengelolaan data siswa dan guru.
- Pengujian pengelolaan jadwal dan pembagian tugas guru.
- Pengujian pencatatan absensi harian.
- Pengujian pencatatan absensi mata pelajaran.
- Pengujian deteksi dan pencocokan wajah.
- Pengujian penyimpanan data kehadiran.
- Pengujian rekapitulasi dan laporan.

## Troubleshooting

### 1. Backend Tidak Bisa Terhubung ke MySQL

Pastikan MySQL Server sudah aktif dan konfigurasi koneksi database pada file `.env` Backend sudah benar.

### 2. Frontend Tidak Bisa Mengakses Backend

Pastikan Backend sudah berjalan dan alamat API pada konfigurasi Frontend sudah sesuai.

### 3. Face Recognition Tidak Dapat Diakses

Pastikan virtual environment sudah aktif, dependensi Python telah terinstal, dan Face Recognition Service berjalan pada port 8001.

### 4. Uvicorn Tidak Dikenali

Pastikan virtual environment sudah aktif, kemudian jalankan:

```powershell
python -m pip install uvicorn
```

### 5. Aktivasi Virtual Environment Diblokir PowerShell

Jalankan perintah:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Kemudian aktifkan kembali virtual environment.

### 6. Port Sedang Digunakan

Periksa apakah layanan lain sedang menggunakan port yang sama. Apabila port diubah, sesuaikan pula alamat konfigurasi komunikasi antarlayanan.

## Pengembang

**Frisqi As’adur Rofiq Syafi’i**

NPM: 23312200

Program Studi Informatika

Universitas Teknokrat Indonesia

Tahun 2026

**AKSARA – Aplikasi Kehadiran Siswa dan Rekapitulasi**

SMKS Al Kirom Seputih Mataram
