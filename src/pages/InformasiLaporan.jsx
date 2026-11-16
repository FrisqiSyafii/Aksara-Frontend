import { Link, useSearchParams } from "react-router-dom";
import { FileText, School, CalendarDays, Info, ArrowLeft } from "lucide-react";

const clean = (value, max = 200) => String(value || "-").slice(0, max);
const formatTanggal = (v) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || "");
  return match ? `${match[3]}/${match[2]}/${match[1]}` : clean(v, 20);
};
export default function InformasiLaporan() {
  const [params] = useSearchParams();
  const jenis = params.get("j");
  const valid = Boolean(jenis && params.get("a") && params.get("s"));
  const fields = [
    ["Nama sekolah", clean(params.get("s"))],
    ["Jenis laporan", clean(jenis)],
    ["Tanggal awal", formatTanggal(params.get("a"))],
    ["Tanggal akhir", formatTanggal(params.get("b"))],
    ["Kelas", clean(params.get("k"))],
    ["Kepala sekolah", clean(params.get("p"))],
    ["Total siswa", clean(params.get("n"), 20)],
    ["Hadir", clean(params.get("h"), 20)],
    ["Terlambat", clean(params.get("t"), 20)],
    ["Jumlah catatan absensi", clean(params.get("c"), 20)],
  ];
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="border-b border-slate-100 bg-blue-900 px-6 py-6 text-white">
          <div className="flex items-center gap-3">
            <img
              src="/smk-al-kirom.png"
              alt="Logo sekolah"
              className="h-14 w-14 object-contain"
            />
            <div>
              <h1 className="text-xl font-bold">AKSARA</h1>
              <p className="text-sm text-blue-100">Informasi Laporan Absensi</p>
            </div>
          </div>
        </header>
        <div className="space-y-5 p-6">
          {valid ? (
            <>
              <div className="flex items-center gap-2 text-blue-800">
                <FileText size={21} />
                <h2 className="text-lg font-bold">Informasi pada QR Code</h2>
              </div>
              <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
                {fields.map(([label, value]) => (
                  <div
                    key={label}
                    className="grid grid-cols-2 gap-3 py-3 text-sm"
                  >
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="break-words text-right font-semibold text-slate-800">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className="text-red-700">Data informasi QR tidak lengkap.</p>
          )}
          
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
          >
            <ArrowLeft size={16} /> Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
