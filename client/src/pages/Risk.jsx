import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import { useNotifications } from "../context/NotificationContext";
import {
  getRisks,
  createRisk,
  updateRisk,
  deleteRisk,
} from "../services/riskService";
import ExportButtons from "../components/ExportButtons";
import LinkedEvidenceDrawer, {
  levelStyle,
  shortTime,
} from "../components/LinkedEvidenceDrawer";
import { getMonitoringSummary } from "../services/riskIntelligenceService";
import RiskLiveFeed from "../components/RiskLiveFeed";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  Search,
  Pencil,
  Trash2,
  Plus,
  ClipboardList,
  RefreshCw,
  X,
  Link2,
} from "lucide-react";

const emptyForm = {
  title: "",
  description: "",
  category: "",
  asset: "",
  threat: "",
  vulnerability: "",
  likelihood: 3,
  impact: 3,
  owner: "",
  treatment_strategy: "Mitigate",
  treatment_plan: "",
  target_date: "",
  residual_likelihood: 3,
  residual_impact: 3,
  status: "Open",
  review_date: "",
};

const statuses = [
  "Open",
  "Under Assessment",
  "Treatment In Progress",
  "Accepted",
  "Closed",
];

const treatments = ["Avoid", "Mitigate", "Transfer", "Accept"];

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-white outline-none focus:border-cyan-500";

const labelClass = "mb-2 block text-sm font-medium text-slate-300";

function getSeverity(score) {
  if (score <= 4) return "Low";
  if (score <= 9) return "Medium";
  if (score <= 16) return "High";
  return "Critical";
}

function severityStyle(severity) {
  const styles = {
    Critical: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    High: "bg-red-500/15 text-red-300 border-red-500/30",
    Medium: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
    Low: "bg-green-500/15 text-green-300 border-green-500/30",
  };

  return styles[severity] || styles.Low;
}

function statusStyle(status) {
  const styles = {
    Open: "bg-red-500/15 text-red-300",
    "Under Assessment": "bg-yellow-500/15 text-yellow-300",
    "Treatment In Progress": "bg-blue-500/15 text-blue-300",
    Accepted: "bg-purple-500/15 text-purple-300",
    Closed: "bg-green-500/15 text-green-300",
  };

  return styles[status] || "bg-slate-700 text-slate-300";
}

function isOverdue(risk) {
  if (!risk.target_date || risk.status === "Closed") return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(`${risk.target_date}T00:00:00`);

  return target < today;
}

// Severity is always derived from the stored inherent score, so the
// label can never disagree with the score shown beside it.
function inherentSeverity(risk) {
  return getSeverity(risk.inherent_score ?? 0);
}

function SectionTitle({ children, first = false }) {
  return (
    <h3
      className={`mb-4 border-b border-slate-700 pb-2 font-semibold text-cyan-400 ${
        first ? "" : "mt-8"
      }`}
    >
      {children}
    </h3>
  );
}

function Risk() {
  const { addNotification } = useNotifications();

  const [risks, setRisks] = useState([]);
  const [monitoring, setMonitoring] = useState({});
  const [evidenceRisk, setEvidenceRisk] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const recordsPerPage = 8;

  const inherentScore = Number(form.likelihood) * Number(form.impact);
  const residualScore =
    Number(form.residual_likelihood) * Number(form.residual_impact);

  const formInherentSeverity = getSeverity(inherentScore);
  const formResidualSeverity = getSeverity(residualScore);

  // ---------------------------------------------------------
  // DATA LOADING
  // Wazuh monitoring loads separately, so the register keeps
  // working when Wazuh data is unavailable.
  // ---------------------------------------------------------

  async function loadMonitoring() {
    try {
      const data = await getMonitoringSummary();
      const map = {};

      (Array.isArray(data) ? data : []).forEach((item) => {
        map[item.risk_id] = item;
      });

      setMonitoring(map);
    } catch (err) {
      console.error("Wazuh monitoring unavailable:", err);
    }
  }

  async function loadRisks(showLoading = false) {
    if (showLoading) setLoading(true);

    try {
      const data = await getRisks();
      setRisks(Array.isArray(data) ? data : []);
      setError("");
      loadMonitoring();
    } catch (err) {
      console.error("Risk loading error:", err);
      setError(err.message || "Unable to load risks.");
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  useEffect(() => {
    loadRisks(true);

    const intervalId = setInterval(() => {
      loadRisks();
    }, 10000);

    return () => clearInterval(intervalId);
  }, []);

  // ---------------------------------------------------------
  // FORM
  // ---------------------------------------------------------

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: [
        "likelihood",
        "impact",
        "residual_likelihood",
        "residual_impact",
      ].includes(name)
        ? Number(value)
        : value,
    }));
  }

  function preparePayload() {
    return {
      ...form,
      title: form.title.trim(),
      category: form.category.trim(),
      owner: form.owner.trim(),
      description: form.description.trim() || null,
      asset: form.asset.trim() || null,
      threat: form.threat.trim() || null,
      vulnerability: form.vulnerability.trim() || null,
      treatment_plan: form.treatment_plan.trim() || null,
      target_date: form.target_date || null,
      review_date: form.review_date || null,
      likelihood: Number(form.likelihood),
      impact: Number(form.impact),
      residual_likelihood: Number(form.residual_likelihood),
      residual_impact: Number(form.residual_impact),
    };
  }

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setFormError("");
    setShowForm(true);
  }

  function handleEdit(risk) {
    setEditingId(risk.id);

    setForm({
      title: risk.title || "",
      description: risk.description || "",
      category: risk.category || "",
      asset: risk.asset || "",
      threat: risk.threat || "",
      vulnerability: risk.vulnerability || "",
      likelihood: risk.likelihood ?? 3,
      impact: risk.impact ?? 3,
      owner: risk.owner || "",
      treatment_strategy: risk.treatment_strategy || "Mitigate",
      treatment_plan: risk.treatment_plan || "",
      target_date: risk.target_date || "",
      residual_likelihood: risk.residual_likelihood ?? 3,
      residual_impact: risk.residual_impact ?? 3,
      status: risk.status || "Open",
      review_date: risk.review_date || "",
    });

    setFormError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.title.trim() || !form.category.trim() || !form.owner.trim()) {
      setFormError("Please enter the risk title, category and owner.");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      const payload = preparePayload();

      if (editingId) {
        await updateRisk(editingId, payload);
        addNotification(`Risk Updated: ${payload.title}`);
      } else {
        await createRisk(payload);
        addNotification(`New Risk Created: ${payload.title}`);
      }

      closeForm();
      setCurrentPage(1);

      await loadRisks();
    } catch (err) {
      console.error("Risk save error:", err);
      setFormError(err.message || "Unable to save risk.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this risk?"
    );

    if (!confirmed) return;

    try {
      await deleteRisk(id);
      addNotification("Risk Deleted");
      await loadRisks();
    } catch (err) {
      setError(err.message || "Unable to delete risk.");
    }
  }

  function clearFilters() {
    setSearchTerm("");
    setSeverityFilter("All");
    setStatusFilter("All");
    setCurrentPage(1);
  }

  // ---------------------------------------------------------
  // DERIVED DATA
  // ---------------------------------------------------------

  const filteredRisks = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return risks.filter((risk) => {
      const searchMatch =
        !search ||
        [
          risk.title,
          risk.category,
          risk.owner,
          risk.asset,
          risk.threat,
        ].some((value) => (value || "").toLowerCase().includes(search));

      const severityMatch =
        severityFilter === "All" || inherentSeverity(risk) === severityFilter;

      const statusMatch =
        statusFilter === "All" || risk.status === statusFilter;

      return searchMatch && severityMatch && statusMatch;
    });
  }, [risks, searchTerm, severityFilter, statusFilter]);

  const criticalCount = risks.filter(
    (risk) => inherentSeverity(risk) === "Critical"
  ).length;

  const treatmentCount = risks.filter(
    (risk) => risk.status === "Treatment In Progress"
  ).length;

  const overdueCount = risks.filter(isOverdue).length;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRisks.length / recordsPerPage)
  );

  const paginatedRisks = filteredRisks.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const filtersActive =
    searchTerm || severityFilter !== "All" || statusFilter !== "All";

  const exportData = filteredRisks.map((risk) => ({
    ...risk,
    wazuh_event_count: monitoring[risk.id]?.linked_alert_count ?? 0,
  }));

  // ---------------------------------------------------------
  // UI
  // ---------------------------------------------------------

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-slate-950 text-white">
      <Sidebar />

      <main className="min-w-0 w-full flex-1 overflow-x-hidden p-4 md:p-6 lg:p-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
          <div>
            <h1 className="text-3xl font-bold text-cyan-400 md:text-4xl">
              Risk Register
            </h1>
            <p className="mt-2 text-slate-400">
              Identify, assess, treat and monitor organizational risks.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            

            <button
              type="button"
              onClick={() => loadRisks(true)}
              className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 hover:bg-slate-800"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <ExportButtons title="Risk Register" data={exportData} />
          </div>
        </div>

        {/* Summary cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Total Risks</p>
              <ClipboardList className="text-cyan-400" />
            </div>
            <h2 className="mt-3 text-4xl font-bold text-cyan-400">
              {risks.length}
            </h2>
          </div>

          <div className="rounded-xl border border-purple-900 bg-slate-900 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Critical Risks</p>
              <ShieldAlert className="text-purple-400" />
            </div>
            <h2 className="mt-3 text-4xl font-bold text-purple-400">
              {criticalCount}
            </h2>
          </div>

          <div className="rounded-xl border border-blue-900 bg-slate-900 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Treatment In Progress</p>
              <CheckCircle className="text-blue-400" />
            </div>
            <h2 className="mt-3 text-4xl font-bold text-blue-400">
              {treatmentCount}
            </h2>
          </div>

          <div className="rounded-xl border border-red-900 bg-slate-900 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Overdue Risks</p>
              <AlertTriangle className="text-red-400" />
            </div>
            <h2 className="mt-3 text-4xl font-bold text-red-400">
              {overdueCount}
            </h2>
          </div>
        </div>

        {/* Page-level error */}
        {error && (
          <div className="mt-6 flex items-start justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            <p>{error}</p>
            <button type="button" onClick={() => setError("")}>
              <X size={18} />
            </button>
          </div>
        )}
                <RiskLiveFeed risks={risks} onOpenRisk={setEvidenceRisk} />

        {/* Register card: header, filters and table together */}
        <section className="mt-8 w-full min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  Risk Assessment Register
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Auto-detected from Wazuh, assessed and treated by your team
                </p>
              </div>

              <div className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-cyan-400">
                  {filteredRisks.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-white">
                  {risks.length}
                </span>{" "}
                risks
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 xl:flex-row">
              <div className="relative xl:w-80">
                <Search
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />
                <input
                  className={`${inputClass} pl-10`}
                  placeholder="Search title, asset, owner..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              <select
                className={`${inputClass} xl:w-48`}
                value={severityFilter}
                onChange={(e) => {
                  setSeverityFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Severities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <select
                className={`${inputClass} xl:w-56`}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Statuses</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-slate-300 transition hover:bg-slate-700"
              >
                Clear
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-10 text-center text-slate-400">
              Loading risk records...
            </div>
          ) : filteredRisks.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-slate-500">
                {risks.length === 0
                  ? "No risks yet. Click New Risk to create your first assessment."
                  : "No risks match your filters."}
              </p>

              {filtersActive && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 text-sm text-cyan-400 hover:text-cyan-300"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-800/60 text-slate-400">
                  <tr>
                    <th className="p-4 text-left">Risk</th>
                    <th className="p-4 text-center">Inherent</th>
                    <th className="p-4 text-center">Residual</th>
                    <th className="p-4 text-left">Status</th>
                    <th className="p-4 text-left">Owner</th>
                    <th className="p-4 text-left">Wazuh Evidence</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedRisks.map((risk) => {
                    const evidence = monitoring[risk.id];
                    const residualSeverity = getSeverity(
                      risk.residual_score ?? 0
                    );
                    const overdue = isOverdue(risk);

                    return (
                      <tr
                        key={risk.id}
                        className="border-t border-slate-800 hover:bg-slate-800/40"
                      >
                        {/* Risk */}
                        <td className="max-w-xs p-4">
                          <p className="font-medium text-white">
                            {risk.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {risk.asset || "No asset"} · {risk.category}
                          </p>
                          <p className="mt-1 text-xs text-slate-600">
                            ID: {risk.id}
                          </p>
                        </td>

                        {/* Inherent */}
                        <td className="p-4 text-center">
                          <p className="font-semibold">
                            {risk.inherent_score ?? 0}/25
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-xs ${severityStyle(
                              inherentSeverity(risk)
                            )}`}
                          >
                            {inherentSeverity(risk)}
                          </span>
                        </td>

                        {/* Residual */}
                        <td className="p-4 text-center">
                          <p className="font-semibold">
                            {risk.residual_score ?? 0}/25
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-xs ${severityStyle(
                              residualSeverity
                            )}`}
                          >
                            {residualSeverity}
                          </span>
                        </td>

                        {/* Status, treatment and due date */}
                        <td className="p-4">
                          <span
                            className={`rounded-full px-2 py-1 text-xs ${statusStyle(
                              risk.status
                            )}`}
                          >
                            {risk.status}
                          </span>
                          <p className="mt-2 text-xs text-slate-400">
                            {risk.treatment_strategy || "—"}
                            {risk.target_date && (
                              <span
                                className={
                                  overdue ? " text-red-400" : " text-slate-500"
                                }
                              >
                                {" · Due "}
                                {risk.target_date}
                                {overdue ? " (Overdue)" : ""}
                              </span>
                            )}
                          </p>
                        </td>

                        {/* Owner */}
                        <td className="p-4 text-slate-300">{risk.owner}</td>

                        {/* Wazuh evidence */}
                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() => setEvidenceRisk(risk)}
                            title="View linked Wazuh evidence"
                            className="group text-left"
                          >
                            <span className="flex items-center gap-2 font-semibold text-cyan-400 group-hover:text-cyan-300">
                              <Link2 size={15} />
                              {evidence?.linked_alert_count ?? "—"}
                              <span className="text-xs font-normal text-slate-500">
                                linked
                              </span>
                            </span>

                            {evidence?.highest_alert_level != null && (
                              <span
                                className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-xs ${levelStyle(
                                  evidence.highest_alert_level
                                )}`}
                              >
                                {evidence.highest_alert_severity} (
                                {evidence.highest_alert_level})
                              </span>
                            )}

                            {evidence?.latest_detection && (
                              <span className="mt-1 block text-xs text-slate-500">
                                {shortTime(evidence.latest_detection)}
                              </span>
                            )}
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="p-4">
                          <div className="flex justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(risk)}
                              className="rounded-lg bg-yellow-500/15 p-2 text-yellow-300 hover:bg-yellow-500/25"
                              title="Edit risk"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(risk.id)}
                              className="rounded-lg bg-red-500/15 p-2 text-red-300 hover:bg-red-500/25"
                              title="Delete risk"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && filteredRisks.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 p-4">
              <p className="text-sm text-slate-400">
                Page {currentPage} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                  className="rounded-lg bg-slate-800 px-4 py-2 disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                  className="rounded-lg bg-slate-800 px-4 py-2 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="py-8 text-center text-sm text-slate-600">
          CyberSentinelX Risk Register
        </div>

        {/* Create / Edit popup (all six sections) */}
        {showForm && (
          <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/70 p-4">
            <form
              onSubmit={handleSubmit}
              className="my-6 w-full max-w-4xl rounded-xl border border-slate-700 bg-slate-900 p-5 md:p-7"
            >
              <div className="mb-6 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">
                    {editingId ? "Update Risk Assessment" : "Create New Risk"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Complete the risk identification, assessment and treatment
                    details.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {editingId && (
                    <span className="rounded-full bg-yellow-500/15 px-3 py-1 text-sm text-yellow-300">
                      Editing Risk #{editingId}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={closeForm}
                    className="text-slate-400 hover:text-white"
                    title="Close"
                  >
                    <X size={22} />
                  </button>
                </div>
              </div>

              {formError && (
                <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {formError}
                </div>
              )}

              {/* 1. Identification */}
              <SectionTitle first>1. Risk Identification</SectionTitle>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Risk Title *</label>
                  <input
                    className={inputClass}
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Unauthorized database access"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Category *</label>
                  <input
                    className={inputClass}
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="e.g. Access Control"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Affected Asset</label>
                  <input
                    className={inputClass}
                    name="asset"
                    value={form.asset}
                    onChange={handleChange}
                    placeholder="e.g. Customer Database"
                  />
                </div>

                <div>
                  <label className={labelClass}>Threat</label>
                  <input
                    className={inputClass}
                    name="threat"
                    value={form.threat}
                    onChange={handleChange}
                    placeholder="e.g. Unauthorized access"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Vulnerability</label>
                  <input
                    className={inputClass}
                    name="vulnerability"
                    value={form.vulnerability}
                    onChange={handleChange}
                    placeholder="e.g. Weak authentication controls"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Risk Description</label>
                  <textarea
                    className={inputClass}
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Describe the risk and its potential consequences..."
                  />
                </div>
              </div>

              {/* 2. Inherent assessment */}
              <SectionTitle>2. Inherent Risk Assessment</SectionTitle>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Likelihood (1–5)</label>
                  <select
                    className={inputClass}
                    name="likelihood"
                    value={form.likelihood}
                    onChange={handleChange}
                  >
                    <option value={1}>1 - Rare</option>
                    <option value={2}>2 - Unlikely</option>
                    <option value={3}>3 - Possible</option>
                    <option value={4}>4 - Likely</option>
                    <option value={5}>5 - Almost Certain</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Impact (1–5)</label>
                  <select
                    className={inputClass}
                    name="impact"
                    value={form.impact}
                    onChange={handleChange}
                  >
                    <option value={1}>1 - Insignificant</option>
                    <option value={2}>2 - Minor</option>
                    <option value={3}>3 - Moderate</option>
                    <option value={4}>4 - Major</option>
                    <option value={5}>5 - Severe</option>
                  </select>
                </div>

                <div className="rounded-lg border border-slate-700 bg-slate-800 p-4 md:col-span-2">
                  <p className="text-sm text-slate-400">
                    Calculated Inherent Risk
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <span className="text-3xl font-bold">
                      {inherentScore}/25
                    </span>
                    <span
                      className={`rounded-full border px-3 py-1 text-sm ${severityStyle(
                        formInherentSeverity
                      )}`}
                    >
                      {formInherentSeverity}
                    </span>
                    <span className="text-sm text-slate-400">
                      Likelihood × Impact
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Ownership */}
              <SectionTitle>3. Risk Ownership</SectionTitle>

              <div>
                <label className={labelClass}>Risk Owner *</label>
                <input
                  className={inputClass}
                  name="owner"
                  value={form.owner}
                  onChange={handleChange}
                  placeholder="e.g. Security Team"
                  required
                />
              </div>

              {/* 4. Treatment */}
              <SectionTitle>4. Risk Treatment</SectionTitle>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Treatment Strategy</label>
                  <select
                    className={inputClass}
                    name="treatment_strategy"
                    value={form.treatment_strategy}
                    onChange={handleChange}
                  >
                    {treatments.map((treatment) => (
                      <option key={treatment} value={treatment}>
                        {treatment}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Target Completion Date</label>
                  <input
                    className={inputClass}
                    type="date"
                    name="target_date"
                    value={form.target_date}
                    onChange={handleChange}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Treatment Plan</label>
                  <textarea
                    className={inputClass}
                    name="treatment_plan"
                    value={form.treatment_plan}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Describe the actions planned to address this risk..."
                  />
                </div>
              </div>

              {/* 5. Residual assessment */}
              <SectionTitle>5. Residual Risk Assessment</SectionTitle>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Residual Likelihood (1–5)
                  </label>
                  <select
                    className={inputClass}
                    name="residual_likelihood"
                    value={form.residual_likelihood}
                    onChange={handleChange}
                  >
                    {[1, 2, 3, 4, 5].map((number) => (
                      <option key={number} value={number}>
                        {number}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Residual Impact (1–5)</label>
                  <select
                    className={inputClass}
                    name="residual_impact"
                    value={form.residual_impact}
                    onChange={handleChange}
                  >
                    {[1, 2, 3, 4, 5].map((number) => (
                      <option key={number} value={number}>
                        {number}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-lg border border-slate-700 bg-slate-800 p-4 md:col-span-2">
                  <p className="text-sm text-slate-400">
                    Calculated Residual Risk
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <span className="text-3xl font-bold">
                      {residualScore}/25
                    </span>
                    <span
                      className={`rounded-full border px-3 py-1 text-sm ${severityStyle(
                        formResidualSeverity
                      )}`}
                    >
                      {formResidualSeverity}
                    </span>
                    <span className="text-sm text-slate-400">
                      Risk remaining after treatment
                    </span>
                  </div>
                </div>
              </div>

              {/* 6. Lifecycle */}
              <SectionTitle>6. Risk Lifecycle</SectionTitle>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Risk Status</label>
                  <select
                    className={inputClass}
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Next Review Date</label>
                  <input
                    className={inputClass}
                    type="date"
                    name="review_date"
                    value={form.review_date}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-cyan-600 px-6 py-3 font-medium hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <RefreshCw size={18} className="animate-spin" />
                  ) : (
                    <Plus size={18} />
                  )}
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Risk"
                    : "Create Risk"}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg bg-slate-700 px-6 py-3 hover:bg-slate-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Linked Wazuh evidence drawer */}
        {evidenceRisk && (
          <LinkedEvidenceDrawer
            risk={evidenceRisk}
            onClose={() => setEvidenceRisk(null)}
            onChanged={loadMonitoring}
          />
        )}
      </main>
    </div>
  );
}

export default Risk;