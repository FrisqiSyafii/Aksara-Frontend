
import { useEffect, useState } from "react";
import {
  School,
  Clock3,
  Save,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPut } from "../services/api";

const defaultSettings = {
  namaSekolah: "SMKS Al Kirom Seputih Mataram",
  alamatSekolah: "Seputih Mataram, Lampung Tengah",
  namaKepalaSekolah: "",
  nipKepalaSekolah: "",
  jamMasuk: "07:00",
  batasTerlambat: 15,
  scannerOtomatis: true,
  suaraScan: true,
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100";

const getBody = (response) =>
  response?.data?.success !== undefined
    ? response.data
    : response;

function Pengaturan() {
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSettings = async () => {
    try {
      setLoading(true);

      const response = await apiGet("/settings");
      const body = getBody(response);

      if (!body?.success || !body?.data) {
        throw new Error(
          body?.message || "Gagal mengambil pengaturan."
        );
      }

      setSettings({
        ...defaultSettings,
        ...body.data,
      });
      setSaved(false);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Memuat Pengaturan",
        text: error.message || "Gagal terhubung ke server.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleChange = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
  };

  const handleSave = async () => {
    if (saving || loading) return;

    if (!settings.namaSekolah?.trim()) {
      return Swal.fire({
        icon: "warning",
        title: "Nama Sekolah Wajib Diisi",
      });
    }

    if (!settings.namaKepalaSekolah?.trim()) {
      return Swal.fire({
        icon: "warning",
        title: "Nama Kepala Sekolah Belum Diisi",
      });
    }

    const batas = Number(settings.batasTerlambat);

    if (
      settings.batasTerlambat === "" ||
      !Number.isInteger(batas) ||
      batas < 0 ||
      batas > 1440
    ) {
      return Swal.fire({
        icon: "warning",
        title: "Toleransi Keterlambatan Tidak Valid",
        text: "Masukkan angka antara 0 sampai 1440 menit.",
      });
    }

    try {
      setSaving(true);

      // Pengaturan scanner tetap diteruskan tanpa diubah
      // agar kompatibel dengan backend yang sudah ada.
      const payload = {
        ...settings,
        namaSekolah: settings.namaSekolah.trim(),
        namaKepalaSekolah: settings.namaKepalaSekolah.trim(),
        nipKepalaSekolah:
          String(settings.nipKepalaSekolah ?? "").trim(),
        batasTerlambat: batas,
      };

      const response = await apiPut("/settings", payload);
      const body = getBody(response);

      if (!body?.success) {
        throw new Error(
          body?.message || "Pengaturan gagal disimpan."
        );
      }

      setSettings({
        ...defaultSettings,
        ...body.data,
      });

      setSaved(true);

      Swal.fire({
        icon: "success",
        title: "Pengaturan Berhasil Disimpan",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menyimpan Pengaturan",
        text: error.message || "Terjadi kesalahan.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (saving || loading) return;

    const result = await Swal.fire({
      icon: "warning",
      title: "Reset Pengaturan?",
      text:
        "Identitas sekolah dan pengaturan jam akan kembali " +
        "ke nilai awal. Pengaturan scanner tetap dipertahankan.",
      showCancelButton: true,
      confirmButtonText: "Ya, Reset",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

    try {
      setSaving(true);

      const payload = {
        ...defaultSettings,
        scannerOtomatis: settings.scannerOtomatis,
        suaraScan: settings.suaraScan,
      };

      const response = await apiPut("/settings", payload);
      const body = getBody(response);

      if (!body?.success) {
        throw new Error(
          body?.message || "Gagal mereset pengaturan."
        );
      }

      setSettings({
        ...defaultSettings,
        ...body.data,
      });

      setSaved(true);

      Swal.fire({
        icon: "success",
        title: "Pengaturan Berhasil Direset",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Reset",
        text: error.message || "Terjadi kesalahan.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Pengaturan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola identitas sekolah dan pengaturan jam absensi.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={loading || saving}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw size={18} />
            Reset
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={loading || saving}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
          <CheckCircle2 size={20} />
          <p className="text-sm font-semibold">
            Pengaturan berhasil disimpan ke server.
          </p>
        </div>
      )}

      {/* IDENTITAS SEKOLAH DAN PENGATURAN JAM */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">

        {/* IDENTITAS SEKOLAH */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <School size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">
                Identitas Sekolah
              </h2>
              <p className="text-xs text-slate-500">
                Informasi sekolah yang menggunakan sistem.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Nama Sekolah
              </label>
              <input
                type="text"
                value={settings.namaSekolah ?? ""}
                onChange={(e) =>
                  handleChange("namaSekolah", e.target.value)
                }
                disabled={loading || saving}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Alamat Sekolah
              </label>
              <textarea
                rows={3}
                value={settings.alamatSekolah ?? ""}
                onChange={(e) =>
                  handleChange("alamatSekolah", e.target.value)
                }
                disabled={loading || saving}
                className={`${inputClass} resize-none`}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Nama Kepala Sekolah
                <span className="ml-1 text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={150}
                value={settings.namaKepalaSekolah ?? ""}
                onChange={(e) =>
                  handleChange("namaKepalaSekolah", e.target.value)
                }
                disabled={loading || saving}
                className={inputClass}
                placeholder="Nama lengkap kepala sekolah"
              />
              <p className="mt-1.5 text-xs text-slate-400">
                Digunakan sebagai penandatangan laporan absensi
                dan rekapitulasi.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                NIP Kepala Sekolah
                <span className="ml-2 text-xs font-normal text-slate-400">
                  (Opsional)
                </span>
              </label>
              <input
                type="text"
                maxLength={30}
                value={settings.nipKepalaSekolah ?? ""}
                onChange={(e) =>
                  handleChange("nipKepalaSekolah", e.target.value)
                }
                disabled={loading || saving}
                className={inputClass}
                placeholder="Masukkan NIP jika ada"
              />
            </div>
          </div>
        </div>

        {/* PENGATURAN JAM */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
              <Clock3 size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">
                Pengaturan Jam
              </h2>
              <p className="text-xs text-slate-500">
                Atur waktu masuk dan batas keterlambatan siswa.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Jam Masuk Sekolah
              </label>
              <input
                type="time"
                value={String(settings.jamMasuk ?? "07:00").slice(0, 5)}
                onChange={(e) =>
                  handleChange("jamMasuk", e.target.value)
                }
                disabled={loading || saving}
                className={inputClass}
              />
              <p className="mt-2 text-xs text-slate-400">
                Waktu normal siswa mulai masuk sekolah.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Toleransi Keterlambatan (Menit)
              </label>
              <input
                type="number"
                min="0"
                max="1440"
                step="1"
                value={settings.batasTerlambat ?? ""}
                onChange={(e) =>
                  handleChange("batasTerlambat", e.target.value)
                }
                disabled={loading || saving}
                className={inputClass}
              />
              <p className="mt-2 text-xs text-slate-400">
                Contoh: jam masuk 07:00 dan toleransi 15 menit,
                maka siswa dinyatakan terlambat setelah 07:15.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* INFORMASI SISTEM */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Informasi Sistem
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              AKSARA — Aplikasi Kehadiran Siswa dan
              Rekapitulasi Absensi
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm md:grid-cols-3">
            <div>
              <p className="text-xs text-slate-400">Versi</p>
              <p className="mt-1 font-semibold text-slate-700">
                1.0.0 Prototype
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Teknologi</p>
              <p className="mt-1 font-semibold text-slate-700">
                React + Vite
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Status</p>
              <p className="mt-1 font-semibold text-green-600">
                Aktif
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default Pengaturan;
