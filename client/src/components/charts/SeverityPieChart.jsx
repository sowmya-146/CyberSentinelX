import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { getRiskSeverity } from "../../services/dashboardService";

const COLORS = [
  "#DC2626",
  "#F97316",
  "#EAB308",
  "#22C55E",
];

function SeverityPieChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    async function loadData() {
      const risks = await getRiskSeverity();

      const grouped = {};

      risks.forEach((risk) => {
        grouped[risk.severity] =
          (grouped[risk.severity] || 0) + 1;
      });

      const chartData = Object.keys(grouped).map((key) => ({
        name: key,
        value: grouped[key],
      }));

      setData(chartData);
    }

    loadData();
  }, []);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">

      <h2 className="text-xl font-semibold text-white mb-4">
        Risk Severity Distribution
      </h2>

      <ResponsiveContainer width="100%" height={300}>

        <PieChart>

          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            outerRadius={100}
            label
          >
            {data.map((entry, index) => (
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
  );
}

export default SeverityPieChart;