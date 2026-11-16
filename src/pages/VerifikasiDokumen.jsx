import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiGet } from "../services/api";
import { ShieldCheck, ShieldAlert, RefreshCw } from "lucide-react";

const unwrap = (response) =>
  response?.data?.success !== undefined ? response.data : response;
const dateOnly = (v) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || ""));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "-";
};

export default function VerifikasiDokumen() {
  const { kode } = useParams();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      setLoading(true);
      setError("");
      setDoc(null);
      try {
        if (!/^[a-f0-9]{64}$/.test(kode || "")) {
          throw new Error("Kode QR tidak valid.");
        }
        const result = unwrap(
          await apiGet(`/public-documents/verify/${encodeURIComponent(kode)}`)
        );
        if (!result?.success || !result?.data) {
          throw new Error(result?.message || "Dokumen tidak ditemukan.");
        }
        if (mounted) setDoc(result.data);
      } catch (e) {
        if (mounted)
          setError(
            e?.response?.data?.message || e.message || "Verifikasi gagal."
          );
      } finally {
        if (mounted) setLoading(false);
      }
    };
    check();
    return () => {
      mounted = false;
    };
  }, [kode]);

  const registered =
    doc?.status === "registered" && doc?.integrity_valid === true;
  const row = (label, value) => (
    <div
      className="grid grid-cols-2 gap-3 border-b border-slate-100 py-3 text-sm"
      key={label}
    >
      <span className="text-slate-500">{label}</span>
      <span className="break-words font-semibold text-slate-800">
        {value || "-"}
      </span>
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-800">
      <div className="mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="border-b border-slate-200 px-6 py-6">
          <div className="flex items-center gap-3">
            <img
              src="/smk-al-kirom.png"
              alt="Logo sekolah"
              className="h-14 w-14 object-contain"
            />
            <div>
              <h1 className="text-xl font-bold text-blue-900">AKSARA</h1>
              <p className="text-sm text-slate-500">
                Informasi Laporan Absensi
              </p>
            </div>
          </div>
        </header>
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-slate-500">
              <RefreshCw size={20} className="animate-spin" /> Memeriksa catatan
              di server...
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-50 p-5 text-red-700">
              <ShieldAlert className="mb-2" size={30} />
              <strong>Dokumen tidak dapat diverifikasi</strong>
              <p className="mt-2 text-sm">{error}</p>
            </div>
          ) : (
            <>
              <div
                className={`mb-6 rounded-xl p-5 ${
                  registered
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-red-50 text-red-800"
                }`}
              >
                {registered ? (
                  <ShieldCheck size={32} />
                ) : (
                  <ShieldAlert size={32} />
                )}
                <h2 className="mt-2 text-lg font-bold">
                  {registered
                    ? "Laporan Tercatat di AKSARA"
                    : "Catatan Dokumen Tidak Berlaku"}
                </h2>
                <p className="mt-1 text-sm">
                  {registered
                    ? "Informasi berikut dicocokkan dengan catatan penerbitan di server sekolah."
                    : "Catatan tidak aktif atau pemeriksaan integritas gagal."}
                </p>
              </div>
              {row("Nomor laporan", doc.document_number)}
              {row(
                "Jenis",
                doc.document_type === "mapel"
                  ? "Laporan Absensi Mata Pelajaran"
                  : "Laporan Absensi Harian"
              )}
              {row("Sekolah", doc.school_name)}
              {row("Periode mulai", dateOnly(doc.period_start))}
              {row("Periode selesai", dateOnly(doc.period_end))}
              {row("Kelas", doc.class_name)}
              {row("Kepala sekolah", doc.principal_name)}
              {row(
                "Status",
                doc.status === "registered" ? "Terdaftar" : "Tidak aktif"
              )}
              <p className="mt-6 text-xs leading-5 text-slate-500">
                Halaman ini memeriksa catatan laporan yang pernah disimpan dalam
                sistem AKSARA. Informasi ini bukan tanda tangan elektronik atau
                persetujuan Kepala Sekolah. Rincian nama dan NIS siswa tidak
                tersedia untuk publik.
              </p>
            </>
          )}
          <Link
            to="/"
            className="mt-6 inline-block text-sm font-semibold text-blue-700 hover:underline"
          >
            Kembali ke halaman sekolah
          </Link>
        </div>
      </div>
    </main>
  );
}
