
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// ========================================
// LAYOUT
// ========================================

import Layout from "./components/Layout";
import SessionTimeout from "./components/SessionTimeout";
import { isBrowserSessionActive } from "./utils/authSession";

// ========================================
// HALAMAN PUBLIK
// ========================================

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";


// ========================================
// HALAMAN DASHBOARD
// ========================================

import Dashboard from "./pages/Dashboard";
import DataSiswa from "./pages/DataSiswa";
import DataGuru from "./pages/DataGuru";
import Absensi from "./pages/Absensi";
import AbsensiMapel from "./pages/AbsensiMapel";
import Rekapitulasi from "./pages/Rekapitulasi";
import LaporanAbsensi from "./pages/LaporanAbsensi";
import Pengaturan from "./pages/Pengaturan";
import EditProfil from "./pages/EditProfil";
import PembagianTugas from "./pages/PembagianTugas";
import JadwalPelajaran from "./pages/JadwalPelajaran";
import ScanFace from "./pages/scanFace";
import InformasiLaporan from "./pages/InformasiLaporan";
import VerifikasiDokumen from "./pages/VerifikasiDokumen";
import DataMataPelajaran from "./pages/DataMataPelajaran";

// ========================================
// ROLE
// ========================================

const ALL_ROLES = ["admin", "guru", "kepala_sekolah"];
const ADMIN_GURU = ["admin", "guru"];
const ADMIN_ONLY = ["admin"];

// ========================================
// HELPER AUTH
// ========================================

const getCurrentUser = () => {
  try {
    const storedUser = localStorage.getItem("currentUser");

    if (!storedUser) return null;

    const user = JSON.parse(storedUser);

    if (
      !user ||
      typeof user !== "object" ||
      !user.role
    ) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
};

const isAuthenticated = () => {
  const token = localStorage.getItem("token");
  const currentUser = getCurrentUser();

  return Boolean(
    token &&
    currentUser &&
    isBrowserSessionActive()
  );
};

// ========================================
// PROTECTED ROUTE
// ========================================

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  return (
    <SessionTimeout>
      {children}
    </SessionTimeout>
  );
}

// ========================================
// ROLE PROTECTED ROUTE
// ========================================

function RoleProtectedRoute({
  children,
  allowedRoles,
}) {
  const currentUser = getCurrentUser();

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

// ========================================
// PUBLIC LOGIN ROUTE
// ========================================

function PublicLoginRoute({ children }) {
  if (isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

// ========================================
// APP
// ========================================

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ====================================
            LANDING PAGE
            PUBLIK
        ==================================== */}

        <Route
          path="/"
          element={<LandingPage />}
        />

        <Route
          path="/informasi-laporan"
          element={<InformasiLaporan />}
        />
        <Route
          path="/verifikasi/:kode"
          element={<VerifikasiDokumen />}
        />

        {/* ====================================
            LOGIN
        ==================================== */}

        <Route
          path="/login"
          element={
            <PublicLoginRoute>
              <Login />
            </PublicLoginRoute>
          }
        />

        {/* ====================================
            LAYOUT DASHBOARD
            MEMERLUKAN LOGIN
        ==================================== */}

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >

          {/* DASHBOARD - SEMUA ROLE */}

          <Route
            path="dashboard"
            element={
              <RoleProtectedRoute
                allowedRoles={ALL_ROLES}
              >
                <Dashboard />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              ABSENSI WAJAH
              ADMIN + GURU
          ==================================== */}

          <Route
            path="absensi-wajah"
            element={
              <RoleProtectedRoute
                allowedRoles={ADMIN_GURU}
              >
                <ScanFace />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              DATA SISWA
              ADMIN
          ==================================== */}

          <Route
            path="data-siswa"
            element={
              <RoleProtectedRoute
                allowedRoles={ADMIN_ONLY}
              >
                <DataSiswa />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              DATA GURU
              ADMIN
          ==================================== */}

          <Route
            path="data-guru"
            element={
              <RoleProtectedRoute
                allowedRoles={ADMIN_ONLY}
              >
                <DataGuru />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              ABSENSI HARIAN
              ADMIN + GURU
          ==================================== */}

          <Route
            path="absensi"
            element={
              <RoleProtectedRoute
                allowedRoles={ADMIN_GURU}
              >
                <Absensi />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              Data Mata Pelajaran - ADMIN
          ==================================== */}
          <Route
            path="/mata-pelajaran"
            element={<DataMataPelajaran />}
          />

          {/* ====================================
              ABSENSI MATA PELAJARAN
              ADMIN + GURU
          ==================================== */}

          <Route
            path="absensi-mapel"
            element={
              <RoleProtectedRoute
                allowedRoles={ADMIN_GURU}
              >
                <AbsensiMapel />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              PEMBAGIAN TUGAS
              ADMIN
          ==================================== */}

          <Route
            path="pembagian-tugas"
            element={
              <RoleProtectedRoute
                allowedRoles={ADMIN_ONLY}
              >
                <PembagianTugas />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              JADWAL PELAJARAN
              SEMUA ROLE
          ==================================== */}

          <Route
            path="jadwal-pelajaran"
            element={
              <RoleProtectedRoute
                allowedRoles={ALL_ROLES}
              >
                <JadwalPelajaran />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              REKAPITULASI
              SEMUA ROLE
          ==================================== */}

          <Route
            path="rekapitulasi"
            element={
              <RoleProtectedRoute
                allowedRoles={ALL_ROLES}
              >
                <Rekapitulasi />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              LAPORAN ABSENSI
              SEMUA ROLE
          ==================================== */}

          <Route
            path="laporan-absensi"
            element={
              <RoleProtectedRoute
                allowedRoles={ALL_ROLES}
              >
                <LaporanAbsensi />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              PENGATURAN
              ADMIN
          ==================================== */}

          <Route
            path="pengaturan"
            element={
              <RoleProtectedRoute
                allowedRoles={ADMIN_ONLY}
              >
                <Pengaturan />
              </RoleProtectedRoute>
            }
          />

          {/* ====================================
              EDIT PROFIL
              GURU
          ==================================== */}

          <Route
            path="edit-profil"
            element={
              <RoleProtectedRoute
                allowedRoles={["guru"]}
              >
                <EditProfil />
              </RoleProtectedRoute>
            }
          />

        </Route>

        {/* ====================================
            REDIRECT ROUTE LAMA
        ==================================== */}

        <Route
          path="/home"
          element={<Navigate to="/dashboard" replace />}
        />

        {/* ====================================
            HALAMAN TIDAK DITEMUKAN
        ==================================== */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
