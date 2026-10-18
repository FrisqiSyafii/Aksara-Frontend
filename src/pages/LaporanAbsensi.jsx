import { useEffect, useMemo, useState } from "react";
import {
  Search,
  CalendarDays,
  RefreshCw,
  Printer,
  Users,
  UserCheck,
  Clock3,
  UserX,
  BookOpen,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPost } from "../services/api";
import { QRCodeSVG } from "qrcode.react";
// ========================================
// UTILITAS
// ========================================
const getBody = (response) =>
  response?.data?.success !== undefined
    ? response.data
    : response;
const getNow = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  return {
    year: Number(
      parts.find((p) => p.type === "year").value
    ),
    month: Number(
      parts.find((p) => p.type === "month").value
    ),
  };
};
const formatDate = (value) => {
  if (!value) return "-";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
};
const formatPrintDate = () =>
  new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
const defaultSchoolSettings = {
  namaSekolah: "SMKS Al Kirom Seputih Mataram",
  alamatSekolah: "Seputih Mataram, Lampung Tengah",
  namaKepalaSekolah: "",
  nipKepalaSekolah: "",
};
const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100";
// ========================================
// COMPONENT LAPORAN ABSENSI
// ========================================
function LaporanAbsensi() {
  const now = useMemo(() => getNow(), []);
  // ========================================
  // STATE FILTER
  // ========================================
  const [type, setType] = useState("harian");
  const [periodType, setPeriodType] =
    useState("bulanan");
  const [year, setYear] = useState(now.year);
  const [month, setMonth] = useState(now.month);
  const [semester, setSemester] = useState(
    now.month <= 6 ? "1" : "2"
  );
  const [customStart, setCustomStart] = useState(
    `${now.year}-${String(now.month).padStart(2, "0")}-01`
  );
  const [customEnd, setCustomEnd] = useState(
    `${now.year}-${String(now.month).padStart(2, "0")}-${String(
      new Date(
        Date.UTC(now.year, now.month, 0)
      ).getUTCDate()
    ).padStart(2, "0")}`
  );
  const [selectedClass, setSelectedClass] =
    useState("semua");
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  // ========================================
  // STATE DATA
  // ========================================
  // Status pengajuan pengesahan laporan (khusus Admin)
  const [submittingApproval, setSubmittingApproval] = useState(false);
  const isAdmin = (() => {
    try {
      const user = JSON.parse(localStorage.getItem("currentUser") || "null");
      return user?.role === "admin";
    } catch {
      return false;
    }
  })();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [schoolSettings, setSchoolSettings] =
    useState(defaultSchoolSettings);
  const [settingsLoading, setSettingsLoading] =
    useState(true);
  const [printing, setPrinting] = useState(false);
  const [printRequest, setPrintRequest] =
    useState(0);
  // ========================================
  // RENTANG TANGGAL
  // ========================================
  const range = useMemo(() => {
    if (periodType === "semester") {
      return {
        start: `${year}-${semester === "1" ? "01" : "07"}-01`,
        end: `${year}-${semester === "1" ? "06-30" : "12-31"}`,
      };
    }
    if (periodType === "custom") {
      return {
        start: customStart,
        end: customEnd,
      };
    }
    const m = String(month).padStart(2, "0");
    const lastDay = new Date(
      Date.UTC(year, month, 0)
    ).getUTCDate();
    return {
      start: `${year}-${m}-01`,
      end: `${year}-${m}-${String(lastDay).padStart(2, "0")}`,
    };
  }, [
    periodType,
    year,
    month,
    semester,
    customStart,
    customEnd,
  ]);
  // ========================================
  // AMBIL IDENTITAS SEKOLAH
  // ========================================
  const fetchSchoolSettings = async () => {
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
  };
  useEffect(() => {
    let active = true;
    const loadSchoolSettings = async () => {
      try {
        setSettingsLoading(true);
        const data = await fetchSchoolSettings();
        if (active) {
          setSchoolSettings(data);
        }
      } catch (error) {
        console.error(
          "Gagal mengambil identitas sekolah:",
          error
        );
      } finally {
        if (active) {
          setSettingsLoading(false);
        }
      }
    };
    loadSchoolSettings();
    return () => {
      active = false;
    };
  }, []);
  // ========================================
  // AMBIL LAPORAN DARI BACKEND
  // ========================================
  useEffect(() => {
    let active = true;
    const loadReport = async () => {
      if (
        !range.start ||
        !range.end ||
        range.end < range.start
      ) {
        setReport(null);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setReport(null);
        const params = new URLSearchParams({
          type,
          start_date: range.start,
          end_date: range.end,
        });
        if (selectedClass !== "semua") {
          params.set("class_id", selectedClass);
        }
        const response = await apiGet(
          `/reports/attendance?${params.toString()}`
        );
        const body = getBody(response);
        if (
          !body?.success ||
          !Array.isArray(body.data?.classRecap) ||
          !Array.isArray(body.data?.studentRecap) ||
          !body.data?.summary
        ) {
          throw new Error(
            "Format laporan dari server tidak valid."
          );
        }
        if (active) {
          setReport(body.data);
        }
      } catch (error) {
        if (!active) return;
        console.error("Report error:", error);
        Swal.fire({
          icon: "error",
          title: "Gagal Memuat Laporan",
          text:
            error.message ||
            "Tidak dapat mengambil laporan.",
        });
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    loadReport();
    return () => {
      active = false;
    };
  }, [
    type,
    range.start,
    range.end,
    selectedClass,
    refreshKey,
  ]);
  // ========================================
  // FILTER PENCARIAN SISWA
  // ========================================
  const filteredStudents = useMemo(() => {
    if (!report) return [];
    const keyword = search.trim().toLowerCase();
    return report.studentRecap.filter(
      (student) =>
        !keyword ||
        [
          student.nama,
          student.nis,
          student.nama_kelas,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(keyword)
        )
    );
  }, [report, search]);
  // ========================================
  // STATUS ABSENSI
  // ========================================
  const statusKeys = [
    "hadir",
    "terlambat",
    "izin",
    "sakit",
    type === "harian" ? "alpa" : "bolos",
  ];
  const statusLabels = [
    "Hadir",
    "Terlambat",
    "Izin",
    "Sakit",
    type === "harian" ? "Alpa" : "Bolos",
  ];
  const summary = report?.summary || {};
  const summaryCards = [
    {
      label: "Total Siswa",
      value: summary.totalSiswa || 0,
      icon: Users,
      color: "text-slate-800",
    },
    {
      label: "Hadir",
      value: summary.hadir || 0,
      icon: UserCheck,
      color: "text-green-600",
    },
    {
      label: "Terlambat",
      value: summary.terlambat || 0,
      icon: Clock3,
      color: "text-orange-500",
    },
    {
      label: "Izin / Sakit",
      value:
        (summary.izin || 0) +
        (summary.sakit || 0),
      icon: CalendarDays,
      color: "text-blue-600",
    },
    {
      label:
        type === "harian" ? "Alpa" : "Bolos",
      value:
        summary[
        type === "harian" ? "alpa" : "bolos"
        ] || 0,
      icon: UserX,
      color: "text-red-500",
    },
  ];
  // ========================================
  // CETAK LAPORAN
  // ========================================
  const handlePrint = async () => {
    if (!report || loading || printing) return;
    try {
      setPrinting(true);
      // Ambil identitas sekolah paling baru.
      const latestSettings =
        await fetchSchoolSettings();
      setSchoolSettings(latestSettings);
      // Memicu cetak setelah React merender
      // pengaturan yang baru.
      setPrintRequest((value) => value + 1);
    } catch (error) {
      console.error("Print error:", error);
      setPrinting(false);
      Swal.fire({
        icon: "error",
        title: "Gagal Mencetak",
        text:
          error.message ||
          "Gagal mengambil pengaturan sekolah.",
      });
    }
  };
  useEffect(() => {
    if (printRequest === 0) return;
    const frame = requestAnimationFrame(() => {
      window.print();
      setPrinting(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [printRequest]);
  // ========================================
  // AJUKAN PENGESAHAN LAPORAN (ADMIN)
  // ========================================
  const ajukanPengesahan = async () => {
    if (!isAdmin || submittingApproval || loading || !report) return;
    const isValidDate = (value) =>
      typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
    if (!isValidDate(range.start) || !isValidDate(range.end) || range.end < range.start) {
      await Swal.fire({
        icon: "warning",
        title: "Periode tidak valid",
        text: "Periksa tanggal awal dan akhir laporan sebelum mengajukan pengesahan.",
      });
      return;
    }
    const confirm = await Swal.fire({
      icon: "question",
      title: "Ajukan pengesahan laporan?",
      text: `Jenis: ${type === "harian" ? "Harian" : "Mata Pelajaran"}. Periode: ${range.start} s.d. ${range.end}. Kelas: ${selectedClass === "semua" ? "Semua Kelas" : "Kelas terpilih"}. Laporan akan dihitung ulang oleh server dan diajukan kepada Kepala Sekolah.`,
      showCancelButton: true,
      confirmButtonText: "Ya, Ajukan",
      cancelButtonText: "Batal",
      confirmButtonColor: "#1d4ed8",
    });
    if (!confirm.isConfirmed) return;
    try {
      setSubmittingApproval(true);
      const response = await apiPost("/documents", {
        type,
        start_date: range.start,
        end_date: range.end,
        class_id: selectedClass === "semua" ? null : Number(selectedClass),
      });
      const body = getBody(response);
      if (!body?.success || !body?.data?.document_number) {
        throw new Error(body?.message || "Pengajuan gagal.");
      }
      await Swal.fire({
        icon: "success",
        title: "Laporan berhasil diajukan",
        text: `Nomor dokumen: ${body.data.document_number}. Status: menunggu pengesahan Kepala Sekolah.`,
        confirmButtonText: "OK",
      });
    } catch (error) {
      console.error("Gagal mengajukan pengesahan:", error);
      await Swal.fire({
        icon: "error",
        title: "Pengajuan gagal",
        text: error?.response?.data?.message || error?.message || "Gagal mengirim laporan ke server.",
      });
    } finally {
      setSubmittingApproval(false);
    }
  };
  // QR CODE
  const qrSignatureData = JSON.stringify({
    aplikasi: "AKSARA",
    jenis_dokumen:
      type === "harian"
        ? "Laporan Absensi Harian"
        : "Laporan Absensi Mata Pelajaran",
    nama_sekolah: schoolSettings.namaSekolah,
    kepala_sekolah: schoolSettings.namaKepalaSekolah,
    periode_mulai: range.start,
    periode_selesai: range.end,
    kelas: selectedClass,
  });
  // ========================================
  // RENDER HALAMAN
  // ========================================
  return (
    <div className="laporan-print-root print-report space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Laporan Absensi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {schoolSettings.namaSekolah}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Periode {formatDate(range.start)}
            {" - "}
            {formatDate(range.end)}
          </p>
        </div>
        <div className="print-hidden flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setRefreshKey((value) => value + 1)
            }
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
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
              !report ||
              printing ||
              settingsLoading
            }
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-blue-600 text-white px-4 py-3 text-sm font-semibold text-slate-600 disabled:opacity-50"
          >
            <Printer size={17} />
            {printing ? "Menyiapkan..." : "Cetak"}
          </button>
          {/* {isAdmin && (
            <button
              type="button"
              onClick={ajukanPengesahan}
              disabled={loading || submittingApproval || !report || printing}
              className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submittingApproval ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <ShieldCheck size={17} />
              )}
              {submittingApproval ? "Mengajukan..." : "Ajukan Pengesahan"}
            </button>
          )} */}
        </div>
      </div>
      <div className="print-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Jenis Absensi
            </label>
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setSelectedClass("semua");
              }}
              className={inputClass}
            >
              <option value="harian">
                Absensi Harian
              </option>
              <option value="mapel">
                Absensi Mata Pelajaran
              </option>
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Jenis Periode
            </label>
            <select
              value={periodType}
              onChange={(e) =>
                setPeriodType(e.target.value)
              }
              className={inputClass}
            >
              <option value="bulanan">
                Bulanan
              </option>
              <option value="semester">
                Semester
              </option>
              <option value="custom">
                Rentang Tanggal
              </option>
            </select>
          </div>
          {periodType !== "custom" && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Tahun
              </label>
              <input
                type="number"
                min="2020"
                max="2100"
                value={year}
                onChange={(e) =>
                  setYear(Number(e.target.value))
                }
                className={inputClass}
              />
            </div>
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
                Semua Kelas
              </option>
              {(report?.classes || []).map(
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
          {periodType === "bulanan" && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Bulan
              </label>
              <select
                value={month}
                onChange={(e) =>
                  setMonth(Number(e.target.value))
                }
                className={inputClass}
              >
                {Array.from(
                  { length: 12 },
                  (_, index) => (
                    <option
                      key={index + 1}
                      value={index + 1}
                    >
                      {new Intl.DateTimeFormat(
                        "id-ID",
                        { month: "long" }
                      ).format(
                        new Date(
                          Date.UTC(2026, index, 1)
                        )
                      )}
                    </option>
                  )
                )}
              </select>
            </div>
          )}
          {periodType === "semester" && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Semester
              </label>
              <select
                value={semester}
                onChange={(e) =>
                  setSemester(e.target.value)
                }
                className={inputClass}
              >
                <option value="1">
                  Januari - Juni
                </option>
                <option value="2">
                  Juli - Desember
                </option>
              </select>
            </div>
          )}
          {periodType === "custom" && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Tanggal Awal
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
                  Tanggal Akhir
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
          <div className="md:col-span-2">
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
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Nama, NIS, atau kelas..."
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
        </div>
        {range.end < range.start && (
          <p className="mt-3 text-sm text-red-600">
            Tanggal akhir tidak boleh sebelum tanggal awal.
          </p>
        )}
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {card.label}
                  </p>
                  <h2
                    className={`mt-2 text-2xl font-bold ${card.color}`}
                  >
                    {card.value}
                  </h2>
                </div>
                <Icon
                  size={22}
                  className={card.color}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Persentase Kehadiran
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Berdasarkan catatan yang tersimpan,
              bukan seluruh hari efektif sekolah.
            </p>
          </div>
          <p className="text-3xl font-bold text-blue-600">
            {summary.percentage || 0}%
          </p>
        </div>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600"
            style={{
              width: `${summary.percentage || 0}%`,
            }}
          />
        </div>
        <p className="mt-3 text-xs text-slate-400">
          {summary.totalRecords || 0} catatan
          tersimpan.{" "}
          {summary.belumTercatat || 0} siswa
          belum memiliki catatan pada periode ini.
        </p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800">
            Rekap Per Kelas
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Ringkasan kehadiran setiap kelas.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px]">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "No",
                  "Kelas",
                  "Siswa",
                  ...statusLabels,
                  "Catatan",
                  "Belum Tercatat",
                  "%",
                ].map((label) => (
                  <th
                    key={label}
                    className="px-4 py-4 text-left text-xs font-semibold uppercase text-slate-500"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(report?.classRecap || []).map(
                (kelas, index) => (
                  <tr
                    key={kelas.class_id}
                    className="border-b border-slate-100"
                  >
                    <td className="px-4 py-4 text-sm">
                      {index + 1}
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold">
                      {kelas.nama_kelas}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      {kelas.totalSiswa}
                    </td>
                    {statusKeys.map((key) => (
                      <td
                        key={key}
                        className="px-4 py-4 text-sm"
                      >
                        {kelas[key] || 0}
                      </td>
                    ))}
                    <td className="px-4 py-4 text-sm">
                      {kelas.totalRecords}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      {kelas.belumTercatat}
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-blue-600">
                      {kelas.percentage}%
                    </td>
                  </tr>
                )
              )}
              {!loading &&
                !report?.classRecap?.length && (
                  <tr>
                    <td
                      colSpan={11}
                      className="px-4 py-12 text-center text-sm text-slate-500"
                    >
                      Belum ada data kelas.
                    </td>
                  </tr>
                )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-6">
          <div className="flex items-center gap-3">
            <BookOpen
              className="text-blue-600"
              size={20}
            />
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Rekap Kehadiran Per Siswa
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Menampilkan {filteredStudents.length} siswa.
                Pencarian hanya memfilter tabel siswa.
              </p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "No",
                  "NIS",
                  "Nama Siswa",
                  "Kelas",
                  ...statusLabels,
                  "Total",
                  "%",
                ].map((label) => (
                  <th
                    key={label}
                    className="px-4 py-4 text-left text-xs font-semibold uppercase text-slate-500"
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
                    colSpan={11}
                    className="px-6 py-16 text-center"
                  >
                    <RefreshCw
                      size={28}
                      className="mx-auto animate-spin text-blue-600"
                    />
                    <p className="mt-3 text-sm text-slate-500">
                      Memuat laporan...
                    </p>
                  </td>
                </tr>
              ) : filteredStudents.length ? (
                filteredStudents.map(
                  (student, index) => (
                    <tr
                      key={student.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4 text-sm">
                        {index + 1}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        {student.nis}
                      </td>
                      <td className="px-4 py-4 text-sm font-semibold">
                        {student.nama}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        {student.nama_kelas}
                      </td>
                      {statusKeys.map((key) => (
                        <td
                          key={key}
                          className="px-4 py-4 text-sm"
                        >
                          {student[key] || 0}
                        </td>
                      ))}
                      <td className="px-4 py-4 text-sm">
                        {student.total}
                      </td>
                      <td className="px-4 py-4 text-sm font-semibold text-blue-600">
                        {student.total > 0
                          ? `${student.percentage}%`
                          : "-"}
                      </td>
                    </tr>
                  )
                )
              ) : (
                <tr>
                  <td
                    colSpan={11}
                    className="px-6 py-16 text-center text-sm text-slate-500"
                  >
                    Data siswa tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* CATATAN */}
      <p className="text-xs text-slate-500">
        Catatan: Belum Tercatat tidak berarti
        Alpa atau Bolos. Laporan mengikuti kelas
        siswa saat ini. Riwayat perpindahan kelas
        dan kalender hari efektif perlu ditambahkan
        sebelum digunakan sebagai laporan resmi
        berbasis kewajiban kehadiran.
      </p>
      <section className="print-document">
        {/* KOP SEKOLAH */}
        <div className="print-letterhead">
          <img
            src="/yayasan.png"
            alt="Logo Sekolah"
            className="print-school-logo"
          />
          <div className="print-school-heading">
            <h3>
              YAYASAN BAITUL KIROM SEPUTIH MATARAM
            </h3>
            <h1>{schoolSettings.namaSekolah}</h1>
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
        {/* JUDUL LAPORAN */}
        <div className="print-report-title">
          <h3>
            LAPORAN ABSENSI{" "}
            {type === "harian"
              ? "HARIAN"
              : "MATA PELAJARAN"}
          </h3>
          <p>
            Periode: {formatDate(range.start)}
            {" s.d. "}
            {formatDate(range.end)}
          </p>
          <p>
            Kelas:{" "}
            {selectedClass === "semua"
              ? "Semua Kelas"
              : report?.classes?.find(
                (kelas) =>
                  String(kelas.id) ===
                  String(selectedClass)
              )?.nama_kelas || "-"}
          </p>
        </div>
        {/* REKAPITULASI PER KELAS */}
        <div className="print-section-title">
          REKAPITULASI PER KELAS
        </div>
        <table className="print-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Kelas</th>
              <th>Siswa</th>
              <th>H</th>
              <th>T</th>
              <th>I</th>
              <th>S</th>
              <th>
                {type === "harian" ? "A" : "B"}
              </th>
              <th>Catatan</th>
              <th>Belum</th>
              <th>%</th>
            </tr>
          </thead>
          <tbody>
            {(report?.classRecap || []).map(
              (kelas, index) => (
                <tr key={kelas.class_id}>
                  <td>{index + 1}</td>
                  <td className="student-name">
                    {kelas.nama_kelas}
                  </td>
                  <td>{kelas.totalSiswa}</td>
                  <td>{kelas.hadir || 0}</td>
                  <td>{kelas.terlambat || 0}</td>
                  <td>{kelas.izin || 0}</td>
                  <td>{kelas.sakit || 0}</td>
                  <td>
                    {type === "harian"
                      ? kelas.alpa || 0
                      : kelas.bolos || 0}
                  </td>
                  <td>
                    {kelas.totalRecords || 0}
                  </td>
                  <td>
                    {kelas.belumTercatat || 0}
                  </td>
                  <td>
                    {kelas.percentage || 0}%
                  </td>
                </tr>
              )
            )}
            {!report?.classRecap?.length && (
              <tr>
                <td colSpan={11}>
                  Tidak ada data kelas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {/* REKAPITULASI PER SISWA */}
        <div className="print-section-title">
          REKAPITULASI PER SISWA
        </div>
        <table className="print-table">
          <thead>
            <tr>
              <th>No</th>
              <th>NIS</th>
              <th className="student-name">
                Nama Siswa
              </th>
              <th>Kelas</th>
              <th>H</th>
              <th>T</th>
              <th>I</th>
              <th>S</th>
              <th>
                {type === "harian" ? "A" : "B"}
              </th>
              <th>Total</th>
              <th>%</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map(
              (student, index) => (
                <tr key={student.id}>
                  <td>{index + 1}</td>
                  <td>{student.nis}</td>
                  <td className="student-name">
                    {student.nama}
                  </td>
                  <td>{student.nama_kelas}</td>
                  <td>{student.hadir || 0}</td>
                  <td>{student.terlambat || 0}</td>
                  <td>{student.izin || 0}</td>
                  <td>{student.sakit || 0}</td>
                  <td>
                    {type === "harian"
                      ? student.alpa || 0
                      : student.bolos || 0}
                  </td>
                  <td>{student.total || 0}</td>
                  <td>
                    {student.total > 0
                      ? `${student.percentage}%`
                      : "-"}
                  </td>
                </tr>
              )
            )}
            {filteredStudents.length === 0 && (
              <tr>
                <td colSpan={11}>
                  Tidak ada data siswa.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {/* RINGKASAN */}
        <div className="print-summary">
          <span>
            Total Siswa: {summary.totalSiswa || 0}
          </span>
          <span>
            Total Catatan:{" "}
            {summary.totalRecords || 0}
          </span>
          <span>
            Kehadiran:{" "}
            {summary.percentage || 0}%
          </span>
        </div>
        {/* KETERANGAN */}
        <div className="print-legend">
          <strong>Keterangan:</strong>
          <p>
            H = Hadir, T = Terlambat,
            I = Izin, S = Sakit,
            {type === "harian"
              ? " A = Alpa."
              : " B = Bolos."}
          </p>
          <p>
            Belum = siswa tanpa catatan
            pada periode yang dipilih, bukan
            otomatis Alpa atau Bolos.
          </p>
          <p>
            Persentase dihitung berdasarkan
            catatan absensi yang sudah tersimpan.
          </p>
        </div>
        <div className="print-signature">
          <div className="print-signature-box">
            <p>
              Seputih Mataram, {formatPrintDate()}
            </p>
            <p>Mengetahui,</p>
            <p>
              <strong>Kepala Sekolah</strong>
            </p>
            <div className="print-qr-signature">
              <QRCodeSVG
                value={qrSignatureData}
                size={95}
                level="M"
                marginSize={1}
                bgColor="#FFFFFF"
                fgColor="#000000"
              />
            </div>
            <p>
              <strong>
                <u>
                  {schoolSettings.namaKepalaSekolah ||
                    "........................"}
                </u>
              </strong>
            </p>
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
export default LaporanAbsensi;
