import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = [
  "#06b6d4",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#3b82f6",
];

function AssetAnalytics({ assets }) {

  const typeData = {};
  const statusData = {};

  assets.forEach((asset) => {

    typeData[asset.asset_type] =
      (typeData[asset.asset_type] || 0) + 1;

    statusData[asset.status] =
      (statusData[asset.status] || 0) + 1;

  });

  const assetTypeChart = Object.keys(typeData).map((key) => ({
    name: key,
    value: typeData[key],
  }));

  const assetStatusChart = Object.keys(statusData).map((key) => ({
    name: key,
    value: statusData[key],
  }));

  const totalAssets = assets.length;

  const activeAssets = assets.filter(
    (a) => a.status === "Active"
  ).length;

  const criticalAssets = assets.filter(
    (a) => a.criticality === "Critical"
  ).length;

  const maintenanceAssets = assets.filter(
    (a) => a.status === "Maintenance"
  ).length;

  return (

    <>

      {/* Dashboard Cards */}

      <div className="grid md:grid-cols-4 gap-6 mt-8">

        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
          <p className="text-slate-400">Total Assets</p>
          <h2 className="text-4xl font-bold text-cyan-400 mt-3">
            {totalAssets}
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
          <p className="text-slate-400">Active Assets</p>
          <h2 className="text-4xl font-bold text-green-400 mt-3">
            {activeAssets}
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
          <p className="text-slate-400">Critical Assets</p>
          <h2 className="text-4xl font-bold text-red-400 mt-3">
            {criticalAssets}
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
          <p className="text-slate-400">Maintenance</p>
          <h2 className="text-4xl font-bold text-yellow-400 mt-3">
            {maintenanceAssets}
          </h2>
        </div>

      </div>

      {/* Charts */}

      <div className="grid md:grid-cols-2 gap-6 mt-8">

        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">

          <h2 className="text-xl font-semibold mb-4">
            Asset Types
          </h2>

          <div className="h-80">

            <ResponsiveContainer>

              <PieChart>

                <Pie
                  data={assetTypeChart}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >

                  {assetTypeChart.map((entry, index) => (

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

        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">

          <h2 className="text-xl font-semibold mb-4">
            Asset Status
          </h2>

          <div className="h-80">

            <ResponsiveContainer>

              <BarChart data={assetStatusChart}>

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

    </>

  );

}

export default AssetAnalytics;