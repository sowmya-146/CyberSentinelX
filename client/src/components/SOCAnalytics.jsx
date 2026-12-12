
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";

const STATUS_OPTIONS = [
  "New",
  "Investigating",
  "Resolved",
  "False Positive",
];

function getLastSevenDays() {
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - i);

    days.push({
      key: [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-"),
      name: date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      count: 0,
    });
  }

  return days;
}

function getDateKey(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function SOCAnalytics({ alerts = [] }) {
  const safeAlerts = Array.isArray(alerts) ? alerts : [];

  // Investigation status distribution from Wazuh alerts
  const statusData = STATUS_OPTIONS.map((status) => ({
    name: status,
    count: safeAlerts.filter(
      (alert) =>
        (alert.investigation_status || "New") === status
    ).length,
  }));

  // Seven-day alert trend from actual Wazuh timestamps
  const trendData = getLastSevenDays();

  const trendMap = new Map(
    trendData.map((day) => [day.key, day])
  );

  safeAlerts.forEach((alert) => {
    const dateKey = getDateKey(alert.timestamp);
    const day = trendMap.get(dateKey);

    if (day) {
      day.count += 1;
    }
  });

  const totalAlerts = safeAlerts.length;
  const unresolvedAlerts = safeAlerts.filter((alert) => {
    const status = alert.investigation_status || "New";
    return status === "New" || status === "Investigating";
  }).length;

  const resolvedAlerts = safeAlerts.filter(
    (alert) => alert.investigation_status === "Resolved"
  ).length;

  return (
    <section className="mt-8">
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-cyan-400">
          SOC Analytics
        </h2>

        <p className="text-slate-400 mt-1">
          Investigation status and alert trends based on Wazuh data.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-sm text-slate-400">
            Alerts Analyzed
          </p>
          <h3 className="text-3xl font-bold text-cyan-400 mt-2">
            {totalAlerts}
          </h3>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-sm text-slate-400">
            Pending Investigation
          </p>
          <h3 className="text-3xl font-bold text-orange-400 mt-2">
            {unresolvedAlerts}
          </h3>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-sm text-slate-400">
            Resolved Alerts
          </p>
          <h3 className="text-3xl font-bold text-green-400 mt-2">
            {resolvedAlerts}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Investigation status */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-2">
            Alert Investigation Status
          </h3>

          <p className="text-sm text-slate-400 mb-5">
            Current investigation status of collected Wazuh alerts.
          </p>

          <div className="h-72">
            {totalAlerts === 0 ? (
              <div className="h-full flex items-center justify-center">
                <p className="text-slate-500">
                  No Wazuh alert data available.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1e293b"
                  />

                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    tick={{ fontSize: 11 }}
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
                      color: "#fff",
                    }}
                  />

                  <Bar
                    dataKey="count"
                    name="Alerts"
                    fill="#22d3ee"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Seven-day trend */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-2">
            Seven-Day Alert Trend
          </h3>

          <p className="text-sm text-slate-400 mb-5">
            Number of Wazuh alerts received per day.
          </p>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1e293b"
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
                    color: "#fff",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="count"
                  name="Alerts"
                  stroke="#a78bfa"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500 mt-4">
        Analytics refresh when the Wazuh alert list refreshes.
        Results are based on the alerts currently returned by the backend.
      </p>
    </section>
  );
}

export default SOCAnalytics;
