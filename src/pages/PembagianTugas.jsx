import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
} from "../services/api";
// ==========================================
// FORM DEFAULT
// ==========================================
const emptyForm = {
  teacher_id: "",
  subject_id: "",
  class_id: "",
};
const emptyBulkForm = {
  teacher_id: "",
  subject_ids: [],
  class_ids: [],
};
// ==========================================
// COMPONENT
// ==========================================
const PembagianTugas = () => {
  const [assignments, setAssignments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // SEARCH DAN DATATABLES
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });
  // MODAL
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [bulkForm, setBulkForm] = useState(emptyBulkForm);
  // ==========================================
  // LOAD DATA
  // ==========================================
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [a, u, s, c] = await Promise.all([
        apiGet("/teacher-subjects"),
        apiGet("/teachers"),
        apiGet("/subjects"),
        apiGet("/classes"),
      ]);
      const readArray = (response) =>
        Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.data)
          ? response.data.data
          : [];
      setAssignments(readArray(a));
      setTeachers(
        readArray(u).filter(
          (user) => user.role === "guru"
        )
      );
      setSubjects(readArray(s));
      setClasses(readArray(c));
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Memuat Data",
        text: error.message || "Gagal mengambil data.",
      });
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    loadData();
  }, [loadData]);
  // ==========================================
  // SEARCH DATA
  // ==========================================
  const filtered = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return assignments.filter((item) =>
      [
        item.nama_guru,
        item.nama_mapel,
        item.nama_kelas,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword)
      )
    );
  }, [assignments, search]);
  // ==========================================
  // SORTING DATA
  // ==========================================
  const sortedFiltered = useMemo(() => {
    const data = [...filtered];
    if (!sortConfig.key) {
      return data;
    }
    return data.sort((a, b) => {
      const valueA = a[sortConfig.key] ?? "";
      const valueB = b[sortConfig.key] ?? "";
      const result = String(valueA).localeCompare(
        String(valueB),
        "id",
        {
          numeric: true,
          sensitivity: "base",
        }
      );
      return sortConfig.direction === "asc"
        ? result
        : -result;
    });
  }, [filtered, sortConfig]);
  // ==========================================
  // PAGINATION
  // ==========================================
  const totalPages = Math.max(
    1,
    Math.ceil(sortedFiltered.length / pageSize)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginated = sortedFiltered.slice(
    startIndex,
    startIndex + pageSize
  );
  const startEntry =
    sortedFiltered.length === 0
      ? 0
      : startIndex + 1;
  const endEntry = Math.min(
    startIndex + pageSize,
    sortedFiltered.length
  );
  // Nomor halaman yang ditampilkan
  const paginationPages = useMemo(() => {
    const pages = [];
    const start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, safePage + 2);
    if (start > 1) {
      pages.push(1);
    }
    if (start > 2) {
      pages.push("...");
    }
    for (let page = start; page <= end; page++) {
      pages.push(page);
    }
    if (end < totalPages - 1) {
      pages.push("...");
    }
    if (end < totalPages) {
      pages.push(totalPages);
    }
    return pages;
  }, [safePage, totalPages]);
  // ==========================================
  // SORT FUNCTION
  // ==========================================
  const requestSort = (key) => {
    setSortConfig((previous) => ({
      key,
      direction:
        previous.key === key &&
        previous.direction === "asc"
          ? "desc"
          : "asc",
    }));
    setCurrentPage(1);
  };
  // ==========================================
  // OPEN MODAL
  // ==========================================
  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setBulkForm({ ...emptyBulkForm });
    setModalOpen(true);
  };
  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      teacher_id: String(item.teacher_id),
      subject_id: String(item.subject_id),
      class_id: String(item.class_id),
    });
    setModalOpen(true);
  };
  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setBulkForm({ ...emptyBulkForm });
  };
  // ==========================================
  // UPDATE FORM
  // ==========================================
  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };
  // ==========================================
  // MULTIPLE SELECTION
  // ==========================================
  const toggleBulkSelection = (field, id) => {
    const value = String(id);
    setBulkForm((previous) => ({
      ...previous,
      [field]: previous[field].includes(value)
        ? previous[field].filter(
            (item) => item !== value
          )
        : [...previous[field], value],
    }));
  };
  const selectAllBulk = (field, items) => {
    setBulkForm((previous) => ({
      ...previous,
      [field]:
        previous[field].length === items.length
          ? []
          : items.map((item) => String(item.id)),
    }));
  };
  // ==========================================
  // SAVE DATA
  // ==========================================
  const saveData = async (event) => {
    event.preventDefault();
    // ========================================
    // MODE EDIT
    // ========================================
    if (editingId !== null) {
      if (
        !form.teacher_id ||
        !form.subject_id ||
        !form.class_id
      ) {
        Swal.fire({
          icon: "warning",
          title: "Data Belum Lengkap",
          text: "Guru, mata pelajaran, dan kelas wajib dipilih.",
        });
        return;
      }
      const payload = {
        teacher_id: Number(form.teacher_id),
        subject_id: Number(form.subject_id),
        class_id: Number(form.class_id),
      };
      try {
        setSaving(true);
        await apiPut(
          `/teacher-subjects/${editingId}`,
          payload
        );
        setModalOpen(false);
        setEditingId(null);
        setForm({ ...emptyForm });
        await loadData();
        setCurrentPage(1);
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Pembagian tugas berhasil diperbarui.",
          timer: 1800,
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
      return;
    }
    // ========================================
    // MODE TAMBAH BANYAK PENUGASAN
    // ========================================
    if (
      !bulkForm.teacher_id ||
      bulkForm.subject_ids.length === 0 ||
      bulkForm.class_ids.length === 0
    ) {
      Swal.fire({
        icon: "warning",
        title: "Data Belum Lengkap",
        text: "Pilih guru, minimal satu mata pelajaran, dan minimal satu kelas.",
      });
      return;
    }
    // Membentuk kombinasi mata pelajaran dan kelas
    const combinations = bulkForm.subject_ids.flatMap(
      (subjectId) =>
        bulkForm.class_ids.map((classId) => ({
          teacher_id: Number(bulkForm.teacher_id),
          subject_id: Number(subjectId),
          class_id: Number(classId),
        }))
    );
    // Memeriksa data yang sudah tersedia
    const existingKeys = new Set(
      assignments.map(
        (item) =>
          `${item.teacher_id}-${item.subject_id}-${item.class_id}`
      )
    );
    const pending = combinations.filter(
      (item) =>
        !existingKeys.has(
          `${item.teacher_id}-${item.subject_id}-${item.class_id}`
        )
    );
    const skipped = combinations.length - pending.length;
    if (pending.length === 0) {
      Swal.fire({
        icon: "info",
        title: "Penugasan Sudah Ada",
        text: "Semua kombinasi guru, mata pelajaran, dan kelas sudah terdaftar.",
      });
      return;
    }
    try {
      setSaving(true);
      let successCount = 0;
      const failed = [];
      // Mengirim setiap kombinasi ke Backend
      for (const item of pending) {
        try {
          await apiPost("/teacher-subjects", item);
          successCount++;
        } catch (error) {
          failed.push(
            error.message || "Gagal menyimpan penugasan."
          );
        }
      }
      await loadData();
      setCurrentPage(1);
      if (failed.length === 0) {
        setModalOpen(false);
        setEditingId(null);
        setBulkForm({ ...emptyBulkForm });
        Swal.fire({
          icon: "success",
          title: "Berhasil!",
          text: `${successCount} penugasan berhasil ditambahkan.${
            skipped > 0
              ? ` ${skipped} penugasan sudah tersedia dan dilewati.`
              : ""
          }`,
        });
      } else {
        Swal.fire({
          icon: successCount > 0 ? "warning" : "error",
          title:
            successCount > 0
              ? "Sebagian Berhasil"
              : "Gagal Menyimpan",
          text: `${successCount} berhasil, ${failed.length} gagal, dan ${skipped} dilewati karena sudah terdaftar. ${failed[0] || ""}`,
        });
      }
    } finally {
      setSaving(false);
    }
  };
  // ==========================================
  // DELETE DATA
  // ==========================================
  const deleteData = async (item) => {
    const confirmation = await Swal.fire({
      icon: "warning",
      title: "Hapus Pembagian Tugas?",
      text: `${item.nama_guru} - ${item.nama_mapel} - ${item.nama_kelas}`,
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
    });
    if (!confirmation.isConfirmed) return;
    try {
      await apiDelete(
        `/teacher-subjects/${item.id}`
      );
      await loadData();
      Swal.fire({
        icon: "success",
        title: "Berhasil Dihapus",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menghapus",
        text: error.message || "Data masih digunakan.",
      });
    }
  };
  // ==========================================
  // STATISTICS
  // ==========================================
  const totalTeachers = new Set(
    assignments.map((item) => item.teacher_id)
  ).size;
  const totalClasses = new Set(
    assignments.map((item) => item.class_id)
  ).size;
  const selectedTotal =
    bulkForm.subject_ids.length *
    bulkForm.class_ids.length;
  // ==========================================
  // INPUT CLASS
  // ==========================================
  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
  // ==========================================
  // SORT HEADER
  // ==========================================
  const sortIndicator = (key) => {
    if (sortConfig.key !== key) {
      return "↕";
    }
    return sortConfig.direction === "asc"
      ? "↑"
      : "↓";
  };
  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Pembagian Tugas Mengajar
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola penugasan guru, mata pelajaran, dan kelas.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Tambah Tugas
        </button>
      </div>
      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Penugasan",
            value: assignments.length,
            icon: BookOpen,
            color: "text-blue-600",
          },
          {
            label: "Guru Ditugaskan",
            value: totalTeachers,
            icon: Users,
            color: "text-emerald-600",
          },
          {
            label: "Kelas Terlayani",
            value: totalClasses,
            icon: BookOpen,
            color: "text-purple-600",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>
                <Icon
                  size={19}
                  className={stat.color}
                />
              </div>
              <p className={`mt-2 text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>
      {/* TABLE DAN DATATABLES */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* TABLE HEADER */}
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-800">
            Daftar Pembagian Tugas
          </h2>
        </div>
        {/* TABLE CONTROLS */}
        <div className="flex flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center">
          {/* SHOW ENTRIES */}
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span>Show</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none transition focus:border-blue-500"
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>entries</span>
          </div>
          {/* SEARCH */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-600">
              Search:
            </label>
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari data..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
              />
            </div>
          </div>
        </div>
        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            {/* THEAD */}
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  No
                </th>
                {[
                  {
                    label: "Nama Guru",
                    key: "nama_guru",
                  },
                  {
                    label: "Mata Pelajaran",
                    key: "nama_mapel",
                  },
                  {
                    label: "Kelas",
                    key: "nama_kelas",
                  },
                ].map((column) => (
                  <th
                    key={column.key}
                    className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    <button
                      type="button"
                      onClick={() => requestSort(column.key)}
                      className="flex items-center gap-2 transition hover:text-blue-600"
                    >
                      {column.label}
                      <span className="text-sm">
                        {sortIndicator(column.key)}
                      </span>
                    </button>
                  </th>
                ))}
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Aksi
                </th>
              </tr>
            </thead>
            {/* TBODY */}
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-16 text-center text-sm text-slate-500"
                  >
                    Memuat pembagian tugas...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-16 text-center text-sm text-slate-500"
                  >
                    Tidak ada data yang ditemukan.
                  </td>
                </tr>
              ) : (
                paginated.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {startEntry + index}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                      {item.nama_guru}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.nama_mapel}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.nama_kelas}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteData(item)}
                          className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                          title="Hapus"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* TABLE FOOTER */}
        <div className="flex flex-col justify-between gap-4 border-t border-slate-200 px-6 py-4 sm:flex-row sm:items-center">
          {/* INFORMATION */}
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-medium text-slate-700">
              {startEntry}
            </span>
            {" "}to{" "}
            <span className="font-medium text-slate-700">
              {endEntry}
            </span>
            {" "}of{" "}
            <span className="font-medium text-slate-700">
              {sortedFiltered.length}
            </span>
            {" "}entries
          </p>
          {/* PAGINATION */}
          <div className="flex flex-wrap items-center gap-1">
            {/* FIRST */}
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              title="First"
            >
              <ChevronsLeft size={16} />
            </button>
            {/* PREVIOUS */}
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() =>
                setCurrentPage((previous) =>
                  Math.max(1, previous - 1)
                )
              }
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              title="Previous"
            >
              <ChevronLeft size={16} />
            </button>
            {/* PAGE NUMBERS */}
            {paginationPages.map((page, index) => (
              <div key={`${page}-${index}`}>
                {page === "..." ? (
                  <span className="px-2 py-2 text-sm text-slate-400">
                    ...
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`min-w-9 rounded-lg border px-3 py-2 text-sm transition ${
                      safePage === page
                        ? "border-blue-600 bg-blue-600 font-medium text-white"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                )}
              </div>
            ))}
            {/* NEXT */}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage((previous) =>
                  Math.min(totalPages, previous + 1)
                )
              }
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              title="Next"
            >
              <ChevronRight size={16} />
            </button>
            {/* LAST */}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              title="Last"
            >
              <ChevronsRight size={16} />
            </button>
          </div>
        </div>
      </div>
      {/* MODAL TAMBAH / EDIT */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
            className="my-4 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            {/* MODAL HEADER */}
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2
                  id="task-modal-title"
                  className="text-lg font-bold text-slate-800"
                >
                  {editingId !== null
                    ? "Edit Pembagian Tugas"
                    : "Tambah Pembagian Tugas"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {editingId !== null
                    ? "Ubah informasi penugasan guru."
                    : "Pilih satu guru, beberapa mata pelajaran, dan beberapa kelas."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="text-slate-400 transition hover:text-slate-600"
                aria-label="Tutup"
              >
                <X size={20} />
              </button>
            </div>
            {/* FORM */}
            <form
              onSubmit={saveData}
              className="space-y-5"
            >
              {/* PILIH GURU */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Guru
                </label>
                <select
                  required
                  value={
                    editingId !== null
                      ? form.teacher_id
                      : bulkForm.teacher_id
                  }
                  onChange={(e) =>
                    editingId !== null
                      ? updateField(
                          "teacher_id",
                          e.target.value
                        )
                      : setBulkForm((previous) => ({
                          ...previous,
                          teacher_id: e.target.value,
                        }))
                  }
                  className={inputClass}
                  disabled={saving}
                >
                  <option value="">
                    Pilih Guru
                  </option>
                  {teachers.map((teacher) => (
                    <option
                      key={teacher.id}
                      value={teacher.id}
                    >
                      {teacher.nama}
                    </option>
                  ))}
                </select>
              </div>
              {/* PILIH MATA PELAJARAN */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">
                    Mata Pelajaran
                  </label>
                  {editingId === null && (
                    <button
                      type="button"
                      disabled={saving || subjects.length === 0}
                      onClick={() =>
                        selectAllBulk("subject_ids", subjects)
                      }
                      className="text-xs font-medium text-blue-600 transition hover:text-blue-700 disabled:opacity-50"
                    >
                      {bulkForm.subject_ids.length === subjects.length &&
                      subjects.length > 0
                        ? "Hapus Semua"
                        : "Pilih Semua"}
                    </button>
                  )}
                </div>
                {editingId !== null ? (
                  <select
                    required
                    value={form.subject_id}
                    onChange={(e) =>
                      updateField(
                        "subject_id",
                        e.target.value
                      )
                    }
                    className={inputClass}
                    disabled={saving}
                  >
                    <option value="">
                      Pilih Mata Pelajaran
                    </option>
                    {subjects.map((subject) => (
                      <option
                        key={subject.id}
                        value={subject.id}
                      >
                        {subject.nama_mapel}
                      </option>
                    ))}
                  </select>
                ) : (
                  <>
                    <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-slate-200 p-3 sm:grid-cols-2">
                      {subjects.map((subject) => (
                        <label
                          key={subject.id}
                          className="flex cursor-pointer items-center gap-2 rounded-lg p-2 text-sm transition hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={bulkForm.subject_ids.includes(
                              String(subject.id)
                            )}
                            onChange={() =>
                              toggleBulkSelection(
                                "subject_ids",
                                subject.id
                              )
                            }
                            disabled={saving}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600"
                          />
                          <span className="text-slate-700">
                            {subject.nama_mapel}
                          </span>
                        </label>
                      ))}
                      {subjects.length === 0 && (
                        <p className="col-span-2 py-4 text-center text-sm text-slate-400">
                          Belum ada data mata pelajaran.
                        </p>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {bulkForm.subject_ids.length} mata pelajaran dipilih.
                    </p>
                  </>
                )}
              </div>
              {/* PILIH KELAS */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">
                    Kelas
                  </label>
                  {editingId === null && (
                    <button
                      type="button"
                      disabled={saving || classes.length === 0}
                      onClick={() =>
                        selectAllBulk("class_ids", classes)
                      }
                      className="text-xs font-medium text-blue-600 transition hover:text-blue-700 disabled:opacity-50"
                    >
                      {bulkForm.class_ids.length === classes.length &&
                      classes.length > 0
                        ? "Hapus Semua"
                        : "Pilih Semua"}
                    </button>
                  )}
                </div>
                {editingId !== null ? (
                  <select
                    required
                    value={form.class_id}
                    onChange={(e) =>
                      updateField(
                        "class_id",
                        e.target.value
                      )
                    }
                    className={inputClass}
                    disabled={saving}
                  >
                    <option value="">
                      Pilih Kelas
                    </option>
                    {classes.map((kelas) => (
                      <option
                        key={kelas.id}
                        value={kelas.id}
                      >
                        {kelas.nama_kelas}
                      </option>
                    ))}
                  </select>
                ) : (
                  <>
                    <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-slate-200 p-3 sm:grid-cols-2">
                      {classes.map((kelas) => (
                        <label
                          key={kelas.id}
                          className="flex cursor-pointer items-center gap-2 rounded-lg p-2 text-sm transition hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={bulkForm.class_ids.includes(
                              String(kelas.id)
                            )}
                            onChange={() =>
                              toggleBulkSelection(
                                "class_ids",
                                kelas.id
                              )
                            }
                            disabled={saving}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600"
                          />
                          <span className="text-slate-700">
                            {kelas.nama_kelas}
                          </span>
                        </label>
                      ))}
                      {classes.length === 0 && (
                        <p className="col-span-2 py-4 text-center text-sm text-slate-400">
                          Belum ada data kelas.
                        </p>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {bulkForm.class_ids.length} kelas dipilih.
                    </p>
                  </>
                )}
              </div>
              {/* PREVIEW TOTAL PENUGASAN */}
              {editingId === null && (
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckSquare
                        size={18}
                        className="text-blue-600"
                      />
                      <span className="text-sm font-medium text-slate-700">
                        Total Penugasan
                      </span>
                    </div>
                    <span className="text-xl font-bold text-blue-600">
                      {selectedTotal}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {bulkForm.subject_ids.length} mata pelajaran ×{" "}
                    {bulkForm.class_ids.length} kelas.
                  </p>
                </div>
              )}
              {/* BUTTON */}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingId !== null
                    ? "Simpan Perubahan"
                    : "Simpan Pembagian Tugas"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default PembagianTugas;
