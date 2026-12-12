import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export function exportToPDF(title, columns, rows) {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text(title, 14, 18);

  autoTable(doc, {
    startY: 28,
    head: [columns],
    body: rows,
    theme: "grid",
    headStyles: {
      fillColor: [6, 182, 212], // Cyan
      textColor: 255,
    },
    styles: {
      fontSize: 10,
    },
  });

  doc.save(`${title}.pdf`);
}

export function exportToExcel(fileName, data) {
  const worksheet = XLSX.utils.json_to_sheet(data);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Sheet1"
  );

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const file = new Blob([excelBuffer], {
    type:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(file, `${fileName}.xlsx`);
}