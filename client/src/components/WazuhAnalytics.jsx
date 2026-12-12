import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

function WazuhAnalytics({ alerts = [] }) {

  const levelData = [
    {
      name: "Low",
      count: alerts.filter(
        (alert) => Number(alert.level) < 6
      ).length,
    },
    {
      name: "Medium",
      count: alerts.filter(
        (alert) =>
          Number(alert.level) >= 6 &&
          Number(alert.level) < 9
      ).length,
    },
    {
      name: "High",
      count: alerts.filter(
        (alert) =>
          Number(alert.level) >= 9 &&
          Number(alert.level) < 12
      ).length,
    },
    {
      name: "Critical",
      count: alerts.filter(
        (alert) => Number(alert.level) >= 12
      ).length,
    },
  ];


  const agentMap = {};

  alerts.forEach((alert) => {

    const agent =
      alert.agent || "Unknown";

    agentMap[agent] =
      (agentMap[agent] || 0) + 1;

  });


  const agentData = Object.entries(agentMap)
    .map(([name, count]) => ({
      name,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);


  return (
    <section className="mt-8">

      <div className="mb-5">

        <h2 className="text-2xl font-bold text-cyan-400">
          Wazuh Analytics
        </h2>

        <p className="text-slate-400 mt-1">
          Security alert distribution and monitored-agent activity.
        </p>

      </div>


      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">


        {/* ALERT SEVERITY */}

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

          <h3 className="text-lg font-semibold text-white mb-5">
            Alert Severity Distribution
          </h3>

          <div className="h-72">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={levelData}>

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

                <Bar
                  dataKey="count"
                  fill="#22d3ee"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>


        {/* AGENT ACTIVITY */}

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

          <h3 className="text-lg font-semibold text-white mb-5">
            Alerts by Agent
          </h3>

          {agentData.length === 0 ? (

            <div className="h-72 flex items-center justify-center">

              <p className="text-slate-500">
                No agent data available.
              </p>

            </div>

          ) : (

            <div className="h-72">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={agentData}
                  layout="vertical"
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1e293b"
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    stroke="#94a3b8"
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={90}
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
                    fill="#a78bfa"
                    radius={[0, 6, 6, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          )}

        </div>

      </div>

    </section>
  );
}

export default WazuhAnalytics;