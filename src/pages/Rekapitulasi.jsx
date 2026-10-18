
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  CalendarDays,
  RefreshCw,
  Printer,
  Users,
  UserCheck,
  Clock3,
  Search,
  AlertCircle,
  ClipboardCheck,
  HeartPulse,
  UserX,
} from "lucide-react";

import Swal from "sweetalert2";
import { apiGet } from "../services/api";
import { QRCodeSVG } from "qrcode.react";

// ========================================
// UTILITAS
// ========================================

const getBody = (response) =>
  response?.data?.success !== undefined
    ? response.data
    : response;

const getTodayWIB = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const value = (type) =>
    parts.find((part) => part.type === type)?.value;

  return `${value("year")}-${value("month")}-${value("day")}`;
};

const formatDate = (value) => {
  if (!value) return "-";

  const [year, month, day] = value.split("-");

  const date = new Date(
    `${year}-${month}-${day}T12:00:00Z`
  );

  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

const formatPrintDate = () =>
  new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

// ========================================
// DEFAULT PENGATURAN SEKOLAH
// ========================================

const defaultSchoolSettings = {
  namaSekolah: "SMKS Al Kirom Seputih Mataram",
  alamatSekolah: "Seputih Mataram, Lampung Tengah",
  namaKepalaSekolah: "",
  nipKepalaSekolah: "",
};

// ========================================
// STATUS ABSENSI
// ========================================

const STATUSES = [
  { key: "hadir", label: "Hadir", short: "H" },
  {
    key: "terlambat",
    label: "Terlambat",
    short: "T",
  },
  { key: "izin", label: "Izin", short: "I" },
  { key: "sakit", label: "Sakit", short: "S" },
  { key: "alpa", label: "Alpa", short: "A" },
];

const EMPTY_STATISTICS = {
  totalSiswa: 0,
  hadir: 0,
  terlambat: 0,
  izin: 0,
  sakit: 0,
  alpa: 0,
  belumTercatat: 0,
  totalRecords: 0,
  percentage: 0,
};

const count = (row, key) =>
  Number(row?.[key] || 0);

const getStudentStatus = (student) => {
  for (const status of STATUSES) {
    if (count(student, status.key) > 0) {
      return status.key;
    }
  }

  return "belum";
};

const statusStyle = {
  hadir: "bg-emerald-50 text-emerald-700",
  terlambat: "bg-amber-50 text-amber-700",
  izin: "bg-blue-50 text-blue-700",
  sakit: "bg-purple-50 text-purple-700",
  alpa: "bg-red-50 text-red-700",
  belum: "bg-slate-100 text-slate-600",
};

const statusLabel = {
  hadir: "Hadir",
  terlambat: "Terlambat",
  izin: "Izin",
  sakit: "Sakit",
  alpa: "Alpa",
  belum: "Belum Tercatat",
};

// ========================================
// COMPONENT REKAPITULASI
// ========================================

function Rekapitulasi() {
  // ========================================
  // STATE
  // ========================================

  const [tanggal, setTanggal] =
    useState(getTodayWIB);

  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] =
    useState(false);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [search, setSearch] = useState("");

  const [selectedClass, setSelectedClass] =
    useState("semua");

  // ========================================
  // STATE IDENTITAS SEKOLAH
  // ========================================

  const [
    schoolSettings,
    setSchoolSettings,
  ] = useState(defaultSchoolSettings);

  const [printing, setPrinting] =
    useState(false);

  const [printRequest, setPrintRequest] =
    useState(0);

  // ========================================
  // TANGGAL WIB TERBARU
  // ========================================

  useEffect(() => {
    const checkDate = () => {
      const today = getTodayWIB();

      setTanggal((previous) =>
        previous === today ? previous : today
      );
    };

    const timer = setInterval(checkDate, 30000);

    const onFocus = () => checkDate();

    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(timer);

      window.removeEventListener(
        "focus",
        onFocus
      );
    };
  }, []);

  // ========================================
  // FETCH IDENTITAS SEKOLAH
  // ========================================

  const fetchSchoolSettings =
    useCallback(async () => {
      const response = await apiGet("/settings");
      const body = getBody(response);

      if (!body?.success || !body?.data) {
        throw new Error(
          body?.message ||
          "Gagal mengambil pengaturan sekolah."
        );
      }

      return {
        ...defaultSchoolSettings,
        ...body.data,
      };
    }, []);

  // ========================================
  // LOAD PENGATURAN SAAT HALAMAN DIBUKA
  // ========================================

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const data =
          await fetchSchoolSettings();

        if (active) {
          setSchoolSettings(data);
        }
      } catch (error) {
        console.error(
          "Gagal memuat identitas sekolah:",
          error
        );
      }
    };

    loadSettings();

    return () => {
      active = false;
    };
  }, [fetchSchoolSettings]);

  // ========================================
  // AMBIL REKAP HARI INI
  // ========================================

  const loadRecap = useCallback(async () => {
    const params = new URLSearchParams({
      type: "harian",
      tanggal,
    });

    const response = await apiGet(
      `/recap?${params.toString()}`
    );

    const body = getBody(response);

    if (
      !body?.success ||
      !Array.isArray(body.data?.students) ||
      !Array.isArray(body.data?.classes)
    ) {
      throw new Error(
        "Format data rekapitulasi tidak valid."
      );
    }

    return body.data;
  }, [tanggal]);

  useEffect(() => {
    let active = true;

    const run = async () => {
      try {
        setLoading(true);
        setLoadError(false);

        const data = await loadRecap();

        if (!active) return;

        setStudents(data.students);
        setClasses(data.classes);
      } catch (error) {
        if (!active) return;

        console.error("Load recap:", error);

        setLoadError(true);
        setStudents([]);
        setClasses([]);

        Swal.fire({
          icon: "error",
          title: "Gagal Memuat Rekapitulasi",
          text:
            error.message ||
            "Data absensi hari ini tidak dapat diambil.",
        });
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    run();

    return () => {
      active = false;
    };
  }, [loadRecap, refreshKey]);

  // ========================================
  // FILTER SISWA
  // ========================================

  const filteredStudents = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return students.filter((student) => {
      const matchesClass =
        selectedClass === "semua" ||
        String(student.kelas_id) ===
        String(selectedClass);

      const matchesSearch =
        !keyword ||
        [
          student.nama,
          student.nis,
          student.nama_kelas,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(keyword)
        );

      return matchesClass && matchesSearch;
    });
  }, [students, search, selectedClass]);

  // ========================================
  // STATISTIK HARI INI
  // ========================================

  const totals = useMemo(() => {
    const result = {
      ...EMPTY_STATISTICS,
    };

    result.totalSiswa =
      filteredStudents.length;

    filteredStudents.forEach((student) => {
      STATUSES.forEach(({ key }) => {
        result[key] += count(student, key);
      });

      result.totalRecords += Number(
        student.total || 0
      );

      if (
        Number(student.total || 0) === 0
      ) {
        result.belumTercatat += 1;
      }
    });

    if (result.totalRecords > 0) {
      result.percentage = Math.round(
        ((result.hadir + result.terlambat) /
          result.totalRecords) *
        100
      );
    }

    return result;
  }, [filteredStudents]);

  // ========================================
  // MONITORING PER KELAS
  // ========================================

  const classMonitoring = useMemo(() => {
    const map = new Map();

    filteredStudents.forEach((student) => {
      const key = String(student.kelas_id);

      if (!map.has(key)) {
        map.set(key, {
          nama_kelas:
            student.nama_kelas || "Tanpa Kelas",
          totalSiswa: 0,
          hadir: 0,
          terlambat: 0,
          belum: 0,
          tercatat: 0,
        });
      }

      const item = map.get(key);
      const status = getStudentStatus(student);

      item.totalSiswa += 1;

      if (status === "hadir") {
        item.hadir += 1;
      }

      if (status === "terlambat") {
        item.terlambat += 1;
      }

      if (status === "belum") {
        item.belum += 1;
      } else {
        item.tercatat += 1;
      }
    });

    return [...map.values()].map((item) => ({
      ...item,
      percentage:
        item.tercatat > 0
          ? Math.round(
            ((item.hadir + item.terlambat) /
              item.tercatat) *
            100
          )
          : 0,
    }));
  }, [filteredStudents]);

  // ========================================
  // SISWA TERLAMBAT
  // ========================================

  const lateStudents = useMemo(() => {
    return filteredStudents.filter(
      (student) =>
        getStudentStatus(student) ===
        "terlambat"
    );
  }, [filteredStudents]);

  // ========================================
  // REFRESH DATA
  // ========================================

  const refresh = () => {
    const today = getTodayWIB();

    if (today !== tanggal) {
      setTanggal(today);
    } else {
      setRefreshKey(
        (previous) => previous + 1
      );
    }
  };

  // ========================================
  // RESET FILTER
  // ========================================

  const resetFilter = () => {
    setSearch("");
    setSelectedClass("semua");
  };

  // ========================================
  // CETAK REKAPITULASI
  // ========================================

  const handlePrint = async () => {
    if (loading || loadError || printing) {
      return;
    }

    try {
      setPrinting(true);

      // Mengambil identitas sekolah terbaru
      // dari database sebelum mencetak.
      const latestSettings =
        await fetchSchoolSettings();

      setSchoolSettings(latestSettings);

      // Meminta proses print setelah
      // perubahan state dirender React.
      setPrintRequest(
        (previous) => previous + 1
      );
    } catch (error) {
      console.error("Print error:", error);

      setPrinting(false);

      Swal.fire({
        icon: "error",
        title: "Gagal Mencetak",
        text:
          error.message ||
          "Tidak dapat mengambil pengaturan sekolah.",
      });
    }
  };

  useEffect(() => {
    if (printRequest === 0) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      window.print();
      setPrinting(false);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [printRequest]);

  // ========================================
  // NAMA KELAS YANG DIPILIH
  // ========================================

  const selectedClassName =
    selectedClass === "semua"
      ? "Semua Kelas"
      : classes.find(
        (item) =>
          String(item.id) ===
          String(selectedClass)
      )?.nama_kelas || "-";

  // ========================================
  // DATA KARTU STATISTIK
  // ========================================

  const cards = [
    {
      label: "Total Siswa",
      value: totals.totalSiswa,
      icon: Users,
      color: "text-slate-800",
    },
    {
      label: "Hadir",
      value: totals.hadir,
      icon: UserCheck,
      color: "text-emerald-600",
    },
    {
      label: "Terlambat",
      value: totals.terlambat,
      icon: Clock3,
      color: "text-amber-600",
    },
    {
      label: "Izin",
      value: totals.izin,
      icon: ClipboardCheck,
      color: "text-blue-600",
    },
    {
      label: "Sakit",
      value: totals.sakit,
      icon: HeartPulse,
      color: "text-purple-600",
    },
    {
      label: "Alpa",
      value: totals.alpa,
      icon: UserX,
      color: "text-red-600",
    },
    {
      label: "Belum Tercatat",
      value: totals.belumTercatat,
      icon: AlertCircle,
      color: "text-slate-600",
    },
  ];


  // QR CODE KEPALA SEKOLAH
  const qrSignatureData = JSON.stringify({
    aplikasi: "AKSARA",
    jenis_dokumen: "Rekapitulasi Absensi Harian",
    tanggal_laporan: tanggal,
    kelas: selectedClassName,
    nama_sekolah: schoolSettings.namaSekolah,
    kepala_sekolah: schoolSettings.namaKepalaSekolah,
  });

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="recap-print-root print-report space-y-6">

      {/* ====================================
          HEADER
      ==================================== */}

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Rekapitulasi Harian
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitoring kehadiran siswa hari ini.
          </p>

          <div className="mt-3 flex items-center gap-2 text-sm font-medium text-blue-600">
            <CalendarDays size={17} />
            <span>
              {formatDate(tanggal)} WIB
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={
                loading ? "animate-spin" : ""
              }
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={
              loading ||
              loadError ||
              printing
            }
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Printer size={18} />
            {printing
              ? "Menyiapkan..."
              : "Cetak Hari Ini"}
          </button>
        </div>
      </div>

      {/* ====================================
          STATISTIK
      ==================================== */}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-7">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">
                  {card.label}
                </p>

                <Icon
                  size={20}
                  className={card.color}
                />
              </div>

              <h2
                className={`mt-3 text-2xl font-bold ${card.color}`}
              >
                {card.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* ====================================
          PERSENTASE
      ==================================== */}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Kehadiran Hari Ini
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Persentase dari siswa yang sudah
              memiliki catatan absensi.
            </p>
          </div>

          <p className="text-3xl font-bold text-blue-600">
            {totals.totalRecords > 0
              ? `${totals.percentage}%`
              : "-"}
          </p>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600"
            style={{
              width: `${totals.percentage}%`,
            }}
          />
        </div>

        <p className="mt-3 text-xs text-slate-500">
          {totals.totalRecords} catatan
          absensi tersimpan.{" "}
          {totals.belumTercatat} siswa
          belum tercatat.
        </p>
      </div>

      {/* ====================================
          MONITORING PER KELAS
      ==================================== */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-semibold text-slate-800">
              Monitoring Kehadiran per Kelas
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Status kehadiran pada tanggal hari ini.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Kelas",
                    "Siswa",
                    "Hadir",
                    "Belum",
                    "%",
                  ].map((label) => (
                    <th
                      key={label}
                      className="px-4 py-3 text-left text-xs font-semibold text-slate-500"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {classMonitoring.map((item) => (
                  <tr
                    key={item.nama_kelas}
                    className="border-b border-slate-100"
                  >
                    <td className="px-4 py-4 text-sm font-medium text-slate-700">
                      {item.nama_kelas}
                    </td>

                    <td className="px-4 py-4 text-sm">
                      {item.totalSiswa}
                    </td>

                    <td className="px-4 py-4 text-sm text-emerald-600">
                      {item.hadir +
                        item.terlambat}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-500">
                      {item.belum}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-blue-600">
                      {item.tercatat
                        ? `${item.percentage}%`
                        : "-"}
                    </td>
                  </tr>
                ))}

                {!classMonitoring.length && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-10 text-center text-sm text-slate-500"
                    >
                      Belum ada data kelas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ====================================
            SISWA TERLAMBAT
        ==================================== */}

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-semibold text-slate-800">
              Siswa Terlambat Hari Ini
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Daftar siswa yang berstatus terlambat.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Nama Siswa",
                    "NIS",
                    "Kelas",
                  ].map((label) => (
                    <th
                      key={label}
                      className="px-5 py-3 text-left text-xs font-semibold text-slate-500"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {lateStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b border-slate-100"
                  >
                    <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                      {student.nama}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {student.nis}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {student.nama_kelas}
                    </td>
                  </tr>
                ))}

                {!lateStudents.length && (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-5 py-10 text-center text-sm text-slate-500"
                    >
                      Tidak ada siswa berstatus
                      terlambat.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ====================================
          FILTER SISWA
      ==================================== */}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">

          <div className="flex-1">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Cari Siswa
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Nama, NIS, atau kelas..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="w-full md:w-60">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Kelas
            </label>

            <select
              value={selectedClass}
              onChange={(e) =>
                setSelectedClass(e.target.value)
              }
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="semua">
                Semua Kelas
              </option>

              {classes.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.nama_kelas}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={resetFilter}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </div>

      {/* ====================================
          DAFTAR KEHADIRAN HARI INI
      ==================================== */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800">
            Daftar Kehadiran Hari Ini
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {formatDate(tanggal)} — menampilkan{" "}
            {filteredStudents.length} siswa.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px]">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "No",
                  "NIS",
                  "Nama Siswa",
                  "Kelas",
                  "Status Hari Ini",
                ].map((label) => (
                  <th
                    key={label}
                    className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-16 text-center"
                  >
                    <RefreshCw
                      size={28}
                      className="mx-auto animate-spin text-blue-600"
                    />

                    <p className="mt-3 text-sm text-slate-500">
                      Memuat absensi hari ini...
                    </p>
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-16 text-center text-sm text-slate-500"
                  >
                    Data siswa tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filteredStudents.map(
                  (student, index) => {
                    const status =
                      getStudentStatus(student);

                    return (
                      <tr
                        key={student.id}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {index + 1}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {student.nis}
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          {student.nama}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {student.nama_kelas}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[status]}`}
                          >
                            {statusLabel[status]}
                          </span>
                        </td>
                      </tr>
                    );
                  }
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ====================================
          DOKUMEN KHUSUS CETAK
      ==================================== */}

      <section className="print-document">

        {/* KOP SEKOLAH */}
        <div className="print-letterhead">
          <img
            src="/yayasan.png"
            alt="Logo Sekolah"
            className="print-school-logo"
          />

          <div className="print-school-heading">

            {/* Nama yayasan tetap seperti desain lama */}
            <h3>
              YAYASAN BAITUL KIROM SEPUTIH MATARAM
            </h3>

            {/* Nama sekolah dari database */}
            <h1>
              {schoolSettings.namaSekolah}
            </h1>

            {/* Alamat sekolah dari database */}
            <p>
              {schoolSettings.alamatSekolah}
            </p>
          </div>
          <img
            src="/smk-al-kirom.png"
            alt="Logo Sekolah"
            className="print-school-logo"
          />
        </div>

        {/* JUDUL REKAPITULASI */}
        <div className="print-report-title">
          <h3>
            REKAPITULASI ABSENSI HARIAN
          </h3>

          <p>
            Tanggal: {formatDate(tanggal)}
            {" | "}
            Kelas: {selectedClassName}
          </p>
        </div>

        {/* TABEL REKAP */}
        <table className="print-table">
          <thead>
            <tr>
              <th>No</th>
              <th>NIS</th>
              <th className="student-name">
                Nama Siswa
              </th>
              <th>Kelas</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredStudents.map(
              (student, index) => {
                const status =
                  getStudentStatus(student);

                return (
                  <tr key={student.id}>
                    <td>
                      {index + 1}
                    </td>

                    <td>
                      {student.nis}
                    </td>

                    <td className="student-name">
                      {student.nama}
                    </td>

                    <td>
                      {student.nama_kelas}
                    </td>

                    <td>
                      {statusLabel[status]}
                    </td>
                  </tr>
                );
              }
            )}

            {filteredStudents.length === 0 && (
              <tr>
                <td colSpan={5}>
                  Tidak ada data siswa.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* RINGKASAN */}
        <div className="print-summary">
          <span>
            Total Siswa: {totals.totalSiswa}
          </span>

          <span>
            Hadir: {totals.hadir}
          </span>

          <span>
            Terlambat: {totals.terlambat}
          </span>

          <span>
            Belum Tercatat:{" "}
            {totals.belumTercatat}
          </span>
        </div>

        {/* KETERANGAN */}
        <div className="print-legend">
          <strong>Keterangan:</strong>

          <p>
            Belum Tercatat berarti siswa belum
            mempunyai catatan absensi harian.
            Status ini tidak otomatis berarti Alpa.
          </p>
        </div>


        {/* ====================================
    PENGESAHAN QR CODE KEPALA SEKOLAH
==================================== */}

        <div className="print-signature">
          <div className="print-signature-box">

            <p>
              Seputih Mataram, {formatPrintDate()}
            </p>

            <p>
              <strong>Kepala Sekolah</strong>
            </p>

            {/* QR CODE */}
            <div className="print-qr-signature">
              <QRCodeSVG
                value={qrSignatureData}
                size={105}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#000000"
                marginSize={1}
              />
            </div>

            {/* NAMA KEPALA SEKOLAH */}
            <p>
              <strong>
                <u>
                  {schoolSettings.namaKepalaSekolah ||
                    "........................"}
                </u>
              </strong>
            </p>

            {/* NIP */}
            {schoolSettings.nipKepalaSekolah && (
              <p>
                NIP. {schoolSettings.nipKepalaSekolah}
              </p>
            )}

          </div>
        </div>
      </section>
    </div>
  );
}

export default Rekapitulasi;
