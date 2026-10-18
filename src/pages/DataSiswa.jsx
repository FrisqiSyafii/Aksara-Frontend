import { useEffect, useMemo, useRef, useState } from "react";

import {
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  ScanFace,
  X,
  Camera,
  CameraOff,
  Loader2,
  ShieldCheck,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

import Swal from "sweetalert2";
import ImportSiswaExcel from "../pages/ImportSiswaExcel";
import { apiGet, apiPost, apiPut, apiDelete } from "../services/api";

// ========================================
// UTILITAS
// ========================================

const unwrap = (response) =>
  response?.data?.success !== undefined ? response.data : response;

const messageOf = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const emptyForm = {
  nis: "",
  nama: "",
  kelas_id: "",
};

const sortColumns = [
  { key: "nis", label: "NIS" },
  { key: "nama", label: "Nama Siswa" },
  { key: "kelas", label: "Kelas" },
];

// ========================================
// KOMPONEN DATA SISWA
// ========================================

export default function DataSiswa() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("Semua Kelas");

  const [sortBy, setSortBy] = useState("nama");
  const [sortDirection, setSortDirection] = useState("asc");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showModal, setShowModal] = useState(false);

  const [editingStudent, setEditingStudent] = useState(null);

  const [form, setForm] = useState(emptyForm);

  // ========================================
  // STATE PENDAFTARAN WAJAH
  // ========================================

  const [faceStudent, setFaceStudent] = useState(null);

  const [faceLoading, setFaceLoading] = useState(false);

  const [faceBusy, setFaceBusy] = useState(false);

  const [cameraActive, setCameraActive] = useState(false);

  const [consent, setConsent] = useState(false);

  const [consentReference, setConsentReference] = useState("");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const mountedRef = useRef(true);
  const requestRef = useRef(0);

  // ========================================
  // LOAD DATA SISWA DAN KELAS
  // ========================================

  const loadData = async () => {
    try {
      setLoading(true);

      const [studentsResponse, classesResponse] = await Promise.all([
        apiGet("/students"),
        apiGet("/classes"),
      ]);

      const studentBody = unwrap(studentsResponse);
      const classBody = unwrap(classesResponse);

      setStudents(Array.isArray(studentBody?.data) ? studentBody.data : []);

      setClasses(Array.isArray(classBody?.data) ? classBody.data : []);
    } catch (error) {
      console.error("Load students:", error);

      Swal.fire({
        icon: "error",
        title: "Gagal Memuat Data",
        text: messageOf(error, "Data siswa gagal dimuat."),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ========================================
  // CLEANUP KAMERA
  // ========================================

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      requestRef.current += 1;

      streamRef.current?.getTracks().forEach((track) => track.stop());

      streamRef.current = null;
    };
  }, []);

  // ========================================
  // FILTER DAN SORTING
  // ========================================

  const filteredStudents = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const collator = new Intl.Collator("id-ID", {
      numeric: true,
      sensitivity: "base",
    });

    const filtered = students.filter((student) => {
      const matchesSearch =
        !keyword ||
        [student.nis, student.nama, student.nama_kelas].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(keyword)
        );

      const matchesClass =
        selectedClass === "Semua Kelas" ||
        String(student.kelas_id) === String(selectedClass);

      return matchesSearch && matchesClass;
    });

    return [...filtered].sort((a, b) => {
      const valueA = sortBy === "kelas" ? a.nama_kelas : a[sortBy];

      const valueB = sortBy === "kelas" ? b.nama_kelas : b[sortBy];

      const comparison = collator.compare(
        String(valueA || ""),
        String(valueB || "")
      );

      return (
        (sortDirection === "asc" ? 1 : -1) * comparison ||
        collator.compare(String(a.nama || ""), String(b.nama || ""))
      );
    });
  }, [students, search, selectedClass, sortBy, sortDirection]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDirection((previous) => (previous === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDirection("asc");
    }
  };

  // ========================================
  // TAMBAH / EDIT SISWA
  // ========================================

  const openAddModal = () => {
    setEditingStudent(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);

    setForm({
      nis: student.nis || "",
      nama: student.nama || "",
      kelas_id: String(student.kelas_id || ""),
    });

    setShowModal(true);
  };

  const saveStudent = async (event) => {
    event.preventDefault();

    const nis = form.nis.trim();
    const nama = form.nama.trim();

    if (!nis || !nama || !form.kelas_id) {
      return Swal.fire({
        icon: "warning",
        title: "Data Belum Lengkap",
        text: "NIS, nama, dan kelas wajib diisi.",
      });
    }

    try {
      setSaving(true);

      const payload = {
        nis,
        nama,
        kelas_id: Number(form.kelas_id),

        // Kode lama dipertahankan jika ada,
        // tetapi siswa baru tidak wajib QR.
        // qr_code: editingStudent?.qr_code || null,
      };

      if (editingStudent) {
        await apiPut(`/students/${editingStudent.id}`, payload);
      } else {
        await apiPost("/students", payload);
      }

      setShowModal(false);
      await loadData();

      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: editingStudent
          ? "Data siswa diperbarui."
          : "Data siswa ditambahkan.",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menyimpan",
        text: messageOf(error, "Data siswa gagal disimpan."),
      });
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // HAPUS SISWA
  // ========================================

  const deleteStudent = async (student) => {
    const confirm = await Swal.fire({
      icon: "warning",
      title: "Hapus Data Siswa?",
      text:
        `Menghapus ${student.nama} juga dapat ` +
        "menghapus riwayat absensinya karena " +
        "relasi database ON DELETE CASCADE. " +
        "Lanjutkan?",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Hapus Permanen",
      cancelButtonText: "Batal",
    });

    if (!confirm.isConfirmed) return;

    try {
      setLoading(true);

      await apiDelete(`/students/${student.id}`);

      await loadData();

      Swal.fire({
        icon: "success",
        title: "Data Dihapus",
        timer: 1300,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menghapus",
        text: messageOf(error, "Data siswa gagal dihapus."),
      });
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // HENTIKAN KAMERA
  // ========================================

  const stopCamera = () => {
    requestRef.current += 1;

    streamRef.current?.getTracks().forEach((track) => track.stop());

    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (mountedRef.current) {
      setCameraActive(false);
      setFaceLoading(false);
    }
  };

  const closeFaceModal = () => {
    if (faceBusy) return;

    stopCamera();
    setFaceStudent(null);
    setConsent(false);
    setConsentReference("");
  };

  // ========================================
  // MULAI KAMERA
  // ========================================

  const startCamera = async () => {
    if (!faceStudent || faceBusy || streamRef.current) {
      return;
    }

    const requestId = ++requestRef.current;

    try {
      setFaceLoading(true);

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Gunakan browser melalui localhost " +
          "atau HTTPS untuk mengakses kamera."
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      // Mencegah kamera aktif lagi setelah
      // modal ditutup atau komponen dilepas.
      if (!mountedRef.current || requestId !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());

        return;
      }

      streamRef.current = stream;
      setCameraActive(true);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Kamera Gagal Dibuka",
        text: messageOf(error, "Periksa izin kamera."),
      });
    } finally {
      if (requestId === requestRef.current && mountedRef.current) {
        setFaceLoading(false);
      }
    }
  };

  // ========================================
  // HUBUNGKAN VIDEO DENGAN KAMERA
  // ========================================

  useEffect(() => {
    if (!cameraActive || !videoRef.current) {
      return;
    }

    videoRef.current.srcObject = streamRef.current;

    videoRef.current.play().catch((error) => {
      console.error("Camera play:", error);
    });
  }, [cameraActive, faceStudent]);

  // ========================================
  // AMBIL GAMBAR
  // ========================================

  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.readyState < 2 || !video.videoWidth) {
      throw new Error("Kamera belum siap. Silakan coba lagi.");
    }

    const scale = Math.min(1, 960 / video.videoWidth);

    canvas.width = Math.round(video.videoWidth * scale);

    canvas.height = Math.round(video.videoHeight * scale);

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Tidak dapat mengambil gambar kamera.");
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/jpeg", 0.85);
  };

  // ========================================
  // DAFTARKAN WAJAH
  // ========================================

  const enrollFace = async () => {
    if (!faceStudent || !cameraActive || faceBusy) {
      return;
    }

    if (!consent || !consentReference.trim()) {
      return Swal.fire({
        icon: "warning",
        title: "Dokumen Izin Diperlukan",
        text:
          "Pastikan sekolah memiliki dasar " +
          "pemrosesan yang sah dan izin " +
          "orang tua/wali bila diperlukan. " +
          "Isikan referensi dokumen izin.",
      });
    }

    try {
      setFaceBusy(true);

      const image = captureImage();

      const response = await apiPost(
        `/face/students/${faceStudent.id}/enroll`,
        {
          image,
          consent_reference: consentReference.trim(),
        }
      );

      const body = unwrap(response);

      if (body?.success !== true || body?.data?.wajah_terdaftar !== true) {
        throw new Error(
          body?.message || "Pendaftaran wajah belum " + "dikonfirmasi server."
        );
      }

      stopCamera();
      setFaceStudent(null);
      setConsent(false);
      setConsentReference("");

      await loadData();

      Swal.fire({
        icon: "success",
        title: "Wajah Terdaftar",
        text: "Server telah mengonfirmasi " + "profil biometrik tersimpan.",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Pendaftaran Wajah Gagal",
        text: messageOf(
          error,
          "Layanan pengenalan wajah " +
          "belum tersedia atau tidak " +
          "dapat memproses gambar."
        ),
      });
    } finally {
      setFaceBusy(false);
    }
  };

  // ========================================
  // HAPUS PROFIL WAJAH
  // ========================================

  const deleteFace = async (student) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Hapus Data Wajah?",
      text:
        `Profil biometrik ${student.nama} ` +
        "akan dihapus. Data siswa dan " +
        "riwayat absensi tetap dipertahankan.",
      showCancelButton: true,
      confirmButtonText: "Hapus Data Wajah",
      confirmButtonColor: "#dc2626",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

    try {
      setLoading(true);

      const response = await apiDelete(`/face/students/${student.id}`);

      const body = unwrap(response);

      if (body?.success !== true) {
        throw new Error(
          "Server tidak mengonfirmasi " + "penghapusan data wajah."
        );
      }

      await loadData();

      Swal.fire({
        icon: "success",
        title: "Data Wajah Dihapus",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menghapus Wajah",
        text: messageOf(error, "Data wajah gagal dihapus."),
      });
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Siswa</h1>

          <p className="mt-1 text-sm text-gray-500">
            Kelola data siswa dan pendaftaran wajah untuk absensi AKSARA.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <ImportSiswaExcel
            classes={classes}
            students={students}
            onSuccess={loadData}
          />

          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Tambah Siswa
          </button>
        </div>
      </div>

      {/* FILTER */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari NIS, nama siswa, atau kelas..."
              className="w-full rounded-xl border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={selectedClass}
            onChange={(event) => setSelectedClass(event.target.value)}
            className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="Semua Kelas">Semua Kelas</option>

            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama_kelas}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TABEL SISWA */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                  No
                </th>

                {sortColumns.map((column) => (
                  <th
                    key={column.key}
                    className="px-5 py-4 text-xs font-semibold uppercase text-gray-500"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(column.key)}
                      className="inline-flex items-center gap-2 hover:text-blue-600"
                    >
                      {column.label}

                      {sortBy !== column.key ? (
                        <ArrowUpDown size={15} />
                      ) : sortDirection === "asc" ? (
                        <ArrowUp size={15} />
                      ) : (
                        <ArrowDown size={15} />
                      )}
                    </button>
                  </th>
                ))}

                <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                  Status Wajah
                </th>

                <th className="px-5 py-4 text-center text-xs font-semibold uppercase text-gray-500">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-14 text-center text-sm text-gray-500"
                  >
                    Data siswa tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => {
                  const registered = Number(student.wajah_terdaftar) === 1;

                  return (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 text-sm text-gray-500">
                        {index + 1}
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-gray-900">
                        {student.nis}
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-gray-900">
                        {student.nama}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {student.nama_kelas}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${registered
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                            }`}
                        >
                          {registered ? (
                            <ShieldCheck size={14} />
                          ) : (
                            <ScanFace size={14} />
                          )}

                          {registered ? "Terdaftar" : "Belum Terdaftar"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          {/* PENDAFTARAN WAJAH */}
                          <button
                            type="button"
                            onClick={() => {
                              setFaceStudent(student);
                              setConsent(false);
                              setConsentReference("");
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                          >
                            <ScanFace size={16} />

                            {registered ? "Perbarui Wajah" : "Daftarkan Wajah"}
                          </button>

                          {/* HAPUS WAJAH */}
                          {registered && (
                            <button
                              type="button"
                              onClick={() => deleteFace(student)}
                              disabled={loading}
                              title="Hapus Data Wajah"
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              <CameraOff size={17} />
                            </button>
                          )}

                          {/* EDIT SISWA */}
                          <button
                            type="button"
                            onClick={() => openEditModal(student)}
                            title="Edit Siswa"
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>

                          {/* HAPUS SISWA */}
                          <button
                            type="button"
                            onClick={() => deleteStudent(student)}
                            disabled={loading}
                            title="Hapus Siswa"
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={17} />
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

        {/* FOOTER TABEL */}
        <div className="border-t border-gray-200 bg-gray-50 px-6 py-3 text-sm text-gray-500">
          Menampilkan <strong>{filteredStudents.length}</strong> dari{" "}
          <strong>{students.length}</strong> siswa
        </div>
      </div>

      {/* ====================================
          MODAL TAMBAH / EDIT SISWA
      ==================================== */}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingStudent ? "Edit Data Siswa" : "Tambah Siswa"}
                </h2>

                <p className="text-sm text-gray-500">
                  Lengkapi informasi siswa.
                </p>
              </div>

              <button type="button" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveStudent} className="space-y-4 p-6">
              {[
                {
                  name: "nis",
                  label: "NIS",
                  placeholder: "Contoh: 2026001",
                },
                {
                  name: "nama",
                  label: "Nama Siswa",
                  placeholder: "Nama lengkap siswa",
                },
              ].map(({ name, label, placeholder }) => (
                <div key={name}>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    {label}
                  </label>

                  <input
                    type="text"
                    name={name}
                    value={form[name]}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        [name]: event.target.value,
                      }))
                    }
                    placeholder={placeholder}
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              ))}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Kelas
                </label>

                <select
                  name="kelas_id"
                  value={form.kelas_id}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      kelas_id: event.target.value,
                    }))
                  }
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Pilih Kelas</option>

                  {classes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama_kelas}
                    </option>
                  ))}
                </select>
              </div>

              <p className="rounded-xl bg-blue-50 p-3 text-xs text-blue-700">
                QR Code tidak lagi wajib. Pendaftaran wajah dilakukan setelah
                siswa berhasil disimpan.
              </p>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingStudent
                      ? "Simpan Perubahan"
                      : "Tambah Siswa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================
          MODAL PENDAFTARAN WAJAH
      ==================================== */}

      {faceStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* HEADER MODAL */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {Number(faceStudent.wajah_terdaftar) === 1
                    ? "Perbarui Wajah"
                    : "Daftarkan Wajah"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {faceStudent.nama} — {faceStudent.nis}
                </p>
              </div>

              <button
                type="button"
                onClick={closeFaceModal}
                disabled={faceBusy}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              {/* AREA KAMERA */}
              <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-slate-900">
                {cameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className="absolute inset-0 h-full w-full object-cover"
                    />

                    {/* Bingkai panduan visual,
                        bukan hasil deteksi ML */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="h-[72%] w-[45%] rounded-[45%] border-2 border-dashed border-blue-400" />
                    </div>

                    <span className="absolute bottom-3 rounded-lg bg-black/60 px-3 py-1.5 text-xs text-white">
                      Pastikan wajah terlihat jelas
                    </span>
                  </>
                ) : (
                  <div className="text-center text-slate-300">
                    <CameraOff size={42} className="mx-auto mb-3" />

                    <p>Kamera belum aktif</p>
                  </div>
                )}

                {faceBusy && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/70 text-white">
                    <Loader2 className="animate-spin" size={34} />

                    <p className="mt-3 text-sm">Memproses pendaftaran...</p>
                  </div>
                )}
              </div>

              <canvas ref={canvasRef} className="hidden" />

              {/* PERLINDUNGAN DATA */}
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                Data wajah adalah data biometrik sensitif. Pastikan ada dasar
                pemrosesan yang sah, pemberitahuan privasi, izin orang tua/wali
                bila diperlukan, dan alternatif absensi nonbiometrik. Jangan
                mendaftarkan wajah tanpa prosedur tersebut.
              </div>

              <label className="flex items-start gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  className="mt-1"
                />

                <span>
                  Saya memastikan prosedur izin dan perlindungan data biometrik
                  telah dipenuhi untuk siswa ini.
                </span>
              </label>

              {/* TOMBOL MODAL */}
              <div className="flex flex-wrap gap-2">
                {!cameraActive ? (
                  <button
                    type="button"
                    onClick={startCamera}
                    disabled={faceLoading || faceBusy}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {faceLoading ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Camera size={17} />
                    )}
                    Mulai Kamera
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={enrollFace}
                      disabled={
                        faceBusy || !consent || !consentReference.trim()
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      <ScanFace size={17} />
                      Daftarkan Wajah
                    </button>

                    <button
                      type="button"
                      onClick={stopCamera}
                      disabled={faceBusy}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 disabled:opacity-50"
                    >
                      <CameraOff size={17} />
                      Stop
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={closeFaceModal}
                  disabled={faceBusy}
                  className="rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold"
                >
                  Batal
                </button>
              </div>

              <p className="text-xs text-gray-500">
                Pendaftaran baru dinyatakan berhasil jika backend benar-benar
                memverifikasi dan menyimpan embedding wajah. Fitur ini
                memerlukan endpoint POST /face/students/:id/enroll yang belum
                diimplementasikan.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
