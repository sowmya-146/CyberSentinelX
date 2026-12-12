import { useEffect, useMemo, useState } from "react";
import { X, Link2, RefreshCw } from "lucide-react";
import { getAlertsForLinking, linkAlert } from "../services/riskIntelligenceService";
import { levelLabel, levelStyle, shortTime } from "./LinkedEvidenceDrawer";

function LinkAlertDialog({ riskId, onClose, onLinked }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [minLevel, setMinLevel] = useState(0);
  const [notes, setNotes] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function load() {
    try {
      const data = await getAlertsForLinking(300);
      setAlerts(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load Wazuh alerts.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const visible = useMemo(() => {
    const term = search.toLowerCase().trim();

    return alerts.filter((alert) => {
      if ((alert.linked_risk_ids || []).includes(riskId)) return false;
      if (Number(alert.level) < minLevel) return false;
      if (!term) return true;

      return [alert.alert_id, alert.agent, alert.rule_id, alert.description, alert.mitre]
        .some((value) => String(value || "").toLowerCase().includes(term));
    });
  }, [alerts, search, minLevel, riskId]);

  async function handleLink(alert) {
    setBusyId(alert.id);
    setError("");

    try {
      await linkAlert(riskId, alert.id, notes);
      await load();
      if (onLinked) onLinked();
    } catch (err) {
      setError(err.message || "Unable to link alert.");
    } finally {
      setBusyId(null);
    }
  }

  const inputClass =
    "rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-cyan-500";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-xl border border-slate-700 bg-slate-900">

        <div className="flex items-start justify-between gap-3 border-b border-slate-700 p-5">
          <div>
            <h2 className="text-lg font-semibold text-cyan-400">Link Wazuh Alert to Risk #{riskId}</h2>
            <p className="mt-1 text-sm text-slate-400">
              Link only alerts that are genuine evidence for this risk.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="grid gap-3 border-b border-slate-700 p-5 md:grid-cols-3">
          <input
            className={inputClass}
            placeholder="Search alert, agent, rule, MITRE..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className={inputClass}
            value={minLevel}
            onChange={(e) => setMinLevel(Number(e.target.value))}
          >
            <option value={0}>All levels</option>
            <option value={6}>Medium and above (6+)</option>
            <option value={9}>High and above (9+)</option>
            <option value={12}>Critical (12+)</option>
          </select>

          <input
            className={inputClass}
            placeholder="Optional note for the link"
            value={notes}
            maxLength={2000}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {error && (
          <div className="mx-5 mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="py-8 text-center text-slate-400">Loading Wazuh alerts...</p>
          ) : visible.length === 0 ? (
            <p className="py-8 text-center text-slate-500">
              No alerts available to link.
            </p>
          ) : (
            <div className="space-y-3">
              {visible.map((alert) => (
                <div
                  key={alert.id}
                  className="flex flex-col gap-3 rounded-lg border border-slate-700 bg-slate-800/60 p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-xs ${levelStyle(alert.level)}`}>
                        {levelLabel(alert.level)} ({alert.level})
                      </span>
                      <span className="text-xs text-slate-400">
                        Alert #{alert.id} · Rule {alert.rule_id || "—"} · {alert.agent || "Unknown"}
                      </span>
                      {alert.mitre && (
                        <span className="text-xs text-purple-300">{alert.mitre}</span>
                      )}
                    </div>

                    <p className="mt-2 text-sm text-slate-200">{alert.description || "—"}</p>

                    <p className="mt-1 text-xs text-slate-500">
                      {shortTime(alert.timestamp)} · {alert.investigation_status}
                      {(alert.linked_risk_ids || []).length > 0 &&
                        ` · Also linked to ${alert.linked_risk_ids.length} other risk(s)`}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === alert.id}
                    onClick={() => handleLink(alert)}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium hover:bg-cyan-700 disabled:opacity-50"
                  >
                    {busyId === alert.id ? (
                      <RefreshCw size={15} className="animate-spin" />
                    ) : (
                      <Link2 size={15} />
                    )}
                    Link
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LinkAlertDialog;