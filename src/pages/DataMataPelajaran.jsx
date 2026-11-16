
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  X,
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

const DataMataPelajaran = () => {
  const [subjects, setSubjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [sortConfig, setSortConfig] = useState({
    key: "nama_mapel",
    direction: "asc",
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    nama_mapel: "",
  });

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  // ==========================================
  // LOAD DATA
  // ==========================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const response = await apiGet("/subjects");

      const data = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      setSubjects(data);

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Memuat Data",
        text: error.message || "Gagal mengambil data mata pelajaran.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ==========================================
  // SEARCH
  // ==========================================

  const filtered = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return subjects.filter((item) =>
      String(item.nama_mapel ?? "")
        .toLowerCase()
        .includes(keyword)
    );
  }, [subjects, search]);

  // ==========================================
  // SORTING
  // ==========================================

  const sorted = useMemo(() => {
    const data = [...filtered];

    if (!sortConfig.key) return data;

    return data.sort((a, b) => {
      const valueA = String(a[sortConfig.key] ?? "");
      const valueB = String(b[sortConfig.key] ?? "");

      const result = valueA.localeCompare(
        valueB,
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

  const requestSort = (key) => {
    setSortConfig((previous) => ({
      key,
      direction:
        previous.key === key && previous.direction === "asc"
          ? "desc"
          : "asc",
    }));

    setCurrentPage(1);
  };

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.max(
    1,
    Math.ceil(sorted.length / pageSize)
  );

  const safePage = Math.min(currentPage, totalPages);

  const startIndex = (safePage - 1) * pageSize;

  const paginated = sorted.slice(
    startIndex,
    startIndex + pageSize
  );

  const startEntry = sorted.length === 0
    ? 0
    : startIndex + 1;

  const endEntry = Math.min(
    startIndex + pageSize,
    sorted.length
  );

  const paginationPages = useMemo(() => {
    const pages = [];
    const start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, safePage + 2);

    if (start > 1) pages.push(1);
    if (start > 2) pages.push("...");

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (end < totalPages - 1) pages.push("...");
    if (end < totalPages) pages.push(totalPages);

    return pages;
  }, [safePage, totalPages]);

  // ==========================================
  // MODAL
  // ==========================================

  const openCreate = () => {
    setEditingId(null);
    setForm({ nama_mapel: "" });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);

    setForm({
      nama_mapel: item.nama_mapel || "",
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm({ nama_mapel: "" });
  };

  // ==========================================
  // SAVE DATA
  // ==========================================

  const saveData = async (event) => {
    event.preventDefault();

    const nama_mapel = form.nama_mapel.trim();

    if (!nama_mapel) {
      Swal.fire({
        icon: "warning",
        title: "Data Belum Lengkap",
        text: "Nama mata pelajaran wajib diisi.",
      });

      return;
    }

    const duplicate = subjects.some(
      (item) =>
        String(item.nama_mapel).trim().toLowerCase() ===
          nama_mapel.toLowerCase() &&
        String(item.id) !== String(editingId)
    );

    if (duplicate) {
      Swal.fire({
        icon: "warning",
        title: "Mata Pelajaran Sudah Ada",
        text: "Nama mata pelajaran tersebut sudah terdaftar.",
      });

      return;
    }

    try {
      setSaving(true);

      const payload = { nama_mapel };

      if (editingId !== null) {
        await apiPut(`/subjects/${editingId}`, payload);
      } else {
        await apiPost("/subjects", payload);
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ nama_mapel: "" });

      await loadData();

      setCurrentPage(1);

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text:
          editingId !== null
            ? "Mata pelajaran berhasil diperbarui."
            : "Mata pelajaran berhasil ditambahkan.",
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
  };

  // ==========================================
  // DELETE DATA
  // ==========================================

  const deleteData = async (item) => {
    const confirmation = await Swal.fire({
      icon: "warning",
      title: "Hapus Mata Pelajaran?",
      text: `Apakah mata pelajaran ${item.nama_mapel} ingin dihapus?`,
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc2626",
    });

    if (!confirmation.isConfirmed) return;

    try {
      await apiDelete(`/subjects/${item.id}`);

      await loadData();

      Swal.fire({
        icon: "success",
        title: "Berhasil Dihapus",
        text: "Mata pelajaran berhasil dihapus.",
        timer: 1500,
        showConfirmButton: false,
      });

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menghapus",
        text:
          error.message ||
          "Mata pelajaran mungkin masih digunakan dalam pembagian tugas atau jadwal.",
      });
    }
  };

  // ==========================================
  // SORT INDICATOR
  // ==========================================

  const sortIndicator = (key) => {
    if (sortConfig.key !== key) return "↕";

    return sortConfig.direction === "asc" ? "↑" : "↓";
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
            Data Mata Pelajaran
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Kelola daftar mata pelajaran yang digunakan dalam kegiatan pembelajaran.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Tambah Mata Pelajaran
        </button>
      </div>

      {/* STATISTIK */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Mata Pelajaran
            </p>

            <div className="rounded-lg bg-blue-50 p-2">
              <BookOpen size={20} className="text-blue-600" />
            </div>
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-800">
            {subjects.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Mata pelajaran terdaftar dalam sistem.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Hasil Pencarian
            </p>

            <div className="rounded-lg bg-emerald-50 p-2">
              <Search size={20} className="text-emerald-600" />
            </div>
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-800">
            {filtered.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Mata pelajaran sesuai pencarian.
          </p>
        </div>
      </div>

      {/* TABLE */}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        {/* TABLE HEADER */}

        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-800">
            Daftar Mata Pelajaran
          </h2>
        </div>

        {/* TABLE CONTROLS */}

        <div className="flex flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center">

          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span>Show</span>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-blue-500"
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>

            <span>entries</span>
          </div>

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
                placeholder="Cari mata pelajaran..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
              />
            </div>

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>

        </div>

        {/* TABLE DATA */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">

            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  No
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <button
                    type="button"
                    onClick={() => requestSort("nama_mapel")}
                    className="flex items-center gap-2 hover:text-blue-600"
                  >
                    Nama Mata Pelajaran

                    <span>
                      {sortIndicator("nama_mapel")}
                    </span>
                  </button>
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-6 py-16 text-center text-sm text-slate-500"
                  >
                    Memuat data mata pelajaran...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-6 py-16 text-center text-sm text-slate-500"
                  >
                    Tidak ada mata pelajaran yang ditemukan.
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

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2">
                          <BookOpen
                            size={17}
                            className="text-blue-600"
                          />
                        </div>

                        <span className="text-sm font-semibold text-slate-800">
                          {item.nama_mapel}
                        </span>
                      </div>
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
              {sorted.length}
            </span>
            {" "}entries
          </p>

          <div className="flex flex-wrap items-center gap-1">

            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              title="First"
            >
              <ChevronsLeft size={16} />
            </button>

            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() =>
                setCurrentPage((prev) => Math.max(1, prev - 1))
              }
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              title="Previous"
            >
              <ChevronLeft size={16} />
            </button>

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

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage((prev) =>
                  Math.min(totalPages, prev + 1)
                )
              }
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              title="Next"
            >
              <ChevronRight size={16} />
            </button>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              title="Last"
            >
              <ChevronsRight size={16} />
            </button>

          </div>
        </div>

      </div>

      {/* MODAL TAMBAH / EDIT */}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingId !== null
                    ? "Edit Mata Pelajaran"
                    : "Tambah Mata Pelajaran"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Masukkan nama mata pelajaran.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveData} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Nama Mata Pelajaran
                </label>

                <input
                  type="text"
                  required
                  autoFocus
                  value={form.nama_mapel}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      nama_mapel: e.target.value,
                    })
                  }
                  placeholder="Contoh: Matematika"
                  className={inputClass}
                  disabled={saving}
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingId !== null
                    ? "Simpan Perubahan"
                    : "Simpan Mata Pelajaran"}
                </button>

              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default DataMataPelajaran;
