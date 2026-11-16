import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { apiPut } from "../services/api";

import {
  UserRound,
  User,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
  Loader2,
  CheckCircle2,
  KeyRound,
} from "lucide-react";

// ========================================
// UTILITAS
// ========================================

const getCurrentUser = () => {
  try {
    const stored = localStorage.getItem("currentUser");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const getBody = (response) =>
  response?.data?.success !== undefined ? response.data : response;

const roleLabel = (role) => {
  switch (role) {
    case "admin":
      return "Administrator";
    case "guru":
      return "Guru";
    case "kepala_sekolah":
      return "Kepala Sekolah";
    case "yayasan":
      return "Yayasan";
    default:
      return role || "Pengguna";
  }
};

const validUsername = (value) =>
  typeof value === "string" &&
  value.length >= 6 &&
  value.length <= 100 &&
  /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value);

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white " +
  "px-4 py-3 text-sm text-slate-800 outline-none " +
  "transition placeholder:text-slate-400 " +
  "focus:border-blue-500 focus:ring-4 focus:ring-blue-50 " +
  "disabled:cursor-not-allowed disabled:bg-slate-100";

// ========================================
// HALAMAN EDIT PROFIL
// ========================================

export default function EditProfil() {
  const navigate = useNavigate();

  const currentUser = useMemo(() => getCurrentUser(), []);

  const [nama, setNama] = useState(currentUser?.nama || "");
  const [username, setUsername] = useState(currentUser?.username || "");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [saving, setSaving] = useState(false);

  // ========================================
  // CEK LOGIN
  // ========================================

  useEffect(() => {
    if (!currentUser?.id) {
      navigate("/login", { replace: true });
    }
  }, [currentUser, navigate]);

  // ========================================
  // DATA PERUBAHAN
  // ========================================

  const cleanName = nama.trim();
  const cleanUsername = username.trim().toLowerCase();

  const profileChanged =
    cleanName !== (currentUser?.nama || "") ||
    cleanUsername !== (currentUser?.username || "").toLowerCase();

  const passwordChanged = password.length > 0 || confirmPassword.length > 0;

  const hasChanges = profileChanged || passwordChanged;

  // ========================================
  // RESET FORM
  // ========================================

  const resetForm = () => {
    setNama(currentUser?.nama || "");
    setUsername(currentUser?.username || "");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  // ========================================
  // BATAL
  // ========================================

  const handleCancel = async () => {
    if (saving) return;

    if (hasChanges) {
      const result = await Swal.fire({
        icon: "question",
        title: "Batalkan Perubahan?",
        text: "Perubahan yang belum disimpan akan dibatalkan.",
        showCancelButton: true,
        confirmButtonText: "Ya, Batalkan",
        cancelButtonText: "Kembali",
        confirmButtonColor: "#2563eb",
      });

      if (!result.isConfirmed) return;
    }

    resetForm();
    navigate(-1);
  };

  // ========================================
  // SIMPAN PROFIL
  // ========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving || !currentUser?.id) return;

    if (!cleanName || cleanName.length > 100) {
      Swal.fire({
        icon: "warning",
        title: "Nama Tidak Valid",
        text: "Nama lengkap wajib diisi dan maksimal 100 karakter.",
      });
      return;
    }

    if (!validUsername(cleanUsername)) {
      Swal.fire({
        icon: "warning",
        title: "Username Tidak Valid",
        text:
          "Gunakan format email yang valid, " + "contoh: teguhs@alkirom.my.id.",
      });
      return;
    }

    if (passwordChanged) {
      const passwordBytes = new TextEncoder().encode(password).length;

      if (password.length < 8 || passwordBytes > 72) {
        Swal.fire({
          icon: "warning",
          title: "Password Tidak Valid",
          text: "Password baru minimal 8 karakter " + "dan maksimal 72 byte.",
        });
        return;
      }

      if (password !== confirmPassword) {
        Swal.fire({
          icon: "warning",
          title: "Konfirmasi Tidak Cocok",
          text: "Konfirmasi password harus sama " + "dengan password baru.",
        });
        return;
      }
    }

    if (!hasChanges) {
      Swal.fire({
        icon: "info",
        title: "Tidak Ada Perubahan",
        text: "Belum ada data profil yang diubah.",
      });
      return;
    }

    try {
      setSaving(true);

      const payload = {
        nama: cleanName,
        username: cleanUsername,
        password: password || null,
      };

      const response = await apiPut(
        `/users/profile/${currentUser.id}`,
        payload
      );

      const body = getBody(response);

      if (!body?.success) {
        throw new Error(body?.message || "Gagal memperbarui profil.");
      }

      const updatedUser = {
        ...currentUser,
        nama: cleanName,
        username: cleanUsername,
      };

      localStorage.setItem("currentUser", JSON.stringify(updatedUser));

      setPassword("");
      setConfirmPassword("");

      await Swal.fire({
        icon: "success",
        title: "Profil Berhasil Diperbarui",
        text: "Perubahan profil telah disimpan.",
        timer: 1600,
        showConfirmButton: false,
        timerProgressBar: true,
      });

      navigate("/", { replace: true });
    } catch (error) {
      console.error("Update profile error:", error);

      Swal.fire({
        icon: "error",
        title: "Gagal Menyimpan",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "Terjadi kesalahan saat menyimpan profil.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!currentUser?.id) {
    return null;
  }

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
           <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">
              Edit Profil
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Kelola informasi pribadi dan keamanan akun AKSARA.
            </p>
          </div>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={15} />
          Akun Aktif
        </span>
      </div>

      {/* PROFIL HEADER */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-24 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 sm:h-28" />

        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-9 flex flex-col gap-4 sm:-mt-10 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-blue-700 shadow-sm sm:h-24 sm:w-24">
                <UserRound size={42} />
              </div>

              <div className="min-w-0 pb-1">
                <h2 className="break-words text-xl font-bold text-slate-800">
                  {currentUser.nama || "Pengguna AKSARA"}
                </h2>

                <p className="mt-1 break-all text-sm text-slate-500">
                  {currentUser.username}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pb-1">
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                <ShieldCheck size={15} />
                {roleLabel(currentUser.role)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* FORM EDIT PROFIL */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        {/* KOLOM UTAMA */}
        <div className="space-y-6 lg:col-span-2">
          {/* INFORMASI PRIBADI */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <User size={21} />
              </div>

              <div>
                <h3 className="font-bold text-slate-800">Informasi Pribadi</h3>

                <p className="mt-1 text-sm text-slate-500">
                  Perbarui identitas yang digunakan pada akun.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {/* NAMA */}
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Nama Lengkap
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="profile-name"
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    maxLength={100}
                    autoComplete="name"
                    disabled={saving}
                    required
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              {/* USERNAME */}
              <div>
                <label
                  htmlFor="profile-username"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Username (Email)
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="profile-username"
                    type="email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="nama@alkirom.my.id"
                    maxLength={100}
                    autoComplete="username"
                    disabled={saving}
                    required
                    className={`${inputClass} pl-11`}
                  />
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Gunakan alamat email yang valid, misalnya{" "}
                  <span className="font-medium text-slate-700">
                    teguhs@alkirom.my.id
                  </span>
                  .
                </p>
              </div>
            </div>
          </section>

          {/* KEAMANAN AKUN */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <KeyRound size={21} />
              </div>

              <div>
                <h3 className="font-bold text-slate-800">Keamanan Akun</h3>

                <p className="mt-1 text-sm text-slate-500">
                  Ganti password jika diperlukan.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {/* PASSWORD BARU */}
              <div>
                <label
                  htmlFor="profile-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password Baru
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    Opsional
                  </span>
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="profile-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password baru"
                    autoComplete="new-password"
                    disabled={saving}
                    className={`${inputClass} pl-11 pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-blue-600"
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Kosongkan jika tidak ingin mengganti password. Jika diganti,
                  gunakan minimal 8 karakter.
                </p>
              </div>

              {/* KONFIRMASI PASSWORD */}
              <div>
                <label
                  htmlFor="profile-confirm-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Konfirmasi Password Baru
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="profile-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password baru"
                    autoComplete="new-password"
                    disabled={saving}
                    className={`${inputClass} pl-11 pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-blue-600"
                    aria-label={
                      showConfirmPassword
                        ? "Sembunyikan konfirmasi password"
                        : "Tampilkan konfirmasi password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {confirmPassword.length > 0 && (
                  <p
                    className={`mt-2 text-xs font-medium ${
                      confirmPassword === password
                        ? "text-emerald-600"
                        : "text-red-500"
                    }`}
                  >
                    {confirmPassword === password
                      ? "Password sudah cocok."
                      : "Password belum cocok."}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* TOMBOL AKSI */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={saving || !hasChanges}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Simpan Perubahan
                </>
              )}
            </button>
          </div>
        </div>

        {/* PANEL INFORMASI */}
        <aside className="space-y-5">
          {/* INFORMASI AKUN */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
              <ShieldCheck size={19} className="text-blue-600" />
              Informasi Akun
            </h3>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Nama Saat Ini
                </p>

                <p className="mt-1 break-words text-sm font-semibold text-slate-700">
                  {currentUser.nama || "-"}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-400">
                  Username Saat Ini
                </p>

                <p className="mt-1 break-all text-sm font-semibold text-slate-700">
                  {currentUser.username || "-"}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-400">Hak Akses</p>

                <span className="mt-2 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                  <ShieldCheck size={15} />
                  {roleLabel(currentUser.role)}
                </span>
              </div>
            </div>
          </div>

          {/* CATATAN KEAMANAN */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
            <h3 className="flex items-center gap-2 font-semibold text-blue-800">
              <LockKeyhole size={18} />
              Catatan Keamanan
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Gunakan password yang kuat dan jangan membagikannya kepada orang
              lain.
            </p>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Hak akses akun hanya dapat diubah melalui pengelolaan pengguna
              oleh Admin.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
