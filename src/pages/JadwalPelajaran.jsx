
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
  GraduationCap,
  BookOpen,
  UserRound,
  FilterX,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
} from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPost, apiPut, apiDelete } from "../services/api";

// ========================================
// KONSTANTA
// ========================================

const DAYS = [
  { value: "senin", label: "Senin" },
  { value: "selasa", label: "Selasa" },
  { value: "rabu", label: "Rabu" },
  { value: "kamis", label: "Kamis" },
  { value: "jumat", label: "Jumat" },
  { value: "sabtu", label: "Sabtu" },
  { value: "minggu", label: "Minggu" },
];

const emptyForm = {
  class_id: "",
  teacher_subject_id: "",
  hari: "",
  jam_mulai: "",
  jam_selesai: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const readArray = (response) => {
  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.data?.data)) {
    return response.data.data.data;
  }

  return [];
};

const formatTime = (time) => String(time ?? "-").slice(0, 5);

const formatDay = (day) =>
  DAYS.find((item) => item.value === String(day).toLowerCase())?.label || day;

const formatError = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

// ========================================
// KOMPONEN UTAMA
// ========================================

export default function JadwalPelajaran() {
  // DATA
  const [schedules, setSchedules] = useState([]);
  const [assignments, setAssignments] = useState([]);

  // LOADING
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // FILTER
  const [search, setSearch] = useState("");
  const [filterDay, setFilterDay] = useState("semua");
  const [filterClass, setFilterClass] = useState("semua");

  // COLLAPSE KELAS
  const [collapsedClasses, setCollapsedClasses] = useState({});

  // MODAL
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  // ========================================
  // LOAD DATA
  // ========================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const [scheduleResponse, assignmentResponse] = await Promise.all([
        apiGet("/class-schedules"),
        apiGet("/teacher-subjects"),
      ]);

      setSchedules(readArray(scheduleResponse));
      setAssignments(readArray(assignmentResponse));
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Memuat Jadwal",
        text: formatError(error, "Tidak dapat mengambil data jadwal."),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ========================================
  // DAFTAR KELAS
  // ========================================

  const classOptions = useMemo(() => {
    const map = new Map();

    // Ambil kelas dari pembagian tugas
    assignments.forEach((item) => {
      if (item.class_id != null && item.nama_kelas) {
        map.set(String(item.class_id), {
          id: String(item.class_id),
          nama: item.nama_kelas,
        });
      }
    });

    // Jadikan data jadwal sebagai fallback
    schedules.forEach((item) => {
      if (item.class_id != null && item.nama_kelas) {
        map.set(String(item.class_id), {
          id: String(item.class_id),
          nama: item.nama_kelas,
        });
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      String(a.nama).localeCompare(String(b.nama), "id-ID", {
        numeric: true,
      })
    );
  }, [assignments, schedules]);

  // ========================================
  // FILTER PEMBAGIAN TUGAS BERDASARKAN KELAS
  // ========================================

  const assignmentOptions = useMemo(() => {
    if (!form.class_id) return [];

    return assignments.filter(
      (item) => String(item.class_id) === String(form.class_id)
    );
  }, [assignments, form.class_id]);

  // ========================================
  // FILTER JADWAL
  // ========================================

  const filtered = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return schedules.filter((item) => {
      const matchesSearch =
        !keyword ||
        [item.nama_guru, item.nama_mapel, item.nama_kelas].some((value) =>
          String(value ?? "").toLowerCase().includes(keyword)
        );

      const matchesDay =
        filterDay === "semua" ||
        String(item.hari).toLowerCase() === filterDay;

      const matchesClass =
        filterClass === "semua" ||
        String(item.class_id) === filterClass;

      return matchesSearch && matchesDay && matchesClass;
    });
  }, [schedules, search, filterDay, filterClass]);

  // ========================================
  // GROUP BERDASARKAN KELAS DAN HARI
  // ========================================

  const groupedSchedules = useMemo(() => {
    const groups = new Map();

    const shouldIncludeEmptyClasses =
      !search.trim() && filterDay === "semua";

    // Tampilkan kelas walaupun belum mempunyai jadwal
    if (shouldIncludeEmptyClasses) {
      classOptions.forEach((item) => {
        if (
          filterClass !== "semua" &&
          String(item.id) !== filterClass
        ) {
          return;
        }

        groups.set(String(item.id), {
          class_id: item.id,
          nama_kelas: item.nama,
          days: [],
        });
      });
    }

    filtered.forEach((item) => {
      const classKey = String(item.class_id);

      if (!groups.has(classKey)) {
        groups.set(classKey, {
          class_id: item.class_id,
          nama_kelas: item.nama_kelas,
          days: [],
        });
      }

      const group = groups.get(classKey);
      const hari = String(item.hari).toLowerCase();

      let dayGroup = group.days.find(
        (day) => day.value === hari
      );

      if (!dayGroup) {
        dayGroup = {
          value: hari,
          label: formatDay(hari),
          items: [],
        };

        group.days.push(dayGroup);
      }

      dayGroup.items.push(item);
    });

    return Array.from(groups.values())
      .sort((a, b) =>
        String(a.nama_kelas).localeCompare(
          String(b.nama_kelas),
          "id-ID",
          { numeric: true }
        )
      )
      .map((group) => ({
        ...group,
        days: group.days
          .sort((a, b) => {
            const indexA = DAYS.findIndex(
              (day) => day.value === a.value
            );

            const indexB = DAYS.findIndex(
              (day) => day.value === b.value
            );

            return indexA - indexB;
          })
          .map((day) => ({
            ...day,
            items: [...day.items].sort((a, b) => {
              const timeCompare = String(a.jam_mulai).localeCompare(
                String(b.jam_mulai)
              );

              if (timeCompare !== 0) {
                return timeCompare;
              }

              return String(a.nama_mapel).localeCompare(
                String(b.nama_mapel),
                "id-ID"
              );
            }),
          })),
      }));
  }, [
    filtered,
    classOptions,
    search,
    filterDay,
    filterClass,
  ]);

  // ========================================
  // STATISTIK
  // ========================================

  const summary = useMemo(
    () => ({
      total: schedules.length,
      guru: new Set(
        schedules.map((item) => item.teacher_id)
      ).size,
      kelas: new Set(
        schedules.map((item) => item.class_id)
      ).size,
    }),
    [schedules]
  );

  // ========================================
  // RESET FILTER
  // ========================================

  const resetFilter = () => {
    setSearch("");
    setFilterDay("semua");
    setFilterClass("semua");
  };

  // ========================================
  // BUKA / TUTUP KELOMPOK KELAS
  // ========================================

  const toggleClass = (classId) => {
    const key = String(classId);

    setCollapsedClasses((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const expandAll = () => {
    setCollapsedClasses({});
  };

  const collapseAll = () => {
    const next = {};

    groupedSchedules.forEach((group) => {
      next[String(group.class_id)] = true;
    });

    setCollapsedClasses(next);
  };

  // ========================================
  // FORM
  // ========================================

  const setField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // Ketika kelas berubah, pilihan guru/mapel direset
  const handleClassChange = (event) => {
    const classId = event.target.value;

    setForm((previous) => ({
      ...previous,
      class_id: classId,
      teacher_subject_id: "",
    }));
  };

  // ========================================
  // TAMBAH JADWAL
  // ========================================

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setModalOpen(true);
  };

  // ========================================
  // EDIT JADWAL
  // ========================================

  const openEdit = (item) => {
    setEditingId(item.id);

    setForm({
      class_id: String(item.class_id ?? ""),
      teacher_subject_id: String(item.teacher_subject_id),
      hari: item.hari,
      jam_mulai: formatTime(item.jam_mulai),
      jam_selesai: formatTime(item.jam_selesai),
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  // ========================================
  // SIMPAN JADWAL
  // ========================================

  const saveData = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (
      !form.class_id ||
      !form.teacher_subject_id ||
      !form.hari ||
      !form.jam_mulai ||
      !form.jam_selesai
    ) {
      Swal.fire({
        icon: "warning",
        title: "Data Belum Lengkap",
        text: "Kelas, pembagian tugas, hari, dan jam wajib diisi.",
      });

      return;
    }

    // Pastikan pembagian tugas sesuai dengan kelas
    const selectedAssignment = assignments.find(
      (item) =>
        String(item.id) === String(form.teacher_subject_id)
    );

    if (
      !selectedAssignment ||
      String(selectedAssignment.class_id) !== String(form.class_id)
    ) {
      Swal.fire({
        icon: "warning",
        title: "Pembagian Tugas Tidak Sesuai",
        text: "Pilih guru dan mata pelajaran sesuai kelas yang dipilih.",
      });

      return;
    }

    if (form.jam_mulai >= form.jam_selesai) {
      Swal.fire({
        icon: "warning",
        title: "Jam Tidak Valid",
        text: "Jam selesai harus setelah jam mulai.",
      });

      return;
    }

    // class_id diperoleh backend melalui teacher_subject_id
    const payload = {
      teacher_subject_id: Number(form.teacher_subject_id),
      hari: form.hari,
      jam_mulai: `${form.jam_mulai}:00`,
      jam_selesai: `${form.jam_selesai}:00`,
    };

    const isEditing = editingId !== null;

    try {
      setSaving(true);

      if (isEditing) {
        await apiPut(
          `/class-schedules/${editingId}`,
          payload
        );
      } else {
        await apiPost(
          "/class-schedules",
          payload
        );
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...emptyForm });

      await loadData();

      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: isEditing
          ? "Jadwal pelajaran berhasil diperbarui."
          : "Jadwal pelajaran berhasil ditambahkan.",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menyimpan Jadwal",
        text: formatError(error, "Terjadi kesalahan server."),
      });
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // HAPUS JADWAL
  // ========================================

  const deleteData = async (item) => {
    const confirmation = await Swal.fire({
      icon: "warning",
      title: "Hapus Jadwal?",
      text:
        `${item.nama_mapel} - ` +
        `${item.nama_kelas} (${formatDay(item.hari)})`,
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
    });

    if (!confirmation.isConfirmed) return;

    try {
      await apiDelete(`/class-schedules/${item.id}`);

      await loadData();

      Swal.fire({
        icon: "success",
        title: "Jadwal Dihapus",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menghapus",
        text: formatError(error, "Jadwal masih digunakan."),
      });
    }
  };

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Jadwal Pelajaran
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Kelola jadwal mengajar guru berdasarkan kelas dan mata pelajaran.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Tambah Jadwal
        </button>
      </div>

      {/* STATISTIK */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Jadwal",
            value: summary.total,
            color: "text-blue-600",
            bg: "bg-blue-50",
            Icon: CalendarDays,
          },
          {
            label: "Guru Mengajar",
            value: summary.guru,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            Icon: UserRound,
          },
          {
            label: "Kelas Terjadwal",
            value: summary.kelas,
            color: "text-purple-600",
            bg: "bg-purple-50",
            Icon: GraduationCap,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {stat.label}
              </p>

              <div className={`rounded-xl p-2.5 ${stat.bg} ${stat.color}`}>
                <stat.Icon size={20} />
              </div>
            </div>

            <p className={`mt-3 text-3xl font-bold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* FILTER */}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Search size={18} className="text-blue-600" />
          <h2 className="font-semibold text-slate-800">
            Filter Jadwal
          </h2>
        </div>

        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2 xl:grid-cols-4">

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Cari Jadwal
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Guru, mapel, atau kelas..."
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Pilih Kelas
            </label>

            <select
              value={filterClass}
              onChange={(event) => setFilterClass(event.target.value)}
              className={inputClass}
            >
              <option value="semua">Semua Kelas</option>

              {classOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Pilih Hari
            </label>

            <select
              value={filterDay}
              onChange={(event) => setFilterDay(event.target.value)}
              className={inputClass}
            >
              <option value="semua">Semua Hari</option>

              {DAYS.map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={resetFilter}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <FilterX size={17} />
              Reset
            </button>

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

        </div>
      </div>

      {/* DAFTAR JADWAL PER KELAS */}

      <div className="space-y-5">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <LayoutGrid size={22} className="text-blue-600" />

              <h2 className="text-lg font-bold text-slate-800">
                Daftar Jadwal Mengajar
              </h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Menampilkan {filtered.length} dari {schedules.length} jadwal.
              Dikelompokkan berdasarkan kelas dan hari.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={expandAll}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <ChevronDown size={16} />
              Buka Semua
            </button>

            <button
              type="button"
              onClick={collapseAll}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <ChevronUp size={16} />
              Tutup Semua
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
            <RefreshCw
              size={30}
              className="animate-spin text-blue-600"
            />

            <p className="mt-3 text-sm text-slate-500">
              Memuat jadwal pelajaran...
            </p>
          </div>
        ) : groupedSchedules.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
            <CalendarDays size={44} className="text-slate-300" />

            <h3 className="mt-4 font-semibold text-slate-700">
              Jadwal Tidak Ditemukan
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Belum ada jadwal yang sesuai dengan filter.
            </p>
          </div>
        ) : (
          groupedSchedules.map((kelas) => {
            const classKey = String(kelas.class_id);

            const isCollapsed =
              collapsedClasses[classKey] === true;

            const totalSchedules = kelas.days.reduce(
              (total, day) => total + day.items.length,
              0
            );

            return (
              <section
                key={classKey}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >

                {/* HEADER KELAS */}

                <button
                  type="button"
                  onClick={() => toggleClass(kelas.class_id)}
                  aria-expanded={!isCollapsed}
                  className="flex w-full items-center justify-between gap-4 bg-blue-50 px-5 py-4 text-left transition hover:bg-blue-100"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                      <GraduationCap size={23} />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-blue-900">
                        {kelas.nama_kelas}
                      </h3>

                      <p className="mt-0.5 text-xs text-blue-600">
                        {kelas.days.length} Hari • {totalSchedules} Jadwal
                        Pelajaran
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="hidden rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 sm:inline-flex">
                      {totalSchedules} Jadwal
                    </span>

                    {isCollapsed ? (
                      <ChevronDown
                        size={20}
                        className="text-blue-700"
                      />
                    ) : (
                      <ChevronUp
                        size={20}
                        className="text-blue-700"
                      />
                    )}
                  </div>
                </button>

                {!isCollapsed && (
                  <div className="space-y-6 p-4 md:p-5">

                    {kelas.days.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
                        <CalendarDays
                          size={30}
                          className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 text-sm font-semibold text-slate-600">
                          Belum ada jadwal untuk kelas ini.
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Gunakan tombol Tambah Jadwal untuk membuat jadwal
                          pelajaran.
                        </p>
                      </div>
                    ) : (
                      kelas.days.map((day) => (
                        <div key={day.value}>

                          {/* HEADER HARI */}

                          <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                              <CalendarDays
                                size={18}
                                className="text-blue-600"
                              />

                              <h4 className="font-bold text-slate-800">
                                {day.label}
                              </h4>
                            </div>

                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                              {day.items.length} Pelajaran
                            </span>
                          </div>

                          {/* KARTU JADWAL */}

                          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
                            {day.items.map((item) => (
                              <div
                                key={item.id}
                                className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-blue-200 hover:shadow-md"
                              >

                                {/* JAM DAN AKSI */}

                                <div className="flex items-start justify-between gap-3">
                                  <div className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                                    <Clock3 size={15} />

                                    <span>
                                      {formatTime(item.jam_mulai)}
                                      {" - "}
                                      {formatTime(item.jam_selesai)}
                                    </span>
                                  </div>

                                  <div className="flex shrink-0 items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => openEdit(item)}
                                      title="Edit Jadwal"
                                      aria-label={`Edit ${item.nama_mapel}`}
                                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                                    >
                                      <Pencil size={16} />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => deleteData(item)}
                                      title="Hapus Jadwal"
                                      aria-label={`Hapus ${item.nama_mapel}`}
                                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                </div>

                                {/* MATA PELAJARAN */}

                                <div className="mt-4 flex-1">
                                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                                    Mata Pelajaran
                                  </p>

                                  <div className="flex items-start gap-2">
                                    <BookOpen
                                      size={19}
                                      className="mt-0.5 shrink-0 text-blue-600"
                                    />

                                    <h5 className="text-base font-bold leading-snug text-slate-800">
                                      {item.nama_mapel || "-"}
                                    </h5>
                                  </div>
                                </div>

                                {/* GURU */}

                                <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4">
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                                    <UserRound size={19} />
                                  </div>

                                  <div className="min-w-0">
                                    <p className="text-xs text-slate-400">
                                      Guru Pengampu
                                    </p>

                                    <p className="break-words text-sm font-semibold text-slate-700">
                                      {item.nama_guru || "-"}
                                    </p>
                                  </div>
                                </div>

                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    )}

                  </div>
                )}
              </section>
            );
          })
        )}

      </div>

      {/* MODAL TAMBAH / EDIT */}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="schedule-modal-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >

            {/* HEADER MODAL */}

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2
                  id="schedule-modal-title"
                  className="text-lg font-bold text-slate-800"
                >
                  {editingId !== null
                    ? "Edit Jadwal Pelajaran"
                    : "Tambah Jadwal Pelajaran"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Lengkapi informasi jadwal mengajar.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Tutup"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}

            <form onSubmit={saveData} className="space-y-4">

              {/* PILIH KELAS */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Kelas
                </label>

                <select
                  required
                  value={form.class_id}
                  onChange={handleClassChange}
                  className={inputClass}
                >
                  <option value="">Pilih Kelas</option>

                  {classOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama}
                    </option>
                  ))}
                </select>
              </div>

              {/* PILIH GURU DAN MATA PELAJARAN */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Guru dan Mata Pelajaran
                </label>

                <select
                  required
                  disabled={
                    !form.class_id ||
                    assignmentOptions.length === 0
                  }
                  value={form.teacher_subject_id}
                  onChange={(event) =>
                    setField("teacher_subject_id", event.target.value)
                  }
                  className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}
                >
                  <option value="">
                    {!form.class_id
                      ? "Pilih kelas terlebih dahulu"
                      : assignmentOptions.length === 0
                      ? "Belum ada pembagian tugas untuk kelas ini"
                      : "Pilih Guru / Mata Pelajaran"}
                  </option>

                  {assignmentOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama_guru} - {item.nama_mapel}
                    </option>
                  ))}
                </select>

                {form.class_id &&
                  assignmentOptions.length === 0 && (
                    <p className="mt-2 text-xs text-amber-600">
                      Kelas ini belum memiliki pembagian tugas mengajar.
                      Tambahkan pembagian tugas terlebih dahulu.
                    </p>
                  )}
              </div>

              {/* HARI */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Hari
                </label>

                <select
                  required
                  value={form.hari}
                  onChange={(event) =>
                    setField("hari", event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Pilih Hari</option>

                  {DAYS.map((day) => (
                    <option key={day.value} value={day.value}>
                      {day.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* JAM */}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Jam Mulai
                  </label>

                  <input
                    type="time"
                    required
                    value={form.jam_mulai}
                    onChange={(event) =>
                      setField("jam_mulai", event.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Jam Selesai
                  </label>

                  <input
                    type="time"
                    required
                    value={form.jam_selesai}
                    onChange={(event) =>
                      setField("jam_selesai", event.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* BUTTON MODAL */}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    assignments.length === 0 ||
                    !form.class_id ||
                    !form.teacher_subject_id
                  }
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingId !== null
                    ? "Simpan Perubahan"
                    : "Tambah Jadwal"}
                </button>
              </div>

              {assignments.length === 0 && (
                <p className="text-xs text-amber-600">
                  Buat pembagian tugas mengajar terlebih dahulu.
                </p>
              )}

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
