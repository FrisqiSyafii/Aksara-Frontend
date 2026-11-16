import { useCallback, useEffect, useMemo, useState } from "react";

import {
  GraduationCap,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";

import Swal from "sweetalert2";

import { apiGet, apiPost, apiPut, apiDelete } from "../services/api";

const emptyForm = {
  nama: "",

  username: "",

  password: "",
  role: "guru",
};

const getBody = (response) =>
  response?.data?.success !== undefined ? response.data : response;

const DataGuru = () => {
  const [teachers, setTeachers] = useState([]);

  const [assignments, setAssignments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({ ...emptyForm });

  // ========================================

  // GET DATA GURU

  // ========================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const [teacherResponse, assignmentResponse] = await Promise.all([
        apiGet("/teachers"),

        apiGet("/teacher-subjects"),
      ]);

      const teacherBody = getBody(teacherResponse);

      const assignmentBody = getBody(assignmentResponse);

      if (
        !teacherBody?.success ||
        !Array.isArray(teacherBody.data) ||
        !assignmentBody?.success ||
        !Array.isArray(assignmentBody.data)
      ) {
        throw new Error("Response dari server tidak valid.");
      }

      setTeachers(teacherBody.data);

      setAssignments(assignmentBody.data);
    } catch (error) {
      console.error("Load teachers error:", error);

      Swal.fire({
        icon: "error",

        title: "Gagal Memuat Data",

        text: error.message || "Data guru tidak dapat diambil.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ========================================

  // FILTER DATA

  // ========================================

  const filteredTeachers = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return teachers.filter((teacher) =>
      [teacher.nama, teacher.username].some((value) =>
        String(value ?? "")
          .toLowerCase()

          .includes(keyword)
      )
    );
  }, [teachers, search]);

  // ========================================

  // STATISTIK

  // ========================================

  const statistics = useMemo(() => {
    const assignedIds = new Set(
      assignments.map((item) => String(item.teacher_id))
    );

    return {
      total: teachers.length,

      assigned: teachers.filter((teacher) =>
        assignedIds.has(String(teacher.id))
      ).length,

      unassigned: teachers.filter(
        (teacher) => !assignedIds.has(String(teacher.id))
      ).length,
    };
  }, [teachers, assignments]);

  const assignedTeacherIds = useMemo(
    () => new Set(assignments.map((item) => String(item.teacher_id))),

    [assignments]
  );

  // ========================================

  // MODAL

  // ========================================

  const openCreate = () => {
    setEditingId(null);

    setForm({ ...emptyForm });

    setModalOpen(true);
  };

  const openEdit = (teacher) => {
    setEditingId(teacher.id);

    setForm({
      nama: teacher.nama || "",

      username: teacher.username || "",

      password: "",
      role: teacher.role === "kepala_sekolah" ? "kepala_sekolah" : "guru",
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);

    setEditingId(null);

    setForm({ ...emptyForm });
  };

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,

      [field]: value,
    }));
  };

  // ========================================

  // SIMPAN DATA GURU

  // ========================================

  const saveTeacher = async (event) => {
    event.preventDefault();

    const nama = form.nama.trim();

    const username = form.username.trim();

    const isEditing = editingId !== null;

    if (!nama || nama.length > 100) {
      Swal.fire({
        icon: "warning",

        title: "Nama Tidak Valid",

        text: "Nama wajib diisi, maksimal 100 karakter.",
      });

      return;
    }

    if (!/^[A-Za-z0-9._%+-]+@alkirom\.my\.id$/i.test(username)) {
      Swal.fire({
        icon: "warning",

        title: "Username Tidak Valid",
      });

      return;
    }

    if (
      (!isEditing || form.password) &&
      (form.password.length < 8 ||
        new TextEncoder().encode(form.password).length > 72)
    ) {
      Swal.fire({
        icon: "warning",

        title: "Password Tidak Valid",

        text: "Password minimal 8 karakter " + "dan maksimal 72 byte.",
      });

      return;
    }

    const payload = {
      nama,

      username,
    };

    if (isEditing) {
      payload.role = form.role;
    }

    if (!isEditing || form.password) {
      payload.password = form.password;
    }

    try {
      setSaving(true);

      if (isEditing) {
        await apiPut(
          `/teachers/${editingId}`,

          payload
        );
      } else {
        await apiPost("/teachers", payload);
      }

      setModalOpen(false);

      setEditingId(null);

      setForm({ ...emptyForm });

      await loadData();

      Swal.fire({
        icon: "success",

        title: "Berhasil",

        text: isEditing
          ? "Data guru berhasil diperbarui."
          : "Guru berhasil ditambahkan.",

        timer: 1700,

        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",

        title: "Gagal Menyimpan",

        text: error.message || "Terjadi kesalahan pada server.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ========================================

  // HAPUS DATA GURU

  // ========================================

  const deleteTeacher = async (teacher) => {
    const result = await Swal.fire({
      icon: "warning",

      title: "Hapus Data Guru?",

      text:
        `Akun ${teacher.nama} akan dihapus. ` +
        "Data yang memiliki riwayat terkait tidak dapat dihapus.",

      showCancelButton: true,

      confirmButtonText: "Ya, Hapus",

      cancelButtonText: "Batal",

      confirmButtonColor: "#dc2626",

      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      setDeletingId(teacher.id);

      await apiDelete(`/teachers/${teacher.id}`);

      await loadData();

      Swal.fire({
        icon: "success",

        title: "Guru Berhasil Dihapus",

        timer: 1500,

        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",

        title: "Gagal Menghapus",

        text: error.message || "Guru masih memiliki data yang terkait.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="space-y-6">
      {/* Bagian antarmuka */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Data Guru</h1>

          <p className="mt-1 text-sm text-slate-500">
            Kelola data guru dan akun login sekolah.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Tambah Guru
        </button>
      </div>

      {/* Bagian antarmuka */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            label: "Total Guru",

            value: statistics.total,

            icon: Users,

            color: "text-blue-600",
          },

          {
            label: "Sudah Ditugaskan",

            value: statistics.assigned,

            icon: GraduationCap,

            color: "text-emerald-600",
          },

          {
            label: "Belum Ditugaskan",

            value: statistics.unassigned,

            icon: UserRound,

            color: "text-amber-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">
                  {item.label}
                </p>

                <Icon size={19} className={item.color} />
              </div>

              <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Bagian antarmuka */}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama guru atau username..."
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

      {/* Bagian antarmuka */}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-800">Daftar Guru</h2>

          <p className="mt-1 text-xs text-slate-500">
            Menampilkan {filteredTeachers.length} data guru.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px]">
            <thead className="bg-slate-50">
              <tr>
                {["No", "Nama Guru", "Username", "Jabatan", "Status Tugas", "Aksi"].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <RefreshCw
                      size={28}
                      className="mx-auto animate-spin text-blue-600"
                    />

                    <p className="mt-3 text-sm text-slate-500">
                      Memuat data guru...
                    </p>
                  </td>
                </tr>
              ) : filteredTeachers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <Users size={40} className="mx-auto text-slate-300" />

                    <p className="mt-3 text-sm font-medium text-slate-600">
                      Belum Ada Data Guru
                    </p>
                  </td>
                </tr>
              ) : (
                filteredTeachers.map((teacher, index) => {
                  const assigned = assignedTeacherIds.has(String(teacher.id));

                  return (
                    <tr
                      key={teacher.id}
                      className="border-b border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {index + 1}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                            {teacher.nama?.charAt(0).toUpperCase() || "-"}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {teacher.nama}
                            </p>

                            <p className="text-xs text-slate-400">
                              {teacher.role === "kepala_sekolah"
                                ? "Kepala Sekolah"
                                : "Guru"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {teacher.username}
                      </td>

                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            teacher.role === "kepala_sekolah"
                              ? "bg-purple-50 text-purple-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {teacher.role === "kepala_sekolah"
                            ? "Kepala Sekolah"
                            : "Guru"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            assigned
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-amber-50 text-amber-600"
                          }`}
                        >
                          {assigned ? "Sudah Ditugaskan" : "Belum Ditugaskan"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(teacher)}
                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                            title="Edit Guru"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteTeacher(teacher)}
                            disabled={deletingId === teacher.id}
                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                            title="Hapus Guru"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bagian antarmuka */}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="teacher-modal-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2
                id="teacher-modal-title"
                className="text-lg font-bold text-slate-800"
              >
                {editingId !== null ? "Edit Data Guru" : "Tambah Guru"}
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

            <form onSubmit={saveTeacher} className="space-y-4">
              <div>
                <label
                  htmlFor="teacher-name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Nama Guru
                </label>

                <input
                  id="teacher-name"
                  type="text"
                  value={form.nama}
                  onChange={(e) => updateField("nama", e.target.value)}
                  required
                  maxLength={100}
                  placeholder="Masukkan nama lengkap guru"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="teacher-username"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Username
                </label>

                <input
                  id="teacher-username"
                  type="text"
                  value={form.username}
                  onChange={(e) => updateField("username", e.target.value)}
                  required
                  minLength={3}
                  maxLength={50}
                  autoComplete="off"
                  placeholder="Masukkan username guru"
                  className={inputClass}
                />
              </div>

              {editingId !== null && (
                <div>
                  <label
                    htmlFor="teacher-role"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Hak Akses
                  </label>
                  <select
                    id="teacher-role"
                    value={form.role}
                    onChange={(e) => updateField("role", e.target.value)}
                    className={inputClass}
                    required
                  >
                    <option value="guru">Guru</option>
                    <option value="kepala_sekolah">Kepala Sekolah</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-500">
                    Perubahan berlaku setelah pengguna login ulang.
                  </p>
                </div>
              )}

              <div>
                <label
                  htmlFor="teacher-password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  {editingId !== null ? "Password Baru (Opsional)" : "Password"}
                </label>

                <input
                  id="teacher-password"
                  type="password"
                  value={form.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  required={editingId === null}
                  minLength={8}
                  autoComplete="new-password"
                  placeholder={
                    editingId !== null
                      ? "Kosongkan jika tidak diubah"
                      : "Minimal 8 karakter"
                  }
                  className={inputClass}
                />

                {editingId !== null && (
                  <p className="mt-1 text-xs text-slate-400">
                    Biarkan kosong jika password lama tetap digunakan.
                  </p>
                )}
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
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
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

export default DataGuru;
