
import { useMemo, useState } from "react";
import ExcelJS from "exceljs";
import Swal from "sweetalert2";
import {
  Download,
  Upload,
  FileSpreadsheet,
  X,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { apiPost } from "../services/api";

const unwrap = (response) =>
  response?.data?.success !== undefined
    ? response.data
    : response;

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const MAX_ROWS = 500;

const getCellText = (cell) => {
  const value = cell.value;

  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "object") {
    if (Array.isArray(value.richText)) {
      return value.richText.map((item) => item.text).join("").trim();
    }

    if (value.text !== undefined) {
      return String(value.text).trim();
    }

    if (value.result !== undefined) {
      return String(value.result ?? "").trim();
    }
  }

  return String(value).trim();
};

export default function ImportSiswaExcel({
  classes = [],
  students = [],
  onSuccess,
}) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const classMap = useMemo(
    () =>
      new Map(
        classes.map((item) => [
          String(item.nama_kelas).trim().toLowerCase(),
          item.id,
        ])
      ),
    [classes]
  );

  const existingNis = useMemo(
    () => new Set(students.map((item) => String(item.nis).trim())),
    [students]
  );

  const preview = useMemo(() => {
    const seen = new Set();

    return rows.map((row) => {
      let status = "valid";
      let message = "Siap diimport";

      if (
        !row.nis ||
        !row.nama ||
        !row.kelas ||
        row.nis.length > 30 ||
        row.nama.length > 100
      ) {
        status = "gagal";
        message = "Data tidak lengkap atau terlalu panjang";
      } else if (!classMap.has(row.kelas.toLowerCase())) {
        status = "gagal";
        message = "Kelas tidak ditemukan";
      } else if (
        existingNis.has(row.nis) ||
        seen.has(row.nis)
      ) {
        status = "duplikat";
        message = "NIS duplikat";
      }

      seen.add(row.nis);

      return { ...row, status, message };
    });
  }, [rows, classMap, existingNis]);

  const summary = useMemo(
    () => ({
      total: preview.length,
      valid: preview.filter((item) => item.status === "valid").length,
      duplikat: preview.filter(
        (item) => item.status === "duplikat"
      ).length,
      gagal: preview.filter((item) => item.status === "gagal").length,
    }),
    [preview]
  );

  const downloadTemplate = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Data Siswa");

      sheet.columns = [
        { header: "nis", key: "nis", width: 22 },
        { header: "nama", key: "nama", width: 35 },
        { header: "kelas", key: "kelas", width: 24 },
      ];

      sheet.getColumn(1).numFmt = "@";

      sheet.getRow(1).font = {
        bold: true,
        color: { argb: "FFFFFFFF" },
      };

      sheet.getRow(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF2563EB" },
      };

      // Contoh menggunakan kelas yang benar-benar
      // tersedia pada database sekolah.
      const contohKelas = classes[0]?.nama_kelas || "X TKJ";

      sheet.addRow({
        nis: "2026001",
        nama: "Contoh Siswa Satu",
        kelas: contohKelas,
      });

      sheet.addRow({
        nis: "2026002",
        nama: "Contoh Siswa Dua",
        kelas: contohKelas,
      });

      const buffer = await workbook.xlsx.writeBuffer();

      const blob = new Blob([buffer], {
        type:
          "application/vnd.openxmlformats-officedocument." +
          "spreadsheetml.sheet",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "Template_Import_Siswa_AKSARA.xlsx";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Membuat Template",
        text: error.message,
      });
    }
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    setRows([]);
    setResult(null);
    setFileName("");

    if (!file.name.toLowerCase().endsWith(".xlsx")) {
      Swal.fire({
        icon: "warning",
        title: "Format Tidak Didukung",
        text: "Gunakan file Excel dengan format .xlsx.",
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      Swal.fire({
        icon: "warning",
        title: "File Terlalu Besar",
        text: "Ukuran maksimal file adalah 2 MB.",
      });
      return;
    }

    try {
      setLoading(true);

      const workbook = new ExcelJS.Workbook();
      const buffer = await file.arrayBuffer();

      await workbook.xlsx.load(buffer);

      const sheet = workbook.worksheets[0];

      if (!sheet) {
        throw new Error("Worksheet Excel tidak ditemukan.");
      }

      const headers = [1, 2, 3].map((column) =>
        getCellText(sheet.getRow(1).getCell(column)).toLowerCase()
      );

      if (headers.join("|") !== "nis|nama|kelas") {
        throw new Error(
          "Kolom Excel harus berurutan: nis, nama, kelas."
        );
      }

      const imported = [];
      let numericNis = false;

      sheet.eachRow((excelRow, rowNumber) => {
        if (rowNumber === 1) return;

        const nisCell = excelRow.getCell(1);

        if (typeof nisCell.value === "number") {
          numericNis = true;
        }

        const row = {
          row_number: rowNumber,
          nis: getCellText(nisCell),
          nama: getCellText(excelRow.getCell(2)),
          kelas: getCellText(excelRow.getCell(3)),
        };

        if (row.nis || row.nama || row.kelas) {
          imported.push(row);
        }
      });

      if (numericNis) {
        throw new Error(
          "NIS ditemukan dalam format angka. " +
          "Ubah seluruh kolom NIS menjadi Text di Excel, " +
          "lalu unggah ulang agar angka nol di depan " +
          "tidak hilang."
        );
      }

      if (imported.length === 0) {
        throw new Error("File Excel tidak berisi data siswa.");
      }

      if (imported.length > MAX_ROWS) {
        throw new Error(
          `Maksimal ${MAX_ROWS} siswa dalam satu import.`
        );
      }

      setRows(imported);
      setFileName(file.name);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Membaca Excel",
        text: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const importData = async () => {
    if (loading || summary.valid === 0) return;

    const confirmation = await Swal.fire({
      icon: "question",
      title: "Import Data Siswa?",
      text:
        `${summary.valid} siswa valid akan dikirim. ` +
        "Backend akan memeriksa ulang seluruh data.",
      showCancelButton: true,
      confirmButtonText: "Ya, Import",
      cancelButtonText: "Batal",
    });

    if (!confirmation.isConfirmed) return;

    try {
      setLoading(true);

      // Kirim seluruh baris agar backend
      // dapat mengeluarkan laporan yang lengkap.
      const response = await apiPost("/students/import", {
        rows,
      });

      const body = unwrap(response);

      if (!body?.success) {
        throw new Error(body?.message || "Import gagal.");
      }

      setResult(body.data);

      await onSuccess?.();

      Swal.fire({
        icon: "success",
        title: "Proses Import Selesai",
        html:
          `<b>${body.data.berhasil}</b> siswa berhasil.<br/>` +
          `<b>${body.data.duplikat}</b> duplikat.<br/>` +
          `<b>${body.data.gagal}</b> gagal.`,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Import Gagal",
        text:
          error?.response?.data?.message ||
          error.message ||
          "Terjadi kesalahan.",
      });
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    if (loading) return;

    setOpen(false);
    setRows([]);
    setFileName("");
    setResult(null);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        <FileSpreadsheet size={18} />
        Import Excel
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Import Data Siswa
                </h2>
                <p className="text-sm text-slate-500">
                  Upload Excel dan periksa data sebelum menyimpan.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={loading}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={downloadTemplate}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                >
                  <Download size={17} />
                  Download Template
                </button>

                <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 ${loading ? "pointer-events-none opacity-50" : ""}`}>
                  <Upload size={17} />
                  Pilih File Excel

                  <input
                    type="file"
                    accept=".xlsx"
                    disabled={loading}
                    onChange={handleFile}
                    className="hidden"
                  />
                </label>
              </div>

              {fileName && (
                <p className="text-sm text-slate-600">
                  File: <strong>{fileName}</strong>
                </p>
              )}

              {rows.length > 0 && !result && (
                <>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {[
                      ["Total", summary.total, "text-slate-800"],
                      ["Valid", summary.valid, "text-emerald-600"],
                      ["Duplikat", summary.duplikat, "text-amber-600"],
                      ["Tidak Valid", summary.gagal, "text-red-600"],
                    ].map(([label, value, color]) => (
                      <div
                        key={label}
                        className="rounded-xl border p-3"
                      >
                        <p className="text-xs text-slate-500">
                          {label}
                        </p>
                        <p className={`text-2xl font-bold ${color}`}>
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="max-h-80 overflow-auto rounded-xl border">
                    <table className="w-full min-w-[700px] text-left text-sm">
                      <thead className="sticky top-0 bg-slate-50">
                        <tr>
                          {["Baris", "NIS", "Nama", "Kelas", "Hasil"].map(
                            (title) => (
                              <th key={title} className="px-4 py-3">
                                {title}
                              </th>
                            )
                          )}
                        </tr>
                      </thead>

                      <tbody>
                        {preview.map((item) => (
                          <tr
                            key={item.row_number}
                            className="border-t"
                          >
                            <td className="px-4 py-3">
                              {item.row_number}
                            </td>
                            <td className="px-4 py-3">{item.nis}</td>
                            <td className="px-4 py-3">{item.nama}</td>
                            <td className="px-4 py-3">{item.kelas}</td>
                            <td className="px-4 py-3">
                              <span
                                className={
                                  item.status === "valid"
                                    ? "text-emerald-600"
                                    : item.status === "duplikat"
                                    ? "text-amber-600"
                                    : "text-red-600"
                                }
                              >
                                {item.message}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="flex items-start gap-2 text-xs text-amber-700">
                    <AlertTriangle size={16} />
                    Data valid akan diperiksa ulang oleh backend.
                    NIS duplikat tidak akan ditimpa.
                  </p>
                </>
              )}

              {result && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <CheckCircle
                      size={20}
                      className="text-emerald-600"
                    />
                    <strong>Import Selesai</strong>
                  </div>

                  <p className="text-sm">
                    Berhasil: {result.berhasil} | Duplikat:{" "}
                    {result.duplikat} | Gagal: {result.gagal}
                  </p>

                  {Array.isArray(result.details) && (
                    <div className="mt-3 max-h-52 overflow-auto rounded-lg bg-white p-3 text-xs">
                      {result.details
                        .filter((item) => item.status !== "berhasil")
                        .map((item, index) => (
                          <p key={index} className="py-1">
                            Baris {item.baris} — {item.nis || "-"}:
                            {" "}{item.keterangan}
                          </p>
                        ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={loading}
                  className="rounded-xl border px-5 py-2.5 text-sm font-semibold"
                >
                  Tutup
                </button>

                {!result && (
                  <button
                    type="button"
                    onClick={importData}
                    disabled={loading || summary.valid === 0}
                    className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {loading
                      ? "Memproses..."
                      : `Import ${summary.valid} Siswa Valid`}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
