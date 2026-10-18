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
} from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPost, apiPut, apiDelete } from "../services/api";

const emptyForm = {
  teacher_id: "",
  subject_id: "",
  class_id: "",
};

const PembagianTugas = () => {
  const [assignments, setAssignments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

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
      setTeachers(readArray(u).filter((user) => user.role === "guru"));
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

  const filtered = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return assignments.filter((item) =>
      [item.nama_guru, item.nama_mapel, item.nama_kelas].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword)
      )
    );
  }, [assignments, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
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
  };

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveData = async (event) => {
    event.preventDefault();

    if (!form.teacher_id || !form.subject_id || !form.class_id) {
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

      if (editingId !== null) {
        await apiPut(`/teacher-subjects/${editingId}`, payload);
      } else {
        await apiPost("/teacher-subjects", payload);
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...emptyForm });

      await loadData();

      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text:
          editingId !== null
            ? "Pembagian tugas berhasil diperbarui."
            : "Pembagian tugas berhasil ditambahkan.",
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
      await apiDelete(`/teacher-subjects/${item.id}`);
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

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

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
            value: new Set(assignments.map((item) => item.teacher_id)).size,
            icon: Users,
            color: "text-emerald-600",
          },
          {
            label: "Kelas Terlayani",
            value: new Set(assignments.map((item) => item.class_id)).size,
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
                <Icon size={19} className={stat.color} />
              </div>
              <p className={`mt-2 text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* FILTER */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari guru, mapel, atau kelas..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-800">
            Daftar Pembagian Tugas
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Menampilkan {filtered.length} penugasan.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-slate-50">
              <tr>
                {["No", "Nama Guru", "Mata Pelajaran", "Kelas", "Aksi"].map(
                  (header) => (
                    <th
                      key={header}
                      className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                      {header}
                    </th>
                  )
                )}
              </tr>
            </thead>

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
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-16 text-center text-sm text-slate-500"
                  >
                    Belum ada data pembagian tugas.
                  </td>
                </tr>
              ) : (
                filtered.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {index + 1}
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
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteData(item)}
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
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
      </div>

      {/* MODAL TAMBAH / EDIT */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2
                id="task-modal-title"
                className="text-lg font-bold text-slate-800"
              >
                {editingId !== null
                  ? "Edit Pembagian Tugas"
                  : "Tambah Pembagian Tugas"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Tutup"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveData} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Guru
                </label>
                <select
                  required
                  value={form.teacher_id}
                  onChange={(e) => updateField("teacher_id", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Pilih Guru</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Mata Pelajaran
                </label>
                <select
                  required
                  value={form.subject_id}
                  onChange={(e) => updateField("subject_id", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Pilih Mata Pelajaran</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.nama_mapel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Kelas
                </label>
                <select
                  required
                  value={form.class_id}
                  onChange={(e) => updateField("class_id", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Pilih Kelas</option>
                  {classes.map((kelas) => (
                    <option key={kelas.id} value={kelas.id}>
                      {kelas.nama_kelas}
                    </option>
                  ))}
                </select>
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

export default PembagianTugas;
