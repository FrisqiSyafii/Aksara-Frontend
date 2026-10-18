
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CheckCircle,
  ClipboardCheck,
  RefreshCw,
  Save,
  Search,
  Users,
  Clock3,
} from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPost } from "../services/api";

const OPTIONS = [
  { value: "hadir", label: "Hadir" },
  { value: "terlambat", label: "Terlambat" },
  { value: "izin", label: "Izin" },
  { value: "sakit", label: "Sakit" },
  { value: "bolos", label: "Bolos" },
];

const DAYS = {
  senin: "Senin",
  selasa: "Selasa",
  rabu: "Rabu",
  kamis: "Kamis",
  jumat: "Jumat",
  sabtu: "Sabtu",
  minggu: "Minggu",
};

const BADGES = {
  hadir: "bg-emerald-50 text-emerald-600",
  terlambat: "bg-amber-50 text-amber-600",
  izin: "bg-blue-50 text-blue-600",
  sakit: "bg-purple-50 text-purple-600",
  alpa: "bg-red-50 text-red-600",
  bolos: "bg-red-50 text-red-600",
};

const getBody = (response) =>
  response?.data?.success !== undefined
    ? response.data
    : response;

const getToday = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type) =>
    parts.find((part) => part.type === type)?.value;

  return `${get("year")}-${get("month")}-${get("day")}`;
};

const getCurrentTime = () => {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
};

const getDay = (date) => {
  if (!date) return "";

  const name = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "long",
  }).format(new Date(`${date}T12:00:00Z`));

  return {
    Monday: "senin",
    Tuesday: "selasa",
    Wednesday: "rabu",
    Thursday: "kamis",
    Friday: "jumat",
    Saturday: "sabtu",
    Sunday: "minggu",
  }[name] || "";
};

const toMinutes = (time) => {
  const [hour, minute] = String(time || "00:00")
    .split(":")
    .map(Number);

  return hour * 60 + minute;
};

const createEntry = (student) => ({
  status: student.status_mapel || "",
  keterangan: student.keterangan || "",
  originalStatus: student.status_mapel || "",
  originalKeterangan: student.keterangan || "",
});

const selectClass =
  "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function AbsensiMapel() {
  const [schedules, setSchedules] = useState([]);
  const [scheduleId, setScheduleId] = useState("");
  const [tanggal, setTanggal] = useState(getToday);

  const [students, setStudents] = useState([]);
  const [entries, setEntries] = useState({});
  const [search, setSearch] = useState("");

  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [currentTime, setCurrentTime] = useState(getCurrentTime);

  const selectedSchedule = useMemo(
    () =>
      schedules.find(
        (item) => String(item.schedule_id) === String(scheduleId)
      ),
    [schedules, scheduleId]
  );

  const todaySchedules = useMemo(() => {
    const day = getDay(tanggal);

    return schedules
      .filter((item) => String(item.hari).toLowerCase() === day)
      .sort(
        (a, b) =>
          toMinutes(a.jam_mulai) - toMinutes(b.jam_mulai)
      );
  }, [schedules, tanggal]);

  const validDay =
    !!selectedSchedule &&
    String(selectedSchedule.hari).toLowerCase() === getDay(tanggal);

  const isLoading = loadingSchedules || loadingStudents;

  // ========================================
  // UPDATE JAM WIB
  // ========================================

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(getCurrentTime());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // ========================================
  // MEMILIH JADWAL SECARA OTOMATIS
  // ========================================

  const chooseSchedule = useCallback((items, date) => {
    const day = getDay(date);

    const available = items
      .filter((item) => String(item.hari).toLowerCase() === day)
      .sort(
        (a, b) =>
          toMinutes(a.jam_mulai) - toMinutes(b.jam_mulai)
      );

    if (available.length === 0) return "";

    // Jika melihat tanggal selain hari ini,
    // tampilkan jadwal pertama pada tanggal itu.
    if (date !== getToday()) {
      return String(available[0].schedule_id);
    }

    const now = toMinutes(getCurrentTime());

    // Prioritaskan jadwal yang sedang berlangsung.
    const ongoing = available.find((item) => {
      const start = toMinutes(item.jam_mulai);
      const end = toMinutes(item.jam_selesai);

      return now >= start && now < end;
    });

    if (ongoing) return String(ongoing.schedule_id);

    // Jika belum ada yang berlangsung,
    // prioritaskan jadwal terdekat berikutnya.
    const upcoming = available.find(
      (item) => toMinutes(item.jam_mulai) > now
    );

    if (upcoming) return String(upcoming.schedule_id);

    // Jika semua jadwal selesai,
    // tampilkan jadwal terakhir.
    return String(available[available.length - 1].schedule_id);
  }, []);

  // ========================================
  // GET JADWAL GURU
  // ========================================

  useEffect(() => {
    let active = true;

    const loadSchedules = async () => {
      try {
        setLoadingSchedules(true);

        const response = await apiGet(
          "/subject-attendance/schedules"
        );

        const body = getBody(response);

        if (!body?.success || !Array.isArray(body.data)) {
          throw new Error("Format jadwal dari server tidak valid.");
        }

        if (!active) return;

        setSchedules(body.data);
      } catch (error) {
        if (!active) return;

        Swal.fire({
          icon: "error",
          title: "Gagal Memuat Jadwal",
          text: error.message || "Jadwal tidak dapat diambil.",
        });
      } finally {
        if (active) setLoadingSchedules(false);
      }
    };

    loadSchedules();

    return () => {
      active = false;
    };
  }, []);

  // ========================================
  // AUTO SELECT JADWAL
  // ========================================

  useEffect(() => {
    if (loadingSchedules) return;

    const validIds = todaySchedules.map((item) =>
      String(item.schedule_id)
    );

    // Pertahankan jadwal yang dipilih guru
    // selama masih sesuai dengan tanggal.
    if (validIds.includes(String(scheduleId))) return;

    setScheduleId(chooseSchedule(schedules, tanggal));
    setSearch("");
  }, [
    schedules,
    tanggal,
    loadingSchedules,
    scheduleId,
    todaySchedules,
    chooseSchedule,
  ]);

  // ========================================
  // GET SISWA BERDASARKAN JADWAL
  // ========================================

  useEffect(() => {
    let active = true;

    setStudents([]);
    setEntries({});

    if (!scheduleId || !validDay) {
      setLoadingStudents(false);
      return;
    }

    const loadStudents = async () => {
      try {
        setLoadingStudents(true);

        const response = await apiGet(
          `/subject-attendance/schedule/${scheduleId}` +
          `?tanggal=${encodeURIComponent(tanggal)}`
        );

        const body = getBody(response);

        if (
          !body?.success ||
          !Array.isArray(body.data?.students)
        ) {
          throw new Error(
            "Format absensi mata pelajaran tidak valid."
          );
        }

        if (!active) return;

        const rows = body.data.students;
        const initial = {};

        rows.forEach((student) => {
          initial[student.student_id] = createEntry(student);
        });

        setStudents(rows);
        setEntries(initial);
      } catch (error) {
        if (!active) return;

        Swal.fire({
          icon: "error",
          title: "Gagal Memuat Siswa",
          text: error.message || "Data siswa tidak dapat diambil.",
        });
      } finally {
        if (active) setLoadingStudents(false);
      }
    };

    loadStudents();

    return () => {
      active = false;
    };
  }, [scheduleId, tanggal, validDay, refreshKey]);

  // ========================================
  // FILTER SISWA
  // ========================================

  const filteredStudents = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return students.filter((item) =>
      [item.nama_siswa, item.nis, item.qr_code].some((value) =>
        String(value ?? "").toLowerCase().includes(keyword)
      )
    );
  }, [students, search]);

  // ========================================
  // STATISTIK
  // ========================================

  const statistics = useMemo(() => {
    const statuses = students.map(
      (student) => entries[student.student_id]?.status || ""
    );

    return {
      total: students.length,
      hadir: statuses.filter((status) => status === "hadir").length,
      terlambat: statuses.filter(
        (status) => status === "terlambat"
      ).length,
      bolos: statuses.filter((status) => status === "bolos").length,
      belum: statuses.filter((status) => !status).length,
    };
  }, [students, entries]);

  // ========================================
  // UPDATE DATA FORM
  // ========================================

  const updateEntry = (studentId, field, value) => {
    setEntries((previous) => ({
      ...previous,
      [studentId]: {
        ...previous[studentId],
        [field]: value,
      },
    }));
  };

  // ========================================
  // DATA SISWA YANG BERUBAH
  // ========================================

  const changedStudents = useMemo(() => {
    return students.filter((student) => {
      const entry = entries[student.student_id];

      return (
        entry?.status &&
        (
          entry.status !== entry.originalStatus ||
          entry.keterangan !== entry.originalKeterangan
        )
      );
    });
  }, [students, entries]);

  // ========================================
  // HADIRKAN YANG BELUM DIPERIKSA
  // ========================================

  const markPresent = () => {
    setEntries((previous) => {
      const updated = { ...previous };

      students.forEach((student) => {
        const id = student.student_id;

        if (updated[id] && !updated[id].status) {
          updated[id] = {
            ...updated[id],
            status: "hadir",
          };
        }
      });

      return updated;
    });
  };

  // ========================================
  // SIMPAN ABSENSI MAPEL
  // ========================================

  const saveAttendance = async () => {
    if (
      saving ||
      loadingStudents ||
      !scheduleId ||
      !validDay
    ) {
      return;
    }

    if (!changedStudents.length) {
      Swal.fire({
        icon: "info",
        title: "Tidak Ada Perubahan",
        text: "Pilih status siswa yang ingin diperiksa.",
      });
      return;
    }

    const result = await Swal.fire({
      icon: "question",
      title: "Simpan Absensi?",
      text: `${changedStudents.length} data siswa akan disimpan.`,
      showCancelButton: true,
      confirmButtonText: "Ya, Simpan",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

    setSaving(true);

    let success = 0;
    let failed = 0;

    try {
      for (const student of changedStudents) {
        const entry = entries[student.student_id];

        try {
          await apiPost("/subject-attendance", {
            schedule_id: Number(scheduleId),
            student_id: student.student_id,
            tanggal,
            status: entry.status,
            keterangan: entry.keterangan.trim() || null,
          });

          success += 1;
        } catch (error) {
          failed += 1;
          console.error(
            `Save student ${student.student_id}:`,
            error
          );
        }
      }

      setRefreshKey((previous) => previous + 1);

      await Swal.fire({
        icon: failed === 0 ? "success" : "warning",
        title:
          failed === 0
            ? "Absensi Berhasil Disimpan"
            : "Sebagian Absensi Gagal",
        text: `${success} berhasil, ${failed} gagal.`,
      });
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // BADGE STATUS
  // ========================================

  const renderBadge = (status) => (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${BADGES[status] || "bg-slate-100 text-slate-500"
        }`}
    >
      {status
        ? status.charAt(0).toUpperCase() + status.slice(1)
        : "Belum Scan"}
    </span>
  );

  // ========================================
  // STATUS WAKTU JADWAL
  // ========================================

  const getScheduleLabel = (schedule) => {
    if (tanggal !== getToday()) return "Jadwal Terpilih";

    const now = toMinutes(currentTime);
    const start = toMinutes(schedule.jam_mulai);
    const end = toMinutes(schedule.jam_selesai);

    if (now >= start && now < end) {
      return "Sedang Berlangsung";
    }

    if (now < start) return "Akan Datang";

    return "Selesai";
  };

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <div className="space-y-6">
      {/* HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Absensi Mata Pelajaran
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Periksa dan kelola kehadiran siswa sesuai
          jadwal mengajar secara otomatis.
        </p>
      </div>

      {/* JADWAL OTOMATIS */}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1">
            <p className="mb-2 text-sm font-medium text-slate-700">
              Jadwal Mengajar
            </p>

            {loadingSchedules ? (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <RefreshCw size={16} className="animate-spin" />
                Memuat jadwal mengajar...
              </div>
            ) : selectedSchedule && validDay ? (
              <div className="flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 p-3">
                <BookOpen size={22} className="text-blue-600" />

                <div className="flex-1">
                  <p className="font-semibold text-slate-800">
                    {selectedSchedule.nama_mapel}
                  </p>

                  <p className="text-sm text-slate-600">
                    {selectedSchedule.nama_kelas} •{" "}
                    {DAYS[selectedSchedule.hari] ||
                      selectedSchedule.hari}
                    {" • "}
                    {String(selectedSchedule.jam_mulai).slice(0, 5)}
                    {" - "}
                    {String(selectedSchedule.jam_selesai).slice(0, 5)}
                  </p>
                </div>

                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                  {getScheduleLabel(selectedSchedule)}
                </span>
              </div>
            ) : (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                Tidak ada jadwal mengajar pada hari ini.
              </div>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Tanggal
            </label>

            <input
              type="date"
              value={tanggal}
              disabled={saving}
              onChange={(e) => {
                setTanggal(e.target.value);
                setScheduleId("");
              }}
              className={selectClass}
            />
          </div>

          <button
            type="button"
            disabled={saving || !scheduleId || !validDay}
            onClick={() => setRefreshKey((value) => value + 1)}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loadingStudents ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* PILIH SESI JIKA LEBIH DARI SATU JADWAL */}

        {todaySchedules.length > 1 && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <p className="mb-3 text-xs font-medium text-slate-500">
              Jadwal lainnya pada hari ini:
            </p>

            <div className="flex flex-wrap gap-2">
              {todaySchedules.map((item) => {
                const selected =
                  String(item.schedule_id) === String(scheduleId);

                return (
                  <button
                    key={item.schedule_id}
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      if (changedStudents.length > 0) {
                        const confirmation = await Swal.fire({
                          icon: "warning",
                          title: "Perubahan Belum Disimpan",
                          text: "Perubahan absensi akan hilang jika berpindah jadwal.",
                          showCancelButton: true,
                          confirmButtonText: "Pindah Jadwal",
                          cancelButtonText: "Batal",
                        });

                        if (!confirmation.isConfirmed) return;
                      }

                      setScheduleId(String(item.schedule_id));
                      setSearch("");
                    }}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${selected
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                  >
                    {String(item.jam_mulai).slice(0, 5)}
                    {" - "}
                    {String(item.jam_selesai).slice(0, 5)}
                    {" • "}
                    {item.nama_mapel}
                    {" • "}
                    {item.nama_kelas}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!loadingSchedules && schedules.length === 0 && (
          <p className="mt-4 text-sm text-amber-600">
            Belum ada jadwal mengajar untuk akun ini.
            Hubungi admin untuk pembagian tugas.
          </p>
        )}
      </div>

      {/* STATISTIK */}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {[
          ["Total Siswa", statistics.total, "text-slate-800", Users],
          ["Hadir", statistics.hadir, "text-emerald-600", CheckCircle],
          ["Terlambat", statistics.terlambat, "text-amber-600", CalendarDays],
          ["Bolos", statistics.bolos, "text-red-600", ClipboardCheck],
          ["Belum Diperiksa", statistics.belum, "text-blue-600", Users],
        ].map(([label, value, color, Icon]) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">
                {label}
              </p>

              <Icon size={18} className={color} />
            </div>

            <p className={`mt-2 text-2xl font-bold ${color}`}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* PENCARIAN DAN TOMBOL SIMPAN */}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIS, atau QR siswa..."
              className={`${selectClass} pl-10`}
            />
          </div>

          <button
            type="button"
            onClick={markPresent}
            disabled={
              saving || isLoading || students.length === 0
            }
            className="flex items-center justify-center gap-2 rounded-lg border border-emerald-200 px-4 py-2.5 text-sm font-medium text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
          >
            <CheckCircle size={17} />
            Hadirkan Belum Diperiksa
          </button>

          <button
            type="button"
            onClick={saveAttendance}
            disabled={
              saving ||
              isLoading ||
              changedStudents.length === 0
            }
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={17} />

            {saving
              ? "Menyimpan..."
              : `Simpan (${changedStudents.length})`}
          </button>
        </div>
      </div>

      {/* TABEL ABSENSI */}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-800">
            Cross-check Kehadiran Siswa
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Menampilkan {filteredStudents.length} siswa.
            Status gerbang tidak berubah saat absensi mata
            pelajaran diperbarui.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "No",
                  "Nama Siswa",
                  "NIS",
                  "Status Gerbang",
                  "Jam Gerbang",
                  "Status Mapel",
                  "Keterangan",
                ].map((header) => (
                  <th
                    key={header}
                    className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loadingStudents ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-16 text-center"
                  >
                    <RefreshCw
                      size={28}
                      className="mx-auto animate-spin text-blue-600"
                    />

                    <p className="mt-3 text-sm text-slate-500">
                      Memuat daftar siswa...
                    </p>
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-16 text-center text-sm text-slate-500"
                  >
                    {scheduleId && validDay
                      ? "Tidak ada data siswa."
                      : "Tidak ada jadwal mengajar pada tanggal ini."}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => {
                  const entry = entries[student.student_id];

                  return (
                    <tr
                      key={student.student_id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {index + 1}
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-slate-800">
                          {student.nama_siswa}
                        </p>

                        <p className="text-xs text-slate-400">
                          {student.qr_code || "-"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {student.nis}
                      </td>

                      <td className="px-6 py-4">
                        {renderBadge(student.status_gerbang)}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <Clock3
                            size={15}
                            className="text-slate-400"
                          />
                          {student.jam_gerbang || "-"}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <select
                          value={entry?.status || ""}
                          disabled={saving}
                          onChange={(e) =>
                            updateEntry(
                              student.student_id,
                              "status",
                              e.target.value
                            )
                          }
                          className={selectClass}
                        >
                          <option value="">
                            Belum Diperiksa
                          </option>

                          {OPTIONS.map((option) => (
                            <option
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={entry?.keterangan || ""}
                          disabled={saving}
                          onChange={(e) =>
                            updateEntry(
                              student.student_id,
                              "keterangan",
                              e.target.value
                            )
                          }
                          placeholder="Keterangan..."
                          className={selectClass}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSchedule && validDay && (
        <p className="text-xs text-slate-500">
          Catatan: siswa yang belum diperiksa tidak otomatis
          dianggap bolos. Perubahan disimpan ketika tombol
          Simpan diklik.
        </p>
      )}
    </div>
  );
}

export default AbsensiMapel;
