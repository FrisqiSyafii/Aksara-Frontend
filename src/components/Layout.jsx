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
  ChevronDown,
  ScanFace,
  Home,
  Database,
} from "lucide-react";
// ========================================
// ROLE AKSARA
// ========================================
const ALL_ROLES = [
  "admin",
  "guru",
  "kepala_sekolah",
];
const ADMIN_GURU = [
  "admin",
  "guru",
];
// ========================================
// MENU SIDEBAR
// ========================================
const menuItems = [
  // MENU UTAMA
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ALL_ROLES,
    group: "MENU UTAMA",
  },
  // MASTER DATA
  {
    name: "Absensi Wajah",
    path: "/absensi-wajah",
    icon: ScanFace,
    roles: ["admin"],
    group: "MASTER DATA",
  },
  {
    name: "Data Siswa",
    path: "/data-siswa",
    icon: Users,
    roles: ["admin"],
    group: "MASTER DATA",
  },
  {
    name: "Data Guru",
    path: "/data-guru",
    icon: UserRound,
    roles: ["admin"],
    group: "MASTER DATA",
  },
  {
    name: "Absensi",
    path: "/absensi",
    icon: ClipboardCheck,
    roles: ADMIN_GURU,
    group: "MASTER DATA",
  },
  {
    name: "Absensi Mata Pelajaran",
    path: "/absensi-mapel",
    icon: BookOpen,
    roles: ADMIN_GURU,
    group: "MASTER DATA",
  },
  {
    name: "Pembagian Tugas",
    path: "/pembagian-tugas",
    icon: ClipboardList,
    roles: ["admin"],
    group: "MASTER DATA",
  },
  {
    name: "Jadwal Pelajaran",
    path: "/jadwal-pelajaran",
    icon: CalendarDays,
    roles: ALL_ROLES,
    group: "MASTER DATA",
  },
  {
    name: "Data Mata Pelajaran",
    path: "/mata-pelajaran",
    icon: BookOpen,
    roles: ["admin"],
    group: "MASTER DATA",
  },
  // LAPORAN
  {
    name: "Rekapitulasi",
    path: "/rekapitulasi",
    icon: FileText,
    roles: ALL_ROLES,
    group: "LAPORAN",
  },
  {
    name: "Laporan Absensi",
    path: "/laporan-absensi",
    icon: BarChart3,
    roles: ALL_ROLES,
    group: "LAPORAN",
  },
  // SISTEM
  {
    name: "Pengaturan",
    path: "/pengaturan",
    icon: Settings,
    roles: ["admin"],
    group: "SISTEM",
  },
  {
    name: "Edit Profil",
    path: "/edit-profil",
    icon: Pencil,
    roles: ["guru"],
    group: "SISTEM",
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
const formatDate = (date) =>
  new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
const formatTime = (date) =>
  new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date);
// ========================================
// COMPONENT LAYOUT
// ========================================
function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  // ========================================
  // STATE
  // ========================================
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [namaSekolah, setNamaSekolah] = useState("");
  // Dropdown Sidebar
  const [openGroups, setOpenGroups] = useState({
    "MASTER DATA": false,
    LAPORAN: false,
    SISTEM: false,
  });
  const currentUser = getCurrentUser();
  const userRole = currentUser?.role || "";
  // Filter menu berdasarkan role
  const filteredMenu = menuItems.filter((item) =>
    item.roles.includes(userRole)
  );
  // Mengambil kelompok menu
  const menuGroups = [
    ...new Set(filteredMenu.map((item) => item.group)),
  ];
  // ========================================
  // AUTO OPEN DROPDOWN SESUAI HALAMAN
  // ========================================
  useEffect(() => {
    const activeItem = filteredMenu.find(
      (item) => item.path === location.pathname
    );
    if (
      activeItem &&
      activeItem.group !== "MENU UTAMA"
    ) {
      setOpenGroups((previous) => ({
        ...previous,
        [activeItem.group]: true,
      }));
    }
  }, [location.pathname, userRole]);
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
    if (!sidebarOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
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
  // TOGGLE DROPDOWN
  // ========================================
  const toggleGroup = (group) => {
    setOpenGroups((previous) => ({
      ...previous,
      [group]: !previous[group],
    }));
  };
  // ========================================
  // IKON KELOMPOK MENU
  // ========================================
  const getGroupIcon = (group) => {
    switch (group) {
      case "MASTER DATA":
        return Database;
      case "LAPORAN":
        return FileText;
      case "SISTEM":
        return Settings;
      default:
        return LayoutDashboard;
    }
  };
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
          "ml-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white",
        cancelButton:
          "mr-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600",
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
  // NAMA HALAMAN AKTIF
  // ========================================
  const currentPage =
    filteredMenu.find(
      (item) => item.path === location.pathname
    )?.name || "AKSARA";
  // ========================================
  // RENDER MENU
  // ========================================
  const renderMenu = () => {
    return menuGroups.map((group) => {
      const items = filteredMenu.filter(
        (item) => item.group === group
      );
      if (items.length === 0) return null;
      // ====================================
      // MENU DASHBOARD LANGSUNG
      // ====================================
      if (group === "MENU UTAMA") {
        return (
          <div key={group} className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  title={
                    sidebarCollapsed
                      ? item.name
                      : undefined
                  }
                  aria-label={item.name}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `
                    group flex min-h-[42px]
                    items-center gap-3
                    rounded-lg px-3 py-[11px]
                    text-[13px] font-medium
                    transition-all duration-200
                    ${
                      sidebarCollapsed
                        ? "lg:justify-center lg:px-2"
                        : ""
                    }
                    ${
                      isActive
                        ? "bg-white text-[#2861c8] shadow-sm"
                        : "text-blue-50 hover:bg-white/15 hover:text-white"
                    }
                  `}
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={17}
                        className="shrink-0"
                      />
                      <span
                        className={`
                          min-w-0 flex-1
                          ${
                            sidebarCollapsed
                              ? "lg:hidden"
                              : ""
                          }
                        `}
                      >
                        {item.name}
                      </span>
                      {isActive && !sidebarCollapsed && (
                        <ChevronRight
                          size={15}
                          className="shrink-0"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        );
      }
      // ====================================
      // SIDEBAR DALAM KONDISI COLLAPSED
      // TAMPILKAN IKON MENU SECARA LANGSUNG
      // ====================================
      if (sidebarCollapsed) {
        return (
          <div
            key={group}
            className="space-y-1"
          >
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  title={item.name}
                  aria-label={item.name}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `
                    flex min-h-[42px]
                    items-center justify-center
                    rounded-lg px-2 py-3
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-white text-[#2861c8] shadow-sm"
                        : "text-blue-50 hover:bg-white/15 hover:text-white"
                    }
                  `}
                >
                  <Icon size={18} className="shrink-0" />
                </NavLink>
              );
            })}
          </div>
        );
      }
      // ====================================
      // DROPDOWN MENU
      // ====================================
      const isOpen = openGroups[group];
      const GroupIcon = getGroupIcon(group);
      return (
        <div
          key={group}
          className="space-y-1"
        >
          {/* BUTTON DROPDOWN */}
          <button
            type="button"
            onClick={() => toggleGroup(group)}
            aria-expanded={isOpen}
            className="
              flex w-full items-center justify-between
              rounded-lg px-3 py-3
              text-[11px] font-bold
              uppercase tracking-[0.14em]
              text-blue-100/80
              transition
              hover:bg-white/10 hover:text-white
            "
          >
            <span className="flex items-center gap-3">
              <GroupIcon size={17} />
              {group}
            </span>
            <ChevronDown
              size={16}
              className={`
                shrink-0 transition-transform duration-200
                ${isOpen ? "rotate-180" : ""}
              `}
            />
          </button>
          {/* ISI DROPDOWN */}
          {isOpen && (
            <div className="ml-3 space-y-1 border-l border-white/20 pl-3">
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end
                    title={item.name}
                    aria-label={item.name}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) => `
                      group flex min-h-[42px]
                      items-center gap-3
                      rounded-lg px-3 py-[11px]
                      text-[13px] font-medium
                      transition-all duration-200
                      ${
                        isActive
                          ? "bg-white text-[#2861c8] shadow-sm"
                          : "text-blue-50 hover:bg-white/15 hover:text-white"
                      }
                    `}
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={17}
                          className="shrink-0"
                        />
                        <span className="min-w-0 flex-1">
                          {item.name}
                        </span>
                        {isActive && (
                          <ChevronRight
                            size={15}
                            className="shrink-0"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>
      );
    });
  };
  // ========================================
  // RENDER LAYOUT
  // ========================================
  return (
    <div className="min-h-screen bg-[#eef2f7] text-slate-700">
      {/* ====================================
          OVERLAY MOBILE
      ==================================== */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setSidebarOpen(false)}
          className="
            fixed inset-0 z-40
            bg-slate-950/50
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
          fixed inset-y-0 left-0 z-50
          flex flex-col overflow-hidden
          bg-gradient-to-b
          from-[#3976df] to-[#2859bd]
          text-white shadow-xl
          transition-all duration-300 ease-in-out
          lg:shadow-none
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
          ${
            sidebarCollapsed
              ? "lg:w-[82px]"
              : "lg:w-[260px]"
          }
          w-[260px]
        `}
      >
        {/* LOGO DAN IDENTITAS APLIKASI */}
        <div
          className="
            flex h-[72px] shrink-0
            items-center justify-between
            border-b border-white/15 px-4
          "
        >
          <div
            className={`
              flex min-w-0 items-center
              ${
                sidebarCollapsed
                  ? "lg:justify-center"
                  : "gap-3"
              }
            `}
          >
            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl bg-white p-1.5
                shadow-sm
              "
            >
              <img
                src="/smk-al-kirom.png"
                alt="Logo SMK Al Kirom"
                className="h-full w-full object-contain"
              />
            </div>
            <div
              className={`
                min-w-0
                ${
                  sidebarCollapsed
                    ? "lg:hidden"
                    : "block"
                }
              `}
            >
              <h1 className="truncate text-base font-bold tracking-wide">
                AKSARA
              </h1>
              <p
                className="
                  truncate text-[9px] font-medium
                  uppercase tracking-[0.13em]
                  text-blue-100
                "
              >
                Sistem Kehadiran Siswa
              </p>
            </div>
          </div>
          {/* TOMBOL TUTUP MOBILE */}
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup sidebar"
            className="
              flex h-8 w-8 shrink-0
              items-center justify-center
              rounded-lg text-white/80
              transition hover:bg-white/15
              lg:hidden
            "
          >
            <X size={19} />
          </button>
        </div>
        {/* ====================================
            MENU NAVIGASI
        ==================================== */}
        <nav
          aria-label="Menu navigasi"
          className="
            min-h-0 flex-1 space-y-4
            overflow-y-auto px-3 py-5
          "
        >
          {renderMenu()}
        </nav>
        {/* ====================================
            INFORMASI USER
        ==================================== */}
        <div className="shrink-0 border-t border-white/15 p-4">
          <div
            className={`
              mb-3 flex items-center gap-3
              rounded-xl bg-white/10 p-3
              ${
                sidebarCollapsed
                  ? "lg:justify-center lg:px-1"
                  : ""
              }
            `}
          >
            <div
              className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-full bg-white/20
              "
            >
              <UserCircle
                size={23}
                className="text-white"
              />
            </div>
            <div
              className={`
                min-w-0
                ${sidebarCollapsed ? "lg:hidden" : ""}
              `}
            >
              <p
                className="
                  truncate text-xs font-semibold
                  text-white
                "
                title={currentUser?.nama || ""}
              >
                {currentUser?.nama || "Pengguna"}
              </p>
              <p className="mt-0.5 text-[10px] text-blue-100">
                {getRoleName(userRole)}
              </p>
            </div>
          </div>
          {/* LOGOUT */}
          <button
            type="button"
            onClick={handleLogout}
            title={
              sidebarCollapsed
                ? "Logout"
                : undefined
            }
            className={`
              flex w-full items-center gap-3
              rounded-lg px-3 py-2.5
              text-sm font-medium
              text-white/90 transition
              hover:bg-white/15 hover:text-white
              ${
                sidebarCollapsed
                  ? "lg:justify-center lg:px-2"
                  : ""
              }
            `}
          >
            <LogOut size={17} />
            <span
              className={
                sidebarCollapsed
                  ? "lg:hidden"
                  : ""
              }
            >
              Logout
            </span>
          </button>
          {/* FOOTER SIDEBAR */}
          <p
            className={`
              mt-4 text-center
              text-[9px] text-blue-100/60
              ${sidebarCollapsed ? "lg:hidden" : ""}
            `}
          >
            AKSARA © {new Date().getFullYear()}
          </p>
        </div>
      </aside>
      {/* ====================================
          KONTEN UTAMA
      ==================================== */}
      <div
        className={`
          min-w-0 transition-all duration-300
          ${
            sidebarCollapsed
              ? "lg:ml-[82px]"
              : "lg:ml-[260px]"
          }
        `}
      >
        {/* ====================================
            HEADER
        ==================================== */}
        <header
          className="
            sticky top-0 z-30
            flex h-[72px] items-center
            justify-between
            bg-gradient-to-r
            from-[#3976df] to-[#326bd0]
            px-4 text-white shadow-sm
            sm:px-6 lg:px-8
          "
        >
          {/* HEADER KIRI */}
          <div className="flex min-w-0 items-center gap-3">
            {/* HAMBURGER MOBILE */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              aria-controls="main-sidebar"
              aria-expanded={sidebarOpen}
              className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-lg text-white
                transition hover:bg-white/15
                lg:hidden
              "
            >
              <Menu size={21} />
            </button>
            {/* TOGGLE SIDEBAR DESKTOP */}
            <button
              type="button"
              onClick={() =>
                setSidebarCollapsed((previous) => !previous)
              }
              aria-label={
                sidebarCollapsed
                  ? "Tampilkan menu"
                  : "Sembunyikan menu"
              }
              aria-controls="main-sidebar"
              aria-expanded={!sidebarCollapsed}
              className="
                hidden h-9 shrink-0
                items-center gap-2
                rounded-lg px-2
                text-white transition
                hover:bg-white/15
                lg:flex
              "
            >
              <Menu size={19} />
              <span className="text-[10px] font-semibold tracking-wide">
                {sidebarCollapsed
                  ? "TAMPILKAN MENU"
                  : "SEMBUNYIKAN"}
              </span>
            </button>
            {/* BREADCRUMB */}
            <div
              className="
                flex min-w-0 items-center
                gap-2 text-xs
              "
            >
              <Home
                size={14}
                className="shrink-0 text-blue-100"
              />
              <span className="hidden text-blue-100 sm:inline">
                Beranda
              </span>
              <ChevronRight
                size={13}
                className="shrink-0 text-blue-100/70"
              />
              <span className="truncate font-semibold">
                {currentPage}
              </span>
            </div>
          </div>
          {/* HEADER KANAN - TANGGAL DAN JAM */}
          <div className="ml-3 shrink-0 text-right">
            <p
              className="
                hidden text-xs font-semibold
                capitalize sm:block sm:text-sm
              "
            >
              {formatDate(currentDate)}
            </p>
            <p
              className="
                text-[11px] font-medium
                text-blue-100 sm:text-xs
              "
            >
              {formatTime(currentDate)} WIB
            </p>
          </div>
        </header>
        {/* ====================================
            AREA HALAMAN
        ==================================== */}
        <main
          className="
            min-h-[calc(100vh-72px)]
            bg-[#f7f9fc]
            p-4 sm:p-6 lg:p-8
          "
        >
          <div
            className="
              mx-auto flex
              min-h-[calc(100vh-152px)]
              min-w-0 max-w-[1600px]
              flex-col
            "
          >
            {/* KONTEN HALAMAN */}
            <div className="min-w-0 flex-1">
              <Outlet />
            </div>
            {/* FOOTER */}
            <footer
              className="
                mt-10 flex flex-col
                justify-between gap-2
                border-t border-slate-200
                pt-4 text-[10px]
                text-slate-400 sm:flex-row
              "
            >
              <span>
                © {new Date().getFullYear()} AKSARA.
                Hak cipta dilindungi.
              </span>
              <span>
                {namaSekolah ||
                  "Sistem Informasi Kehadiran Siswa"}
              </span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
export default Layout;
