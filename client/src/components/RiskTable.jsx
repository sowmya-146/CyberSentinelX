function RiskTable() {

  const risks = [
    {
      id: "RISK-001",
      asset: "Web Server",
      threat: "SQL Injection",
      likelihood: "High",
      impact: "Critical",
      score: "9.5",
      status: "Open",
    },
    {
      id: "RISK-002",
      asset: "Database",
      threat: "Unauthorized Access",
      likelihood: "Medium",
      impact: "High",
      score: "8.2",
      status: "Mitigated",
    },
    {
      id: "RISK-003",
      asset: "Employee Laptop",
      threat: "Malware",
      likelihood: "Low",
      impact: "Medium",
      score: "5.1",
      status: "Monitoring",
    },
  ];

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">

      <h2 className="text-xl font-semibold text-cyan-400 mb-5">
        Risk Management
      </h2>

      <div className="overflow-x-auto">

        <table className="w-full">

          <thead>

            <tr className="border-b border-slate-700 text-slate-400">

              <th className="text-left py-3">Risk ID</th>
              <th className="text-left py-3">Asset</th>
              <th className="text-left py-3">Threat</th>
              <th className="text-left py-3">Likelihood</th>
              <th className="text-left py-3">Impact</th>
              <th className="text-left py-3">Score</th>
              <th className="text-left py-3">Status</th>

            </tr>

          </thead>

          <tbody>

            {risks.map((risk) => (

              <tr
                key={risk.id}
                className="border-b border-slate-800 hover:bg-slate-800 transition"
              >

                <td className="py-4">{risk.id}</td>

                <td>{risk.asset}</td>

                <td>{risk.threat}</td>

                <td>{risk.likelihood}</td>

                <td>{risk.impact}</td>

                <td className="font-bold text-cyan-400">
                  {risk.score}
                </td>

                <td>

                  <span
                    className={
                      risk.status === "Open"
                        ? "text-red-400"
                        : risk.status === "Mitigated"
                        ? "text-green-400"
                        : "text-yellow-400"
                    }
                  >
                    {risk.status}
                  </span>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default RiskTable;