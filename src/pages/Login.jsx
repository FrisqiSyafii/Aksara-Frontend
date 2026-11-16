import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { startBrowserSession } from "../utils/authSession";
import {
  GraduationCap,
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  ShieldCheck,
  School,
  ArrowRight,
} from "lucide-react";
function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // ========================================
  // PROSES LOGIN
  // ========================================
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!username || !password) {
      setError("Username dan password wajib diisi.");
      return;
    }
    try {
      setLoading(true);
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            password,
          }),
        }
      );
      const result = await response.json();
      if (!response.ok) {
        setError(
          result.message ||
          "Username atau password salah."
        );
        return;
      }
      const { token, user } = result.data;
      localStorage.setItem("token", token);
      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          id: user.id,
          username: user.username,
          nama: user.nama,
          role: user.role,
        })
      );
      startBrowserSession();
      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Login error:", error);
      setError(
        "Tidak dapat terhubung ke server."
      );
    } finally {
      setLoading(false);
    }
  };
  // ========================================
  // RENDER
  // ========================================
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f1f5fc]">
      {/* BACKGROUND DECORATION */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
      <div className="relative grid min-h-screen lg:grid-cols-2">
        {/* ====================================
            BAGIAN KIRI - BRANDING SEKOLAH
        ==================================== */}
        <section
          className="
            relative hidden overflow-hidden
            bg-gradient-to-br
            from-[#3976df]
            via-[#326bd0]
            to-[#2454b5]
            p-12 text-white
            lg:flex lg:flex-col
            lg:justify-between
          "
        >
          {/* DEKORASI LINGKARAN */}
          <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-[350px] w-[350px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-48 -left-32 h-[500px] w-[500px] rounded-full bg-white/5" />
          {/* IDENTITAS APLIKASI */}
          <div className="relative z-10 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-lg">
              <img
                src="/smk-al-kirom.png"
                alt="Logo SMK Al Kirom"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-wide">
                AKSARA
              </h1>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-100">
                Sistem Kehadiran Siswa
              </p>
            </div>
          </div>
          {/* KONTEN BRANDING */}
          <div className="relative z-10 my-auto max-w-lg">
            <div className="mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 backdrop-blur-sm">
              <GraduationCap
                size={43}
                strokeWidth={1.5}
              />
            </div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-blue-100">
              SISTEM INFORMASI SEKOLAH
            </p>
            <h2 className="text-4xl font-extrabold leading-tight xl:text-5xl">
              Selamat Datang
              <br />
              di AKSARA
            </h2>
            <p className="mt-6 max-w-md text-sm leading-7 text-blue-100">
              Aplikasi Kehadiran Siswa dan
              Rekapitulasi SMKS Al Kirom Seputih
              Mataram.
            </p>
            <div className="mt-10 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                <ShieldCheck size={23} />
              </div>
              <div>
                <p className="text-sm font-bold">
                  Akses Sistem Terintegrasi
                </p>
                <p className="mt-1 text-xs text-blue-100">
                  Login aman sesuai hak akses pengguna.
                </p>
              </div>
            </div>
          </div>
          {/* FOOTER KIRI */}
          <div className="relative z-10 border-t border-white/15 pt-5">
            <p className="text-xs text-blue-100">
              © {new Date().getFullYear()} AKSARA
            </p>
            <p className="mt-1 text-[10px] text-blue-100/70">
              SMKS Al Kirom Seputih Mataram
            </p>
          </div>
        </section>
        {/* ====================================
            BAGIAN KANAN - FORM LOGIN
        ==================================== */}
        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-12">
          <div className="w-full max-w-[440px]">
            {/* BRANDING MOBILE */}
            <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-md">
                <img
                  src="/smk-al-kirom.png"
                  alt="Logo SMK Al Kirom"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-slate-800">
                  AKSARA
                </h1>
                <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-blue-600">
                  Sistem Kehadiran Siswa
                </p>
              </div>
            </div>
            {/* LOGIN CARD */}
            <div className="rounded-[28px] border border-slate-100 bg-white p-6 shadow-[0_20px_60px_rgba(37,82,150,0.10)] sm:p-9">
              {/* HEADER LOGIN */}
              <div className="mb-8">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <School size={25} />
                </div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
                  PORTAL LOGIN SEKOLAH
                </p>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
                  Selamat Datang
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Silakan masuk menggunakan username
                  dan password Anda untuk melanjutkan.
                </p>
                <p className="mt-2 text-xs font-semibold text-slate-500">
                  SMKS Al Kirom Seputih Mataram
                </p>
              </div>
              {/* ERROR MESSAGE */}
              {error && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-red-500"
                  />
                  <p className="text-sm leading-5 text-red-600">
                    {error}
                  </p>
                </div>
              )}
              {/* FORM LOGIN */}
              <form
                onSubmit={handleLogin}
                className="space-y-5"
              >
                {/* USERNAME */}
                <div>
                  <label
                    htmlFor="username"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Username
                  </label>
                  <div className="group relative">
                    <User
                      size={19}
                      className="
                        absolute left-4 top-1/2
                        -translate-y-1/2
                        text-slate-400
                        transition
                        group-focus-within:text-blue-600
                      "
                    />
                    <input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) =>
                        setUsername(e.target.value)
                      }
                      placeholder="Masukkan username"
                      autoComplete="username"
                      required
                      disabled={loading}
                      className="
                        w-full rounded-xl
                        border border-slate-200
                        bg-slate-50
                        py-3.5 pl-12 pr-4
                        text-sm text-slate-700
                        outline-none
                        transition-all duration-200
                        placeholder:text-slate-400
                        hover:border-slate-300
                        focus:border-blue-500
                        focus:bg-white
                        focus:ring-4
                        focus:ring-blue-100
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      "
                    />
                  </div>
                </div>
                {/* PASSWORD */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="block text-sm font-semibold text-slate-700"
                    >
                      Password
                    </label>
                  </div>
                  <div className="group relative">
                    <Lock
                      size={19}
                      className="
                        absolute left-4 top-1/2
                        -translate-y-1/2
                        text-slate-400
                        transition
                        group-focus-within:text-blue-600
                      "
                    />
                    <input
                      id="password"
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      value={password}
                      onChange={(e) =>
                        setPassword(e.target.value)
                      }
                      placeholder="Masukkan password"
                      autoComplete="current-password"
                      required
                      disabled={loading}
                      className="
                        w-full rounded-xl
                        border border-slate-200
                        bg-slate-50
                        py-3.5 pl-12 pr-12
                        text-sm text-slate-700
                        outline-none
                        transition-all duration-200
                        placeholder:text-slate-400
                        hover:border-slate-300
                        focus:border-blue-500
                        focus:bg-white
                        focus:ring-4
                        focus:ring-blue-100
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      "
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      disabled={loading}
                      aria-label={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                      className="
                        absolute right-4 top-1/2
                        -translate-y-1/2
                        text-slate-400
                        transition
                        hover:text-blue-600
                        disabled:cursor-not-allowed
                      "
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>
                {/* TOMBOL LOGIN */}
                <button
                  type="submit"
                  disabled={loading}
                  className="
                    group flex w-full
                    items-center justify-center
                    gap-2 rounded-xl
                    bg-gradient-to-r
                    from-[#3976df]
                    to-[#2859bd]
                    px-5 py-3.5
                    text-sm font-bold text-white
                    shadow-lg shadow-blue-500/20
                    transition-all duration-200
                    hover:-translate-y-0.5
                    hover:shadow-xl
                    hover:shadow-blue-500/25
                    active:translate-y-0
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                    disabled:hover:translate-y-0
                  "
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <LogIn size={18} />
                      Login
                      <ArrowRight
                        size={17}
                        className="ml-1 transition-transform group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
              </form>
              {/* INFORMASI KEAMANAN */}
              <div className="mt-7 flex items-center justify-center gap-2 border-t border-slate-100 pt-5">
                <ShieldCheck
                  size={15}
                  className="text-emerald-500"
                />
                <p className="text-[10px] font-medium text-slate-400">
                  Akses sistem dilindungi dan aman.
                </p>
              </div>
            </div>
            {/* FOOTER MOBILE */}
            <p className="mt-7 text-center text-[11px] text-slate-400">
              © {new Date().getFullYear()} AKSARA.
              Hak cipta dilindungi.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
export default Login;
