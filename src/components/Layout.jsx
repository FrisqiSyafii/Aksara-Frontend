
import { useEffect, useState } from "react";
import { apiGet } from "../services/api";
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

import Swal from "sweetalert2";

import {
  LayoutDashboard,
  Users,
  UserRound,
  ClipboardCheck,
  FileText,
  Settings,
  UserCircle,
  LogOut,
  Pencil,
  ClipboardList,
  CalendarDays,
  BookOpen,
  BarChart3,
  Menu,
  X,
  ChevronRight,
  ScanFace,
  ShieldCheck,
} from "lucide-react";

// ========================================
// ROLE AKSARA
// ========================================

const ALL_ROLES = [
  "admin",
  "guru",
  "kepala_sekolah",
];

const ADMIN_GURU = ["admin", "guru"];

// ========================================
// MENU SIDEBAR
// ========================================

const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ALL_ROLES,
  },
  {
    name: "Absensi Wajah",
    path: "/absensi-wajah",
    icon: ScanFace,
    roles: ["admin"],
  },
  {
    name: "Data Siswa",
    path: "/data-siswa",
    icon: Users,
    roles: ["admin"],
  },
  {
    name: "Data Guru",
    path: "/data-guru",
    icon: UserRound,
    roles: ["admin"],
  },
  {
    name: "Absensi",
    path: "/absensi",
    icon: ClipboardCheck,
    roles: ADMIN_GURU,
  },
  {
    name: "Absensi Mata Pelajaran",
    path: "/absensi-mapel",
    icon: BookOpen,
    roles: ADMIN_GURU,
  },
  {
    name: "Pembagian Tugas",
    path: "/pembagian-tugas",
    icon: ClipboardList,
    roles: ["admin"],
  },
  {
    name: "Jadwal Pelajaran",
    path: "/jadwal-pelajaran",
    icon: CalendarDays,
    roles: ["admin", "guru"]
  },
  {
    name: "Rekapitulasi",
    path: "/rekapitulasi",
    icon: FileText,
    roles: ALL_ROLES,
  },
  {
    name: "Laporan Absensi",
    path: "/laporan-absensi",
    icon: BarChart3,
    roles: ALL_ROLES,
  },
  // {
  //   name: "Pengesahan Laporan",
  //   path: "/pengesahan-laporan",
  //   icon: ShieldCheck,
  //   roles: ["admin", "kepala_sekolah"],
  // },
  {
    name: "Pengaturan",
    path: "/pengaturan",
    icon: Settings,
    roles: ["admin"],
  },
  {
    name: "Edit Profil",
    path: "/edit-profil",
    icon: Pencil,
    roles: ["guru"],
  },
];

// ========================================
// AMBIL USER LOGIN
// ========================================

const getCurrentUser = () => {
  try {
    const data = localStorage.getItem("currentUser");

    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

// ========================================
// FORMAT NAMA ROLE
// ========================================

const getRoleName = (role) => {
  switch (role) {
    case "admin":
      return "Admin Sekolah";

    case "guru":
      return "Guru";

    case "kepala_sekolah":
      return "Kepala Sekolah";

    default:
      return "Pengguna";
  }
};

// ========================================
// FORMAT TANGGAL DAN JAM WIB
// ========================================

const formatDate = (date) => {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
};

const formatTime = (date) => {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date);
};

// ========================================
// COMPONENT LAYOUT
// ========================================

function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());

  const [namaSekolah, setNamaSekolah] = useState("");

  const currentUser = getCurrentUser();
  const userRole = currentUser?.role || "";

  const filteredMenu = menuItems.filter((item) =>
    item.roles.includes(userRole)
  );

  // ========================================
  // JAM REALTIME
  // ========================================

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // ========================================
  // TUTUP SIDEBAR SAAT PINDAH HALAMAN
  // ========================================

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // ========================================
  // ESC UNTUK MENUTUP SIDEBAR
  // ========================================

  useEffect(() => {
    if (!sidebarOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [sidebarOpen]);

  // ========================================
  // AMBIL NAMA SEKOLAH DARI DATABASE
  // ========================================

  useEffect(() => {
    let active = true;

    const loadNamaSekolah = async () => {
      try {
        const response = await apiGet("/settings");

        const body =
          response?.data?.success !== undefined
            ? response.data
            : response;

        if (active && body?.success && body?.data) {
          setNamaSekolah(body.data.namaSekolah || "");
        }
      } catch (error) {
        console.error(
          "Gagal mengambil nama sekolah:",
          error
        );
      }
    };

    loadNamaSekolah();

    return () => {
      active = false;
    };
  }, []);

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = async () => {
    setSidebarOpen(false);

    const result = await Swal.fire({
      title: "Keluar dari Sistem?",
      text: "Anda harus login kembali untuk mengakses sistem.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Logout",
      cancelButtonText: "Batal",
      reverseButtons: true,
      buttonsStyling: false,
      customClass: {
        popup: "rounded-2xl",
        title: "text-xl font-bold text-slate-800",
        htmlContainer: "text-sm text-slate-500",
        confirmButton:
          "rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white ml-2",
        cancelButton:
          "rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 mr-2",
      },
    });

    if (!result.isConfirmed) return;

    localStorage.removeItem("currentUser");
    localStorage.removeItem("token");

    await Swal.fire({
      title: "Logout Berhasil",
      text: "Anda telah berhasil keluar dari sistem.",
      icon: "success",
      timer: 1500,
      timerProgressBar: true,
      showConfirmButton: false,
      allowOutsideClick: false,
      allowEscapeKey: false,
      customClass: {
        popup: "rounded-2xl",
        title: "text-xl font-bold text-slate-800",
        htmlContainer: "text-sm text-slate-500",
      },
    });

    navigate("/login", { replace: true });
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="min-h-screen bg-slate-100">

      {/* ====================================
          OVERLAY MOBILE / TABLET
      ==================================== */}

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setSidebarOpen(false)}
          className="
            print:hidden
            fixed inset-0 z-40
            bg-slate-900/50
            backdrop-blur-[2px]
            lg:hidden
          "
        />
      )}

      {/* ====================================
          SIDEBAR
      ==================================== */}

      <aside
        id="main-sidebar"
        aria-label="Navigasi utama"
        className={`
          print:hidden
          fixed left-0 top-0 z-50
          flex h-screen w-64 flex-col
          border-r border-slate-200
          bg-white shadow-xl
          transition-transform duration-300 ease-in-out
          lg:z-40 lg:translate-x-0 lg:shadow-none
          ${sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
          }
        `}
      >

        {/* LOGO */}

        <div
          className="
            flex h-20 shrink-0 items-center
            justify-between gap-3
            border-b border-slate-200 px-5
          "
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl bg-white
              "
            >
              <img
                src="/smk-al-kirom.png"
                alt="Logo SMK Al Kirom"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-slate-800 lg:text-xl">
                AKSARA
              </h1>
            </div>
          </div>

          {/* TOMBOL TUTUP MOBILE */}

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup sidebar"
            className="
              flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-lg text-slate-500
              transition hover:bg-slate-100
              lg:hidden
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* ====================================
            MENU SIDEBAR
        ==================================== */}

        <nav className="min-h-0 flex-1 overflow-y-auto p-4">
          <p
            className="
              mb-3 px-3 text-xs font-semibold
              uppercase tracking-wider text-slate-400
            "
          >
            Menu Utama
          </p>

          <div className="space-y-1">
            {filteredMenu.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `
                    group flex items-center gap-3
                    rounded-xl px-3 py-3
                    text-sm font-medium
                    transition-colors duration-200
                    ${isActive
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }
                  `}
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={20}
                        className="shrink-0"
                      />

                      <span className="min-w-0 flex-1">
                        {item.name}
                      </span>

                      {isActive && (
                        <ChevronRight
                          size={16}
                          className="shrink-0 text-blue-500"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* ====================================
            INFORMASI USER
        ==================================== */}

        <div
          className="
            shrink-0 border-t border-slate-200
            bg-white p-4
          "
        >
          <div
            className="
              mb-3 flex items-center gap-3
              rounded-xl bg-slate-50 p-3
            "
          >
            <UserCircle
              size={36}
              className="shrink-0 text-slate-400"
            />

            <div className="min-w-0">
              <p
                className="
                  truncate text-sm font-semibold
                  text-slate-700
                "
                title={currentUser?.nama || ""}
              >
                {currentUser?.nama || "Pengguna"}
              </p>

              <p className="text-xs text-slate-400">
                {getRoleName(userRole)}
              </p>
            </div>
          </div>

          {/* LOGOUT */}

          <button
            type="button"
            onClick={handleLogout}
            className="
              flex w-full items-center gap-3
              rounded-xl px-3 py-3
              text-sm font-medium text-red-500
              transition hover:bg-red-50
              hover:text-red-600
            "
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ====================================
          KONTEN UTAMA
      ==================================== */}

      <div className="min-w-0 lg:ml-64 print:ml-0">

        {/* ====================================
            HEADER
        ==================================== */}

        <header
          className="
            print:hidden
            sticky top-0 z-30
            flex h-16 items-center justify-between
            border-b border-slate-200
            bg-white px-4 shadow-sm
            sm:px-6 lg:h-20 lg:px-8
          "
        >
          {/* HEADER KIRI */}

          <div
            className="
              flex min-w-0 items-center gap-3
              sm:gap-4
            "
          >
            {/* HAMBURGER */}

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              aria-controls="main-sidebar"
              aria-expanded={sidebarOpen}
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl border border-slate-200
                text-slate-600
                transition hover:bg-slate-50
                lg:hidden
              "
            >
              <Menu size={22} />
            </button>

            {/* JUDUL HEADER */}

            <div className="min-w-0">
              <h2
                className="
                  truncate text-sm font-bold
                  text-slate-800
                  sm:text-base lg:text-lg
                "
              >
                Aplikasi Kehadiran Siswa dan Rekapitulasi
              </h2>

              <p
                className="truncate text-xs text-slate-500"
                title={namaSekolah}
              >
                {namaSekolah || "Memuat nama sekolah..."}
              </p>
            </div>
          </div>

          {/* HEADER KANAN */}

          <div
            className="
              ml-3 flex shrink-0 items-center gap-3
              sm:gap-4 lg:gap-5
            "
          >
            {/* TANGGAL DAN JAM DESKTOP */}

            <div className="hidden text-right xl:block">
              <p
                className="
                  text-sm font-semibold capitalize
                  text-slate-700
                "
              >
                {formatDate(currentDate)}
              </p>

              <p
                className="
                  text-xs font-medium text-blue-600
                "
              >
                {formatTime(currentDate)} WIB
              </p>
            </div>
          </div>
        </header>

        {/* ====================================
            INFO WAKTU MOBILE / TABLET
        ==================================== */}

        <div
          className="
            print:hidden
            flex items-center justify-between
            gap-3 border-b border-slate-200
            bg-white px-4 py-2
            sm:px-6 xl:hidden
          "
        >
          <div className="flex min-w-0 items-center gap-2">
            <CalendarDays
              size={14}
              className="shrink-0 text-blue-600"
            />

            <span
              className="
                truncate text-xs capitalize
                text-slate-500
              "
            >
              {formatDate(currentDate)}
            </span>
          </div>

          <span
            className="
              shrink-0 text-xs font-semibold
              text-blue-600
            "
          >
            {formatTime(currentDate)} WIB
          </span>
        </div>

        {/* ====================================
            PAGE CONTENT
        ==================================== */}

        <main
          className="
            min-w-0 p-4
            sm:p-6 lg:p-8
            print:p-0
          "
        >
          <div className="min-w-0 max-w-full">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
}

export default Layout;
