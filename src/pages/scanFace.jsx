import { useEffect, useRef, useState } from "react";
import {
  ScanFace,
  CheckCircle,
  Clock,
  Camera,
  AlertCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import { apiPost } from "../services/api";
function ScanFacePage() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const processingRef = useRef(false);
  const cooldownRef = useRef(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [history, setHistory] = useState([]);
  const [scanMessage, setScanMessage] = useState("");
  const [scanStatus, setScanStatus] = useState("");
  // START CAMERA
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (error) {
      console.error("Camera error:", error);
      setCameraActive(false);
      setScanStatus("error");
      setScanMessage(
        "Kamera gagal diakses. Periksa izin kamera pada browser."
      );
      Swal.fire({
        icon: "error",
        title: "Kamera Gagal",
        text: "Pastikan izin kamera aktif dan kamera tidak digunakan aplikasi lain.",
      });
    }
  };
  // STOP CAMERA
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };
  // CAPTURE IMAGE
  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0) {
      return null;
    }
    canvas.width = 720;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    const size = Math.min(video.videoWidth, video.videoHeight);
    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;
    ctx.drawImage(
      video,
      sx,
      sy,
      size,
      size,
      0,
      0,
      720,
      720
    );
    return canvas.toDataURL("image/jpeg", 0.9);
  };
  // RESET STATUS
  const resetScanStatus = () => {
    setStudent(null);
    setAttendance(null);
    setScanMessage("");
    setScanStatus("");
  };
  // SET COOLDOWN
  const activateCooldown = (duration = 4000) => {
    cooldownRef.current = true;
    setCooldown(true);
    setTimeout(() => {
      cooldownRef.current = false;
      setCooldown(false);
    }, duration);
  };
  // FACE ATTENDANCE
  const verifyFace = async () => {
    if (
      processingRef.current ||
      cooldownRef.current ||
      !cameraActive
    ) {
      return;
    }
    const image = captureImage();
    if (!image) return;
    processingRef.current = true;
    setProcessing(true);
    try {
      const response = await apiPost("/face/attendance", {
        image,
      });
      console.log("FACE RESPONSE:", response);
      if (!response.success) {
        throw new Error(
          response.message || "Absensi wajah gagal."
        );
      }
      const data = response.data;
      const studentData = data.student;
      const attendanceData = data.attendance;
      setStudent(studentData);
      setAttendance(attendanceData);
      setScanStatus("success");
      setScanMessage(
        `Absensi berhasil! ${studentData.nama} berhasil dikenali.`
      );
      // RIWAYAT ABSENSI
      setHistory((prev) => [
        {
          ...data,
          status: attendanceData.status,
          waktu: new Date().toLocaleTimeString("id-ID"),
        },
        ...prev.slice(0, 4),
      ]);
      // COOLDOWN BERHASIL
      activateCooldown(5000);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Absensi Berhasil",
        text: studentData.nama,
        timer: 3000,
        showConfirmButton: false,
      });
      setTimeout(() => {
        resetScanStatus();
      }, 5000);
    } catch (error) {
      console.error("FACE ERROR:", error);
      const message =
        error.response?.data?.message ||
        error.message ||
        "Terjadi kesalahan saat melakukan absensi.";
      setStudent(null);
      setAttendance(null);
      setScanStatus("error");
      setScanMessage(message);
      // COOLDOWN GAGAL AGAR TIDAK SPAM
      activateCooldown(3000);
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  };
  // INIT CAMERA
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);
  // AUTO SCAN
  useEffect(() => {
    if (!cameraActive) return;
    const timer = setInterval(() => {
      verifyFace();
    }, 2000);
    return () => clearInterval(timer);
  }, [cameraActive]);
  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Absensi Wajah
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Hadapkan wajah ke kamera. Sistem melakukan absensi otomatis.
        </p>
      </div>
      {/* MAIN CONTENT */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* CAMERA */}
        <div className="overflow-hidden rounded-2xl bg-black lg:col-span-2">
          <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />
            {/* CAMERA STATUS */}
            <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-3 py-2 text-xs font-medium text-white backdrop-blur-md">
              <span
                className={`h-2 w-2 rounded-full ${
                  cameraActive
                    ? "animate-pulse bg-green-400"
                    : "bg-red-500"
                }`}
              />
              {cameraActive
                ? "Kamera Aktif"
                : "Menghubungkan Kamera"}
            </div>
            {/* SCANNING INDICATOR */}
            {cameraActive && (
              <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-3 py-2 text-xs text-white backdrop-blur-md">
                <ScanFace
                  size={15}
                  className={
                    scanStatus === "error"
                      ? "text-red-400"
                      : "text-green-400"
                  }
                />
                {processing
                  ? "Memeriksa..."
                  : cooldown
                  ? scanStatus === "error"
                    ? "Gagal"
                    : "Berhasil"
                  : "Auto Scan"}
              </div>
            )}
            {/* FACE SCANNER */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-56 w-56 sm:h-64 sm:w-64 md:h-72 md:w-72">
                <div className="absolute -inset-3 rounded-3xl bg-green-400/10 blur-xl" />
                <span className="absolute left-0 top-0 h-10 w-10 rounded-tl-xl border-l-4 border-t-4 border-green-400" />
                <span className="absolute right-0 top-0 h-10 w-10 rounded-tr-xl border-r-4 border-t-4 border-green-400" />
                <span className="absolute bottom-0 left-0 h-10 w-10 rounded-bl-xl border-b-4 border-l-4 border-green-400" />
                <span className="absolute bottom-0 right-0 h-10 w-10 rounded-br-xl border-b-4 border-r-4 border-green-400" />
                {!cooldown && (
                  <div className="absolute inset-x-3 top-1/2 h-0.5 animate-pulse bg-green-400 shadow-[0_0_12px_3px_rgba(74,222,128,0.6)]" />
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <ScanFace
                    size={54}
                    strokeWidth={1}
                    className="text-green-400/70"
                  />
                </div>
                {student && (
                  <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-green-400/40 bg-green-950/80 px-4 py-2 text-xs font-semibold text-green-300 backdrop-blur-md">
                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-green-400" />
                    Wajah Terverifikasi
                  </div>
                )}
              </div>
            </div>
            {/* CAMERA GUIDE */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 pb-5 pt-12 text-center">
              <p className="text-sm font-semibold text-white">
                {processing
                  ? "Sedang memverifikasi wajah..."
                  : cooldown
                  ? scanStatus === "error"
                    ? "Verifikasi wajah gagal"
                    : "Absensi berhasil disimpan"
                  : "Posisikan wajah di dalam kotak"}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                {cooldown
                  ? "Sistem akan melanjutkan pemindaian otomatis"
                  : "Pastikan wajah terlihat jelas dan pencahayaan cukup"}
              </p>
            </div>
          </div>
        </div>
        {/* STATUS PANEL */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ScanFace size={24} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">
                Status
              </h2>
              <p className="text-sm text-slate-500">
                {processing
                  ? "Memeriksa wajah..."
                  : cooldown
                  ? scanStatus === "error"
                    ? "Verifikasi gagal"
                    : "Absensi tersimpan"
                  : cameraActive
                  ? "Scanning otomatis"
                  : "Kamera tidak aktif"}
              </p>
            </div>
          </div>
          {/* SCAN MESSAGE */}
          {scanMessage && (
            <div
              className={`mt-6 rounded-xl border p-4 ${
                scanStatus === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              <div className="flex items-start gap-2">
                {scanStatus === "success" ? (
                  <CheckCircle
                    size={20}
                    className="mt-0.5 shrink-0"
                  />
                ) : (
                  <AlertCircle
                    size={20}
                    className="mt-0.5 shrink-0"
                  />
                )}
                <div>
                  <p className="font-semibold">
                    {scanStatus === "success"
                      ? "Absensi Berhasil"
                      : "Absensi Gagal"}
                  </p>
                  <p className="mt-1 text-sm">
                    {scanMessage}
                  </p>
                </div>
              </div>
            </div>
          )}
          {/* STUDENT ATTENDANCE RESULT */}
          {student && (
            <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle size={18} />
                Absensi Berhasil
              </div>
              <p className="mt-3 text-lg font-bold">
                {student.nama}
              </p>
              <p className="text-sm">
                {student.nama_kelas}
              </p>
              {attendance && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <Clock size={16} />
                  <span>{attendance.status}</span>
                </div>
              )}
            </div>
          )}
          {/* EMPTY STATE */}
          {!student && !scanMessage && (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">
                <Camera size={22} />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-700">
                Menunggu Wajah Siswa
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Arahkan wajah siswa ke kotak hijau pada kamera untuk melakukan absensi.
              </p>
            </div>
          )}
          {/* SCAN HISTORY */}
          {history.length > 0 && (
            <div className="mt-6 rounded-xl border border-slate-200 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-slate-800">
                  Riwayat Scan
                </h3>
                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-500">
                  {history.length} data
                </span>
              </div>
              <div className="space-y-1">
                {history.map((item, index) => (
                  <div
                    key={`${item.student?.nama || "siswa"}-${item.waktu}-${index}`}
                    className="border-b border-slate-100 py-3 last:border-0"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-lg bg-green-50 p-2 text-green-600">
                        <CheckCircle size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {item.student?.nama || "Siswa"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.status} · {item.waktu}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export default ScanFacePage;
