
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Printer,
    RefreshCw,
    ShieldCheck,
    AlertTriangle,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { apiGet } from "../services/api";

const getBody = (response) =>
    response?.data?.success !== undefined
        ? response.data
        : response;

const formatDate = (value) => {
    if (!value) return "-";

    // MySQL DATE dapat dikirim sebagai ISO string.
    const datePart = String(value).slice(0, 10);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);

    if (!match) return String(value);

    return `${match[3]}/${match[2]}/${match[1]}`;
};

const formatApprovalDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(date);
};

const numeric = (value) => Number(value || 0);

const statusKeys = (type) => [
    "hadir",
    "terlambat",
    "izin",
    "sakit",
    type === "mapel" ? "bolos" : "alpa",
];

function ReportTable({ heading, columns, data, renderRow }) {
    return (
        <section className="official-table-section">
            <h3 className="official-section-title">{heading}</h3>

            <table className="official-table">
                <thead>
                    <tr>
                        {columns.map((column, index) => (
                            <th key={`${column}-${index}`}>
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {data.length > 0 ? (
                        data.map((item, index) => renderRow(item, index))
                    ) : (
                        <tr>
                            <td colSpan={columns.length} className="empty-cell">
                                Tidak ada data.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </section>
    );
}

export default function DokumenDisahkan() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [documentData, setDocumentData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadDocument = async () => {
            try {
                setLoading(true);
                setError("");
                setDocumentData(null);

                const response = await apiGet(
                    `/documents/${encodeURIComponent(id)}`
                );

                const body = getBody(response);

                if (!body?.success || !body?.data) {
                    throw new Error(
                        body?.message || "Dokumen tidak ditemukan."
                    );
                }

                const doc = body.data;

                if (
                    doc.status !== "approved" ||
                    doc.integrity_valid !== true ||
                    !doc.verification_url ||
                    !doc.snapshot?.report
                ) {
                    throw new Error(
                        "Dokumen belum disahkan atau tidak valid. " +
                        "Pencetakan resmi tidak diizinkan."
                    );
                }

                if (active) setDocumentData(doc);
            } catch (err) {
                if (active) {
                    setError(
                        err?.response?.data?.message ||
                        err?.message ||
                        "Gagal memuat dokumen."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadDocument();

        return () => {
            active = false;
        };
    }, [id]);

    const handlePrint = () => {
        if (
            !documentData ||
            documentData.status !== "approved" ||
            documentData.integrity_valid !== true
        ) {
            return;
        }

        window.print();
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center gap-3 bg-slate-100 text-slate-600">
                <RefreshCw className="animate-spin" size={24} />
                Memuat dokumen resmi...
            </div>
        );
    }

    if (error || !documentData) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-100 p-5">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
                    <AlertTriangle
                        size={44}
                        className="mx-auto text-red-500"
                    />

                    <h1 className="mt-4 text-xl font-bold text-slate-800">
                        Dokumen Tidak Dapat Dicetak
                    </h1>

                    <p className="mt-3 text-sm leading-7 text-slate-500">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate("/pengesahan-laporan")}
                        className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                    >
                        Kembali ke Pengesahan
                    </button>
                </div>
            </main>
        );
    }

    const doc = documentData;
    const report = doc.snapshot.report;

    const type = doc.document_type;
    const keys = statusKeys(type);

    const classRecap = Array.isArray(report.classRecap)
        ? report.classRecap
        : [];

    const studentRecap = Array.isArray(report.studentRecap)
        ? report.studentRecap
        : [];

    const summary = report.summary || {};

    const classColumns = [
        "No",
        "Kelas",
        "Siswa",
        "H",
        "T",
        "I",
        "S",
        type === "mapel" ? "B" : "A",
        "Catatan",
        "Belum",
        "%",
    ];

    const studentColumns = [
        "No",
        "NIS",
        "Nama Siswa",
        "Kelas",
        "H",
        "T",
        "I",
        "S",
        type === "mapel" ? "B" : "A",
        "Total",
        "%",
    ];

    return (
        <div className="official-page">
            <style>{`
        .official-page {
          min-height: 100vh;
          background: #edf2f7;
          padding: 24px 12px;
          color: #111827;
          font-family: Verdana, Helvetica, sans-serif;
        }

        .official-toolbar {
          max-width: 900px;
          margin: 0 auto 18px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .official-toolbar button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 16px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
        }

        .official-paper {
          width: 100%;
          max-width: 794px;
          min-height: 1123px;
          margin: 0 auto;
          padding: 38px 36px;
          background: white;
          box-shadow: 0 4px 25px rgba(15, 23, 42, .12);
        }

        .official-letterhead {
          display: grid;
          grid-template-columns: 65px 1fr 65px;
          align-items: center;
          gap: 10px;
          padding-bottom: 12px;
          border-bottom: 3px double #111827;
          text-align: center;
        }

        .official-letterhead img {
          width: 62px;
          height: 62px;
          object-fit: contain;
        }

        .official-letterhead h2 {
          font-size: 13px;
          font-weight: 700;
          margin: 0;
        }

        .official-letterhead h1 {
          font-size: 18px;
          font-weight: 800;
          margin: 5px 0;
        }

        .official-letterhead p {
          font-size: 10px;
          margin: 0;
        }

        .official-heading {
          text-align: center;
          margin: 20px 0 18px;
        }

        .official-heading h2 {
          font-size: 15px;
          font-weight: 800;
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        .official-heading p {
          font-size: 11px;
          margin-top: 6px;
        }

        .official-metadata {
          font-size: 11px;
          line-height: 1.8;
          margin-bottom: 18px;
        }

        .official-section-title {
          font-size: 12px;
          font-weight: 700;
          margin: 18px 0 8px;
        }

        .official-table {
          width: 100%;
          table-layout: fixed;
          border-collapse: collapse;
          font-size: 8px;
        }

        .official-table th,
        .official-table td {
          border: 1px solid #374151;
          padding: 5px 3px;
          overflow-wrap: anywhere;
          vertical-align: middle;
          text-align: center;
        }

        .official-table th {
          background: #f1f5f9;
          font-weight: 700;
        }

        .official-table th:nth-child(2),
        .official-table td:nth-child(2) {
          text-align: left;
        }

        .official-students th:nth-child(3),
        .official-students td:nth-child(3) {
          text-align: left;
        }

        .official-table .empty-cell {
          text-align: center;
        }

        .official-summary {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 15px;
          padding: 10px;
          border: 1px solid #cbd5e1;
          font-size: 10px;
        }

        .official-legend {
          margin-top: 12px;
          font-size: 9px;
          line-height: 1.7;
        }

        .official-signature {
          margin-top: 30px;
          margin-left: auto;
          width: 220px;
          text-align: center;
          font-size: 11px;
          page-break-inside: avoid;
          break-inside: avoid;
        }

        .official-signature p {
          margin: 5px 0;
        }

        .official-qr {
          display: flex;
          justify-content: center;
          margin: 12px 0 6px;
        }

        .official-qr-caption {
          font-size: 8px;
          line-height: 1.5;
        }

        .official-table tr {
          break-inside: avoid;
          page-break-inside: avoid;
        }

        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm;
          }

          html, body, #root {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          .official-page {
            background: white !important;
            min-height: 0 !important;
            padding: 0 !important;
          }

          .official-toolbar {
            display: none !important;
          }

          .official-paper {
            width: 100% !important;
            max-width: none !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }

          .official-table thead {
            display: table-header-group;
          }

          .official-paper,
          .official-table-section {
            break-inside: auto;
          }

          .official-signature {
            break-inside: avoid;
          }

          .official-table th {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>

            {/* TOMBOL DI LUAR DOKUMEN */}

            <div className="official-toolbar">
                <button
                    type="button"
                    onClick={() => navigate("/pengesahan-laporan")}
                    className="border border-slate-200 bg-white text-slate-700"
                >
                    <ArrowLeft size={17} />
                    Kembali
                </button>

                <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                        <ShieldCheck size={18} />
                        Disahkan
                    </span>

                    <button
                        type="button"
                        onClick={handlePrint}
                        className="bg-blue-600 text-white"
                    >
                        <Printer size={17} />
                        Cetak / Simpan PDF
                    </button>
                </div>
            </div>

            {/* HALAMAN RESMI */}

            <article className="official-paper">
                <header className="official-letterhead">
                    <img
                        src="/yayasan.png"
                        alt="Logo Yayasan"
                    />

                    <div>
                        <h2>YAYASAN BAITUL KIROM SEPUTIH MATARAM</h2>
                        <h1>{doc.school_name}</h1>
                    </div>

                    <img
                        src="/smk-al-kirom.png"
                        alt="Logo SMK Al Kirom"
                    />
                </header>

                <div className="official-heading">
                    <h2>
                        LAPORAN ABSENSI{" "}
                        {type === "mapel"
                            ? "MATA PELAJARAN"
                            : "HARIAN"}
                    </h2>

                    <p>No. {doc.document_number}</p>
                </div>

                <div className="official-metadata">
                    <div>
                        <strong>Nama Sekolah:</strong>{" "}
                        {doc.school_name}
                    </div>

                    <div>
                        <strong>Periode:</strong>{" "}
                        {formatDate(doc.period_start)}
                        {" s.d. "}
                        {formatDate(doc.period_end)}
                    </div>

                    <div>
                        <strong>Kelas:</strong>{" "}
                        {doc.class_name}
                    </div>

                    <div>
                        <strong>Status Dokumen:</strong>{" "}
                        Disahkan
                    </div>
                </div>

                <ReportTable
                    heading="A. REKAPITULASI PER KELAS"
                    columns={classColumns}
                    data={classRecap}
                    renderRow={(kelas, index) => (
                        <tr key={kelas.class_id ?? index}>
                            <td>{index + 1}</td>
                            <td>{kelas.nama_kelas}</td>
                            <td>{numeric(kelas.totalSiswa)}</td>

                            {keys.map((key) => (
                                <td key={key}>
                                    {numeric(kelas[key])}
                                </td>
                            ))}

                            <td>{numeric(kelas.totalRecords)}</td>
                            <td>{numeric(kelas.belumTercatat)}</td>
                            <td>{numeric(kelas.percentage)}%</td>
                        </tr>
                    )}
                />

                <div className="official-students">
                    <ReportTable
                        heading="B. REKAPITULASI PER SISWA"
                        columns={studentColumns}
                        data={studentRecap}
                        renderRow={(student, index) => (
                            <tr key={student.id ?? index}>
                                <td>{index + 1}</td>
                                <td>{student.nis || "-"}</td>
                                <td>{student.nama}</td>
                                <td>{student.nama_kelas}</td>

                                {keys.map((key) => (
                                    <td key={key}>
                                        {numeric(student[key])}
                                    </td>
                                ))}

                                <td>{numeric(student.total)}</td>
                                <td>
                                    {numeric(student.percentage)}%
                                </td>
                            </tr>
                        )}
                    />
                </div>

                <div className="official-summary">
                    <span>
                        <strong>Total Siswa:</strong>{" "}
                        {numeric(summary.totalSiswa)}
                    </span>

                    <span>
                        <strong>Total Catatan:</strong>{" "}
                        {numeric(summary.totalRecords)}
                    </span>

                    <span>
                        <strong>Kehadiran:</strong>{" "}
                        {numeric(summary.percentage)}%
                    </span>
                </div>

                <div className="official-legend">
                    <p>
                        <strong>Keterangan:</strong>{" "}
                        H = Hadir, T = Terlambat,
                        I = Izin, S = Sakit,
                        {type === "mapel"
                            ? " B = Bolos."
                            : " A = Alpa."}
                    </p>

                    <p>
                        Belum tercatat tidak otomatis berarti
                        Alpa atau Bolos. Persentase dihitung
                        berdasarkan catatan absensi yang tersimpan.
                    </p>
                </div>

                {/* QR HANYA MUNCUL KARENA
            DATA SUDAH APPROVED */}

                <div className="official-signature">
                    <p>
                        Disahkan pada{" "}
                        {formatApprovalDate(doc.approved_at)}
                    </p>

                    <p>Mengetahui,</p>
                    <p>
                        <strong>Kepala Sekolah</strong>
                    </p>

                    <div className="official-qr">
                        <QRCodeSVG
                            value={doc.verification_url}
                            size={92}
                            level="M"
                            marginSize={2}
                            bgColor="#FFFFFF"
                            fgColor="#000000"
                        />
                    </div>

                    <p className="official-qr-caption">
                        Pindai untuk verifikasi dokumen
                    </p>

                    <p
                        style={{
                            marginTop: "12px",
                            fontSize: "12px",
                            fontWeight: "bold",
                            textDecoration: "underline",
                        }}
                    >
                        {doc.approved_by_name || "Nama pengesah tidak tersedia"}
                    </p>
                    <p className="official-qr-caption">
                        Pindai untuk verifikasi dokumen
                    </p>

                    <p className="official-qr-caption">
                        Pengesahan tercatat pada sistem
                    </p>
                </div>
            </article>
        </div>
    );
}
