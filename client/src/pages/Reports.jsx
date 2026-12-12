import {
  exportPDF,
  exportExcel,
  exportCSV,
} from "../services/exportService";

import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import {
  getDashboardSummary,
  getRisks,
  getAssets,
  getCompliance,
  getSecurityEvents,
  getAuditLogs,
} from "../services/reportService";

function Reports() {
  const [summary, setSummary] = useState(null);

  const [risks, setRisks] = useState([]);
  const [assets, setAssets] = useState([]);
  const [compliance, setCompliance] = useState([]);
  const [events, setEvents] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    try {
      const [
        dashboard,
        riskData,
        assetData,
        complianceData,
        eventData,
        auditData,
      ] = await Promise.all([
        getDashboardSummary(),
        getRisks(),
        getAssets(),
        getCompliance(),
        getSecurityEvents(),
        getAuditLogs(),
      ]);

      setSummary(dashboard);
      setRisks(riskData);
      setAssets(assetData);
      setCompliance(complianceData);
      setEvents(eventData);
      setAuditLogs(auditData);

    } catch (err) {
      console.error(err);
    }
  }

  if (!summary) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white text-3xl">
        Loading Reports...
      </div>
    );
  }

  const riskChart = [
    {
      name: "Critical",
      value: risks.filter((r) => r.severity === "Critical").length,
    },
    {
      name: "High",
      value: risks.filter((r) => r.severity === "High").length,
    },
    {
      name: "Medium",
      value: risks.filter((r) => r.severity === "Medium").length,
    },
    {
      name: "Low",
      value: risks.filter((r) => r.severity === "Low").length,
    },
  ];

  const complianceChart = compliance.map((item) => ({
    name: item.standard,
    score: item.compliance_percentage,
  }));

  const COLORS = [
    "#ef4444",
    "#f97316",
    "#facc15",
    "#22c55e",
  ];

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">

      <Sidebar />

      <div className="flex-1 p-8">

        <h1 className="text-4xl font-bold text-cyan-400">
          Executive Reports
        </h1>

        <p className="text-slate-400 mt-2">
          Enterprise Security & Compliance Dashboard
        </p>
        <div className="flex flex-wrap gap-4 mt-8">

  <button
    onClick={() =>
      exportPDF(
        "Risk Register",
        [
          "Title",
          "Category",
          "Severity",
          "Owner",
          "Status",
        ],
        risks.map((r) => [
          r.title,
          r.category,
          r.severity,
          r.owner,
          r.status,
        ])
      )
    }
    className="bg-red-600 hover:bg-red-700 px-5 py-3 rounded-lg"
  >
    Export Risks PDF
  </button>

  <button
    onClick={() =>
      exportExcel("Assets", assets)
    }
    className="bg-green-600 hover:bg-green-700 px-5 py-3 rounded-lg"
  >
    Export Assets Excel
  </button>

  <button
    onClick={() =>
      exportCSV("Security Events", events)
    }
    className="bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-lg"
  >
    Export Events CSV
  </button>

  <button
    onClick={() =>
      exportPDF(
        "Compliance Report",
        [
          "Standard",
          "Framework",
          "Status",
          "%",
          "Owner",
        ],
        compliance.map((c) => [
          c.standard,
          c.framework,
          c.status,
          c.compliance_percentage,
          c.owner,
        ])
      )
    }
    className="bg-cyan-600 hover:bg-cyan-700 px-5 py-3 rounded-lg"
  >
    Export Compliance PDF
  </button>

</div>

        {/* KPI Cards */}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">

          <div className="bg-slate-900 rounded-xl p-6">
            <p>Total Assets</p>
            <h2 className="text-4xl text-cyan-400 font-bold mt-3">
              {assets.length}
            </h2>
          </div>

          <div className="bg-slate-900 rounded-xl p-6">
            <p>Open Risks</p>
            <h2 className="text-4xl text-red-400 font-bold mt-3">
              {risks.filter(r => r.status === "Open").length}
            </h2>
          </div>

          <div className="bg-slate-900 rounded-xl p-6">
            <p>Security Events</p>
            <h2 className="text-4xl text-yellow-400 font-bold mt-3">
              {events.length}
            </h2>
          </div>

          <div className="bg-slate-900 rounded-xl p-6">
            <p>Compliance Score</p>
            <h2 className="text-4xl text-green-400 font-bold mt-3">
              {summary.compliance_score}%
            </h2>
          </div>

        </div>

        {/* Charts */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">

          <div className="bg-slate-900 rounded-xl p-6">

            <h2 className="text-xl font-semibold mb-6">
              Risks by Severity
            </h2>

            <ResponsiveContainer width="100%" height={300}>

              <PieChart>

                <Pie
                  data={riskChart}
                  dataKey="value"
                  label
                  outerRadius={110}
                >

                  {riskChart.map((item, index) => (

                    <Cell
                      key={index}
                      fill={COLORS[index]}
                    />

                  ))}

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

          </div>

          <div className="bg-slate-900 rounded-xl p-6">

            <h2 className="text-xl font-semibold mb-6">
              Compliance Progress
            </h2>

            <ResponsiveContainer width="100%" height={300}>

              <BarChart data={complianceChart}>

                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="name" />

                <YAxis />

                <Tooltip />

                <Bar
                  dataKey="score"
                  fill="#06b6d4"
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* Recent Audit Logs */}

        <div className="bg-slate-900 rounded-xl mt-10 overflow-hidden">

          <div className="p-6 border-b border-slate-700">

            <h2 className="text-2xl font-semibold">
              Recent Audit Logs
            </h2>

          </div>

          <table className="w-full">

            <thead className="bg-slate-800">

              <tr>

                <th className="p-4 text-left">User</th>
                <th className="p-4 text-left">Module</th>
                <th className="p-4 text-left">Action</th>
                <th className="p-4 text-left">Target</th>
                <th className="p-4 text-left">Status</th>

              </tr>

            </thead>

            <tbody>

              {auditLogs.slice(0, 10).map((log) => (

                <tr
                  key={log.id}
                  className="border-t border-slate-700 hover:bg-slate-800"
                >

                  <td className="p-4">{log.username}</td>
                  <td className="p-4">{log.module}</td>
                  <td className="p-4">{log.action}</td>
                  <td className="p-4">{log.target}</td>
                  <td className="p-4">{log.status}</td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default Reports;