
import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import * as XLSX from 'xlsx'

const SCHOOL_NAME = 'SMKS Al Kirom Seputih Mataram'

const formatDate = (value) => {
  if (!value) return '-'

  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}

const statusKeys = (type) => [
  'hadir',
  'terlambat',
  'izin',
  'sakit',
  type === 'mapel' ? 'bolos' : 'alpa',
]

const statusLabels = (type) => [
  'Hadir',
  'Terlambat',
  'Izin',
  'Sakit',
  type === 'mapel' ? 'Bolos' : 'Alpa',
]

const getTitle = (report) =>
  report.type === 'mapel'
    ? 'Laporan Absensi Mata Pelajaran'
    : 'Laporan Absensi Harian'

const getFileName = (report) =>
  `Laporan_${report.type}_${report.start_date}_${report.end_date}`

const getClassRows = (report) => {
  const keys = statusKeys(report.type)

  return report.classRecap.map((kelas, index) => ({
    No: index + 1,
    Kelas: kelas.nama_kelas,
    'Total Siswa': kelas.totalSiswa,
    ...Object.fromEntries(
      keys.map((key, i) => [
        statusLabels(report.type)[i],
        kelas[key] || 0,
      ])
    ),
    'Jumlah Catatan': kelas.totalRecords,
    'Belum Tercatat': kelas.belumTercatat,
    'Kehadiran (%)': kelas.percentage,
  }))
}

const getStudentRows = (report, students) => {
  const keys = statusKeys(report.type)

  return students.map((student, index) => ({
    No: index + 1,
    NIS: student.nis,
    Nama: student.nama,
    Kelas: student.nama_kelas,
    ...Object.fromEntries(
      keys.map((key, i) => [
        statusLabels(report.type)[i],
        student[key] || 0,
      ])
    ),
    'Jumlah Catatan': student.total,
    'Kehadiran (%)': student.percentage,
  }))
}

// ========================================
// EXCEL
// ========================================

export const exportReportExcel = (
  report,
  filteredStudents = report.studentRecap
) => {
  const workbook = XLSX.utils.book_new()

  const info = [
    ['Nama Sekolah', SCHOOL_NAME],
    ['Jenis Laporan', getTitle(report)],
    ['Tanggal Awal', formatDate(report.start_date)],
    ['Tanggal Akhir', formatDate(report.end_date)],
    ['Jumlah Siswa', filteredStudents.length],
    ['Keterangan',
      'Persentase dihitung dari catatan yang tersimpan.'],
  ]

  const infoSheet = XLSX.utils.aoa_to_sheet(info)

  XLSX.utils.book_append_sheet(
    workbook,
    infoSheet,
    'Informasi'
  )

  const classSheet = XLSX.utils.json_to_sheet(
    getClassRows(report)
  )

  XLSX.utils.book_append_sheet(
    workbook,
    classSheet,
    'Rekap Kelas'
  )

  const studentSheet = XLSX.utils.json_to_sheet(
    getStudentRows(report, filteredStudents)
  )

  XLSX.utils.book_append_sheet(
    workbook,
    studentSheet,
    'Rekap Siswa'
  )

  XLSX.writeFile(
    workbook,
    `${getFileName(report)}.xlsx`
  )
}

// ========================================
// PDF
// ========================================

export const exportReportPDF = (
  report,
  filteredStudents = report.studentRecap
) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  })

  const pageWidth = doc.internal.pageSize.getWidth()

  doc.setFontSize(15)
  doc.setFont('helvetica', 'bold')
  doc.text(SCHOOL_NAME, pageWidth / 2, 16, {
    align: 'center',
  })

  doc.setFontSize(11)
  doc.text(
    getTitle(report),
    pageWidth / 2,
    23,
    { align: 'center' }
  )

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(
    `Periode: ${formatDate(report.start_date)} - ${formatDate(report.end_date)}`,
    14,
    32
  )

  doc.text(
    `Total siswa ditampilkan: ${filteredStudents.length}`,
    14,
    38
  )

  const keys = statusKeys(report.type)
  const labels = statusLabels(report.type)

  doc.setFontSize(11)
  doc.text('Rekap Per Kelas', 14, 47)

  autoTable(doc, {
    startY: 51,
    head: [[
      'No',
      'Kelas',
      'Siswa',
      ...labels,
      'Catatan',
      'Belum',
      '%',
    ]],
    body: report.classRecap.map((kelas, index) => [
      index + 1,
      kelas.nama_kelas,
      kelas.totalSiswa,
      ...keys.map((key) => kelas[key] || 0),
      kelas.totalRecords,
      kelas.belumTercatat,
      `${kelas.percentage}%`,
    ]),
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: [37, 99, 235],
    },
    margin: {
      left: 14,
      right: 14,
    },
  })

  doc.addPage()

  doc.setFontSize(12)
  doc.text('Rekap Kehadiran Per Siswa', 14, 16)

  autoTable(doc, {
    startY: 21,
    head: [[
      'No',
      'NIS',
      'Nama Siswa',
      'Kelas',
      ...labels,
      'Total',
      '%',
    ]],
    body: filteredStudents.map((student, index) => [
      index + 1,
      String(student.nis || ''),
      student.nama,
      student.nama_kelas,
      ...keys.map((key) => student[key] || 0),
      student.total,
      student.total
        ? `${student.percentage}%`
        : '-',
    ]),
    theme: 'grid',
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [37, 99, 235],
    },
    margin: {
      left: 14,
      right: 14,
    },
    didDrawPage: (data) => {
      const height =
        doc.internal.pageSize.getHeight()

      doc.setFontSize(8)
      doc.text(
        `Halaman ${data.pageNumber}`,
        pageWidth - 15,
        height - 8,
        { align: 'right' }
      )
    },
  })

  doc.save(`${getFileName(report)}.pdf`)
}
