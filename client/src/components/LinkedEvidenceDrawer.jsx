import { useCallback, useEffect, useState } from "react";
import { X, Link2, Unlink, ChevronDown, ChevronUp } from "lucide-react";
import { getLinkedAlerts, unlinkAlert } from "../services/riskIntelligenceService";
import LinkAlertDialog from "./LinkAlertDialog";

// Wazuh scale used in the Risk Register: 12+ Critical, 9+ High, 6+ Medium.
export function levelLabel(level) {
  const value = Number(level);
  if (value >= 12) return "Critical";
  if (value >= 9) return "High";
  if (value >= 6) return "Medium";
  return "Low";
}

export function levelStyle(level) {
  const value = Number(level);
  if (value >= 12) return "bg-red-500/15 text-red-300 border-red-500/30";
  if (value >= 9) return "bg-orange-500/15 text-orange-300 border-orange-500/30";
  if (value >= 6) return "bg-yellow-500/15 text-yellow-300 border-yellow-500/30";
  return "bg-green-500/15 text-green-300 border-green-500/30";
}

export function shortTime(value) {
  if (!value) return "—";
  return String(value).slice(0, 16).replace("T", " ");
}

function Stat({ label, children }) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-800 p-3">
      <p className="text-xs text-slate-400">{label}</p>
      <div className="mt-1 text-lg font-semibold">{children}</div>
    </div>
  );
}

function LinkedEvidenceDrawer({ risk, onClose, onChanged }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState({});
  const [showLinkDialog, setShowLinkDialog] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await getLinkedAlerts(risk.id));
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load linked alerts.");
    } finally {
      setLoading(false);
    }
  }, [risk.id]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  async function handleUnlink(alertId) {
    const confirmed = window.confirm(
      "Unlink this alert from the risk? The Wazuh alert itself is not deleted."
    );
    if (!confirmed) return;

    try {
      await unlinkAlert(risk.id, alertId);
      await load();
      if (onChanged) onChanged();
    } catch (err) {
      setError(err.message || "Unable to unlink alert.");
    }
  }

  const monitoring = data?.monitoring;
  const linked = data?.linked_alerts || [];
  const advice = monitoring?.reassessment?.items || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60">
      <div className="h-full w-full max-w-2xl overflow-y-auto border-l border-slate-700 bg-slate-950 p-6">

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-cyan-400">Linked Wazuh Evidence</p>
            <h2 className="mt-1 text-xl font-semibold">{risk.title}</h2>
            <p className="mt-1 text-xs text-slate-500">Risk #{risk.id}</p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={22} />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-10 text-center text-slate-400">Loading evidence...</p>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Linked alerts">{monitoring?.linked_alert_count ?? 0}</Stat>
              <Stat label="Unresolved">{monitoring?.unresolved_alert_count ?? 0}</Stat>
              <Stat label="Highest level">
                {monitoring?.highest_alert_level == null ? (
                  "—"
                ) : (
                  <span className={`rounded-full border px-2 py-0.5 text-sm ${levelStyle(monitoring.highest_alert_level)}`}>
                    {monitoring.highest_alert_severity} ({monitoring.highest_alert_level})
                  </span>
                )}
              </Stat>
              <Stat label="Latest detection">
                <span className="text-sm">{shortTime(monitoring?.latest_detection)}</span>
              </Stat>
            </div>

            <div className="mt-5 rounded-lg border border-slate-700 bg-slate-900 p-4">
              <p className="text-sm font-semibold text-cyan-400">Reassessment recommendations</p>
              <p className="mt-1 text-xs text-slate-500">
                Advisory only. Wazuh evidence never changes your risk ratings automatically.
              </p>

              {advice.length === 0 ? (
                <p className="mt-3 text-sm text-slate-400">
                  No reassessment suggested by the current evidence.
                </p>
              ) : (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-yellow-200">
                  {advice.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between">
              <h3 className="font-semibold">Alert history</h3>
              <button
                type="button"
                onClick={() => setShowLinkDialog(true)}
                className="flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium hover:bg-cyan-700"
              >
                <Link2 size={16} />
                Link alert
              </button>
            </div>

            {linked.length === 0 ? (
              <div className="mt-4 rounded-lg border border-dashed border-slate-700 p-8 text-center text-slate-500">
                No Wazuh alerts are linked to this risk yet.
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {linked.map((item) => {
                  const alert = item.alert;
                  const open = !!expanded[alert.id];
                  const ai = item.ai_analysis;

                  return (
                    <div key={item.link_id} className="rounded-lg border border-slate-700 bg-slate-900 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full border px-2 py-0.5 text-xs ${levelStyle(alert.level)}`}>
                          {alert.severity} ({alert.level})
                        </span>
                        <span className="text-xs text-slate-400">
                          Alert #{alert.id} · Rule {alert.rule_id || "—"} · {alert.agent || "Unknown"}
                        </span>
                        {alert.mitre && <span className="text-xs text-purple-300">{alert.mitre}</span>}
                      </div>

                      <p className="mt-2 text-sm">{alert.description || "—"}</p>

                      <p className="mt-1 text-xs text-slate-500">
                        {shortTime(alert.timestamp)} · Status: {alert.investigation_status}
                        {" · "}Linked {shortTime(item.linked_at)} by {item.linked_by}
                      </p>

                      {item.notes && (
                        <p className="mt-2 text-xs italic text-slate-400">Note: {item.notes}</p>
                      )}

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setExpanded((prev) => ({ ...prev, [alert.id]: !open }))}
                          className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs hover:bg-slate-700"
                        >
                          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          {open ? "Hide evidence" : "View evidence"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleUnlink(alert.id)}
                          className="flex items-center gap-1 rounded-lg bg-red-500/15 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/25"
                        >
                          <Unlink size={14} />
                          Unlink
                        </button>
                      </div>

                      {open && (
                        <div className="mt-3 space-y-3">
                          <div>
                            <p className="mb-1 text-xs text-slate-400">Full log</p>
                            <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs text-cyan-100">
                              {alert.full_log || "No full log available."}
                            </pre>
                          </div>

                          {alert.investigation_notes && (
                            <div>
                              <p className="mb-1 text-xs text-slate-400">Investigation notes</p>
                              <p className="whitespace-pre-wrap text-sm text-slate-300">
                                {alert.investigation_notes}
                              </p>
                            </div>
                          )}

                          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                            <p className="text-xs font-semibold text-cyan-400">AI threat analysis</p>

                            {!ai ? (
                              <p className="mt-1 text-xs text-slate-500">
                                No AI analysis is available for this alert.
                              </p>
                            ) : (
                              <dl className="mt-2 space-y-2 text-sm">
                                <div><dt className="text-xs text-slate-500">Threat summary</dt><dd>{ai.threat_summary}</dd></div>
                                <div><dt className="text-xs text-slate-500">Risk level</dt><dd>{ai.risk_level}</dd></div>
                                <div><dt className="text-xs text-slate-500">Attack type</dt><dd>{ai.attack_type}</dd></div>
                                {ai.mitre_technique && <div><dt className="text-xs text-slate-500">MITRE technique</dt><dd>{ai.mitre_technique}</dd></div>}
                                {ai.impact && <div><dt className="text-xs text-slate-500">Impact</dt><dd>{ai.impact}</dd></div>}
                                {ai.recommendations && <div><dt className="text-xs text-slate-500">Recommendations</dt><dd className="whitespace-pre-wrap">{ai.recommendations}</dd></div>}
                                {ai.confidence != null && <div><dt className="text-xs text-slate-500">Confidence</dt><dd>{ai.confidence}</dd></div>}
                              </dl>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {showLinkDialog && (
        <LinkAlertDialog
          riskId={risk.id}
          onClose={() => setShowLinkDialog(false)}
          onLinked={async () => {
            await load();
            if (onChanged) onChanged();
          }}
        />
      )}
    </div>
  );
}

export default LinkedEvidenceDrawer;