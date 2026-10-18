
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Laptop,
  LibraryBig,
  MapPin,
  Menu,
  Monitor,
  School,
  ShieldCheck,
  Users,
  Wrench,
  X,
  Clock3,
  Mail,
  Phone,
  Shirt,
} from "lucide-react";
import "../index.css";

// ==========================================
// IDENTITAS SEKOLAH
// Ganti data sesuai informasi resmi sekolah
// ==========================================

const SCHOOL = {
  nama: "SMKS AL KIROM SEPUTIH MATARAM",
  yayasan: "Yayasan Baitul Kirom Seputih Mataram",
  alamat: "Seputih Mataram, Lampung Tengah",
  email: "",
  telepon: "",
  tahunBerdiri: "",
  logo: "/smk-al-kirom.png",
  logoYayasan: "/yayasan.png",
};

// ==========================================
// DATA JURUSAN
// Ini template, sesuaikan dengan jurusan asli
// ==========================================

const JURUSAN = [
  {
    id: 1,
    singkatan: "TB",
    nama: "Desain dan Produksi Tata Busana",
    deskripsi:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    icon: Shirt,
    warna: "blue",
  },
  {
    id: 2,
    singkatan: "Jurusan 2",
    nama: "Desain Komunikasi Visual",
    deskripsi:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    icon: Monitor,
    warna: "emerald",
  },
];

// ==========================================
// DATA PIMPINAN DAN GURU
// Isi berdasarkan data resmi sekolah
// ==========================================

const PENDIDIK = [
  {
    id: 1,
    nama: "Syahrul Azis, S.Pd., M.Pd.",
    jabatan: "Kepala Sekolah",
    foto: "",
    initials: "KS",
  },
  {
    id: 2,
    nama: "Ayu Purwati, S.Pd.",
    jabatan: "Wakil Kepala Sekolah Bidang Kurikulum",
    foto: "",
    initials: "WK",
  },
  {
    id: 3,
    nama: "Fahris Faizin, S.Ag.",
    jabatan: "Wakil Kepala Sekolah Bidang Kesiswaan",
    foto: "",
    initials: "WK",
  },
  {
    id: 4,
    nama: "Ahmad Thohir, S.Pd.",
    jabatan: "Guru Mata Pelajaran",
    foto: "",
    initials: "G1",
  },
];

// ==========================================
// FASILITAS
// Sesuaikan dengan fasilitas nyata sekolah
// ==========================================

const FASILITAS = [
  {
    nama: "Ruang Kelas",
    deskripsi:
      "Ruang pembelajaran untuk kegiatan belajar mengajar.",
    icon: School,
  },
  {
    nama: "Laboratorium Komputer",
    deskripsi:
      "Sarana praktik untuk mendukung pembelajaran teknologi.",
    icon: Laptop,
  },
  {
    nama: "Perpustakaan",
    deskripsi:
      "Sarana pembelajaran dan pengembangan literasi siswa.",
    icon: LibraryBig,
  },
  {
    nama: "Ruang Praktik",
    deskripsi:
      "Area praktik yang mendukung kompetensi keahlian siswa.",
    icon: Wrench,
  },
  {
    nama: "Ruang Guru",
    deskripsi:
      "Ruang kerja dan koordinasi tenaga pendidik.",
    icon: Users,
  },
  {
    nama: "Sarana Digital",
    deskripsi:
      "Pemanfaatan teknologi untuk mendukung layanan sekolah.",
    icon: Monitor,
  },
];

const NAV_ITEMS = [
  { label: "Beranda", href: "#beranda" },
  { label: "Profil", href: "#profil" },
  { label: "Pimpinan & Guru", href: "#guru" },
  { label: "Jurusan", href: "#jurusan" },
  { label: "Fasilitas", href: "#fasilitas" },
  { label: "Kontak", href: "#kontak" },
];

const colorMap = {
  blue: "bg-blue-100 text-blue-700",
  emerald: "bg-emerald-100 text-emerald-700",
  violet: "bg-violet-100 text-violet-700",
};

// ==========================================
// KOMPONEN JUDUL SECTION
// ==========================================

function SectionTitle({ label, title, description, center = true }) {
  return (
    <div
      className={`mb-10 ${
        center ? "text-center" : "text-left"
      }`}
    >
      <span className="inline-flex rounded-full bg-blue-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
        {label}
      </span>

      <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
        {title}
      </h2>

      {description && (
        <p
          className={`mt-4 text-sm leading-7 text-slate-500 md:text-base ${
            center ? "mx-auto max-w-2xl" : "max-w-2xl"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

// ==========================================
// LANDING PAGE
// ==========================================

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">

      {/* ======================================
          NAVBAR
      ====================================== */}

      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">

          <a
            href="#beranda"
            onClick={closeMenu}
            className="flex min-w-0 items-center gap-3"
          >
            <img
              src={SCHOOL.logo}
              alt="Logo SMKS Al Kirom"
              className="h-12 w-12 shrink-0 object-contain"
            />

            <div className="min-w-0">
              <h1 className="text-sm font-extrabold leading-tight text-blue-900 sm:text-base">
                SMKS AL KIROM
              </h1>

              <p className="text-[11px] font-medium text-slate-500">
                Seputih Mataram
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-5 lg:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-semibold text-slate-600 transition hover:text-blue-600"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:block">
            <a
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Login AKSARA
              <ArrowRight size={17} />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="rounded-xl border border-slate-200 p-2.5 text-slate-700 lg:hidden"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>

        {menuOpen && (
          <nav className="border-t border-slate-100 bg-white px-5 pb-5 pt-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                >
                  {item.label}
                </a>
              ))}

              <a
                href="/login"
                onClick={closeMenu}
                className="mt-3 rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-bold text-white"
              >
                Login AKSARA
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* ======================================
          HERO / BERANDA
      ====================================== */}

      <section
        id="beranda"
        className="relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700"
      >
        <div className="pointer-events-none absolute -right-20 -top-28 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-0 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">

          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-blue-100">
              <GraduationCap size={16} />
              Portal Informasi Sekolah
            </div>

            <h2 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-white md:text-5xl lg:text-6xl">
              Selamat Datang di{" "}
              <span className="text-sky-300">
                SMKS Al Kirom
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-blue-100">
              Mengenal lingkungan sekolah, tenaga pendidik,
              kompetensi keahlian, fasilitas, serta layanan
              informasi dan administrasi kehadiran digital.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#profil"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-800 shadow-lg transition hover:bg-blue-50"
              >
                Jelajahi Profil Sekolah
                <ArrowRight size={18} />
              </a>

              <a
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <ShieldCheck size={18} />
                Masuk AKSARA
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-5 text-sm text-blue-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-sky-300" />
                Informasi Sekolah
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-sky-300" />
                Layanan Digital
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="rounded-3xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur">
              <div className="rounded-2xl bg-white p-6 md:p-8">

                <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                  <img
                    src={SCHOOL.logo}
                    alt="Logo Sekolah"
                    className="h-16 w-16 object-contain"
                  />

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Sekolah Menengah Kejuruan
                    </p>

                    <h3 className="mt-1 text-xl font-extrabold text-slate-900">
                      SMKS AL KIROM
                    </h3>

                    <p className="text-xs text-slate-500">
                      Seputih Mataram
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex items-center gap-4 rounded-xl bg-blue-50 p-4">
                    <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                      <School size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">
                        Profil Sekolah
                      </p>
                      <p className="text-xs text-slate-500">
                        Sejarah dan identitas sekolah
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 rounded-xl bg-emerald-50 p-4">
                    <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                      <GraduationCap size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">
                        Pendidikan Kejuruan
                      </p>
                      <p className="text-xs text-slate-500">
                        Informasi kompetensi keahlian
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 rounded-xl bg-violet-50 p-4">
                    <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
                      <CalendarCheck2 size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">
                        AKSARA
                      </p>
                      <p className="text-xs text-slate-500">
                        Sistem kehadiran dan rekapitulasi absensi
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 rounded-2xl border border-white/20 bg-white px-4 py-3 shadow-xl md:-left-8">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-100 p-2 text-blue-600">
                  <Clock3 size={22} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Layanan Informasi Digital
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Portal Sekolah & AKSARA
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ======================================
          PROFIL DAN SEJARAH SEKOLAH
      ====================================== */}

      <section
        id="profil"
        className="scroll-mt-24 bg-white px-5 py-20 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">

          <SectionTitle
            label="Tentang Sekolah"
            title="Profil dan Sejarah Sekolah"
            description="Mengenal identitas, sejarah perkembangan, serta arah pendidikan SMKS Al Kirom Seputih Mataram."
          />

          <div className="grid gap-8 lg:grid-cols-2">

            <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-slate-50 p-8 md:p-10">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
                <Building2 size={28} />
              </div>

              <h3 className="text-2xl font-bold text-slate-900">
                Sejarah Berdirinya Sekolah
              </h3>

              <p className="mt-5 text-sm leading-8 text-slate-600">
                Bagian ini akan memuat sejarah berdirinya
                SMKS Al Kirom Seputih Mataram, latar belakang
                pendirian, perkembangan sekolah, serta
                kontribusinya dalam penyelenggaraan
                pendidikan kejuruan.
              </p>

              <p className="mt-4 rounded-xl border border-blue-100 bg-white p-4 text-sm leading-7 text-blue-800">
                Silakan isi sejarah resmi sekolah, termasuk
                tahun pendirian, tokoh pendiri, dan perkembangan
                dari masa ke masa.
              </p>

              {SCHOOL.tahunBerdiri && (
                <div className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white">
                  Berdiri Sejak {SCHOOL.tahunBerdiri}
                </div>
              )}
            </div>

            <div className="space-y-5">

              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                <h3 className="flex items-center gap-3 text-xl font-bold text-slate-900">
                  <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <School size={22} />
                  </span>
                  Identitas Sekolah
                </h3>

                <div className="mt-5 space-y-4 text-sm">
                  <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:justify-between">
                    <span className="text-slate-500">Nama Sekolah</span>
                    <span className="font-semibold text-slate-800">
                      {SCHOOL.nama}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:justify-between">
                    <span className="text-slate-500">Yayasan</span>
                    <span className="font-semibold text-slate-800">
                      {SCHOOL.yayasan}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                    <span className="text-slate-500">Lokasi</span>
                    <span className="font-semibold text-slate-800">
                      {SCHOOL.alamat}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">
                  Visi Sekolah
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Isi visi resmi SMKS Al Kirom berdasarkan
                  dokumen profil sekolah.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">
                  Misi Sekolah
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Isi butir-butir misi resmi sekolah pada
                  bagian ini.
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ======================================
          PIMPINAN DAN GURU
      ====================================== */}

      <section
        id="guru"
        className="scroll-mt-24 bg-slate-50 px-5 py-20 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">

          <SectionTitle
            label="Sumber Daya Manusia"
            title="Pimpinan dan Tenaga Pendidik"
            description="Mengenal pimpinan sekolah serta tenaga pendidik yang berperan dalam kegiatan pendidikan."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PENDIDIK.map((guru) => (
              <div
                key={guru.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-52 items-center justify-center bg-gradient-to-br from-blue-100 to-slate-100">
                  {guru.foto ? (
                    <img
                      src={guru.foto}
                      alt={guru.nama}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-blue-600 text-3xl font-extrabold text-white shadow-lg">
                      {guru.initials}
                    </div>
                  )}
                </div>

                <div className="p-6 text-center">
                  <h3 className="font-bold text-slate-900">
                    {guru.nama}
                  </h3>

                  <p className="mt-2 text-sm text-blue-600">
                    {guru.jabatan}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Nama dan foto di atas merupakan tempat pengisian data,
            bukan daftar guru resmi.
          </p>

        </div>
      </section>

      {/* ======================================
          JURUSAN / KOMPETENSI KEAHLIAN
      ====================================== */}

      <section
        id="jurusan"
        className="scroll-mt-24 bg-white px-5 py-20 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">

          <SectionTitle
            label="Program Pendidikan"
            title="Kompetensi Keahlian"
            description="Informasi program pendidikan kejuruan yang dapat dipelajari oleh peserta didik."
          />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
            {JURUSAN.map((jurusan) => {
              const Icon = jurusan.icon;

              return (
                <div
                  key={jurusan.id}
                  className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:border-blue-200 hover:shadow-lg"
                >
                  <div
                    className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${
                      colorMap[jurusan.warna] || colorMap.blue
                    }`}
                  >
                    <Icon size={31} />
                  </div>

                  <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                    {jurusan.singkatan}
                  </span>

                  <h3 className="mt-2 min-h-14 text-xl font-bold text-slate-900">
                    {jurusan.nama}
                  </h3>

                  <p className="mt-4 min-h-24 text-sm leading-7 text-slate-500">
                    {jurusan.deskripsi}
                  </p>

                  <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-5 text-sm font-semibold text-blue-600">
                    Informasi Program
                    <ChevronRight size={17} />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Daftar ini merupakan template dan perlu disesuaikan
            dengan jurusan yang benar-benar tersedia.
          </p>

        </div>
      </section>

      {/* ======================================
          FASILITAS
      ====================================== */}

      <section
        id="fasilitas"
        className="scroll-mt-24 bg-slate-50 px-5 py-20 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">

          <SectionTitle
            label="Lingkungan Pendidikan"
            title="Fasilitas Sekolah"
            description="Sarana dan prasarana yang mendukung proses pembelajaran dan kegiatan sekolah."
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FASILITAS.map((fasilitas) => {
              const Icon = fasilitas.icon;

              return (
                <div
                  key={fasilitas.nama}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Icon size={24} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      {fasilitas.nama}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-slate-500">
                      {fasilitas.deskripsi}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Konfirmasi ketersediaan fasilitas sebelum
            dipublikasikan sebagai informasi resmi sekolah.
          </p>

        </div>
      </section>

      {/* ======================================
          TENTANG AKSARA
      ====================================== */}

      <section className="bg-white px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 to-blue-700 px-8 py-12 md:px-14 md:py-16">
            <div className="grid items-center gap-10 lg:grid-cols-2">

              <div>
                <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-sky-200">
                  Transformasi Digital Sekolah
                </span>

                <h2 className="mt-5 text-3xl font-extrabold text-white md:text-4xl">
                  Mengenal AKSARA
                </h2>

                <p className="mt-2 font-semibold text-sky-200">
                  Aplikasi Kehadiran Siswa dan Rekapitulasi Absensi
                </p>

                <p className="mt-5 max-w-xl text-sm leading-8 text-blue-100">
                  AKSARA merupakan sistem informasi yang
                  dikembangkan untuk membantu pencatatan,
                  pemantauan, dan rekapitulasi kehadiran
                  siswa secara digital.
                </p>

                <a
                  href="/login"
                  className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-800 transition hover:bg-blue-50"
                >
                  Masuk ke Sistem AKSARA
                  <ArrowRight size={18} />
                </a>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: CalendarCheck2,
                    label: "Absensi Harian",
                    desc: "Pencatatan kehadiran siswa",
                  },
                  {
                    icon: BookOpen,
                    label: "Absensi Mata Pelajaran",
                    desc: "Pemantauan kehadiran per mapel",
                  },
                  {
                    icon: Users,
                    label: "Data Siswa",
                    desc: "Pengelolaan identitas siswa",
                  },
                  {
                    icon: ShieldCheck,
                    label: "Laporan Absensi",
                    desc: "Rekapitulasi dan ekspor data",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-white/20 bg-white/10 p-5"
                    >
                      <div className="mb-4 inline-flex rounded-xl bg-white/15 p-3 text-white">
                        <Icon size={25} />
                      </div>

                      <h3 className="font-bold text-white">
                        {item.label}
                      </h3>

                      <p className="mt-2 text-xs leading-6 text-blue-100">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ======================================
          KONTAK
      ====================================== */}

      <section
        id="kontak"
        className="scroll-mt-24 bg-slate-50 px-5 py-20 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">

          <SectionTitle
            label="Hubungi Kami"
            title="Informasi dan Kontak Sekolah"
            description="Temukan informasi alamat dan saluran komunikasi resmi sekolah."
          />

          <div className="grid gap-6 md:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-7">
              <div className="mb-5 inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
                <MapPin size={26} />
              </div>

              <h3 className="font-bold text-slate-900">
                Alamat
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                {SCHOOL.alamat}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-7">
              <div className="mb-5 inline-flex rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <Phone size={26} />
              </div>

              <h3 className="font-bold text-slate-900">
                Telepon
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                {SCHOOL.telepon || "Belum diisi"}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-7">
              <div className="mb-5 inline-flex rounded-xl bg-violet-50 p-3 text-violet-600">
                <Mail size={26} />
              </div>

              <h3 className="font-bold text-slate-900">
                Email
              </h3>

              <p className="mt-3 break-words text-sm leading-7 text-slate-500">
                {SCHOOL.email || "Belum diisi"}
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ======================================
          FOOTER
      ====================================== */}

      <footer className="bg-slate-950 px-5 pb-8 pt-14 text-white lg:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-3">

            <div>
              <div className="flex items-center gap-3">
                <img
                  src={SCHOOL.logo}
                  alt="Logo SMKS Al Kirom"
                  className="h-14 w-14 object-contain"
                />

                <div>
                  <h3 className="font-extrabold">
                    SMKS AL KIROM
                  </h3>

                  <p className="text-xs text-slate-400">
                    Seputih Mataram
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-7 text-slate-400">
                Portal informasi sekolah dan akses
                sistem digital AKSARA.
              </p>
            </div>

            <div>
              <h3 className="mb-5 font-bold">
                Navigasi
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="text-sm text-slate-400 hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-5 font-bold">
                Tentang AKSARA
              </h3>

              <p className="text-sm leading-7 text-slate-400">
                Sistem informasi digital untuk mendukung
                pengelolaan absensi dan rekapitulasi
                kehadiran siswa.
              </p>

              <a
                href="/login"
                className="mt-5 inline-flex items-center gap-2 font-bold text-sky-300 hover:text-white"
              >
                Login Sistem
                <ArrowRight size={16} />
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 pt-7 text-xs text-slate-400 sm:flex-row">
            <p>
              © {new Date().getFullYear()} SMKS Al Kirom Seputih Mataram.
            </p>

            <p>
              Powered by AKSARA
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}
