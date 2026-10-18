
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Users,
  UserRound,
  School,
  ClipboardCheck,
  CalendarDays,
  RefreshCw,
  UserCheck,
  Clock3,
  BookOpen,
  AlertCircle,
} from "lucide-react";

import { apiGet } from "../services/api";

// ========================================
// UTILITAS
// ========================================

const getBody = (response) =>
  response?.data?.success !== undefined
    ? response.data
    : response;

const todayWIB = () => {
  const parts = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  ).formatToParts(new Date());

  const part = (name) =>
    parts.find((p) => p.type === name)?.value;

  return `${part("year")}-${part("month")}-${part("day")}`;
};

const shiftDate = (date, days) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const monthRange = (month) => {
  const [year, m] = month.split("-").map(Number);

  const last = new Date(
    Date.UTC(year, m, 0)
  ).getUTCDate();

  return {
    start: `${year}-${String(m).padStart(2, "0")}-01`,
    end: `${year}-${String(m).padStart(2, "0")}-${String(last).padStart(2, "0")}`,
  };
};

const formatDate = (date) => {
  if (!date) return "-";
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
};

const PIE_CONFIG = [
  { key: "hadir", name: "Hadir", color: "#16a34a" },
  {
    key: "terlambat",
    name: "Terlambat",
    color: "#f59e0b",
  },
  { key: "izin", name: "Izin", color: "#3b82f6" },
  { key: "sakit", name: "Sakit", color: "#a855f7" },
  { key: "alpa", name: "Alpa", color: "#ef4444" },
];

// ========================================
// PIE CHART TANPA LIBRARY TAMBAHAN
// ========================================

function AttendancePie({ data }) {
  const total = PIE_CONFIG.reduce(
    (sum, item) =>
      sum + Number(data?.[item.key] || 0),
    0
  );

  let offset = 0;

  const segments = PIE_CONFIG.map((item) => {
    const value = Number(data?.[item.key] || 0);
    const percent = total
      ? (value / total) * 100
      : 0;

    const segment = {
      ...item,
      value,
      percent,
      offset,
    };

    offset += percent;
    return segment;
  });

  return (
    <div className="flex flex-col items-center gap-6 lg:flex-row lg:justify-center">

      <div className="relative h-56 w-56 shrink-0">
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full"
          role="img"
          aria-label="Diagram lingkaran status absensi"
        >
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="17"
          />

          {segments.map((item) => (
            <circle
              key={item.key}
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke={item.color}
              strokeWidth="17"
              strokeDasharray={`${item.percent} ${100 - item.percent}`}
              strokeDashoffset={-item.offset}
              pathLength="100"
              transform="rotate(-90 50 50)"
            >
              <title>
                {item.name}: {item.value}
              </title>
            </circle>
          ))}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-slate-800">
            {total}
          </span>
          <span className="text-xs text-slate-500">
            Catatan
          </span>
        </div>
      </div>

      <div className="w-full max-w-xs space-y-3">
        {segments.map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between gap-5"
          >
            <span className="flex items-center gap-2 text-sm text-slate-600">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>

            <span className="text-sm font-semibold text-slate-800">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ========================================
// BAR CHART TANPA LIBRARY TAMBAHAN
// ========================================

function AttendanceBar({ data }) {
  const points = (data || []).slice(-7);

  const maxValue = Math.max(
    1,
    ...points.map(
      (item) =>
        Number(item.hadir || 0) +
        Number(item.terlambat || 0)
    )
  );

  if (!points.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-400">
        Belum ada data grafik.
      </div>
    );
  }

  return (
    <div>
      <div className="flex h-64 items-end gap-2 border-b border-slate-200 pb-2 sm:gap-4">
        {points.map((item) => {
          const hadir = Number(item.hadir || 0);
          const terlambat = Number(
            item.terlambat || 0
          );

          const total = hadir + terlambat;

          return (
            <div
              key={item.tanggal}
              className="flex h-full min-w-0 flex-1 flex-col justify-end"
              title={`${item.tanggal}: ${hadir} hadir, ${terlambat} terlambat`}
            >
              <p className="mb-2 text-center text-xs font-semibold text-slate-700">
                {total}
              </p>

              <div className="flex h-48 items-end justify-center">
                <div
                  className="flex w-full max-w-12 flex-col-reverse overflow-hidden rounded-t-md"
                  style={{
                    height:
                      `${total > 0
                        ? (total / maxValue) * 100
                        : 0}%`,
                  }}
                >
                  <div
                    className="bg-blue-600"
                    style={{
                      height: total
                        ? `${(hadir / total) * 100}%`
                        : "0%",
                    }}
                  />

                  <div
                    className="bg-amber-400"
                    style={{
                      height: total
                        ? `${(terlambat / total) * 100}%`
                        : "0%",
                    }}
                  />
                </div>
              </div>

              <span className="mt-2 text-center text-[10px] text-slate-500 sm:text-xs">
                {formatDate(item.tanggal).slice(0, 5)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex justify-center gap-5 text-xs text-slate-600">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-blue-600" />
          Hadir
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-amber-400" />
          Terlambat
        </span>
      </div>

      <p className="mt-2 text-center text-xs text-slate-400">
        Menampilkan 7 tanggal terakhir dalam periode.
      </p>
    </div>
  );
}

// ========================================
// COMPONENT DASHBOARD
// ========================================

function Dashboard() {
  const [role] = useState(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem("currentUser")
      );
      return user?.role || "";
    } catch {
      return "";
    }
  });

  const isTeacher = role === "guru";

  const [period, setPeriod] = useState("hari");
  const [date, setDate] = useState(todayWIB);
  const [month, setMonth] = useState(
    todayWIB().slice(0, 7)
  );

  const [customStart, setCustomStart] =
    useState(todayWIB);
  const [customEnd, setCustomEnd] =
    useState(todayWIB);

  const [selectedClass, setSelectedClass] =
    useState("semua");

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // ========================================
  // HITUNG RENTANG TANGGAL
  // ========================================

  const range = useMemo(() => {
    if (period === "minggu") {
      return {
        start: shiftDate(date, -6),
        end: date,
      };
    }

    if (period === "bulan") {
      return monthRange(month);
    }

    if (period === "custom") {
      return {
        start: customStart,
        end: customEnd,
      };
    }

    return {
      start: date,
      end: date,
    };
  }, [
    period,
    date,
    month,
    customStart,
    customEnd,
  ]);

  // ========================================
  // LOAD DASHBOARD
  // ========================================

  const loadDashboard = useCallback(
    async (signal) => {
      const params = new URLSearchParams({
        start_date: range.start,
        end_date: range.end,
      });

      if (selectedClass !== "semua") {
        params.set("class_id", selectedClass);
      }

      const response = await apiGet(
        `/dashboard?${params.toString()}`
      );

      const body = getBody(response);

      if (
        !body?.success ||
        !body.data ||
        !Array.isArray(body.data.bar) ||
        !Array.isArray(body.data.classes)
      ) {
        throw new Error(
          "Format dashboard dari server tidak valid."
        );
      }

      if (!signal.cancelled) {
        setDashboard(body.data);
      }
    },
    [
      range.start,
      range.end,
      selectedClass,
    ]
  );

  useEffect(() => {
    const signal = { cancelled: false };

    const run = async () => {
      if (
        !range.start ||
        !range.end ||
        range.start > range.end
      ) {
        setDashboard(null);
        setError(
          "Tanggal akhir tidak boleh sebelum tanggal awal."
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        await loadDashboard(signal);
      } catch (err) {
        if (signal.cancelled) return;

        console.error("Dashboard error:", err);

        setDashboard(null);
        setError(
          err.message ||
          "Gagal mengambil data dashboard."
        );
      } finally {
        if (!signal.cancelled) {
          setLoading(false);
        }
      }
    };

    run();

    return () => {
      signal.cancelled = true;
    };
  }, [loadDashboard, refreshKey, range.start, range.end]);

  // ========================================
  // DATA TAMPILAN
  // ========================================

  const pie = dashboard?.pie || {};

  const totalCatatan = Number(
    dashboard?.totalCatatan || 0
  );

  const cards = [
    {
      title: "Jumlah Siswa",
      value: dashboard?.jumlahSiswa ?? 0,
      icon: Users,
      description: isTeacher
        ? "Siswa kelas yang diajar"
        : "Siswa dalam cakupan kelas",
    },
    ...(!isTeacher
      ? [{
        title: "Jumlah Guru",
        value: dashboard?.jumlahGuru ?? 0,
        icon: UserRound,
        description: "Guru terdaftar",
      }]
      : []),
    {
      title: "Jumlah Kelas",
      value: dashboard?.jumlahKelas ?? 0,
      icon: School,
      description: isTeacher
        ? "Kelas yang diajar"
        : "Kelas dalam cakupan",
    },
    {
      title: "Catatan Absensi",
      value: totalCatatan,
      icon: ClipboardCheck,
      description: "Sesuai periode terpilih",
    },
  ];

  const detailCards = [
    {
      label: "Hadir",
      value: pie.hadir || 0,
      color: "text-emerald-600",
      icon: UserCheck,
    },
    {
      label: "Terlambat",
      value: pie.terlambat || 0,
      color: "text-amber-600",
      icon: Clock3,
    },
    {
      label: "Belum Tercatat",
      value: dashboard?.belumTercatat ?? 0,
      color: "text-slate-600",
      icon: AlertCircle,
    },
  ];

  const percentage = dashboard?.persentase ?? 0;

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const refresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return (
    <div className="space-y-7">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {isTeacher
              ? "Dashboard Guru"
              : "Dashboard Sekolah"}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {isTeacher
              ? "Monitoring kehadiran siswa di kelas yang Anda ajar."
              : "Ringkasan dan statistik absensi sekolah."}
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              loading ? "animate-spin" : ""
            }
          />
          Refresh
        </button>
      </div>

      {/* FILTER */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Periode
            </label>

            <select
              value={period}
              onChange={(e) =>
                setPeriod(e.target.value)
              }
              className={inputClass}
            >
              <option value="hari">Harian</option>
              <option value="minggu">7 Hari</option>
              <option value="bulan">Bulanan</option>
              <option value="custom">
                Rentang Tanggal
              </option>
            </select>
          </div>

          {(period === "hari" ||
            period === "minggu") && (
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {period === "minggu"
                    ? "Tanggal Akhir"
                    : "Tanggal"}
                </label>

                <input
                  type="date"
                  value={date}
                  onChange={(e) =>
                    setDate(e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            )}

          {period === "bulan" && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Bulan
              </label>

              <input
                type="month"
                value={month}
                onChange={(e) =>
                  setMonth(e.target.value)
                }
                className={inputClass}
              />
            </div>
          )}

          {period === "custom" && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Mulai Tanggal
                </label>

                <input
                  type="date"
                  value={customStart}
                  onChange={(e) =>
                    setCustomStart(e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Sampai Tanggal
                </label>

                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) =>
                    setCustomEnd(e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Kelas
            </label>

            <select
              value={selectedClass}
              onChange={(e) =>
                setSelectedClass(e.target.value)
              }
              className={inputClass}
            >
              <option value="semua">
                {isTeacher
                  ? "Semua Kelas Saya"
                  : "Semua Kelas"}
              </option>

              {(dashboard?.classes || []).map(
                (kelas) => (
                  <option
                    key={kelas.id}
                    value={kelas.id}
                  >
                    {kelas.nama_kelas}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <CalendarDays size={15} />
          {formatDate(range.start)} s.d.{" "}
          {formatDate(range.end)}
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">
          <RefreshCw
            size={17}
            className="animate-spin"
          />
          Memuat data dashboard...
        </div>
      )}

      {/* KARTU UTAMA */}
      <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${isTeacher ? "xl:grid-cols-3" : "xl:grid-cols-4"
        }`}>
        {cards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {loading ? "..." : item.value}
                  </h2>

                  <p className="mt-2 text-xs text-slate-400">
                    {item.description}
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* STATUS DETAIL */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {detailCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <Icon
                size={25}
                className={item.color}
              />

              <div>
                <p className="text-xs text-slate-500">
                  {item.label}
                </p>

                <p className={`text-2xl font-bold ${item.color}`}>
                  {loading ? "..." : item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* GRAFIK */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* PIE */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Distribusi Status Absensi
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Berdasarkan catatan selama periode terpilih.
          </p>

          <div className="mt-7">
            <AttendancePie data={pie} />
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 text-center">
            <p className="text-sm text-slate-500">
              Kehadiran pada catatan tersimpan
            </p>

            <p className="mt-1 text-2xl font-bold text-blue-600">
              {totalCatatan
                ? `${percentage}%`
                : "-"}
            </p>
          </div>
        </div>

        {/* BAR */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Tren Kehadiran
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Jumlah hadir dan terlambat per tanggal.
          </p>

          <div className="mt-7">
            <AttendanceBar data={dashboard?.bar} />
          </div>
        </div>
      </div>

      {/* TABEL */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-800">
            Absensi Terbaru
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {isTeacher
              ? "Absensi siswa pada kelas yang Anda ajar."
              : "Catatan absensi sekolah terbaru."}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "Nama Siswa",
                  "Kelas",
                  "Tanggal",
                  "Jam",
                  "Status",
                ].map((title) => (
                  <th
                    key={title}
                    className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500"
                  >
                    {title}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {(dashboard?.terbaru || []).map(
                (item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {item.nama}
                      </p>
                      <p className="text-xs text-slate-400">
                        {item.nis}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.nama_kelas}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(item.tanggal)}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.jam || "-"}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                )
              )}

              {!dashboard?.terbaru?.length && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    Belum ada catatan absensi
                    pada periode ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* INFORMASI */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-6 text-slate-500">
        <strong className="text-slate-700">
          Keterangan:
        </strong>{" "}
        Grafik memakai absensi harian/gerbang, bukan
        absensi mata pelajaran. Persentase dihitung dari
        catatan tersimpan. Siswa yang belum memiliki
        catatan tidak otomatis dianggap Alpa.
        {isTeacher && (
          <span>
            {" "}Data guru hanya mencakup kelas
            yang telah dijadwalkan kepadanya.
          </span>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
