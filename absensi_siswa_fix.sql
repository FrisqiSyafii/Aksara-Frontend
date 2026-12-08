-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 08 Des 2026 pada 13.59
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `absensi_siswa`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `attendance`
--

CREATE TABLE `attendance` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `subject_id` int(11) DEFAULT NULL,
  `tanggal` date NOT NULL,
  `jam` time NOT NULL,
  `status` enum('hadir','terlambat','izin','sakit','alpa') NOT NULL DEFAULT 'hadir',
  `keterangan` text DEFAULT NULL,
  `scanned_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `daily_attendance_key` tinyint(4) GENERATED ALWAYS AS (case when `subject_id` is null then 1 else NULL end) STORED
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `classes`
--

CREATE TABLE `classes` (
  `id` int(11) NOT NULL,
  `nama_kelas` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `classes`
--

INSERT INTO `classes` (`id`, `nama_kelas`, `created_at`) VALUES
(1, 'X TB', '2026-10-07 16:41:37'),
(2, 'XI TB', '2026-10-07 16:41:37'),
(3, 'XII TB', '2026-10-07 16:41:37'),
(4, 'X DKV', '2026-10-07 16:41:37'),
(5, 'XI DKV', '2026-10-07 16:41:37'),
(6, 'XII DKV', '2026-10-07 16:41:37');

-- --------------------------------------------------------

--
-- Struktur dari tabel `class_schedules`
--

CREATE TABLE `class_schedules` (
  `id` int(11) NOT NULL,
  `teacher_subject_id` int(11) NOT NULL,
  `hari` enum('senin','selasa','rabu','kamis','jumat','sabtu','minggu') NOT NULL,
  `jam_mulai` time NOT NULL,
  `jam_selesai` time NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data untuk tabel `class_schedules`
--

INSERT INTO `class_schedules` (`id`, `teacher_subject_id`, `hari`, `jam_mulai`, `jam_selesai`, `created_at`, `updated_at`) VALUES
(3, 2, 'senin', '08:30:00', '10:00:00', '2026-10-08 05:44:59', '2026-10-08 05:44:59'),
(4, 2, 'kamis', '10:00:00', '11:30:00', '2026-10-08 06:03:42', '2026-10-08 06:03:42'),
(5, 4, 'selasa', '08:00:00', '09:30:00', '2026-10-08 07:11:30', '2026-10-08 07:11:30'),
(7, 10, 'rabu', '10:15:00', '11:30:00', '2026-10-14 15:23:50', '2026-10-14 15:23:50'),
(9, 7, 'kamis', '09:20:00', '09:50:00', '2026-10-15 05:18:50', '2026-10-15 05:18:50'),
(10, 8, 'sabtu', '09:35:00', '10:35:00', '2026-11-12 15:35:46', '2026-11-12 15:35:46'),
(11, 4, 'senin', '09:44:00', '11:50:00', '2026-11-28 03:52:05', '2026-11-28 03:56:46'),
(12, 13, 'senin', '10:57:00', '12:59:00', '2026-11-28 03:57:24', '2026-11-28 03:58:29'),
(13, 9, 'minggu', '09:15:00', '11:50:00', '2026-11-28 04:07:17', '2026-11-28 04:07:35');

-- --------------------------------------------------------

--
-- Struktur dari tabel `public_documents`
--

CREATE TABLE `public_documents` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `document_number` varchar(60) NOT NULL,
  `verification_token` varchar(100) NOT NULL,
  `document_type` enum('harian','mapel') NOT NULL,
  `period_start` date NOT NULL,
  `period_end` date NOT NULL,
  `class_id` int(11) DEFAULT NULL,
  `class_name` varchar(150) NOT NULL,
  `school_name` varchar(200) NOT NULL,
  `principal_name` varchar(150) DEFAULT NULL,
  `report_snapshot` longtext NOT NULL,
  `document_hash` char(64) NOT NULL,
  `status` enum('registered','revoked') NOT NULL DEFAULT 'registered',
  `issued_by` int(11) NOT NULL,
  `issued_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `revoked_at` datetime DEFAULT NULL,
  `revocation_reason` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `settings`
--

CREATE TABLE `settings` (
  `id` int(11) NOT NULL,
  `nama_sekolah` varchar(150) NOT NULL,
  `alamat_sekolah` text DEFAULT NULL,
  `nama_kepala_sekolah` varchar(150) NOT NULL DEFAULT '',
  `nip_kepala_sekolah` varchar(30) NOT NULL DEFAULT '',
  `jam_masuk` time NOT NULL DEFAULT '07:00:00',
  `batas_terlambat` int(11) NOT NULL DEFAULT 15,
  `scanner_otomatis` tinyint(1) NOT NULL DEFAULT 1,
  `suara_scan` tinyint(1) NOT NULL DEFAULT 1,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `settings`
--

INSERT INTO `settings` (`id`, `nama_sekolah`, `alamat_sekolah`, `nama_kepala_sekolah`, `nip_kepala_sekolah`, `jam_masuk`, `batas_terlambat`, `scanner_otomatis`, `suara_scan`, `updated_at`) VALUES
(1, 'SMK AL-KIROM SEPUTIH MATARAM', 'Jl. Raya Subing Karya, Seputih Mataram, Lampung Tengah 34164', 'SYAHRUL AZIS, S.Pd., M.Pd.', '-', '07:00:00', 20, 0, 0, '2026-10-14 15:36:28');

-- --------------------------------------------------------

--
-- Struktur dari tabel `students`
--

CREATE TABLE `students` (
  `id` int(11) NOT NULL,
  `nis` varchar(30) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `kelas_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `qr_code` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `student_face_profiles`
--

CREATE TABLE `student_face_profiles` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `embedding_encrypted` longblob NOT NULL,
  `model_version` varchar(80) NOT NULL,
  `consent_recorded_at` datetime NOT NULL,
  `registered_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `subjects`
--

CREATE TABLE `subjects` (
  `id` int(11) NOT NULL,
  `nama_mapel` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `subjects`
--

INSERT INTO `subjects` (`id`, `nama_mapel`, `created_at`) VALUES
(1, 'Bahasa Indonesia', '2026-10-07 16:41:52'),
(2, 'Bahasa Inggris', '2026-10-07 16:41:52'),
(4, 'Pendidikan Agama Islam', '2026-10-07 16:41:52'),
(5, 'Pendidikan Pancasila', '2026-10-07 16:41:52'),
(6, 'Sejarah', '2026-10-07 16:41:52'),
(7, 'Dasar Desain', '2026-10-07 16:41:52'),
(8, 'Pemrograman Dasar', '2026-10-07 16:41:52'),
(9, 'Desain Komunikasi Visual', '2026-10-07 16:41:52'),
(10, 'Dasar-Dasar Tata Busana', '2026-10-07 16:41:52'),
(11, 'Produksi Busana', '2026-10-07 16:41:52'),
(12, 'Kewirausahaan', '2026-10-07 16:41:52'),
(13, 'Dasar Desain Pemodelan', '2026-11-15 14:54:50');

-- --------------------------------------------------------

--
-- Struktur dari tabel `subject_attendance`
--

CREATE TABLE `subject_attendance` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `schedule_id` int(11) NOT NULL,
  `tanggal` date NOT NULL,
  `status` enum('hadir','terlambat','izin','sakit','bolos','Tanpa Keterangan') NOT NULL,
  `keterangan` text DEFAULT NULL,
  `checked_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `teacher_subjects`
--

CREATE TABLE `teacher_subjects` (
  `id` int(11) NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `subject_id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `teacher_subjects`
--

INSERT INTO `teacher_subjects` (`id`, `teacher_id`, `subject_id`, `class_id`, `created_at`) VALUES
(2, 3, 12, 2, '2026-10-08 05:17:44'),
(3, 5, 6, 1, '2026-10-08 07:10:52'),
(4, 5, 6, 4, '2026-10-08 07:11:01'),
(5, 3, 12, 1, '2026-10-09 14:56:32'),
(6, 7, 5, 1, '2026-10-09 14:56:47'),
(7, 6, 5, 2, '2026-10-09 14:56:56'),
(8, 7, 5, 3, '2026-10-09 14:57:15'),
(9, 3, 12, 3, '2026-10-09 14:57:40'),
(10, 6, 11, 1, '2026-10-14 15:23:17'),
(11, 5, 1, 2, '2026-10-15 05:12:10'),
(12, 3, 8, 5, '2026-11-12 03:50:43'),
(13, 3, 1, 6, '2026-11-15 14:29:49'),
(14, 3, 1, 5, '2026-11-15 14:29:49');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `role` enum('admin','guru','yayasan','kepala_sekolah') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `nama`, `role`, `created_at`, `updated_at`) VALUES
(1, 'admin', '$2b$10$voqSE3wjaSs6xgk4Lj7NwOE.tedG.9xfK2hCU2he4Klf.ZinInE6C', 'Administrator', 'admin', '2026-10-07 15:58:29', '2026-10-07 16:25:01'),
(3, 'teguhs@alkirom.my.id', '$2b$12$33jCJ.bn9j1/UFS4MQO9Q.gwkYTEnx12Tm6epGKF4NUBN8dXDMjE6', 'Teguh Syarifudin, M. Ag.', 'guru', '2026-10-07 16:22:50', '2026-10-18 05:35:22'),
(4, 'yayasan@alkirom.my.id', '$2b$10$xgsaN9tQRCbDOK7tnnpeJuoyrZhRcy9A3g.W.L7Jqh4DaxUM3gqwG', 'Kepala Sekolah', 'guru', '2026-10-07 16:23:03', '2026-11-12 15:34:31'),
(5, 'ayupurwati@alkirom.my.id', '$2b$12$Mq1rrOZ/QTDdwonzke.ou.ilIyNnzuxvmI7rsaTg0LMwxrkHDiztS', 'Ayu Purwati, S.Pd.', 'guru', '2026-10-08 05:48:00', '2026-12-01 16:14:18'),
(6, 'syahrulazis@alkirom.my.id', '$2b$12$vuxBBKi8z8PBdGGzgmMD9u8DbFa6yI9LRlqamxZsKjSUyabNTMx6u', 'Syahrul Azis, S.Pd., M.Pd.', 'kepala_sekolah', '2026-10-08 07:25:04', '2026-10-18 05:55:12'),
(7, 'faizin@alkirom.my.id', '$2b$12$y3JTYfarnq1HPMJBC5taP.N7YHnSvSTGi/dpxbXGKlKJfUUveOtJ2', 'Fahris Faizin, S.Ag.', 'guru', '2026-10-15 05:23:22', '2026-10-18 05:35:04');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `attendance`
--
ALTER TABLE `attendance`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_daily_attendance` (`student_id`,`tanggal`,`daily_attendance_key`),
  ADD KEY `fk_attendance_scanned_by` (`scanned_by`),
  ADD KEY `fk_attendance_updated_by` (`updated_by`),
  ADD KEY `idx_attendance_subject_date_student_status` (`subject_id`,`tanggal`,`student_id`,`status`);

--
-- Indeks untuk tabel `classes`
--
ALTER TABLE `classes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nama_kelas` (`nama_kelas`);

--
-- Indeks untuk tabel `class_schedules`
--
ALTER TABLE `class_schedules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_schedule_teacher_subject` (`teacher_subject_id`),
  ADD KEY `idx_schedule_day_time` (`hari`,`jam_mulai`);

--
-- Indeks untuk tabel `public_documents`
--
ALTER TABLE `public_documents`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `document_number` (`document_number`),
  ADD UNIQUE KEY `verification_token` (`verification_token`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_issued_by` (`issued_by`);

--
-- Indeks untuk tabel `settings`
--
ALTER TABLE `settings`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nis` (`nis`),
  ADD KEY `fk_students_class` (`kelas_id`);

--
-- Indeks untuk tabel `student_face_profiles`
--
ALTER TABLE `student_face_profiles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_student_face` (`student_id`);

--
-- Indeks untuk tabel `subjects`
--
ALTER TABLE `subjects`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `subject_attendance`
--
ALTER TABLE `subject_attendance`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_student_schedule_date` (`student_id`,`schedule_id`,`tanggal`),
  ADD KEY `fk_subject_attendance_schedule` (`schedule_id`),
  ADD KEY `fk_subject_attendance_teacher` (`checked_by`),
  ADD KEY `idx_subject_attendance_date_schedule_student_status` (`tanggal`,`schedule_id`,`student_id`,`status`);

--
-- Indeks untuk tabel `teacher_subjects`
--
ALTER TABLE `teacher_subjects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_teacher_subject_class` (`teacher_id`,`subject_id`,`class_id`),
  ADD KEY `fk_teacher_subjects_subject` (`subject_id`),
  ADD KEY `fk_teacher_subjects_class` (`class_id`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `attendance`
--
ALTER TABLE `attendance`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT untuk tabel `classes`
--
ALTER TABLE `classes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT untuk tabel `class_schedules`
--
ALTER TABLE `class_schedules`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `public_documents`
--
ALTER TABLE `public_documents`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT untuk tabel `settings`
--
ALTER TABLE `settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `students`
--
ALTER TABLE `students`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT untuk tabel `student_face_profiles`
--
ALTER TABLE `student_face_profiles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT untuk tabel `subjects`
--
ALTER TABLE `subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT untuk tabel `subject_attendance`
--
ALTER TABLE `subject_attendance`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT untuk tabel `teacher_subjects`
--
ALTER TABLE `teacher_subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `attendance`
--
ALTER TABLE `attendance`
  ADD CONSTRAINT `fk_attendance_scanned_by` FOREIGN KEY (`scanned_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_attendance_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_attendance_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_attendance_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `class_schedules`
--
ALTER TABLE `class_schedules`
  ADD CONSTRAINT `fk_schedule_teacher_subject` FOREIGN KEY (`teacher_subject_id`) REFERENCES `teacher_subjects` (`id`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `fk_students_class` FOREIGN KEY (`kelas_id`) REFERENCES `classes` (`id`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `student_face_profiles`
--
ALTER TABLE `student_face_profiles`
  ADD CONSTRAINT `fk_face_profile_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `subject_attendance`
--
ALTER TABLE `subject_attendance`
  ADD CONSTRAINT `fk_subject_attendance_schedule` FOREIGN KEY (`schedule_id`) REFERENCES `class_schedules` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_subject_attendance_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_subject_attendance_teacher` FOREIGN KEY (`checked_by`) REFERENCES `users` (`id`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `teacher_subjects`
--
ALTER TABLE `teacher_subjects`
  ADD CONSTRAINT `fk_teacher_subjects_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_teacher_subjects_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_teacher_subjects_teacher` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
