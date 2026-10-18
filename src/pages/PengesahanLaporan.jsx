
import { useCallback, useEffect, useState } from "react";
import {
    CheckCircle2,
    Clock3,
    Eye,
    FileText,
    RefreshCw,
    ShieldCheck,
    XCircle,
    X,
    ExternalLink,
    AlertTriangle,
    Printer,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { apiGet, apiPost } from "../services/api";

// ========================================
// HELPER
// ========================================

const getBody = (response) =>
    response?.data?.success !== undefined
        ? response.data
        : response;

const getErrorMessage = (error) =>
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan.";

const getUser = () => {
    try {
        return JSON.parse(
            localStorage.getItem("currentUser") || "null"
        );
    } catch {
        return null;
    }
};

const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
    }).format(date);
};

const formatDateTime = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
    }).format(date) + " WIB";
};

const number = (value) =>
    Number(value || 0).toLocaleString("id-ID");

const statusLabels = {
    pending: "Menunggu Pengesahan",
    approved: "Disahkan",
    rejected: "Ditolak",
    revoked: "Dicabut",
};

const statusColors = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
    revoked: "bg-slate-100 text-slate-600",
};

const getStatusKeys = (type) => [
    "hadir",
    "terlambat",
    "izin",
    "sakit",
    type === "mapel" ? "bolos" : "alpa",
];

// ========================================
// KOMPONEN KECIL
// ========================================

function StatusBadge({ status }) {
    return (
        <span
            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusColors[status] ||
                "bg-slate-100 text-slate-600"
                }`}
        >
            {statusLabels[status] || status}
        </span>
    );
}

function StatCard({ title, value, icon: Icon, color }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">
                    {title}
                </span>
                <Icon className={color} size={22} />
            </div>

            <p className={`mt-3 text-3xl font-bold ${color}`}>
                {number(value)}
            </p>
        </div>
    );
}

function SummaryBox({ label, value }) {
    return (
        <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">
                {label}
            </p>
            <p className="mt-1 text-lg font-bold text-slate-800">
                {number(value)}
            </p>
        </div>
    );
}

// ========================================
// HALAMAN PENGESAHAN
// ========================================

export default function PengesahanLaporan() {
    const currentUser = getUser();
    const isPrincipal =
        currentUser?.role === "kepala_sekolah";

    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    const [filterStatus, setFilterStatus] =
        useState("semua");

    const [selectedDocument, setSelectedDocument] =
        useState(null);

    const [detailLoading, setDetailLoading] =
        useState(false);

    const [processing, setProcessing] =
        useState(false);

    const [previewReviewed, setPreviewReviewed] =
        useState(false);

    // ========================================
    // AMBIL DAFTAR DOKUMEN
    // ========================================

    const loadDocuments = useCallback(async () => {
        try {
            setLoading(true);

            const response = await apiGet("/documents");
            const body = getBody(response);

            if (
                !body?.success ||
                !Array.isArray(body?.data)
            ) {
                throw new Error(
                    body?.message || "Data dokumen tidak valid."
                );
            }

            setDocuments(body.data);
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Gagal Memuat Dokumen",
                text: getErrorMessage(error),
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDocuments();
    }, [loadDocuments]);

    // ========================================
    // BUKA PREVIEW DOKUMEN
    // ========================================

    const openPreview = async (doc) => {
        try {
            setDetailLoading(true);
            setPreviewReviewed(false);
            setSelectedDocument(null);

            const response = await apiGet(
                `/documents/${doc.id}`
            );

            const body = getBody(response);

            if (
                !body?.success ||
                !body?.data?.snapshot?.report ||
                body?.data?.integrity_valid !== true
            ) {
                throw new Error(
                    body?.message ||
                    "Snapshot laporan tidak tersedia."
                );
            }

            setSelectedDocument(body.data);
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Gagal Membuka Laporan",
                text: getErrorMessage(error),
            });
        } finally {
            setDetailLoading(false);
        }
    };

    const closePreview = () => {
        if (processing) return;

        setSelectedDocument(null);
        setPreviewReviewed(false);
    };

    // ========================================
    // SETUJUI LAPORAN
    // ========================================

    const approveDocument = async () => {
        if (!isPrincipal || !selectedDocument) return;

        if (
            selectedDocument.status !== "pending" ||
            !previewReviewed
        ) {
            return;
        }

        const result = await Swal.fire({
            icon: "question",
            title: "Sahkan Laporan?",
            html: `
        <p>
          Anda akan mengesahkan laporan
          <strong>${selectedDocument.document_number}</strong>.
        </p>
        <p style="margin-top:8px">
          Pastikan seluruh isi laporan telah diperiksa.
        </p>
      `,
            showCancelButton: true,
            confirmButtonText: "Ya, Sahkan",
            cancelButtonText: "Batal",
            confirmButtonColor: "#059669",
        });

        if (!result.isConfirmed) return;

        try {
            setProcessing(true);

            const response = await apiPost(
                `/documents/${selectedDocument.id}/approve`,
                {}
            );

            const body = getBody(response);

            if (!body?.success) {
                throw new Error(
                    body?.message || "Pengesahan gagal."
                );
            }

            setSelectedDocument(null);
            setPreviewReviewed(false);

            await loadDocuments();

            await Swal.fire({
                icon: "success",
                title: "Laporan Disahkan",
                text:
                    "Laporan berhasil disetujui. " +
                    "Status verifikasi dokumen sekarang aktif.",
            });
        } catch (error) {
            await Swal.fire({
                icon: "error",
                title: "Gagal Mengesahkan",
                text: getErrorMessage(error),
            });
        } finally {
            setProcessing(false);
        }
    };

    // ========================================
    // TOLAK LAPORAN
    // ========================================

    const rejectDocument = async () => {
        if (!isPrincipal || !selectedDocument) return;

        if (selectedDocument.status !== "pending") {
            return;
        }

        const result = await Swal.fire({
            icon: "warning",
            title: "Tolak Laporan?",
            input: "textarea",
            inputLabel: "Alasan Penolakan",
            inputPlaceholder:
                "Tuliskan bagian laporan yang perlu diperbaiki...",
            inputAttributes: {
                maxlength: "1000",
            },
            showCancelButton: true,
            confirmButtonText: "Tolak Laporan",
            cancelButtonText: "Batal",
            confirmButtonColor: "#dc2626",
            inputValidator: (value) => {
                if (!value?.trim()) {
                    return "Alasan penolakan wajib diisi.";
                }

                return undefined;
            },
        });

        if (!result.isConfirmed) return;

        try {
            setProcessing(true);

            const response = await apiPost(
                `/documents/${selectedDocument.id}/reject`,
                {
                    note: result.value.trim(),
                }
            );

            const body = getBody(response);

            if (!body?.success) {
                throw new Error(
                    body?.message || "Penolakan gagal."
                );
            }

            setSelectedDocument(null);
            setPreviewReviewed(false);

            await loadDocuments();

            await Swal.fire({
                icon: "success",
                title: "Laporan Ditolak",
                text:
                    "Alasan penolakan telah disimpan.",
            });
        } catch (error) {
            await Swal.fire({
                icon: "error",
                title: "Gagal Menolak",
                text: getErrorMessage(error),
            });
        } finally {
            setProcessing(false);
        }
    };

    // ========================================
    // DATA TAMPILAN
    // ========================================

    const filteredDocuments = documents.filter(
        (doc) =>
            filterStatus === "semua" ||
            doc.status === filterStatus
    );

    const totalPending = documents.filter(
        (doc) => doc.status === "pending"
    ).length;

    const totalApproved = documents.filter(
        (doc) => doc.status === "approved"
    ).length;

    const snapshot = selectedDocument?.snapshot;
    const report = snapshot?.report;

    const reportType =
        selectedDocument?.document_type || "harian";

    const statusKeys = getStatusKeys(reportType);

    const studentRecap = Array.isArray(
        report?.studentRecap
    )
        ? report.studentRecap
        : [];

    const classRecap = Array.isArray(
        report?.classRecap
    )
        ? report.classRecap
        : [];

    const summary = report?.summary || {};

    // ========================================
    // RENDER
    // ========================================

    return (
        <div className="space-y-6">

            {/* HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800">
                        Pengesahan Laporan
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        {isPrincipal
                            ? "Periksa dan sahkan laporan absensi yang diajukan Admin."
                            : "Pantau pengajuan dan status pengesahan laporan absensi."}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={loadDocuments}
                    disabled={loading || detailLoading}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* STATISTIK */}

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    title="Total Pengajuan"
                    value={documents.length}
                    icon={FileText}
                    color="text-blue-600"
                />

                <StatCard
                    title="Menunggu Persetujuan"
                    value={totalPending}
                    icon={Clock3}
                    color="text-amber-600"
                />

                <StatCard
                    title="Sudah Disahkan"
                    value={totalApproved}
                    icon={ShieldCheck}
                    color="text-emerald-600"
                />
            </div>

            {/* FILTER */}

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <span className="text-sm font-semibold text-slate-700">
                    Status Dokumen:
                </span>

                <select
                    value={filterStatus}
                    onChange={(event) =>
                        setFilterStatus(event.target.value)
                    }
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                    <option value="semua">Semua Status</option>
                    <option value="pending">
                        Menunggu Pengesahan
                    </option>
                    <option value="approved">Disahkan</option>
                    <option value="rejected">Ditolak</option>
                    <option value="revoked">Dicabut</option>
                </select>
            </div>

            {/* DAFTAR LAPORAN */}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                    <h2 className="font-bold text-slate-800">
                        Daftar Pengajuan Laporan
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Menampilkan {filteredDocuments.length} dari{" "}
                        {documents.length} dokumen.
                    </p>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-sm text-slate-500">
                        Sedang memuat data...
                    </div>
                ) : filteredDocuments.length === 0 ? (
                    <div className="p-12 text-center">
                        <FileText
                            size={42}
                            className="mx-auto text-slate-300"
                        />

                        <p className="mt-4 font-semibold text-slate-700">
                            Belum Ada Dokumen
                        </p>

                        <p className="mt-2 text-sm text-slate-500">
                            {isPrincipal
                                ? "Belum ada laporan yang diajukan Admin."
                                : "Belum ada pengajuan laporan absensi."}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {filteredDocuments.map((doc) => (
                            <div
                                key={doc.id}
                                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                            >
                                <div className="flex min-w-0 items-start gap-4">
                                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                        <FileText size={23} />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="break-all font-bold text-slate-800">
                                            {doc.document_number}
                                        </p>

                                        <p className="mt-2 text-sm text-slate-600">
                                            {doc.document_type === "mapel"
                                                ? "Laporan Absensi Mata Pelajaran"
                                                : "Laporan Absensi Harian"}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Kelas: {doc.class_name}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Periode: {formatDate(doc.period_start)}
                                            {" — "}
                                            {formatDate(doc.period_end)}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            Diajukan: {formatDateTime(doc.created_at)}
                                        </p>

                                        {doc.review_note && (
                                            <p className="mt-2 text-xs font-medium text-red-600">
                                                Catatan: {doc.review_note}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex shrink-0 flex-wrap items-center gap-3">
                                    <StatusBadge status={doc.status} />

                                    <button
                                        type="button"
                                        onClick={() => openPreview(doc)}
                                        disabled={detailLoading}
                                        className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                                    >
                                        <Eye size={17} />
                                        Periksa Laporan
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ====================================
          MODAL PREVIEW LAPORAN
      ==================================== */}

            {selectedDocument && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-5"
                    role="presentation"
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="preview-title"
                        className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        {/* HEADER MODAL */}

                        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-7">
                            <div>
                                <h2
                                    id="preview-title"
                                    className="text-xl font-extrabold text-slate-800"
                                >
                                    Pemeriksaan Laporan Absensi
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    {selectedDocument.document_number}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closePreview}
                                disabled={processing}
                                aria-label="Tutup pratinjau"
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        {/* BODY MODAL */}

                        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">

                            {/* IDENTITAS LAPORAN */}

                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h3 className="font-bold text-slate-800">
                                            {selectedDocument.school_name}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-600">
                                            {reportType === "mapel"
                                                ? "Laporan Absensi Mata Pelajaran"
                                                : "Laporan Absensi Harian"}
                                        </p>
                                    </div>

                                    <StatusBadge
                                        status={selectedDocument.status}
                                    />
                                </div>

                                <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Kelas
                                        </p>
                                        <p className="font-semibold text-slate-800">
                                            {selectedDocument.class_name}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Periode Laporan
                                        </p>
                                        <p className="font-semibold text-slate-800">
                                            {formatDate(selectedDocument.period_start)}
                                            {" s.d. "}
                                            {formatDate(selectedDocument.period_end)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Waktu Pengajuan
                                        </p>
                                        <p className="font-semibold text-slate-800">
                                            {formatDateTime(selectedDocument.created_at)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Integritas Snapshot
                                        </p>
                                        <p className="flex items-center gap-2 font-semibold text-emerald-700">
                                            <CheckCircle2 size={16} />
                                            Sesuai Hash Tersimpan
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* STATISTIK */}

                            <h3 className="mt-7 text-lg font-bold text-slate-800">
                                Ringkasan Kehadiran
                            </h3>

                            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                                <SummaryBox
                                    label="Total Siswa"
                                    value={summary.totalSiswa}
                                />

                                <SummaryBox
                                    label="Total Catatan"
                                    value={summary.totalRecords}
                                />

                                <SummaryBox
                                    label="Belum Tercatat"
                                    value={summary.belumTercatat}
                                />

                                <SummaryBox
                                    label="Persentase Kehadiran"
                                    value={summary.percentage}
                                />
                            </div>

                            <p className="mt-2 text-xs text-slate-400">
                                Persentase kehadiran ditampilkan sesuai
                                perhitungan laporan AKSARA.
                            </p>

                            {/* REKAP PER KELAS */}

                            <h3 className="mt-8 text-lg font-bold text-slate-800">
                                Rekapitulasi Per Kelas
                            </h3>

                            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                                <table className="w-full min-w-[850px] border-collapse text-left text-xs">
                                    <thead className="bg-slate-100 text-slate-700">
                                        <tr>
                                            <th className="px-3 py-3">No</th>
                                            <th className="px-3 py-3">Kelas</th>
                                            <th className="px-3 py-3">Siswa</th>

                                            {statusKeys.map((key) => (
                                                <th key={key} className="px-3 py-3">
                                                    {key.toUpperCase()}
                                                </th>
                                            ))}

                                            <th className="px-3 py-3">Catatan</th>
                                            <th className="px-3 py-3">Belum</th>
                                            <th className="px-3 py-3">%</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {classRecap.map((kelas, index) => (
                                            <tr key={kelas.class_id || index}>
                                                <td className="px-3 py-3">
                                                    {index + 1}
                                                </td>
                                                <td className="px-3 py-3 font-semibold">
                                                    {kelas.nama_kelas}
                                                </td>
                                                <td className="px-3 py-3">
                                                    {number(kelas.totalSiswa)}
                                                </td>

                                                {statusKeys.map((key) => (
                                                    <td key={key} className="px-3 py-3">
                                                        {number(kelas[key])}
                                                    </td>
                                                ))}

                                                <td className="px-3 py-3">
                                                    {number(kelas.totalRecords)}
                                                </td>
                                                <td className="px-3 py-3">
                                                    {number(kelas.belumTercatat)}
                                                </td>
                                                <td className="px-3 py-3">
                                                    {number(kelas.percentage)}%
                                                </td>
                                            </tr>
                                        ))}

                                        {classRecap.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={11}
                                                    className="px-3 py-8 text-center text-slate-500"
                                                >
                                                    Tidak ada rekap kelas.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* REKAP PER SISWA */}

                            <h3 className="mt-8 text-lg font-bold text-slate-800">
                                Rincian Kehadiran Siswa
                            </h3>

                            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                                <table className="w-full min-w-[900px] border-collapse text-left text-xs">
                                    <thead className="bg-slate-100 text-slate-700">
                                        <tr>
                                            <th className="px-3 py-3">No</th>
                                            <th className="px-3 py-3">NIS</th>
                                            <th className="px-3 py-3">Nama Siswa</th>
                                            <th className="px-3 py-3">Kelas</th>

                                            {statusKeys.map((key) => (
                                                <th key={key} className="px-3 py-3">
                                                    {key.toUpperCase()}
                                                </th>
                                            ))}

                                            <th className="px-3 py-3">Total</th>
                                            <th className="px-3 py-3">%</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {studentRecap.map((siswa, index) => (
                                            <tr key={siswa.id || index}>
                                                <td className="px-3 py-3">
                                                    {index + 1}
                                                </td>

                                                <td className="px-3 py-3">
                                                    {siswa.nis || "-"}
                                                </td>

                                                <td className="px-3 py-3 font-medium">
                                                    {siswa.nama}
                                                </td>

                                                <td className="px-3 py-3">
                                                    {siswa.nama_kelas}
                                                </td>

                                                {statusKeys.map((key) => (
                                                    <td key={key} className="px-3 py-3">
                                                        {number(siswa[key])}
                                                    </td>
                                                ))}

                                                <td className="px-3 py-3">
                                                    {number(siswa.total)}
                                                </td>

                                                <td className="px-3 py-3">
                                                    {number(siswa.percentage)}%
                                                </td>
                                            </tr>
                                        ))}

                                        {studentRecap.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={11}
                                                    className="px-3 py-8 text-center text-slate-500"
                                                >
                                                    Tidak ada data siswa.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* CATATAN PENOLAKAN */}

                            {selectedDocument.review_note && (
                                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
                                    <p className="font-bold text-red-700">
                                        Catatan Pemeriksaan
                                    </p>

                                    <p className="mt-2 text-sm text-red-600">
                                        {selectedDocument.review_note}
                                    </p>
                                </div>
                            )}

                            {/* LINK VERIFIKASI */}

                            {selectedDocument.status === "approved" &&
                                selectedDocument.verification_url && (
                                    <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                                        <h4 className="font-bold text-emerald-800">
                                            Dokumen Telah Disahkan
                                        </h4>

                                        <p className="mt-2 text-sm text-emerald-700">
                                            Status pengesahan dapat diperiksa
                                            melalui halaman verifikasi publik.
                                        </p>

                                        <a
                                            href={
                                                selectedDocument.verification_url
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                                        >
                                            <ExternalLink size={17} />
                                            Buka Verifikasi
                                        </a>
                                    </div>
                                )}

                            {/* KONFIRMASI PEMERIKSAAN */}

                            {isPrincipal &&
                                selectedDocument.status === "pending" && (
                                    <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5">
                                        <div className="flex items-start gap-3">
                                            <AlertTriangle
                                                size={21}
                                                className="shrink-0 text-amber-600"
                                            />

                                            <div>
                                                <h4 className="font-bold text-amber-900">
                                                    Pemeriksaan Kepala Sekolah
                                                </h4>

                                                <p className="mt-2 text-sm leading-6 text-amber-800">
                                                    Pastikan identitas laporan,
                                                    periode, data per kelas,
                                                    serta rincian kehadiran siswa
                                                    sudah diperiksa sebelum pengesahan.
                                                </p>
                                            </div>
                                        </div>

                                        <label className="mt-5 flex cursor-pointer items-start gap-3">
                                            <input
                                                type="checkbox"
                                                checked={previewReviewed}
                                                onChange={(event) =>
                                                    setPreviewReviewed(
                                                        event.target.checked
                                                    )
                                                }
                                                className="mt-1 h-4 w-4 accent-blue-600"
                                            />

                                            <span className="text-sm font-semibold text-slate-800">
                                                Saya telah memeriksa isi laporan
                                                dan menyatakan data yang diajukan
                                                sudah sesuai untuk disahkan.
                                            </span>
                                        </label>
                                    </div>
                                )}

                        </div>

                        {/* FOOTER MODAL */}

                        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:px-7">
                            <button
                                type="button"
                                onClick={closePreview}
                                disabled={processing}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Tutup
                            </button>

                            {selectedDocument.status === "approved" &&
                                selectedDocument.integrity_valid === true && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            navigate(
                                                `/dokumen-disahkan/${selectedDocument.id}`
                                            );
                                        }}
                                        className="
        inline-flex items-center gap-2
        rounded-xl bg-blue-600
        px-5 py-3 text-sm font-bold text-white
        transition hover:bg-blue-700
      "
                                    >
                                        <Printer size={18} />
                                        Cetak Dokumen Disahkan
                                    </button>
                                )}

                            {isPrincipal &&
                                selectedDocument.status === "pending" && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={rejectDocument}
                                            disabled={processing}
                                            className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-5 py-3 text-sm font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                                        >
                                            <XCircle size={18} />
                                            Tolak
                                        </button>

                                        <button
                                            type="button"
                                            onClick={approveDocument}
                                            disabled={
                                                processing || !previewReviewed
                                            }
                                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <CheckCircle2 size={18} />
                                            {processing
                                                ? "Memproses..."
                                                : "Setujui & Sahkan"}
                                        </button>
                                    </>
                                )}
                        </div>

                    </section>
                </div>
            )}

            {detailLoading && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/40">
                    <div className="rounded-2xl bg-white px-8 py-6 shadow-xl">
                        <RefreshCw
                            className="mx-auto animate-spin text-blue-600"
                            size={27}
                        />
                        <p className="mt-3 text-sm text-slate-600">
                            Membuka laporan...
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
