
import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";

import {
  Camera,
  CameraOff,
  ScanFace,
  CheckCircle2,
  Clock3,
  UserRound,
  XCircle,
  Loader2,
  ShieldCheck,
  Info,
} from "lucide-react";

import { apiPost } from "../services/api";

// ========================================
// UTILITAS
// ========================================

const getBody = (response) =>
  response?.data?.success !== undefined
    ? response.data
    : response;

const getStatusLabel = (status) => {
  const labels = {
    hadir: "Hadir",
    terlambat: "Terlambat",
    izin: "Izin",
    sakit: "Sakit",
    alpa: "Alpa",
  };

  return labels[status] || status || "-";
};

const getStatusClass = (status) => {
  if (status === "hadir") {
    return "bg-green-100 text-green-700";
  }

  if (status === "terlambat") {
    return "bg-yellow-100 text-yellow-700";
  }

  return "bg-slate-100 text-slate-700";
};

// ========================================
// KOMPONEN UTAMA
// ========================================

function ScanQR() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const processingRef = useRef(false);
  const mountedRef = useRef(true);
  const cameraRequestRef = useRef(0);

  const [cameraActive, setCameraActive] =
    useState(false);

  const [cameraLoading, setCameraLoading] =
    useState(false);

  const [processing, setProcessing] =
    useState(false);

  const [lastAttendance, setLastAttendance] =
    useState(null);

  const [cameraError, setCameraError] =
    useState("");

  // ========================================
  // HENTIKAN KAMERA
  // ========================================

  const stopCamera = () => {
    cameraRequestRef.current += 1;

    const stream = streamRef.current;

    if (stream) {
      stream.getTracks().forEach((track) => {
        track.stop();
      });

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (mountedRef.current) {
      setCameraActive(false);
      setCameraLoading(false);
    }
  };

  // ========================================
  // AKTIFKAN KAMERA
  // ========================================

  const startCamera = async () => {
    if (
      cameraLoading ||
      cameraActive ||
      streamRef.current
    ) {
      return;
    }

    const requestId =
      ++cameraRequestRef.current;

    try {
      setCameraLoading(true);
      setCameraError("");

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Browser tidak mendukung akses kamera. Gunakan localhost atau HTTPS."
        );
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });

      if (
        !mountedRef.current ||
        requestId !== cameraRequestRef.current
      ) {
        stream.getTracks().forEach((track) =>
          track.stop()
        );
        return;
      }

      streamRef.current = stream;
      setCameraActive(true);
    } catch (error) {
      console.error("Camera error:", error);

      if (
        mountedRef.current &&
        requestId === cameraRequestRef.current
      ) {
        const message =
          error.name === "NotAllowedError"
            ? "Izin kamera ditolak. Izinkan akses kamera melalui pengaturan browser."
            : error.name === "NotFoundError"
              ? "Kamera tidak ditemukan pada perangkat."
              : error.message ||
              "Kamera tidak dapat diaktifkan.";

        setCameraError(message);

        Swal.fire({
          icon: "error",
          title: "Kamera Tidak Dapat Dibuka",
          text: message,
        });
      }
    } finally {
      if (
        mountedRef.current &&
        requestId === cameraRequestRef.current
      ) {
        setCameraLoading(false);
      }
    }
  };

  // ========================================
  // HUBUNGKAN STREAM KE VIDEO
  // ========================================

  useEffect(() => {
    if (!cameraActive || !videoRef.current) {
      return;
    }

    const video = videoRef.current;

    video.srcObject = streamRef.current;

    const playVideo = async () => {
      try {
        await video.play();
      } catch (error) {
        console.error("Video play error:", error);
      }
    };

    playVideo();
  }, [cameraActive]);

  // ========================================
  // TANGKAP SATU FRAME WAJAH
  // ========================================

  const captureFace = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) {
      throw new Error("Kamera belum siap.");
    }

    if (
      video.readyState < 2 ||
      !video.videoWidth ||
      !video.videoHeight
    ) {
      throw new Error(
        "Video belum siap. Silakan coba kembali."
      );
    }

    const maxWidth = 960;
    const ratio = Math.min(
      1,
      maxWidth / video.videoWidth
    );

    canvas.width = Math.round(
      video.videoWidth * ratio
    );

    canvas.height = Math.round(
      video.videoHeight * ratio
    );

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error(
        "Gagal mengambil gambar dari kamera."
      );
    }

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return canvas.toDataURL("image/jpeg", 0.85);
  };

  // ========================================
  // PROSES ABSENSI WAJAH
  // ========================================

  const handleFaceAttendance = async () => {
    if (
      processingRef.current ||
      !cameraActive
    ) {
      return;
    }

    processingRef.current = true;
    setProcessing(true);

    try {
      // 1. Ambil gambar dari kamera.
      const image = captureFace();

      // 2. Kirim gambar ke backend.
      // Backend harus melakukan:
      // - deteksi wajah
      // - verifikasi keaslian/liveness
      // - pengenalan identitas siswa
      // - validasi duplikasi absensi
      // - penyimpanan absensi ke MySQL
      const response = await apiPost(
        "/face/attendance",
        { image }
      );

      const body = getBody(response);

      if (!body?.success || !body?.data) {
        throw new Error(
          body?.message ||
          "Wajah gagal diverifikasi."
        );
      }

      const { student, attendance } = body.data;

      if (!student?.id || !attendance?.status) {
        throw new Error(
          "Respons absensi dari server tidak lengkap."
        );
      }

      if (!mountedRef.current) return;

      // 3. Simpan hasil terbaru di tampilan.
      setLastAttendance({
        id: student.id,
        nama: student.nama,
        nis: student.nis,
        nama_kelas: student.nama_kelas,
        tanggal: attendance.tanggal,
        jam: attendance.jam,
        status: attendance.status,
      });

      // 4. Tampilkan notifikasi.
      await Swal.fire({
        icon: "success",
        title: "Absensi Berhasil",
        text: `${student.nama} — ${getStatusLabel(
          attendance.status
        )}`,
        timer: 2200,
        showConfirmButton: false,
      });

      // Kamera tetap aktif untuk absensi
      // siswa berikutnya.
    } catch (error) {
      console.error(
        "Face attendance error:",
        error
      );

      if (mountedRef.current) {
        await Swal.fire({
          icon: "error",
          title: "Verifikasi Wajah Gagal",
          text:
            error.message ||
            "Wajah tidak dapat diverifikasi.",
        });
      }
    } finally {
      processingRef.current = false;

      if (mountedRef.current) {
        setProcessing(false);
      }
    }
  };

  // ========================================
  // CLEANUP SAAT HALAMAN DITUTUP
  // ========================================

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      cameraRequestRef.current += 1;

      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => track.stop());

        streamRef.current = null;
      }
    };
  }, []);

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Absensi Wajah
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Pencatatan kehadiran siswa menggunakan
          teknologi Face Recognition.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* ====================================
            PANEL KAMERA
        ==================================== */}

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3">
              <ScanFace
                size={22}
                className="text-blue-600"
              />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                Scanner Wajah
              </h2>

              <p className="text-sm text-gray-500">
                Arahkan wajah ke kamera
              </p>
            </div>
          </div>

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

                {/* Bingkai visual kamera.
                    Ini bukan hasil deteksi wajah. */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="h-[70%] w-[48%] rounded-[45%] border-2 border-dashed border-blue-400/80" />
                </div>

                <div className="absolute bottom-4 left-4 right-4 rounded-lg bg-black/60 px-3 py-2 text-center text-xs font-medium text-white">
                  Posisikan wajah di tengah kamera
                </div>
              </>
            ) : (
              <div className="px-5 text-center">
                <CameraOff
                  size={44}
                  className="mx-auto mb-3 text-slate-400"
                />

                <p className="font-medium text-white">
                  Kamera belum aktif
                </p>

                <p className="mt-2 text-sm text-slate-400">
                  Klik Mulai Kamera untuk mengaktifkan
                  pemindaian wajah.
                </p>
              </div>
            )}

            {processing && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/65 text-white">
                <Loader2
                  size={38}
                  className="animate-spin"
                />

                <p className="mt-3 text-sm font-semibold">
                  Memverifikasi wajah...
                </p>
              </div>
            )}
          </div>

          {/* CANVAS HANYA UNTUK CAPTURE */}
          <canvas
            ref={canvasRef}
            className="hidden"
          />

          {/* STATUS KAMERA */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span
              className={`h-2.5 w-2.5 rounded-full ${cameraActive
                  ? "bg-green-500"
                  : "bg-slate-300"
                }`}
            />

            <span className="text-gray-600">
              {cameraActive
                ? "Kamera Aktif"
                : "Kamera Tidak Aktif"}
            </span>
          </div>

          {cameraError && (
            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {cameraError}
            </div>
          )}

          {/* TOMBOL KAMERA */}
          <div className="mt-5 space-y-3">

            {!cameraActive ? (
              <button
                type="button"
                onClick={startCamera}
                disabled={cameraLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {cameraLoading ? (
                  <Loader2
                    size={19}
                    className="animate-spin"
                  />
                ) : (
                  <Camera size={19} />
                )}

                {cameraLoading
                  ? "Mengaktifkan Kamera..."
                  : "Mulai Kamera"}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleFaceAttendance}
                  disabled={processing}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {processing ? (
                    <Loader2
                      size={19}
                      className="animate-spin"
                    />
                  ) : (
                    <ScanFace size={19} />
                  )}

                  {processing
                    ? "Memverifikasi..."
                    : "Verifikasi dan Catat Kehadiran"}
                </button>

                <button
                  type="button"
                  onClick={stopCamera}
                  disabled={processing}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  <XCircle size={19} />
                  Hentikan Kamera
                </button>
              </>
            )}
          </div>

          <div className="mt-5 flex gap-3 rounded-xl bg-blue-50 p-4">
            <Info
              size={20}
              className="shrink-0 text-blue-600"
            />

            <p className="text-xs leading-5 text-blue-700">
              Pastikan wajah terlihat jelas dan
              pencahayaan cukup. Absensi hanya dapat
              diproses untuk siswa yang wajahnya
              sudah terdaftar dan berhasil diverifikasi.
            </p>
          </div>
        </div>

        {/* ====================================
            PANEL INFORMASI ABSENSI
        ==================================== */}

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <h2 className="mb-5 font-semibold text-gray-900">
            Informasi Absensi
          </h2>

          {!lastAttendance ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                  <UserRound
                    size={30}
                    className="text-gray-400"
                  />
                </div>

                <p className="font-medium text-gray-700">
                  Belum ada data
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Silakan lakukan verifikasi wajah.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">

              {/* STATUS BERHASIL */}
              <div className="flex items-center gap-3 rounded-xl bg-green-50 p-4">
                <CheckCircle2
                  size={28}
                  className="text-green-600"
                />

                <div>
                  <p className="font-semibold text-green-700">
                    Absensi Berhasil
                  </p>

                  <p className="text-sm text-green-600">
                    Kehadiran berhasil dicatat.
                  </p>
                </div>
              </div>

              {/* DATA SISWA */}
              <div className="rounded-xl border border-gray-200 p-4">

                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                    <UserRound
                      size={22}
                      className="text-blue-600"
                    />
                  </div>

                  <div>
                    <p className="font-semibold text-gray-900">
                      {lastAttendance.nama}
                    </p>

                    <p className="text-sm text-gray-500">
                      {lastAttendance.nis}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-sm">

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">
                      Kelas
                    </span>

                    <span className="text-right font-medium text-gray-900">
                      {lastAttendance.nama_kelas}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">
                      Tanggal
                    </span>

                    <span className="font-medium text-gray-900">
                      {lastAttendance.tanggal}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">
                      Jam
                    </span>

                    <span className="flex items-center gap-1 font-medium text-gray-900">
                      <Clock3 size={15} />
                      {lastAttendance.jam}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">
                      Status
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                        lastAttendance.status
                      )}`}
                    >
                      {getStatusLabel(
                        lastAttendance.status
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <ShieldCheck
                  size={17}
                  className="text-green-600"
                />
                Hasil verifikasi diterima dari server.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ScanQR;
