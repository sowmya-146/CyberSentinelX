import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getWazuhAlerts } from "../services/wazuhService";

function WazuhAlerts({ onAlertsLoaded }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [assignedFilter, setAssignedFilter] = useState("All");

  async function loadAlerts() {
    try {
      const data = await getWazuhAlerts();

      setAlerts(data);

      if (onAlertsLoaded) {
        onAlertsLoaded(data);
      }
    } catch (error) {
      console.error("Failed to load Wazuh alerts:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlerts();

    const interval = setInterval(loadAlerts, 10000);

    return () => clearInterval(interval);
  }, []);

  const filteredAlerts = alerts.filter((alert) => {
    // ================================
    // SEVERITY
    // ================================

    const severityMatch =
      filter === "All" ||
      (filter === "Critical" && alert.level >= 12) ||
      (filter === "High" &&
        alert.level >= 9 &&
        alert.level < 12) ||
      (filter === "Medium" &&
        alert.level >= 6 &&
        alert.level < 9) ||
      (filter === "Low" && alert.level < 6);

    // ================================
    // SEARCH
    // ================================

    const searchValue = search.toLowerCase().trim();

    const searchMatch =
      !searchValue ||
      String(alert.alert_id || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(alert.agent || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(alert.rule_id || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(alert.description || "")
        .toLowerCase()
        .includes(searchValue);

    // ================================
    // INVESTIGATION STATUS
    // ================================

    const statusMatch =
      statusFilter === "All" ||
      (alert.investigation_status || "New") === statusFilter;

    // ================================
    // ASSIGNED ANALYST
    // ================================

    const assignedMatch =
      assignedFilter === "All" ||
      (alert.assigned_to || "Unassigned") === assignedFilter;

    return (
      severityMatch &&
      searchMatch &&
      statusMatch &&
      assignedMatch
    );
  });

  function severityLabel(level) {
    const value = Number(level);

    if (value >= 12) return "Critical";
    if (value >= 9) return "High";
    if (value >= 6) return "Medium";

    return "Low";
  }

  function severityClass(level) {
    const value = Number(level);

    if (value >= 12) {
      return "bg-red-600/20 text-red-400";
    }

    if (value >= 9) {
      return "bg-orange-600/20 text-orange-400";
    }

    if (value >= 6) {
      return "bg-yellow-600/20 text-yellow-400";
    }

    return "bg-green-600/20 text-green-400";
  }

  if (loading) {
    return (
      <div className="bg-slate-900 rounded-xl p-6">
        <p className="text-slate-400">
          Loading Wazuh alerts...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="p-6 border-b border-slate-800">

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

          <div>
            <h2 className="text-xl font-semibold text-white">
              Wazuh Security Alerts
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              Live alerts collected from Wazuh
            </p>
          </div>

          <div className="text-sm text-slate-500">
            Showing{" "}
            <span className="text-cyan-400 font-semibold">
              {filteredAlerts.length}
            </span>{" "}
            of{" "}
            <span className="text-white font-semibold">
              {alerts.length}
            </span>{" "}
            alerts
          </div>

        </div>


        {/* =====================================================
            FILTER TOOLBAR
        ====================================================== */}

        <div className="flex flex-col xl:flex-row gap-3 mt-5">

          {/* SEARCH */}

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alert, agent, rule..."
            className="
              bg-slate-800
              text-white
              px-4
              py-2
              rounded-lg
              border
              border-slate-700
              outline-none
              focus:border-cyan-500
              w-full
              xl:w-72
            "
          />


          {/* SEVERITY */}

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="
              bg-slate-800
              text-white
              px-4
              py-2
              rounded-lg
              border
              border-slate-700
              outline-none
              focus:border-cyan-500
            "
          >
            <option value="All">
              All Severity
            </option>

            <option value="Critical">
              Critical
            </option>

            <option value="High">
              High
            </option>

            <option value="Medium">
              Medium
            </option>

            <option value="Low">
              Low
            </option>
          </select>


          {/* STATUS */}

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="
              bg-slate-800
              text-white
              px-4
              py-2
              rounded-lg
              border
              border-slate-700
              outline-none
              focus:border-cyan-500
            "
          >
            <option value="All">
              All Status
            </option>

            <option value="New">
              New
            </option>

            <option value="Investigating">
              Investigating
            </option>

            <option value="Resolved">
              Resolved
            </option>

            <option value="False Positive">
              False Positive
            </option>
          </select>


          {/* ASSIGNED ANALYST */}

          <select
            value={assignedFilter}
            onChange={(e) =>
              setAssignedFilter(e.target.value)
            }
            className="
              bg-slate-800
              text-white
              px-4
              py-2
              rounded-lg
              border
              border-slate-700
              outline-none
              focus:border-cyan-500
            "
          >
            <option value="All">
              All Analysts
            </option>

            <option value="Unassigned">
              Unassigned
            </option>

            <option value="SOC Analyst">
              SOC Analyst
            </option>

            <option value="Security Analyst">
              Security Analyst
            </option>

            <option value="Incident Responder">
              Incident Responder
            </option>

            <option value="GRC Analyst">
              GRC Analyst
            </option>
          </select>


          {/* CLEAR FILTERS */}

          <button
            onClick={() => {
              setSearch("");
              setFilter("All");
              setStatusFilter("All");
              setAssignedFilter("All");
            }}
            className="
              bg-slate-800
              hover:bg-slate-700
              text-slate-300
              border
              border-slate-700
              px-4
              py-2
              rounded-lg
              transition
            "
          >
            Clear
          </button>

        </div>

      </div>


      {/* =====================================================
          TABLE
      ====================================================== */}

      <div className="overflow-x-auto">

        <table className="w-full text-sm">

          <thead className="bg-slate-800/60 text-slate-400">

            <tr>

              <th className="text-left p-4">
                Severity
              </th>

              <th className="text-left p-4">
                Agent
              </th>

              <th className="text-left p-4">
                Rule ID
              </th>

              <th className="text-left p-4">
                Description
              </th>

              <th className="text-left p-4">
                MITRE
              </th>

              <th className="text-left p-4">
                Status
              </th>

              <th className="text-left p-4">
                Assigned To
              </th>

              <th className="text-left p-4">
                Timestamp
              </th>

              <th className="text-left p-4">
                Actions
              </th>

            </tr>

          </thead>


          <tbody>

            {filteredAlerts.map((alert) => (

              <tr
                key={alert.id}
                className="
                  border-t
                  border-slate-800
                  hover:bg-slate-800/40
                "
              >

                {/* SEVERITY */}

                <td className="p-4">

                  <span
                    className={`
                      px-3
                      py-1
                      rounded-full
                      text-xs
                      font-semibold
                      ${severityClass(alert.level)}
                    `}
                  >
                    {severityLabel(alert.level)}
                  </span>

                </td>


                {/* AGENT */}

                <td className="p-4 text-slate-300">
                  {alert.agent || "Unknown"}
                </td>


                {/* RULE */}

                <td className="p-4 text-cyan-400">
                  {alert.rule_id || "-"}
                </td>


                {/* DESCRIPTION */}

                <td className="p-4 text-slate-300 max-w-md">
                  {alert.description || "-"}
                </td>


                {/* MITRE */}

                <td className="p-4 text-purple-400">
                  {alert.mitre || "-"}
                </td>


                {/* STATUS */}

                <td className="p-4">

                  <span
                    className="
                      px-3
                      py-1
                      rounded-full
                      text-xs
                      font-semibold
                      bg-slate-800
                      text-slate-300
                      border
                      border-slate-700
                    "
                  >
                    {alert.investigation_status || "New"}
                  </span>

                </td>


                {/* ASSIGNED */}

                <td className="p-4">

                  <span
                    className="
                      text-cyan-400
                      whitespace-nowrap
                    "
                  >
                    {alert.assigned_to || "Unassigned"}
                  </span>

                </td>


                {/* TIMESTAMP */}

                <td className="p-4 text-slate-400 whitespace-nowrap">
                  {alert.timestamp || "-"}
                </td>
                <td className="p-4">
                  <Link
                    to={`/wazuh-alert/${alert.id}`}
                    className="
                      inline-block
                      bg-cyan-600
                      hover:bg-cyan-500
                      text-white
                      px-4
                      py-2
                      rounded-lg
                      text-sm
                      font-semibold
                      transition
                    "
                  >
                    View Details
                  </Link>
                </td>

              </tr>

            ))}

          </tbody>

        </table>


        {/* EMPTY STATE */}

        {filteredAlerts.length === 0 && (

          <div className="p-10 text-center">

            <p className="text-slate-500">
              No alerts found.
            </p>

            {(search ||
              filter !== "All" ||
              statusFilter !== "All" ||
              assignedFilter !== "All") && (

              <button
                onClick={() => {
                  setSearch("");
                  setFilter("All");
                  setStatusFilter("All");
                  setAssignedFilter("All");
                }}
                className="
                  mt-4
                  text-cyan-400
                  hover:text-cyan-300
                  text-sm
                "
              >
                Clear filters
              </button>

            )}

          </div>

        )}

      </div>

    </div>
  );
}

export default WazuhAlerts;