import { useEffect, useState } from "react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

import { getDashboardAnalytics } from "../services/dashboardAnalyticsService";


const SEVERITY_COLORS = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e",
  informational: "#06b6d4",
  info: "#06b6d4",
  unknown: "#64748b",
};


function getSeverityColor(name) {
  return SEVERITY_COLORS[
    String(name || "unknown").toLowerCase()
  ] || "#8b5cf6";
}


function DashboardCharts() {

  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {

    let mounted = true;

    async function loadAnalytics() {

      try {

        const data = await getDashboardAnalytics();

        if (mounted) {
          setAnalytics(data);
          setError("");
        }

      } catch (err) {

        console.error("Dashboard Analytics Error:", err);

        if (mounted) {
          setError("Unable to load dashboard analytics.");
        }

      }

    }

    loadAnalytics();

    const interval = setInterval(loadAnalytics, 10000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };

  }, []);


  if (!analytics) {

    return (
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mt-10">
        <p className="text-slate-400">
          {error || "Loading dashboard analytics..."}
        </p>
      </div>
    );

  }


  const riskData = analytics.risk_distribution || [];
  const alertData = analytics.event_distribution || [];


  return (

    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mt-10">

      {/* RISK DISTRIBUTION */}

      <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">

        <h2 className="text-xl font-bold mb-2">
          Risk Distribution
        </h2>

        <p className="text-sm text-slate-400 mb-5">
          Distribution of registered risks by severity
        </p>

        {riskData.length === 0 ? (

          <div className="h-[300px] flex items-center justify-center text-slate-400">
            No risk records available.
          </div>

        ) : (

          <ResponsiveContainer width="100%" height={300}>

            <PieChart>

              <Pie
                data={riskData}
                dataKey="value"
                nameKey="name"
                outerRadius={105}
                label={({ name, value }) => `${name}: ${value}`}
              >

                {riskData.map((entry, index) => (

                  <Cell
                    key={`${entry.name}-${index}`}
                    fill={getSeverityColor(entry.name)}
                  />

                ))}

              </Pie>

              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  color: "#ffffff",
                }}
              />

            </PieChart>

          </ResponsiveContainer>

        )}

      </div>


      {/* ALERT SEVERITY DISTRIBUTION */}

      <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">

        <h2 className="text-xl font-bold mb-2">
          Alert Severity Distribution
        </h2>

        <p className="text-sm text-slate-400 mb-5">
          Security events grouped by severity
        </p>

        {alertData.length === 0 ? (

          <div className="h-[300px] flex items-center justify-center text-slate-400">
            No security events available.
          </div>

        ) : (

          <ResponsiveContainer width="100%" height={300}>

            <BarChart
              data={alertData}
              margin={{
                top: 10,
                right: 15,
                left: 0,
                bottom: 10,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#334155"
              />

              <XAxis
                dataKey="name"
                stroke="#94a3b8"
              />

              <YAxis
                allowDecimals={false}
                stroke="#94a3b8"
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  color: "#ffffff",
                }}
              />

              <Bar
                dataKey="value"
                name="Security Events"
                radius={[6, 6, 0, 0]}
              >

                {alertData.map((entry, index) => (

                  <Cell
                    key={`${entry.name}-${index}`}
                    fill={getSeverityColor(entry.name)}
                  />

                ))}

              </Bar>

            </BarChart>

          </ResponsiveContainer>

        )}

      </div>

    </div>

  );

}

export default DashboardCharts;