import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const data = [
  { month: "Jan", incidents: 35 },
  { month: "Feb", incidents: 28 },
  { month: "Mar", incidents: 31 },
  { month: "Apr", incidents: 22 },
  { month: "May", incidents: 18 },
  { month: "Jun", incidents: 12 },
];

function IncidentTrendChart() {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">

      <h2 className="text-xl font-semibold text-white mb-4">
        Security Incident Trend
      </h2>

      <ResponsiveContainer width="100%" height={300}>

        <AreaChart data={data}>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#334155"
          />

          <XAxis
            dataKey="month"
            stroke="#CBD5E1"
          />

          <YAxis
            stroke="#CBD5E1"
          />

          <Tooltip />

          <Area
            type="monotone"
            dataKey="incidents"
            stroke="#8B5CF6"
            fill="#8B5CF6"
            fillOpacity={0.35}
          />

        </AreaChart>

      </ResponsiveContainer>

    </div>
  );
}

export default IncidentTrendChart;