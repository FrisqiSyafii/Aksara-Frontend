import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  RefreshCw,
  Search,
  RotateCcw,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPost, apiPut, apiDelete } from "../services/api";

const STATUS_OPTIONS = [
  { value: "hadir", label: "Hadir" },
  { value: "terlambat", label: "Terlambat" },
  { value: "izin", label: "Izin" },
  { value: "sakit", label: "Sakit" },
  { value: "alpa", label: "Alpa" },
  { value: "belum_scan", label: "Belum Scan" },
];

const getBody = (response) =>
  response?.data?.success !== undefined ? response.data : response;

const getToday = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type) => parts.find((part) => part.type === type)?.value;

  return `${get("year")}-${get("month")}-${get("day")}`;
};

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("currentUser"));
  } catch {
    return null;
  }
};

const inputClass =
  "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const Absensi = () => {
  const isAdmin = getCurrentUser()?.role === "admin";

  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState(getToday());
  const [filterStatus, setFilterStatus] = useState("semua");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [modalMode, setModalMode] = useState("create");

  const [form, setForm] = useState({
    student_id: "",
    tanggal: getToday(),
    status: "izin",
    keterangan: "",
  });

  // ========================================
  // GET ABSENSI
  // ========================================


  const loadAttendance = useCallback(async () => {
    try {
      setLoading(true);

      const tanggal = filterDate || getToday();

      const response = await apiGet(
        `/attendance/daily?date=${encodeURIComponent(tanggal)}`
      );

      const body = getBody(response);

      if (!body?.success || !Array.isArray(body.data)) {
        throw new Error("Format data absensi tidak valid.");
      }

      // Pemeriksaan data ganda dari backend
      const seen = new Set();
      const unique = [];

      for (const item of body.data) {
        const key = `${item.student_id}_${String(
          item.tanggal || tanggal
        ).slice(0, 10)}`;

        if (seen.has(key)) {
          console.warn("Duplikat absensi terdeteksi:", item);
          continue;
        }

        seen.add(key);
        unique.push(item);
      }

      console.log("Total data API:", body.data.length);
      console.log("Total siswa unik:", unique.length);

      setAttendance(unique);
    } catch (error) {
      console.error("Get attendance error:", error);

      Swal.fire({
        icon: "error",
        title: "Gagal Memuat Data",
        text:
          error?.response?.data?.message ||
          error.message ||
          "Data absensi tidak dapat diambil.",
      });
    } finally {
      setLoading(false);
    }
  }, [filterDate]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  // ========================================
  // GET DATA SISWA UNTUK ABSENSI MANUAL
  // ========================================

  const loadStudents = async () => {
    try {
      const response = await apiGet("/students");
      const body = getBody(response);

      if (!body?.success || !Array.isArray(body.data)) {
        throw new Error("Format data siswa tidak valid.");
      }

      setStudents(body.data);
      return true;
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Memuat Siswa",
        text: error.message || "Daftar siswa tidak dapat diambil.",
      });
      return false;
    }
  };

  // ========================================
  // FILTER DATA
  // ========================================

  const filteredAttendance = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return attendance.filter((item) => {
      const matchesSearch =
        !keyword ||
        [
          item.nama_siswa,
          item.nis,
          item.qr_code,
          item.nama_kelas,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(keyword)
        );

      const matchesDate =
        !filterDate ||
        String(item.tanggal ?? "").slice(0, 10) === filterDate;

      const matchesStatus =
        filterStatus === "semua" ||
        item.status === filterStatus;

      return matchesSearch && matchesDate && matchesStatus;
    });
  }, [attendance, search, filterDate, filterStatus]);

  // ========================================
  // STATISTIK
  // ========================================

  const statistics = useMemo(
    () => ({
      total: filteredAttendance.length,
      hadir: filteredAttendance.filter((item) => item.status === "hadir")
        .length,
      terlambat: filteredAttendance.filter(
        (item) => item.status === "terlambat"
      ).length,
      izin: filteredAttendance.filter((item) => item.status === "izin").length,
      sakit: filteredAttendance.filter((item) => item.status === "sakit")
        .length,
      alpa: filteredAttendance.filter((item) => item.status === "alpa").length,
    }),
    [filteredAttendance]
  );

  const resetFilter = () => {
    setSearch("");
    setFilterDate(getToday());
    setFilterStatus("semua");
  };

  // ========================================
  // BADGE STATUS
  // ========================================

  const renderStatus = (status) => {
    const style = {
      hadir: "bg-emerald-50 text-emerald-600",
      terlambat: "bg-amber-50 text-amber-600",
      izin: "bg-blue-50 text-blue-600",
      sakit: "bg-purple-50 text-purple-600",
      alpa: "bg-red-50 text-red-600",
      belum_scan: "bg-slate-100 text-slate-600",
    };

    const label =
      STATUS_OPTIONS.find((item) => item.value === status)?.label || "-";

    return (
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${style[status] || "bg-slate-100 text-slate-500"
          }`}
      >
        {label}
      </span>
    );
  };

  // ========================================
  // MODAL EDIT
  // ========================================

  const openEdit = (item) => {
    if (!isAdmin) return;

    setModalMode("edit");
    setEditingId(item.id ?? null);

    setForm({
      student_id: String(item.student_id),
      tanggal: String(item.tanggal).slice(0, 10),
      status: ["izin", "sakit", "alpa"].includes(item.status)
        ? item.status
        : "izin",
      keterangan: item.keterangan || "",
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
  };

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // Modal Create
  const openCreate = async () => {
    if (!isAdmin) return;

    const success = await loadStudents();
    if (!success) return;

    setModalMode("create");
    setEditingId(null);

    setForm({
      student_id: "",
      tanggal: getToday(),
      status: "izin",
      keterangan: "",
    });

    setModalOpen(true);
  };

  // ========================================
  // SIMPAN ABSENSI
  // ========================================

  const saveAttendance = async (event) => {
    event.preventDefault();
    if (!isAdmin || saving) return;

    if (!form.status) {
      Swal.fire({
        icon: "warning",
        title: "Status Wajib Dipilih",
      });
      return;
    }

    if (
      ["izin", "sakit", "alpa"].includes(form.status) &&
      !form.keterangan.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Keterangan Wajib Diisi",
        text: "Tuliskan alasan izin, sakit, atau alpa.",
      });
      return;
    }

    try {
      setSaving(true);

      if (modalMode === "edit" && editingId !== null) {
        // Catatan absensi sudah tersedia
        await apiPut(`/attendance/${editingId}`, {
          status: form.status,
          keterangan: form.keterangan.trim() || null,
        });
      } else {
        // Belum ada catatan absensi.
        // Buat catatan manual berdasarkan siswa dan tanggal.
        if (!form.student_id || !form.tanggal) {
          throw new Error("Siswa dan tanggal wajib dipilih.");
        }

        await apiPost("/attendance/manual", {
          student_id: Number(form.student_id),
          tanggal: form.tanggal,
          status: form.status,
          keterangan: form.keterangan.trim() || null,
        });
      }

      setModalOpen(false);
      setEditingId(null);

      await loadAttendance();

      Swal.fire({
        icon: "success",
        title: "Absensi Berhasil Disimpan",
        timer: 1700,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menyimpan",
        text: error.message || "Terjadi kesalahan.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // HAPUS ABSENSI
  // ========================================

  const deleteAttendance = async (item) => {
    if (!isAdmin) return;

    const result = await Swal.fire({
      icon: "warning",
      title: "Hapus Data Absensi?",
      text:
        `Absensi ${item.nama_siswa} pada ` +
        `${String(item.tanggal).slice(0, 10)} ` +
        "akan dihapus.",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      await apiDelete(`/attendance/${item.id}`);
      await loadAttendance();

      Swal.fire({
        icon: "success",
        title: "Absensi Berhasil Dihapus",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menghapus",
        text: error.message || "Data tidak dapat dihapus.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Data Absensi</h1>

          <p className="mt-1 text-sm text-slate-500">
            Kelola dan pantau data kehadiran siswa.
          </p>
        </div>

        {/* {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Tambah Manual
          </button>
        )} */}
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {[
          ["Total", statistics.total, "text-slate-800"],
          ["Hadir", statistics.hadir, "text-emerald-600"],
          ["Terlambat", statistics.terlambat, "text-amber-600"],
          ["Izin", statistics.izin, "text-blue-600"],
          ["Sakit", statistics.sakit, "text-purple-600"],
          ["Alpa", statistics.alpa, "text-red-600"],
        ].map(([label, value, color]) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className={`mt-2 text-2xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* FILTER */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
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
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, NIS, QR Code, atau kelas..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Tanggal
            </label>

            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Status
            </label>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="semua">Semua Status</option>

              {STATUS_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={resetFilter}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="button"
            onClick={loadAttendance}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-800">
            Riwayat Absensi
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Menampilkan {filteredAttendance.length} data absensi.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px]">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "No",
                  "Nama Siswa",
                  "NIS",
                  "Kelas",
                  "Jenis Absensi",
                  "Tanggal",
                  "Jam",
                  "Status",
                  "Keterangan",
                  ...(isAdmin ? ["Aksi"] : []),
                ].map((header) => (
                  <th
                    key={header}
                    className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 10 : 9}
                    className="px-6 py-16 text-center"
                  >
                    <RefreshCw
                      size={30}
                      className="mx-auto animate-spin text-blue-500"
                    />
                    <p className="mt-3 text-sm text-slate-500">
                      Memuat data absensi...
                    </p>
                  </td>
                </tr>
              ) : filteredAttendance.length > 0 ? (
                filteredAttendance.map((item, index) => (
                  <tr
                    key={`${item.student_id}_${item.tanggal}`}
                    className="border-b border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-600">
                          {String(item.nama_siswa ?? "")
                            .charAt(0)
                            .toUpperCase() || "-"}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {item.nama_siswa || "-"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-slate-700">
                      {item.nis || "-"}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.nama_kelas || "-"}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      Absensi Harian
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.tanggal || "-"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Clock3 size={16} className="text-slate-400" />
                        {item.jam || "-"}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      {renderStatus(item.status)}
                    </td>

                    <td className="max-w-[250px] px-6 py-4 text-sm text-slate-500">
                      {item.keterangan || "-"}
                    </td>

                    {isAdmin && (
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            title="Edit"
                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteAttendance(item)}
                            title="Hapus"
                            className="rounded-lg bg-red-50 p-2 disabled:opacity-40 disabled:cursor-not-allowed text-red-600 hover:bg-red-100"
                            disabled={item.id == null}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={isAdmin ? 10 : 9}
                    className="px-6 py-16 text-center"
                  >
                    <div className="flex flex-col items-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <CalendarDays size={28} />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-slate-700">
                        Belum Ada Data Absensi
                      </p>

                      <p className="mt-1 max-w-md text-xs leading-5 text-slate-400">
                        Data absensi akan muncul setelah siswa melakukan scan QR
                        Code atau admin menambahkan absensi manual.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT */}
      {modalOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="attendance-modal-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2
                id="attendance-modal-title"
                className="text-lg font-bold text-slate-800"
              >
                {modalMode === "edit"
                  ? "Edit Keterangan Absensi"
                  : "Tambah Absensi Manual"}
              </h2>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Tutup"
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveAttendance} className="space-y-4">
              {editingId === "create" ? (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Siswa
                    </label>

                    <select
                      required
                      value={form.student_id}
                      onChange={(e) =>
                        updateField("student_id", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="">Pilih Siswa</option>
                      {students.map((student) => (
                        <option key={student.id} value={student.id}>
                          {student.nama} - {student.nis}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Tanggal
                    </label>
                    <input
                      type="date"
                      required
                      value={form.tanggal}
                      onChange={(e) => updateField("tanggal", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </>
              ) : (

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="text-xs font-medium text-blue-600">
                    Siswa yang sedang diedit
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {attendance.find(
                      (item) =>
                        String(item.student_id) === form.student_id &&
                        String(item.tanggal).slice(0, 10) === form.tanggal
                    )?.nama_siswa || "-"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Tanggal: {form.tanggal}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Status Absensi
                </label>
                <select
                  required
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className={inputClass}
                >
                  {STATUS_OPTIONS
                    .filter((option) =>
                      ["izin", "sakit", "alpa"].includes(option.value)
                    )
                    .map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Keterangan
                </label>
                <textarea
                  rows={3}
                  value={form.keterangan}
                  onChange={(e) => updateField("keterangan", e.target.value)}
                  placeholder="Alasan atau keterangan absensi..."
                  className={inputClass}
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Absensi;