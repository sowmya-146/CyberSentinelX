import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";

const data = [
  {
    framework: "ISO27001",
    score: 92,
  },
  {
    framework: "NIST",
    score: 84,
  },
  {
    framework: "SOC2",
    score: 76,
  },
  {
    framework: "PCI DSS",
    score: 68,
  },
];

const colors = [
  "#06B6D4",
  "#22C55E",
  "#FACC15",
  "#EF4444",
];

function ComplianceBarChart() {

  return (

    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">

      <h2 className="text-xl font-semibold text-white mb-4">
        Compliance Score
      </h2>

      <ResponsiveContainer width="100%" height={300}>

        <BarChart data={data}>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#334155"
          />

          <XAxis
            dataKey="framework"
            stroke="#CBD5E1"
          />

          <YAxis
            stroke="#CBD5E1"
          />

          <Tooltip />

          <Bar dataKey="score">

            {data.map((entry, index) => (

              <Cell
                key={index}
                fill={colors[index]}
              />

            ))}

          </Bar>

        </BarChart>

      </ResponsiveContainer>

    </div>

  );

}

export default ComplianceBarChart;