
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import ExportButtons from "../components/ExportButtons";

import {
  getCompliance,
  createCompliance,
  updateCompliance,
  deleteCompliance,
} from "../services/complianceService";

import {
  getControls,
  createControl,
  updateControl,
  deleteControl,
} from "../services/complianceControlService";

import {
  getEvidence,
  createEvidence,
  updateEvidence,
  deleteEvidence,
} from "../services/complianceEvidenceService";

import {
  getAuditReadiness,
  updateAuditReadiness,
} from "../services/auditReadinessService";

import {
  ShieldCheck,
  FileCheck,
  Search,
  Pencil,
  Trash2,
  Plus,
  ClipboardList,
  FileText,
  AlertTriangle,
  CalendarDays,
  RefreshCw,
  CheckCircle,
  X,
} from "lucide-react";

const inputClass =
  "w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-cyan-500";

const buttonClass =
  "px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition";

const controlStatuses = [
  "Implemented",
  "Partially Implemented",
  "Not Implemented",
  "Not Applicable",
];

function Compliance() {
  const emptyForm = {
    standard: "",
    framework: "",
    status: "In Progress",
    compliance_percentage: 0,
    owner: "",
  };

  const emptyControl = {
    compliance_id: "",
    control_id: "",
    control_name: "",
    description: "",
    category: "",
    owner: "",
    status: "Not Implemented",
    implementation_notes: "",
    target_date: "",
  };

  const emptyEvidence = {
    control_id: "",
    evidence_name: "",
    evidence_type: "Document",
    description: "",
    file_reference: "",
    uploaded_by: "",
    status: "Pending Review",
  };

  const [records, setRecords] = useState([]);
  const [controls, setControls] = useState([]);
  const [evidence, setEvidence] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [controlForm, setControlForm] = useState(emptyControl);
  const [evidenceForm, setEvidenceForm] = useState(emptyEvidence);

  const [editingId, setEditingId] = useState(null);
  const [editingControlId, setEditingControlId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [activeTab, setActiveTab] = useState("Overview");
  const [selectedFramework, setSelectedFramework] = useState("All");
  const [selectedControl, setSelectedControl] = useState("All");

  const [readiness, setReadiness] = useState({
    target_days: 45,
    target_date: "",
    status: "Preparing",
    notes: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const recordsPerPage = 5;

  // -----------------------------
  // LOAD DATABASE DATA
  // -----------------------------

  async function loadAll() {
    try {
      const [frameworkData, controlData, evidenceData, readinessData] =
        await Promise.all([
          getCompliance(),
          getControls(),
          getEvidence(),
          getAuditReadiness(),
        ]);

      setRecords(frameworkData);
      setControls(controlData);
      setEvidence(evidenceData);

      setReadiness({
        target_days: readinessData.target_days,
        target_date: readinessData.target_date || "",
        status: readinessData.status,
        notes: readinessData.notes || "",
      });

      setError("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to load compliance data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();

    const interval = setInterval(loadAll, 15000);

    return () => clearInterval(interval);
  }, []);

  // -----------------------------
  // FRAMEWORK MANAGEMENT
  // -----------------------------

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.standard.trim() || !form.framework.trim() || !form.owner.trim()) {
      alert("Please complete all required framework fields.");
      return;
    }

    setSaving(true);

    try {
      if (editingId) {
        await updateCompliance(editingId, form);
      } else {
        await createCompliance(form);
      }

      setForm(emptyForm);
      setEditingId(null);

      await loadAll();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(item) {
    setEditingId(item.id);

    setForm({
      standard: item.standard,
      framework: item.framework,
      status: item.status,
      compliance_percentage: item.compliance_percentage,
      owner: item.owner,
    });

    setActiveTab("Frameworks");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this compliance framework?")) return;

    try {
      await deleteCompliance(id);
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  // -----------------------------
  // CONTROL MANAGEMENT
  // -----------------------------

  async function handleControlSubmit(e) {
    e.preventDefault();

    if (
      !controlForm.compliance_id ||
      !controlForm.control_id.trim() ||
      !controlForm.control_name.trim()
    ) {
      alert("Select a framework and enter the control ID and name.");
      return;
    }

    const payload = {
      ...controlForm,
      compliance_id: Number(controlForm.compliance_id),
      target_date: controlForm.target_date || null,
    };

    setSaving(true);

    try {
      if (editingControlId) {
        await updateControl(editingControlId, {
          control_id: payload.control_id,
          control_name: payload.control_name,
          description: payload.description,
          category: payload.category,
          owner: payload.owner,
          status: payload.status,
          implementation_notes: payload.implementation_notes,
          target_date: payload.target_date,
        });
      } else {
        await createControl(payload);
      }

      setControlForm(emptyControl);
      setEditingControlId(null);

      await loadAll();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleControlEdit(item) {
    setEditingControlId(item.id);

    setControlForm({
      compliance_id: String(item.compliance_id),
      control_id: item.control_id,
      control_name: item.control_name,
      description: item.description || "",
      category: item.category || "",
      owner: item.owner || "",
      status: item.status,
      implementation_notes: item.implementation_notes || "",
      target_date: item.target_date || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleControlDelete(id) {
    if (!window.confirm("Delete this control and its evidence?")) return;

    try {
      await deleteControl(id);
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  }

  // -----------------------------
  // EVIDENCE MANAGEMENT
  // -----------------------------

  async function handleEvidenceSubmit(e) {
    e.preventDefault();

    if (
      !evidenceForm.control_id ||
      !evidenceForm.evidence_name.trim() ||
      !evidenceForm.uploaded_by.trim()
    ) {
      alert("Select a control and complete the required evidence fields.");
      return;
    }

    const payload = {
      ...evidenceForm,
      control_id: Number(evidenceForm.control_id),
    };

    setSaving(true);

    try {
      await createEvidence(payload);

      setEvidenceForm(emptyEvidence);

      await loadAll();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleEvidenceStatus(id, status) {
    try {
      await updateEvidence(id, { status });
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleEvidenceDelete(id) {
    if (!window.confirm("Delete this evidence record?")) return;

    try {
      await deleteEvidence(id);
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  }

  // -----------------------------
  // AUDIT READINESS
  // -----------------------------

  async function handleReadinessSubmit(e) {
    e.preventDefault();

    setSaving(true);

    try {
      const result = await updateAuditReadiness({
        target_days: Number(readiness.target_days),
        target_date: readiness.target_date || null,
        status: readiness.status,
        notes: readiness.notes,
      });

      setReadiness({
        target_days: result.target_days,
        target_date: result.target_date || "",
        status: result.status,
        notes: result.notes || "",
      });

      alert("Audit readiness settings updated successfully.");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  // -----------------------------
  // DERIVED LIVE STATISTICS
  // -----------------------------

  const completedCount = records.filter(
    (item) => item.status === "Completed"
  ).length;

  const inProgressCount = records.filter(
    (item) => item.status === "In Progress"
  ).length;

  const averageCompliance = records.length
    ? Math.round(
        records.reduce(
          (sum, item) => sum + Number(item.compliance_percentage || 0),
          0
        ) / records.length
      )
    : 0;

  const implementedCount = controls.filter(
    (item) => item.status === "Implemented"
  ).length;

  const gapControls = controls.filter(
    (item) =>
      item.status === "Not Implemented" ||
      item.status === "Partially Implemented"
  );

  const pendingEvidence = evidence.filter(
    (item) => item.status === "Pending Review"
  ).length;

  const approvedEvidence = evidence.filter(
    (item) => item.status === "Approved"
  ).length;

  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (item.standard || "").toLowerCase().includes(search) ||
        (item.framework || "").toLowerCase().includes(search) ||
        (item.owner || "").toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [records, searchTerm, statusFilter]);

  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage);

  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const filteredControls = controls.filter((item) => {
    const frameworkMatch =
      selectedFramework === "All" ||
      String(item.compliance_id) === selectedFramework;

    const search = searchTerm.toLowerCase();

    const searchMatch =
      (item.control_id || "").toLowerCase().includes(search) ||
      (item.control_name || "").toLowerCase().includes(search);

    return frameworkMatch && searchMatch;
  });

  const filteredEvidence = evidence.filter((item) => {
    return (
      selectedControl === "All" ||
      String(item.control_id) === selectedControl
    );
  });

  const tabs = [
    "Overview",
    "Frameworks",
    "Controls",
    "Evidence",
    "Gaps",
    "Audit Readiness",
  ];

  function progressColor(value) {
    if (value >= 90) return "bg-green-500";
    if (value >= 70) return "bg-yellow-500";
    return "bg-red-500";
  }

  function statusColor(status) {
    if (
      status === "Completed" ||
      status === "Implemented" ||
      status === "Approved"
    ) {
      return "bg-green-900 text-green-300";
    }

    if (
      status === "In Progress" ||
      status === "Partially Implemented" ||
      status === "Pending Review" ||
      status === "Preparing"
    ) {
      return "bg-yellow-900 text-yellow-300";
    }

    return "bg-red-900 text-red-300";
  }

  const selectedFrameworkName = (id) => {
    const item = records.find((record) => record.id === Number(id));
    return item ? item.framework : "Unknown Framework";
  };

  const selectedControlName = (id) => {
    const item = controls.find((control) => control.id === Number(id));
    return item ? `${item.control_id} - ${item.control_name}` : "Unknown Control";
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />

      <main className="flex-1 min-w-0 p-5 md:p-8 overflow-x-hidden">
        {/* HEADER */}
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-cyan-400">
              Compliance Management
            </h1>
            <p className="text-slate-400 mt-2">
              Monitor frameworks, controls, evidence and audit readiness.
            </p>
          </div>

          <button
            onClick={loadAll}
            className={`${buttonClass} bg-slate-800 hover:bg-slate-700`}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mt-5 bg-red-950 border border-red-800 text-red-300 p-4 rounded-lg">
            {error}
          </div>
        )}

        {/* NAVIGATION */}
        <div className="flex gap-2 overflow-x-auto mt-8 pb-3">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 rounded-lg whitespace-nowrap transition ${
                activeTab === tab
                  ? "bg-cyan-600 text-white"
                  : "bg-slate-900 text-slate-400 hover:bg-slate-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-12 text-center text-slate-400">
            Loading compliance information...
          </div>
        ) : (
          <>
            {/* =====================================
                OVERVIEW
            ====================================== */}
            {activeTab === "Overview" && (
              <section className="mt-6 space-y-8">
                <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  <StatCard
                    title="Frameworks"
                    value={records.length}
                    icon={<ShieldCheck className="text-cyan-400" />}
                  />

                  <StatCard
                    title="Average Compliance"
                    value={`${averageCompliance}%`}
                    icon={<FileCheck className="text-green-400" />}
                  />

                  <StatCard
                    title="Total Controls"
                    value={controls.length}
                    icon={<ClipboardList className="text-blue-400" />}
                  />

                  <StatCard
                    title="Compliance Gaps"
                    value={gapControls.length}
                    icon={<AlertTriangle className="text-red-400" />}
                  />
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                    <h2 className="text-xl font-semibold mb-5">
                      Framework Overview
                    </h2>

                    {records.length === 0 ? (
                      <EmptyMessage message="No frameworks added yet." />
                    ) : (
                      <div className="space-y-5">
                        {records.map((item) => (
                          <div key={item.id}>
                            <div className="flex justify-between gap-3 mb-2">
                              <div>
                                <p className="font-medium">{item.framework}</p>
                                <p className="text-xs text-slate-400">
                                  {item.standard}
                                </p>
                              </div>
                              <span className="text-cyan-400 font-semibold">
                                {item.compliance_percentage}%
                              </span>
                            </div>

                            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${progressColor(
                                  item.compliance_percentage
                                )}`}
                                style={{
                                  width: `${Math.min(
                                    100,
                                    Math.max(0, item.compliance_percentage)
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                    <h2 className="text-xl font-semibold mb-5">
                      Control Implementation
                    </h2>

                    <div className="space-y-5">
                      <OverviewBar
                        title="Implemented"
                        value={implementedCount}
                        total={controls.length}
                        color="bg-green-500"
                      />

                      <OverviewBar
                        title="Partially Implemented"
                        value={
                          controls.filter(
                            (c) => c.status === "Partially Implemented"
                          ).length
                        }
                        total={controls.length}
                        color="bg-yellow-500"
                      />

                      <OverviewBar
                        title="Not Implemented"
                        value={
                          controls.filter(
                            (c) => c.status === "Not Implemented"
                          ).length
                        }
                        total={controls.length}
                        color="bg-red-500"
                      />

                      <OverviewBar
                        title="Evidence Approved"
                        value={approvedEvidence}
                        total={evidence.length}
                        color="bg-cyan-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  <StatCard
                    title="Completed Frameworks"
                    value={completedCount}
                    icon={<CheckCircle className="text-green-400" />}
                  />

                  <StatCard
                    title="In Progress Frameworks"
                    value={inProgressCount}
                    icon={<RefreshCw className="text-yellow-400" />}
                  />

                  <StatCard
                    title="Pending Evidence"
                    value={pendingEvidence}
                    icon={<FileText className="text-yellow-400" />}
                  />

                  <StatCard
                    title="Audit Target"
                    value={`${readiness.target_days} Days`}
                    icon={<CalendarDays className="text-cyan-400" />}
                  />
                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                  <h2 className="text-xl font-semibold mb-4">
                    Recent Evidence
                  </h2>

                  {evidence.length === 0 ? (
                    <EmptyMessage message="No evidence records available." />
                  ) : (
                    <div className="space-y-3">
                      {evidence.slice(0, 5).map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap justify-between gap-3 border-b border-slate-800 pb-3"
                        >
                          <div>
                            <p className="font-medium">{item.evidence_name}</p>
                            <p className="text-sm text-slate-400">
                              {selectedControlName(item.control_id)}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs h-fit ${statusColor(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* =====================================
                FRAMEWORK MANAGEMENT
            ====================================== */}
            {activeTab === "Frameworks" && (
              <section className="mt-6 space-y-6">
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                  <h2 className="text-xl font-semibold mb-5">
                    {editingId ? "Update Framework" : "Add Compliance Framework"}
                  </h2>

                  <form onSubmit={handleSubmit}>
                    <div className="grid md:grid-cols-2 gap-4">
                      <input
                        required
                        className={inputClass}
                        placeholder="Standard (e.g. ISO/IEC 27001:2022)"
                        value={form.standard}
                        onChange={(e) =>
                          setForm({ ...form, standard: e.target.value })
                        }
                      />

                      <input
                        required
                        className={inputClass}
                        placeholder="Framework (e.g. ISO 27001)"
                        value={form.framework}
                        onChange={(e) =>
                          setForm({ ...form, framework: e.target.value })
                        }
                      />

                      <select
                        className={inputClass}
                        value={form.status}
                        onChange={(e) =>
                          setForm({ ...form, status: e.target.value })
                        }
                      >
                        <option>Completed</option>
                        <option>In Progress</option>
                        <option>Pending</option>
                      </select>

                      <input
                        type="number"
                        min="0"
                        max="100"
                        required
                        className={inputClass}
                        placeholder="Compliance percentage"
                        value={form.compliance_percentage}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            compliance_percentage: Number(e.target.value),
                          })
                        }
                      />

                      <input
                        required
                        className={`${inputClass} md:col-span-2`}
                        placeholder="Framework Owner"
                        value={form.owner}
                        onChange={(e) =>
                          setForm({ ...form, owner: e.target.value })
                        }
                      />
                    </div>

                    <div className="flex gap-3 mt-5">
                      <button
                        disabled={saving}
                        className={`${buttonClass} bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50`}
                      >
                        <Plus size={18} />
                        {saving
                          ? "Saving..."
                          : editingId
                          ? "Update Framework"
                          : "Add Framework"}
                      </button>

                      {editingId && (
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className={`${buttonClass} bg-slate-700`}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      className={inputClass}
                      placeholder="Search standard, framework or owner..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                      }}
                    />

                    <select
                      className={inputClass}
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      <option value="All">All Status</option>
                      <option value="Completed">Completed</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>

                  <div className="mt-4">
                    <ExportButtons
                      title="Compliance Report"
                      data={filteredRecords}
                    />
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-x-auto">
                  <table className="w-full min-w-[1100px] text-sm">
                    <thead className="bg-slate-800">
                      <tr>
                        {[
                          "Standard",
                          "Framework",
                          "Owner",
                          "Compliance",
                          "Status",
                          "Wazuh Events",
                          "Failed Controls",
                          "Source",
                          "Last Detected",
                          "Actions",
                        ].map((heading) => (
                          <th key={heading} className="p-4 text-left">
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {paginatedRecords.map((item) => (
                        <tr
                          key={item.id}
                          className="border-t border-slate-700 hover:bg-slate-800"
                        >
                          <td className="p-4">{item.standard}</td>
                          <td className="p-4">{item.framework}</td>
                          <td className="p-4">{item.owner}</td>

                          <td className="p-4">
                            <div className="w-32">
                              <div className="h-2 bg-slate-700 rounded-full">
                                <div
                                  className={`h-2 rounded-full ${progressColor(
                                    item.compliance_percentage
                                  )}`}
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.max(0, item.compliance_percentage)
                                    )}%`,
                                  }}
                                />
                              </div>
                              <span className="text-xs text-slate-300">
                                {item.compliance_percentage}%
                              </span>
                            </div>
                          </td>

                          <td className="p-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs ${statusColor(
                                item.status
                              )}`}
                            >
                              {item.status}
                            </span>
                          </td>

                          <td className="p-4 text-center text-cyan-400">
                            {item.wazuh_event_count ?? 0}
                          </td>

                          <td className="p-4 text-center">
                            <span
                              className={
                                (item.failed_control_count ?? 0) > 0
                                  ? "text-red-400"
                                  : "text-green-400"
                              }
                            >
                              {item.failed_control_count ?? 0}
                            </span>
                          </td>

                          <td className="p-4">{item.source ?? "Manual"}</td>

                          <td className="p-4 whitespace-nowrap text-slate-400">
                            {item.last_detected
                              ? new Date(item.last_detected).toLocaleString()
                              : "Never"}
                          </td>

                          <td className="p-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEdit(item)}
                                className="bg-yellow-600 px-3 py-2 rounded-lg"
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                onClick={() => handleDelete(item.id)}
                                className="bg-red-600 px-3 py-2 rounded-lg"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {paginatedRecords.length === 0 && (
                        <tr>
                          <td
                            colSpan="10"
                            className="p-8 text-center text-slate-400"
                          >
                            No compliance frameworks found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-4">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => p - 1)}
                      className="bg-slate-800 px-4 py-2 rounded-lg disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <span>
                      {currentPage} / {totalPages}
                    </span>

                    <button
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage((p) => p + 1)}
                      className="bg-slate-800 px-4 py-2 rounded-lg disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* =====================================
                CONTROL REGISTER
            ====================================== */}
            {activeTab === "Controls" && (
              <section className="mt-6 space-y-6">
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                  <h2 className="text-xl font-semibold mb-5">
                    {editingControlId ? "Update Control" : "Add Control"}
                  </h2>

                  {records.length === 0 ? (
                    <EmptyMessage message="Create a framework before adding controls." />
                  ) : (
                    <form onSubmit={handleControlSubmit}>
                      <div className="grid md:grid-cols-2 gap-4">
                        <select
                          required
                          className={inputClass}
                          value={controlForm.compliance_id}
                          onChange={(e) =>
                            setControlForm({
                              ...controlForm,
                              compliance_id: e.target.value,
                            })
                          }
                        >
                          <option value="">Select Framework</option>
                          {records.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.framework}
                            </option>
                          ))}
                        </select>

                        <input
                          required
                          className={inputClass}
                          placeholder="Control ID (e.g. A.5.1)"
                          value={controlForm.control_id}
                          onChange={(e) =>
                            setControlForm({
                              ...controlForm,
                              control_id: e.target.value,
                            })
                          }
                        />

                        <input
                          required
                          className={inputClass}
                          placeholder="Control Name"
                          value={controlForm.control_name}
                          onChange={(e) =>
                            setControlForm({
                              ...controlForm,
                              control_name: e.target.value,
                            })
                          }
                        />

                        <input
                          className={inputClass}
                          placeholder="Category"
                          value={controlForm.category}
                          onChange={(e) =>
                            setControlForm({
                              ...controlForm,
                              category: e.target.value,
                            })
                          }
                        />

                        <input
                          className={inputClass}
                          placeholder="Control Owner"
                          value={controlForm.owner}
                          onChange={(e) =>
                            setControlForm({
                              ...controlForm,
                              owner: e.target.value,
                            })
                          }
                        />

                        <select
                          className={inputClass}
                          value={controlForm.status}
                          onChange={(e) =>
                            setControlForm({
                              ...controlForm,
                              status: e.target.value,
                            })
                          }
                        >
                          {controlStatuses.map((status) => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>

                        <input
                          type="date"
                          className={inputClass}
                          value={controlForm.target_date}
                          onChange={(e) =>
                            setControlForm({
                              ...controlForm,
                              target_date: e.target.value,
                            })
                          }
                        />

                        <textarea
                          className={inputClass}
                          placeholder="Description"
                          value={controlForm.description}
                          onChange={(e) =>
                            setControlForm({
                              ...controlForm,
                              description: e.target.value,
                            })
                          }
                        />

                        <textarea
                          className={`${inputClass} md:col-span-2`}
                          placeholder="Implementation Notes"
                          value={controlForm.implementation_notes}
                          onChange={(e) =>
                            setControlForm({
                              ...controlForm,
                              implementation_notes: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="flex gap-3 mt-5">
                        <button
                          disabled={saving}
                          className={`${buttonClass} bg-cyan-600`}
                        >
                          <Plus size={17} />
                          {editingControlId ? "Update Control" : "Add Control"}
                        </button>

                        {editingControlId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingControlId(null);
                              setControlForm(emptyControl);
                            }}
                            className={`${buttonClass} bg-slate-700`}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                  <div className="grid md:grid-cols-2 gap-4">
                    <select
                      className={inputClass}
                      value={selectedFramework}
                      onChange={(e) => setSelectedFramework(e.target.value)}
                    >
                      <option value="All">All Frameworks</option>
                      {records.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.framework}
                        </option>
                      ))}
                    </select>

                    <input
                      className={inputClass}
                      placeholder="Search control ID or name"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-x-auto">
                  <table className="w-full min-w-[900px]">
                    <thead className="bg-slate-800">
                      <tr>
                        {[
                          "Control ID",
                          "Control Name",
                          "Framework",
                          "Owner",
                          "Status",
                          "Target Date",
                          "Actions",
                        ].map((heading) => (
                          <th key={heading} className="p-4 text-left">
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {filteredControls.map((item) => (
                        <tr
                          key={item.id}
                          className="border-t border-slate-700"
                        >
                          <td className="p-4 text-cyan-400 font-semibold">
                            {item.control_id}
                          </td>
                          <td className="p-4">{item.control_name}</td>
                          <td className="p-4">
                            {selectedFrameworkName(item.compliance_id)}
                          </td>
                          <td className="p-4">{item.owner || "Unassigned"}</td>
                          <td className="p-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs ${statusColor(
                                item.status
                              )}`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="p-4">
                            {item.target_date || "Not set"}
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleControlEdit(item)}
                                className="bg-yellow-600 p-2 rounded-lg"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={() => handleControlDelete(item.id)}
                                className="bg-red-600 p-2 rounded-lg"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {filteredControls.length === 0 && (
                        <tr>
                          <td
                            colSpan="7"
                            className="p-8 text-center text-slate-400"
                          >
                            No controls found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* =====================================
                EVIDENCE MANAGEMENT
            ====================================== */}
            {activeTab === "Evidence" && (
              <section className="mt-6 space-y-6">
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                  <h2 className="text-xl font-semibold mb-5">
                    Add Compliance Evidence
                  </h2>

                  {controls.length === 0 ? (
                    <EmptyMessage message="Add compliance controls before adding evidence." />
                  ) : (
                    <form onSubmit={handleEvidenceSubmit}>
                      <div className="grid md:grid-cols-2 gap-4">
                        <select
                          required
                          className={inputClass}
                          value={evidenceForm.control_id}
                          onChange={(e) =>
                            setEvidenceForm({
                              ...evidenceForm,
                              control_id: e.target.value,
                            })
                          }
                        >
                          <option value="">Select Control</option>
                          {controls.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.control_id} - {item.control_name}
                            </option>
                          ))}
                        </select>

                        <input
                          required
                          className={inputClass}
                          placeholder="Evidence Name"
                          value={evidenceForm.evidence_name}
                          onChange={(e) =>
                            setEvidenceForm({
                              ...evidenceForm,
                              evidence_name: e.target.value,
                            })
                          }
                        />

                        <select
                          className={inputClass}
                          value={evidenceForm.evidence_type}
                          onChange={(e) =>
                            setEvidenceForm({
                              ...evidenceForm,
                              evidence_type: e.target.value,
                            })
                          }
                        >
                          <option>Document</option>
                          <option>Screenshot</option>
                          <option>Policy</option>
                          <option>Log</option>
                          <option>Report</option>
                          <option>Other</option>
                        </select>

                        <input
                          required
                          className={inputClass}
                          placeholder="Uploaded By"
                          value={evidenceForm.uploaded_by}
                          onChange={(e) =>
                            setEvidenceForm({
                              ...evidenceForm,
                              uploaded_by: e.target.value,
                            })
                          }
                        />

                        <input
                          className={`${inputClass} md:col-span-2`}
                          placeholder="File reference or document location"
                          value={evidenceForm.file_reference}
                          onChange={(e) =>
                            setEvidenceForm({
                              ...evidenceForm,
                              file_reference: e.target.value,
                            })
                          }
                        />

                        <textarea
                          className={`${inputClass} md:col-span-2`}
                          placeholder="Evidence Description"
                          value={evidenceForm.description}
                          onChange={(e) =>
                            setEvidenceForm({
                              ...evidenceForm,
                              description: e.target.value,
                            })
                          }
                        />
                      </div>

                      <button
                        disabled={saving}
                        className={`${buttonClass} bg-cyan-600 mt-5`}
                      >
                        <Plus size={17} />
                        Add Evidence
                      </button>
                    </form>
                  )}
                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                  <select
                    className={inputClass}
                    value={selectedControl}
                    onChange={(e) => setSelectedControl(e.target.value)}
                  >
                    <option value="All">All Controls</option>
                    {controls.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.control_id} - {item.control_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-x-auto">
                  <table className="w-full min-w-[850px]">
                    <thead className="bg-slate-800">
                      <tr>
                        {[
                          "Evidence",
                          "Control",
                          "Type",
                          "Uploaded By",
                          "Uploaded At",
                          "Status",
                          "Actions",
                        ].map((heading) => (
                          <th key={heading} className="p-4 text-left">
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {filteredEvidence.map((item) => (
                        <tr
                          key={item.id}
                          className="border-t border-slate-700"
                        >
                          <td className="p-4">{item.evidence_name}</td>
                          <td className="p-4">
                            {selectedControlName(item.control_id)}
                          </td>
                          <td className="p-4">{item.evidence_type}</td>
                          <td className="p-4">{item.uploaded_by}</td>
                          <td className="p-4 text-sm text-slate-400">
                            {item.uploaded_at
                              ? new Date(item.uploaded_at).toLocaleDateString()
                              : "-"}
                          </td>
                          <td className="p-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs ${statusColor(
                                item.status
                              )}`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              {item.status !== "Approved" && (
                                <button
                                  onClick={() =>
                                    handleEvidenceStatus(item.id, "Approved")
                                  }
                                  className="bg-green-700 p-2 rounded-lg"
                                  title="Approve evidence"
                                >
                                  <CheckCircle size={15} />
                                </button>
                              )}

                              <button
                                onClick={() =>
                                  handleEvidenceStatus(
                                    item.id,
                                    "Pending Review"
                                  )
                                }
                                className="bg-yellow-700 p-2 rounded-lg"
                                title="Mark pending review"
                              >
                                <RefreshCw size={15} />
                              </button>

                              <button
                                onClick={() => handleEvidenceDelete(item.id)}
                                className="bg-red-600 p-2 rounded-lg"
                                title="Delete evidence"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {filteredEvidence.length === 0 && (
                        <tr>
                          <td
                            colSpan="7"
                            className="p-8 text-center text-slate-400"
                          >
                            No evidence records found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* =====================================
                COMPLIANCE GAPS
            ====================================== */}
            {activeTab === "Gaps" && (
              <section className="mt-6 space-y-6">
                <div className="grid sm:grid-cols-3 gap-5">
                  <StatCard
                    title="Total Controls"
                    value={controls.length}
                    icon={<ClipboardList className="text-cyan-400" />}
                  />

                  <StatCard
                    title="Identified Gaps"
                    value={gapControls.length}
                    icon={<AlertTriangle className="text-red-400" />}
                  />

                  <StatCard
                    title="Implemented Controls"
                    value={implementedCount}
                    icon={<ShieldCheck className="text-green-400" />}
                  />
                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                  <h2 className="text-xl font-semibold mb-2">
                    Identified Compliance Gaps
                  </h2>
                  <p className="text-slate-400 text-sm mb-5">
                    Controls marked Not Implemented or Partially Implemented
                    are listed here automatically.
                  </p>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px]">
                      <thead className="bg-slate-800">
                        <tr>
                          <th className="p-4 text-left">Control ID</th>
                          <th className="p-4 text-left">Control</th>
                          <th className="p-4 text-left">Framework</th>
                          <th className="p-4 text-left">Owner</th>
                          <th className="p-4 text-left">Gap Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {gapControls.map((item) => (
                          <tr
                            key={item.id}
                            className="border-t border-slate-700"
                          >
                            <td className="p-4 text-cyan-400">
                              {item.control_id}
                            </td>
                            <td className="p-4">{item.control_name}</td>
                            <td className="p-4">
                              {selectedFrameworkName(item.compliance_id)}
                            </td>
                            <td className="p-4">
                              {item.owner || "Unassigned"}
                            </td>
                            <td className="p-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs ${statusColor(
                                  item.status
                                )}`}
                              >
                                {item.status}
                              </span>
                            </td>
                          </tr>
                        ))}

                        {gapControls.length === 0 && (
                          <tr>
                            <td
                              colSpan="5"
                              className="p-8 text-center text-green-400"
                            >
                              No compliance gaps identified in the current
                              control register.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {/* =====================================
                AUDIT READINESS
            ====================================== */}
            {activeTab === "Audit Readiness" && (
              <section className="mt-6 space-y-6">
                <div className="grid md:grid-cols-3 gap-5">
                  <StatCard
                    title="Target Preparation Period"
                    value={`${readiness.target_days} Days`}
                    icon={<CalendarDays className="text-cyan-400" />}
                  />

                  <StatCard
                    title="Controls With Gaps"
                    value={gapControls.length}
                    icon={<AlertTriangle className="text-red-400" />}
                  />

                  <StatCard
                    title="Pending Evidence"
                    value={pendingEvidence}
                    icon={<FileText className="text-yellow-400" />}
                  />
                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                  <h2 className="text-xl font-semibold mb-2">
                    Next Audit Readiness
                  </h2>

                  <p className="text-slate-400 text-sm mb-6">
                    Configure your internal preparation target. This is a
                    readiness planning target, not a confirmed external audit
                    date.
                  </p>

                  <form onSubmit={handleReadinessSubmit}>
                    <div className="grid md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">
                          Target Preparation Days
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="3650"
                          required
                          className={inputClass}
                          value={readiness.target_days}
                          onChange={(e) =>
                            setReadiness({
                              ...readiness,
                              target_days: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-slate-400 mb-2">
                          Target Date (Optional)
                        </label>
                        <input
                          type="date"
                          className={inputClass}
                          value={readiness.target_date}
                          onChange={(e) =>
                            setReadiness({
                              ...readiness,
                              target_date: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-slate-400 mb-2">
                          Preparation Status
                        </label>
                        <select
                          className={inputClass}
                          value={readiness.status}
                          onChange={(e) =>
                            setReadiness({
                              ...readiness,
                              status: e.target.value,
                            })
                          }
                        >
                          <option>Preparing</option>
                          <option>In Progress</option>
                          <option>Ready for Internal Review</option>
                          <option>Ready for Audit</option>
                          <option>On Hold</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm text-slate-400 mb-2">
                          Preparation Notes
                        </label>
                        <textarea
                          className={inputClass}
                          placeholder="Preparation activities and pending tasks..."
                          value={readiness.notes}
                          onChange={(e) =>
                            setReadiness({
                              ...readiness,
                              notes: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <button
                      disabled={saving}
                      className={`${buttonClass} bg-cyan-600 hover:bg-cyan-700 mt-6 disabled:opacity-50`}
                    >
                      <CalendarDays size={18} />
                      Save Readiness Settings
                    </button>
                  </form>
                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                  <h2 className="text-xl font-semibold mb-4">
                    Readiness Checklist Summary
                  </h2>

                  <div className="space-y-4">
                    <ChecklistRow
                      title="Compliance frameworks configured"
                      done={records.length > 0}
                    />
                    <ChecklistRow
                      title="Control register populated"
                      done={controls.length > 0}
                    />
                    <ChecklistRow
                      title="No outstanding implementation gaps"
                      done={gapControls.length === 0 && controls.length > 0}
                    />
                    <ChecklistRow
                      title="Evidence records available"
                      done={evidence.length > 0}
                    />
                    <ChecklistRow
                      title="All evidence reviewed"
                      done={evidence.length > 0 && pendingEvidence === 0}
                    />
                  </div>

                  <p className="text-xs text-slate-500 mt-5">
                    These checklist items are calculated from the current
                    database records. They do not constitute an audit opinion
                    or certification.
                  </p>
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

// =====================================
// REUSABLE COMPONENTS
// =====================================

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
      <div className="flex justify-between items-center">
        <p className="text-slate-400">{title}</p>
        {icon}
      </div>
      <h2 className="text-3xl font-bold mt-4">{value}</h2>
    </div>
  );
}

function OverviewBar({ title, value, total, color }) {
  const percentage = total ? Math.round((value / total) * 100) : 0;

  return (
    <div>
      <div className="flex justify-between mb-2 text-sm">
        <span className="text-slate-300">{title}</span>
        <span className="text-slate-400">
          {value} / {total}
        </span>
      </div>
      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function EmptyMessage({ message }) {
  return (
    <p className="text-slate-400 text-center py-6">{message}</p>
  );
}

function ChecklistRow({ title, done }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3">
      <span className="text-slate-300">{title}</span>
      {done ? (
        <CheckCircle className="text-green-400" size={20} />
      ) : (
        <AlertTriangle className="text-yellow-400" size={20} />
      )}
    </div>
  );
}

export default Compliance;
