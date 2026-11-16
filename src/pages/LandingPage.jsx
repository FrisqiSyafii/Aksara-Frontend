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
// DATA FASILITAS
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
// ==========================================
// NAVIGASI
// ==========================================
const NAV_ITEMS = [
  { label: "Beranda", href: "#beranda" },
  { label: "Profil", href: "#profil" },
  { label: "Pimpinan & Guru", href: "#guru" },
  { label: "Jurusan", href: "#jurusan" },
  { label: "Fasilitas", href: "#fasilitas" },
  { label: "Kontak", href: "#kontak" },
];
// ==========================================
// WARNA JURUSAN
// ==========================================
const colorMap = {
  blue: "bg-blue-50 text-blue-600",
  emerald: "bg-emerald-50 text-emerald-600",
  violet: "bg-violet-50 text-violet-600",
};
// ==========================================
// SECTION TITLE
// ==========================================
function SectionTitle({
  label,
  title,
  description,
  center = true,
}) {
  return (
    <div
      className={`mb-12 ${
        center ? "text-center" : "text-left"
      }`}
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
        {label}
      </span>
      <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-sm leading-7 text-slate-500 md:text-base ${
            center
              ? "mx-auto max-w-2xl"
              : "max-w-2xl"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
// ==========================================
// KOMPONEN TOMBOL NAVIGASI
// ==========================================
function NavigationLinks({ onClick }) {
  return (
    <>
      {NAV_ITEMS.map((item) => (
        <a
          key={item.href}
          href={item.href}
          onClick={onClick}
          className="group relative py-2 text-[12px] font-semibold text-slate-600 transition hover:text-blue-600"
        >
          {item.label}
          <span className="absolute bottom-0 left-0 h-0.5 w-0 rounded-full bg-blue-600 transition-all duration-300 group-hover:w-full" />
        </a>
      ))}
    </>
  );
}
// ==========================================
// LANDING PAGE
// ==========================================
export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return (
    <div
      className="min-h-screen overflow-x-hidden bg-white text-slate-800"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      {/* =====================================
          NAVBAR
      ===================================== */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 shadow-[0_3px_20px_rgba(15,23,42,0.04)] backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
          {/* LOGO */}
          <a
            href="#beranda"
            onClick={closeMenu}
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 p-1.5">
              <img
                src={SCHOOL.logo}
                alt="Logo SMKS Al Kirom"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold leading-tight tracking-wide text-blue-900 sm:text-base">
                SMKS AL KIROM
              </h1>
              <p className="mt-1 text-[10px] font-medium tracking-wide text-slate-500">
                Seputih Mataram
              </p>
            </div>
          </a>
          {/* NAVIGASI DESKTOP */}
          <nav className="hidden items-center gap-5 xl:gap-7 lg:flex">
            <NavigationLinks />
          </nav>
          {/* LOGIN DESKTOP */}
          <div className="hidden lg:block">
            <a
              href="/login"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3976df] to-[#2859bd] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-blue-500/30"
            >
              Login AKSARA
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </a>
          </div>
          {/* TOMBOL MOBILE */}
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="rounded-xl border border-slate-200 p-2.5 text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 lg:hidden"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <X size={23} />
            ) : (
              <Menu size={23} />
            )}
          </button>
        </div>
        {/* MOBILE NAVIGATION */}
        {menuOpen && (
          <nav className="border-t border-slate-100 bg-white px-5 pb-5 pt-3 shadow-xl lg:hidden">
            <div className="flex flex-col gap-1">
              <NavigationLinks onClick={closeMenu} />
              <a
                href="/login"
                onClick={closeMenu}
                className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-center text-xs font-bold text-white transition hover:bg-blue-700"
              >
                Login AKSARA
                <ArrowRight size={16} />
              </a>
            </div>
          </nav>
        )}
      </header>
      {/* =====================================
          HERO / BERANDA
      ===================================== */}
      <section
        id="beranda"
        className="relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-[#102d66] via-[#19468e] to-[#3976df]"
      >
        {/* DEKORASI BACKGROUND */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-[350px] w-[350px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 h-[450px] w-[450px] rounded-full bg-sky-400/10 blur-3xl" />
        <div className="pointer-events-none absolute right-1/3 top-1/3 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
          {/* HERO KIRI */}
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-[10px] font-semibold tracking-wide text-blue-100 backdrop-blur-sm">
              <GraduationCap size={17} />
              Portal Informasi Sekolah
            </div>
            <h2 className="max-w-2xl text-3xl font-extrabold leading-[1.25] tracking-tight text-white sm:text-4xl md:text-5xl lg:text-[52px]">
              Selamat Datang di{" "}
              <span className="text-sky-300">
                SMKS Al Kirom
              </span>
            </h2>
            <p className="mt-6 max-w-xl text-sm leading-8 text-blue-100 sm:text-base">
              Mengenal lingkungan sekolah, tenaga pendidik,
              kompetensi keahlian, fasilitas, serta layanan
              informasi dan administrasi kehadiran digital.
            </p>
            {/* TOMBOL HERO */}
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#profil"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-xs font-bold text-blue-800 shadow-xl transition hover:-translate-y-1 hover:bg-blue-50"
              >
                Jelajahi Profil Sekolah
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </a>
              <a
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <ShieldCheck size={17} />
                Masuk AKSARA
              </a>
            </div>
            {/* INFORMASI HERO */}
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-blue-100">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  size={17}
                  className="text-sky-300"
                />
                Informasi Sekolah
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2
                  size={17}
                  className="text-sky-300"
                />
                Layanan Digital
              </div>
            </div>
          </div>
          {/* HERO KANAN */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="rounded-[28px] border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur-md sm:p-5">
              <div className="rounded-[22px] bg-white p-5 shadow-xl sm:p-7">
                {/* IDENTITAS SEKOLAH */}
                <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-blue-50 p-2">
                    <img
                      src={SCHOOL.logo}
                      alt="Logo Sekolah"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-blue-600">
                      Sekolah Menengah Kejuruan
                    </p>
                    <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                      SMKS AL KIROM
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Seputih Mataram
                    </p>
                  </div>
                </div>
                {/* FITUR INFORMASI */}
                <div className="mt-6 space-y-3">
                  <div className="group flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 transition hover:border-blue-200 hover:bg-blue-50">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
                      <School size={23} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        Profil Sekolah
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Sejarah dan identitas sekolah
                      </p>
                    </div>
                    <ChevronRight
                      size={17}
                      className="ml-auto text-slate-400"
                    />
                  </div>
                  <div className="group flex items-center gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 transition hover:border-emerald-200 hover:bg-emerald-50">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
                      <GraduationCap size={23} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        Pendidikan Kejuruan
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Informasi kompetensi keahlian
                      </p>
                    </div>
                    <ChevronRight
                      size={17}
                      className="ml-auto text-slate-400"
                    />
                  </div>
                  <div className="group flex items-center gap-4 rounded-2xl border border-violet-100 bg-violet-50/70 p-4 transition hover:border-violet-200 hover:bg-violet-50">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 transition group-hover:bg-violet-600 group-hover:text-white">
                      <CalendarCheck2 size={23} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        AKSARA
                      </p>
                      <p className="mt-1 text-[10px] leading-5 text-slate-500">
                        Sistem kehadiran dan rekapitulasi absensi
                      </p>
                    </div>
                    <ChevronRight
                      size={17}
                      className="ml-auto shrink-0 text-slate-400"
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* FLOATING INFORMATION */}
            <div className="absolute -bottom-5 -left-2 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:-left-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Clock3 size={22} />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-900">
                    Layanan Informasi Digital
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Portal Sekolah & AKSARA
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* =====================================
          PROFIL DAN SEJARAH SEKOLAH
      ===================================== */}
      <section
        id="profil"
        className="scroll-mt-24 bg-white px-5 py-20 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <SectionTitle
            label="Tentang Sekolah"
            title="Profil dan Sejarah Sekolah"
            description="Mengenal identitas, sejarah perkembangan, serta arah pendidikan SMKS Al Kirom Seputih Mataram."
          />
          <div className="grid gap-7 lg:grid-cols-2">
            {/* SEJARAH */}
            <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#eaf2ff] via-blue-50 to-slate-50 p-7 sm:p-9">
              <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-blue-100/70" />
              <div className="relative z-10">
                <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                  <Building2 size={27} />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Sejarah Berdirinya Sekolah
                </h3>
                <p className="mt-5 text-sm leading-8 text-slate-600">
                  Bagian ini akan memuat sejarah berdirinya
                  SMKS Al Kirom Seputih Mataram, latar belakang
                  pendirian, perkembangan sekolah, serta
                  kontribusinya dalam penyelenggaraan
                  pendidikan kejuruan.
                </p>
                <div className="mt-6 rounded-2xl border border-blue-100 bg-white/80 p-5 text-sm leading-7 text-blue-800">
                  Silakan isi sejarah resmi sekolah, termasuk
                  tahun pendirian, tokoh pendiri, dan perkembangan
                  dari masa ke masa.
                </div>
                {SCHOOL.tahunBerdiri && (
                  <div className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-blue-600/20">
                    Berdiri Sejak {SCHOOL.tahunBerdiri}
                  </div>
                )}
              </div>
            </div>
            {/* IDENTITAS, VISI DAN MISI */}
            <div className="space-y-5">
              {/* IDENTITAS */}
              <div className="rounded-[24px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-7">
                <h3 className="flex items-center gap-3 text-lg font-extrabold text-slate-900">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <School size={22} />
                  </span>
                  Identitas Sekolah
                </h3>
                <div className="mt-6 space-y-4 text-xs">
                  <div className="flex flex-col gap-1.5 border-b border-slate-100 pb-4 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="text-slate-500">
                      Nama Sekolah
                    </span>
                    <span className="font-semibold text-slate-800 sm:text-right">
                      {SCHOOL.nama}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5 border-b border-slate-100 pb-4 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="text-slate-500">
                      Yayasan
                    </span>
                    <span className="font-semibold text-slate-800 sm:text-right">
                      {SCHOOL.yayasan}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="text-slate-500">
                      Lokasi
                    </span>
                    <span className="font-semibold text-slate-800 sm:text-right">
                      {SCHOOL.alamat}
                    </span>
                  </div>
                </div>
              </div>
              {/* VISI */}
              <div className="rounded-[24px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-7">
                <h3 className="flex items-center gap-3 text-lg font-extrabold text-slate-900">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <GraduationCap size={22} />
                  </span>
                  Visi Sekolah
                </h3>
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  Isi visi resmi SMKS Al Kirom berdasarkan
                  dokumen profil sekolah.
                </p>
              </div>
              {/* MISI */}
              <div className="rounded-[24px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-7">
                <h3 className="flex items-center gap-3 text-lg font-extrabold text-slate-900">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <CheckCircle2 size={22} />
                  </span>
                  Misi Sekolah
                </h3>
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  Isi butir-butir misi resmi sekolah pada
                  bagian ini.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* =====================================
          PIMPINAN DAN GURU
      ===================================== */}
      <section
        id="guru"
        className="scroll-mt-24 bg-[#f5f8fd] px-5 py-20 lg:px-8 lg:py-24"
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
                className="group overflow-hidden rounded-[24px] border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-900/10"
              >
                {/* FOTO */}
                <div className="relative flex h-56 items-center justify-center overflow-hidden bg-gradient-to-br from-blue-100 via-blue-50 to-slate-100">
                  <div className="absolute inset-0 opacity-30">
                    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-300 blur-2xl" />
                    <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-sky-300 blur-2xl" />
                  </div>
                  {guru.foto ? (
                    <img
                      src={guru.foto}
                      alt={guru.nama}
                      className="relative z-10 h-full w-full object-cover"
                    />
                  ) : (
                    <div className="relative z-10 flex h-28 w-28 items-center justify-center rounded-full border-[5px] border-white bg-gradient-to-br from-[#3976df] to-[#2859bd] text-3xl font-extrabold text-white shadow-xl shadow-blue-600/20">
                      {guru.initials}
                    </div>
                  )}
                </div>
                {/* INFORMASI GURU */}
                <div className="p-6 text-center">
                  <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-blue-600">
                    Tenaga Pendidik
                  </span>
                  <h3 className="mt-3 text-sm font-extrabold leading-6 text-slate-900">
                    {guru.nama}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-blue-600">
                    {guru.jabatan}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-7 text-center text-xs leading-6 text-slate-500">
            Nama dan foto di atas merupakan tempat pengisian data,
            bukan daftar guru resmi.
          </p>
        </div>
      </section>
      {/* =====================================
          JURUSAN / KOMPETENSI KEAHLIAN
      ===================================== */}
      <section
        id="jurusan"
        className="scroll-mt-24 bg-white px-5 py-20 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <SectionTitle
            label="Program Pendidikan"
            title="Kompetensi Keahlian"
            description="Informasi program pendidikan kejuruan yang dapat dipelajari oleh peserta didik."
          />
          <div className="grid gap-6 md:grid-cols-2">
            {JURUSAN.map((jurusan) => {
              const Icon = jurusan.icon;
              return (
                <div
                  key={jurusan.id}
                  className="group relative overflow-hidden rounded-[24px] border border-slate-100 bg-white p-7 shadow-[0_8px_30px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/10 sm:p-9"
                >
                  <div className="absolute -right-14 -top-14 h-44 w-44 rounded-full bg-blue-50 opacity-70 transition group-hover:scale-125" />
                  <div className="relative z-10">
                    <div
                      className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${
                        colorMap[jurusan.warna] || colorMap.blue
                      } transition group-hover:scale-105`}
                    >
                      <Icon size={31} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">
                      {jurusan.singkatan}
                    </span>
                    <h3 className="mt-3 min-h-14 text-xl font-extrabold leading-7 text-slate-900">
                      {jurusan.nama}
                    </h3>
                    <p className="mt-4 min-h-24 text-sm leading-7 text-slate-500">
                      {jurusan.deskripsi}
                    </p>
                    <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs font-bold text-blue-600">
                      Informasi Program
                      <ChevronRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-7 text-center text-xs leading-6 text-slate-500">
            Daftar ini merupakan template dan perlu disesuaikan
            dengan jurusan yang benar-benar tersedia.
          </p>
        </div>
      </section>
      {/* =====================================
          FASILITAS
      ===================================== */}
      <section
        id="fasilitas"
        className="scroll-mt-24 bg-[#f5f8fd] px-5 py-20 lg:px-8 lg:py-24"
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
                  className="group flex items-start gap-4 rounded-[22px] border border-slate-100 bg-white p-6 shadow-[0_5px_20px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition duration-300 group-hover:bg-blue-600 group-hover:text-white">
                    <Icon size={25} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {fasilitas.nama}
                    </h3>
                    <p className="mt-2 text-xs leading-7 text-slate-500">
                      {fasilitas.deskripsi}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-7 text-center text-xs leading-6 text-slate-500">
            Konfirmasi ketersediaan fasilitas sebelum
            dipublikasikan sebagai informasi resmi sekolah.
          </p>
        </div>
      </section>
      {/* =====================================
          TENTANG AKSARA
      ===================================== */}
      <section className="bg-white px-5 py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#102d66] via-[#19468e] to-[#3976df] px-7 py-12 shadow-2xl shadow-blue-900/10 sm:px-10 md:px-14 md:py-16">
            {/* DEKORASI */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-white/5" />
            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-2">
              {/* KONTEN KIRI */}
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-200">
                  <ShieldCheck size={15} />
                  Transformasi Digital Sekolah
                </span>
                <h2 className="mt-6 text-3xl font-extrabold text-white md:text-4xl">
                  Mengenal AKSARA
                </h2>
                <p className="mt-3 text-sm font-semibold leading-7 text-sky-200">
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
                  className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-xs font-bold text-blue-800 shadow-xl transition hover:-translate-y-1 hover:bg-blue-50"
                >
                  Masuk ke Sistem AKSARA
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </a>
              </div>
              {/* FITUR AKSARA */}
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
                      className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm transition hover:bg-white/15"
                    >
                      <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
                        <Icon size={24} />
                      </div>
                      <h3 className="text-xs font-bold leading-6 text-white">
                        {item.label}
                      </h3>
                      <p className="mt-2 text-[10px] leading-6 text-blue-100">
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
      {/* =====================================
          KONTAK
      ===================================== */}
      <section
        id="kontak"
        className="scroll-mt-24 bg-[#f5f8fd] px-5 py-20 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <SectionTitle
            label="Hubungi Kami"
            title="Informasi dan Kontak Sekolah"
            description="Temukan informasi alamat dan saluran komunikasi resmi sekolah."
          />
          <div className="grid gap-5 md:grid-cols-3">
            {/* ALAMAT */}
            <div className="group rounded-[24px] border border-slate-100 bg-white p-7 shadow-[0_5px_20px_rgba(15,23,42,0.04)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                <MapPin size={25} />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Alamat
              </h3>
              <p className="mt-3 text-xs leading-7 text-slate-500">
                {SCHOOL.alamat}
              </p>
            </div>
            {/* TELEPON */}
            <div className="group rounded-[24px] border border-slate-100 bg-white p-7 shadow-[0_5px_20px_rgba(15,23,42,0.04)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                <Phone size={25} />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Telepon
              </h3>
              <p className="mt-3 text-xs leading-7 text-slate-500">
                {SCHOOL.telepon || "Belum diisi"}
              </p>
            </div>
            {/* EMAIL */}
            <div className="group rounded-[24px] border border-slate-100 bg-white p-7 shadow-[0_5px_20px_rgba(15,23,42,0.04)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white">
                <Mail size={25} />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Email
              </h3>
              <p className="mt-3 break-words text-xs leading-7 text-slate-500">
                {SCHOOL.email || "Belum diisi"}
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* =====================================
          FOOTER
      ===================================== */}
      <footer className="bg-[#101e36] px-5 pb-8 pt-16 text-white lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-3">
            {/* IDENTITAS */}
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white p-1.5">
                  <img
                    src={SCHOOL.logo}
                    alt="Logo SMKS Al Kirom"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold tracking-wide">
                    SMKS AL KIROM
                  </h3>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Seputih Mataram
                  </p>
                </div>
              </div>
              <p className="mt-5 max-w-xs text-xs leading-7 text-slate-400">
                Portal informasi sekolah dan akses
                sistem digital AKSARA.
              </p>
            </div>
            {/* NAVIGASI */}
            <div>
              <h3 className="mb-6 text-sm font-bold">
                Navigasi
              </h3>
              <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="text-xs text-slate-400 transition hover:translate-x-1 hover:text-sky-300"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
            {/* TENTANG AKSARA */}
            <div>
              <h3 className="mb-6 text-sm font-bold">
                Tentang AKSARA
              </h3>
              <p className="text-xs leading-7 text-slate-400">
                Sistem informasi digital untuk mendukung
                pengelolaan absensi dan rekapitulasi
                kehadiran siswa.
              </p>
              <a
                href="/login"
                className="group mt-5 inline-flex items-center gap-2 text-xs font-bold text-sky-300 transition hover:text-white"
              >
                Login Sistem
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </a>
            </div>
          </div>
          {/* COPYRIGHT */}
          <div className="flex flex-col justify-between gap-3 pt-7 text-[10px] text-slate-400 sm:flex-row">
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
