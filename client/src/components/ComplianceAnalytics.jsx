import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const COLORS = [
  "#06b6d4",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
];

function ComplianceAnalytics({ data }) {

  const frameworkData = {};

  const statusData = {};

  data.forEach((item) => {

    frameworkData[item.framework] =
      (frameworkData[item.framework] || 0) + 1;

    statusData[item.status] =
      (statusData[item.status] || 0) + 1;

  });

  const frameworkChart = Object.keys(frameworkData).map((key) => ({
    name: key,
    value: frameworkData[key],
  }));

  const statusChart = Object.keys(statusData).map((key) => ({
    name: key,
    value: statusData[key],
  }));

  return (

    <div className="grid md:grid-cols-2 gap-6 mt-8">

      <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">

        <h2 className="text-xl font-semibold mb-4">
          Framework Distribution
        </h2>

        <div className="h-80">

          <ResponsiveContainer>

            <PieChart>

              <Pie
                data={frameworkChart}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                label
              >

                {frameworkChart.map((entry, index) => (

                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                  />

                ))}

              </Pie>

              <Tooltip />

              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </div>

      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">

        <h2 className="text-xl font-semibold mb-4">
          Compliance Status
        </h2>

        <div className="h-80">

          <ResponsiveContainer>

            <BarChart data={statusChart}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="name" />

              <YAxis />

              <Tooltip />

              <Bar
                dataKey="value"
                fill="#06b6d4"
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      </div>

    </div>

  );

}

export default ComplianceAnalytics;