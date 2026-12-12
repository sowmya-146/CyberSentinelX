import {
  FileSpreadsheet,
  FileText,
} from "lucide-react";

import {
  exportToPDF,
  exportToExcel,
} from "../utils/exportUtils";

function ExportButtons({ title, data }) {
  function handlePDF() {
    if (!data.length) {
      alert("No data available.");
      return;
    }

    const columns = Object.keys(data[0]);

    const rows = data.map((item) =>
      columns.map((key) => item[key])
    );

    exportToPDF(title, columns, rows);
  }

  function handleExcel() {
    if (!data.length) {
      alert("No data available.");
      return;
    }

    exportToExcel(title, data);
  }

  return (
    <div className="flex gap-3">

      <button
        onClick={handlePDF}
        className="bg-red-600 hover:bg-red-700 px-5 py-3 rounded-lg flex items-center gap-2 transition"
      >
        <FileText size={18} />
        Export PDF
      </button>

      <button
        onClick={handleExcel}
        className="bg-green-600 hover:bg-green-700 px-5 py-3 rounded-lg flex items-center gap-2 transition"
      >
        <FileSpreadsheet size={18} />
        Export Excel
      </button>

    </div>
  );
}

export default ExportButtons;