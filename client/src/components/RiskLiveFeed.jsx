import { useCallback, useEffect, useState } from "react";
import { getAlertsForLinking } from "../services/riskIntelligenceService";
import { levelStyle, shortTime } from "./LinkedEvidenceDrawer";

function RiskLiveFeed({ risks = [], onOpenRisk }) {
  const [alerts, setAlerts] = useState([]);
  const [failed, setFailed] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getAlertsForLinking(10);
      setAlerts(Array.isArray(data) ? data : []);
      setUpdatedAt(new Date());
      setFailed(false);
    } catch (err) {
      console.error("Live feed unavailable:", err);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, [load]);

  return (
    <section className="mt-8 w-full min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-800 p-6 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-semibold text-white">Live Wazuh Feed</h2>
          <p className="mt-1 text-sm text-slate-400">
            Latest alerts. Level 6+ alerts are matched to risks automatically.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="relative flex h-2.5 w-2.5">
            {!failed && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
            )}
            <span
              className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                failed ? "bg-red-500" : "bg-green-500"
              }`}
            />
          </span>
          {failed
            ? "Feed unavailable, retrying..."
            : `Live · updated ${updatedAt ? updatedAt.toLocaleTimeString() : "..."}`}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-800/60 text-slate-400">
            <tr>
              <th className="p-4 text-left">Severity</th>
              <th className="p-4 text-left">Agent</th>
              <th className="p-4 text-left">Description</th>
              <th className="p-4 text-left">MITRE</th>
              <th className="p-4 text-left">Timestamp</th>
              <th className="p-4 text-left">Linked Risk</th>
            </tr>
          </thead>

          <tbody>
            {alerts.map((alert) => {
              const linkedRisks = (alert.linked_risk_ids || [])
                .map((id) => risks.find((risk) => risk.id === id))
                .filter(Boolean);

              return (
                <tr key={alert.id} className="border-t border-slate-800 hover:bg-slate-800/40">
                  <td className="p-4">
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${levelStyle(alert.level)}`}>
                      {alert.severity}
                    </span>
                  </td>
                  <td className="p-4 text-slate-300">{alert.agent || "Unknown"}</td>
                  <td className="max-w-md p-4 text-slate-300">{alert.description || "—"}</td>
                  <td className="p-4 text-purple-400">{alert.mitre || "-"}</td>
                  <td className="whitespace-nowrap p-4 text-slate-400">{shortTime(alert.timestamp)}</td>
                  <td className="p-4">
                    {linkedRisks.length === 0 ? (
                      <span className="text-slate-600">—</span>
                    ) : (
                      linkedRisks.map((risk) => (
                        <button
                          key={risk.id}
                          type="button"
                          onClick={() => onOpenRisk && onOpenRisk(risk)}
                          className="mr-2 rounded-full border border-cyan-800 bg-cyan-600/10 px-3 py-1 text-xs text-cyan-300 hover:bg-cyan-600/20"
                        >
                          Risk #{risk.id}
                        </button>
                      ))
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {alerts.length === 0 && (
          <p className="p-8 text-center text-slate-500">No Wazuh alerts yet.</p>
        )}
      </div>
    </section>
  );
}

export default RiskLiveFeed;