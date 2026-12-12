import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const data = [
  { month: "Jan", risks: 12 },
  { month: "Feb", risks: 18 },
  { month: "Mar", risks: 15 },
  { month: "Apr", risks: 22 },
  { month: "May", risks: 19 },
  { month: "Jun", risks: 26 },
];

function RiskTrendChart() {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">

      <h2 className="text-xl font-semibold text-white mb-4">
        Risk Trend
      </h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>

          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

          <XAxis
            dataKey="month"
            stroke="#CBD5E1"
          />

          <YAxis
            stroke="#CBD5E1"
          />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="risks"
            stroke="#06B6D4"
            strokeWidth={3}
          />

        </LineChart>
      </ResponsiveContainer>

    </div>
  );
}

export default RiskTrendChart;