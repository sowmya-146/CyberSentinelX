
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import {
  getWazuhAlerts,
  updateWazuhAlertStatus,
  updateWazuhAlertNotes,
  assignWazuhAlert,
  getWazuhInvestigationHistory
} from "../services/wazuhService";


function WazuhAlertDetails() {

  const { id } = useParams();
  const navigate = useNavigate();


  // =========================================================
  // STATE
  // =========================================================

  const [alert, setAlert] = useState(null);

  const [loading, setLoading] = useState(true);

  const [investigationStatus, setInvestigationStatus] =
    useState("New");

  const [updatingStatus, setUpdatingStatus] =
    useState(false);

  const [investigationNotes, setInvestigationNotes] =
    useState("");

  const [savingNotes, setSavingNotes] =
    useState(false);

  const [assignedTo, setAssignedTo] =
    useState("");

  const [updatingAssignment, setUpdatingAssignment] =
    useState(false);
  
  const [investigationHistory, setInvestigationHistory] = useState([]);


  // =========================================================
  // LOAD ALERT
  // =========================================================

  useEffect(() => {

    async function loadAlert() {

      try {

        const alerts = await getWazuhAlerts();

        const selectedAlert = alerts.find(
          (item) =>
            String(item.id) === String(id)
        );

        const history =
          await getWazuhInvestigationHistory(id);

        setInvestigationHistory(history);


        setAlert(
          selectedAlert || null
        );


        if (selectedAlert) {

          setInvestigationStatus(
            selectedAlert.investigation_status ||
            "New"
          );


          setInvestigationNotes(
            selectedAlert.investigation_notes ||
            ""
          );

          setAssignedTo(
            selectedAlert.assigned_to || ""
          );

        }

      } catch (error) {

        console.error(
          "Failed to load Wazuh alert:",
          error
        );

      } 
      finally {

        setLoading(false);

      }

    }


    loadAlert();

  }, [id]);


  // =========================================================
  // SEVERITY LABEL
  // =========================================================

  function severityLabel(level) {

    const value = Number(level);


    if (value >= 14) {
      return "Critical";
    }


    if (value >= 12) {
      return "High";
    }


    if (value >= 6) {
      return "Medium";
    }


    return "Low";

  }


  // =========================================================
  // SEVERITY CLASS
  // =========================================================

  function severityClass(level) {

    const value = Number(level);


    if (value >= 14) {

      return (
        "bg-red-600/20 text-red-400 " +
        "border border-red-700"
      );

    }


    if (value >= 12) {

      return (
        "bg-orange-600/20 text-orange-400 " +
        "border border-orange-700"
      );

    }


    if (value >= 6) {

      return (
        "bg-yellow-600/20 text-yellow-400 " +
        "border border-yellow-700"
      );

    }


    return (
      "bg-green-600/20 text-green-400 " +
      "border border-green-700"
    );

  }


  // =========================================================
  // INVESTIGATION STATUS CLASS
  // =========================================================

  function investigationStatusClass(status) {

    switch (status) {

      case "Investigating":

        return (
          "bg-yellow-600/20 " +
          "text-yellow-400 " +
          "border-yellow-700"
        );


      case "Resolved":

        return (
          "bg-green-600/20 " +
          "text-green-400 " +
          "border-green-700"
        );


      case "False Positive":

        return (
          "bg-purple-600/20 " +
          "text-purple-400 " +
          "border-purple-700"
        );


      case "New":

      default:

      return (
          "bg-cyan-600/20 " +
          "text-cyan-400 " +
          "border-cyan-700"
        );

    }

  }


  // =========================================================
  // UPDATE INVESTIGATION STATUS
  // =========================================================

  async function handleStatusChange(e) {

    const newStatus =
      e.target.value;

    const oldStatus =
      investigationStatus;


    setInvestigationStatus(
      newStatus
    );

    setUpdatingStatus(true);


    try {

      const response =
        await updateWazuhAlertStatus(
          alert.id,
          newStatus
        );


      console.log(
        "Investigation status updated:",
        response
      );


      setAlert((previous) => ({

        ...previous,

        investigation_status:
          newStatus,

      }));
      await loadInvestigationHistory();


    } catch (error) {

      console.error(
        "Failed to update investigation status:",
        error
      );


      window.alert(
        "Failed to update investigation status."
      );


      setInvestigationStatus(
        oldStatus
      );

    } finally {

      setUpdatingStatus(false);

    }

  }

  async function handleAssignmentChange(e) {

  const newAssignee = e.target.value;

  const oldAssignee = assignedTo;

  setAssignedTo(newAssignee);

  setUpdatingAssignment(true);

  try {

    const response =
      await assignWazuhAlert(
        alert.id,
        newAssignee
      );

    console.log(
      "Alert assignment updated:",
      response
    );

    setAlert((previous) => ({
      ...previous,
      assigned_to: newAssignee,
    }));
    await loadInvestigationHistory();

  } catch (error) {

    console.error(
      "Failed to update alert assignment:",
      error
    );

    window.alert(
      "Failed to update alert assignment."
    );

    setAssignedTo(oldAssignee);

  } finally {

    setUpdatingAssignment(false);

  }

}


  // =========================================================
  // SAVE INVESTIGATION NOTES
  // =========================================================

  async function handleSaveNotes() {

    setSavingNotes(true);


    try {

      const response =
        await updateWazuhAlertNotes(
          alert.id,
          investigationNotes
        );


      console.log(
        "Investigation notes updated:",
        response
      );


      setAlert((previous) => ({

        ...previous,

        investigation_notes:
          investigationNotes,

      }));
      await loadInvestigationHistory();


      window.alert(
        "Investigation notes saved successfully."
      );


    } 
    catch (error) {

  console.error(
    "Failed to save investigation notes:",
    error
  );

  console.error(
    "Backend response:",
    error.response?.data
  );

  window.alert(
    error.response?.data?.detail
      ? JSON.stringify(error.response.data.detail)
      : "Failed to save investigation notes."
  );

} 
    finally {

      setSavingNotes(false);

    }

  }

  async function loadInvestigationHistory() {
  try {
    const history = await getWazuhInvestigationHistory(id);
    setInvestigationHistory(history);
  } catch (error) {
    console.error(
      "Failed to load investigation history:",
      error
    );
  }
}


  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (

      <div
        className="
          min-h-screen
          bg-slate-950
          text-white
          flex
          items-center
          justify-center
        "
      >

        <p className="text-cyan-400 text-xl">

          Loading Wazuh alert...

        </p>

      </div>

    );

  }


  // =========================================================
  // ALERT NOT FOUND
  // =========================================================

  if (!alert) {

    return (

      <div
        className="
          min-h-screen
          bg-slate-950
          text-white
          flex
        "
      >

        <Sidebar />


        <main className="flex-1 p-8">

          <div
            className="
              bg-slate-900
              border
              border-red-800
              rounded-xl
              p-8
            "
          >

            <h1
              className="
                text-2xl
                font-bold
                text-red-400
              "
            >

              Alert Not Found

            </h1>


            <p className="text-slate-400 mt-2">

              The requested Wazuh alert
              could not be found.

            </p>


            <button
              onClick={() => navigate(-1)}
              className="
                bg-slate-800
                hover:bg-slate-700
                border
                border-slate-700
                text-white
                px-6
                py-4
                rounded-lg
                transition
                font-semibold
              "
            >
              ← Back to Security Operations
            </button>

          </div>

        </main>

      </div>

    );

  }


  // =========================================================
  // MAIN PAGE
  // =========================================================

  return (

    <div
      className="
        flex
        min-h-screen
        bg-slate-950
        text-white
      "
    >

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <Sidebar />


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main
        className="
          flex-1
          min-w-0
          p-5
          md:p-8
        "
      >


        {/* ===================================================
            HEADER
        =================================================== */}

        <div
          className="
            flex
            flex-col
            md:flex-row
            md:items-center
            md:justify-between
            gap-4
            mb-8
          "
        >

          <div>

            <p
              className="
                text-sm
                text-cyan-400
                font-semibold
              "
            >

              WAZUH SECURITY MONITORING

            </p>


            <h1
              className="
                text-3xl
                md:text-4xl
                font-bold
                mt-2
              "
            >

              Alert Details

            </h1>


            <p
              className="
                text-slate-400
                mt-2
              "
            >

              Detailed investigation information
              for this Wazuh alert.

            </p>

          </div>


          <button
            onClick={() => navigate(-1)}
            className="
              bg-slate-800
              hover:bg-slate-700
              border
              border-slate-700
              text-white
              px-6
              py-4
              rounded-lg
              transition
              font-semibold
            "
          >
            ← Back to Security Operations
          </button>

        </div>


        {/* ===================================================
            ALERT SUMMARY
        =================================================== */}

        <section
          className="
            bg-slate-900
            border
            border-slate-800
            rounded-xl
            p-6
          "
        >

          <div
            className="
              flex
              flex-col
              lg:flex-row
              lg:items-center
              lg:justify-between
              gap-5
            "
          >

            <div>

              <p className="text-slate-500 text-sm">

                Alert Description

              </p>


              <h2
                className="
                  text-2xl
                  font-semibold
                  mt-2
                "
              >

                {alert.description ||
                  "Unknown Alert"}

              </h2>

            </div>


            <span
              className={`
                px-4
                py-2
                rounded-full
                text-sm
                font-semibold
                ${severityClass(alert.level)}
              `}
            >

              {severityLabel(
                alert.level
              )}

            </span>

          </div>

        </section>


        {/* ===================================================
            INVESTIGATION STATUS
        =================================================== */}

        <section
          className="
            mt-6
            bg-slate-900
            border
            border-cyan-900
            rounded-xl
            p-6
          "
        >

          <div
            className="
              flex
              flex-col
              lg:flex-row
              lg:items-center
              lg:justify-between
              gap-5
            "
          >

            <div>

              <p
                className="
                  text-sm
                  text-slate-500
                "
              >

                Analyst Workflow

              </p>


              <h2
                className="
                  text-xl
                  font-semibold
                  text-cyan-400
                  mt-1
                "
              >

                Investigation Status

              </h2>


              <p
                className="
                  text-sm
                  text-slate-500
                  mt-2
                "
              >

                Track the current investigation
                state of this alert.

              </p>

            </div>


            <div
              className="
                flex
                flex-col
                sm:flex-row
                items-start
                sm:items-center
                gap-3
              "
            >

              <span
                className={`
                  px-3
                  py-2
                  rounded-lg
                  border
                  text-sm
                  font-semibold
                  ${investigationStatusClass(
                    investigationStatus
                  )}
                `}
              >

                {investigationStatus}

              </span>


              <select
                value={investigationStatus}
                onChange={handleStatusChange}
                disabled={updatingStatus}
                className="
                  bg-slate-800
                  border
                  border-slate-700
                  text-white
                  px-4
                  py-3
                  rounded-lg
                  outline-none
                  focus:border-cyan-500
                  disabled:opacity-50
                "
              >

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

            </div>

          </div>


          {updatingStatus && (

            <p
              className="
                text-xs
                text-cyan-400
                mt-4
              "
            >

              Updating investigation status...

            </p>

          )}

        </section>

        {/* ===================================================
    ALERT ASSIGNMENT
=================================================== */}

<section
  className="
    mt-6
    bg-slate-900
    border
    border-slate-800
    rounded-xl
    p-6
  "
>

  <div
    className="
      flex
      flex-col
      lg:flex-row
      lg:items-center
      lg:justify-between
      gap-5
    "
  >

    <div>

      <p className="text-sm text-slate-500">
        Analyst Workflow
      </p>

      <h2
        className="
          text-xl
          font-semibold
          text-cyan-400
          mt-1
        "
      >
        Alert Assignment
      </h2>

      <p
        className="
          text-sm
          text-slate-500
          mt-2
        "
      >
        Assign this security alert to an analyst or team.
      </p>

    </div>


    <div
      className="
        flex
        flex-col
        sm:flex-row
        items-start
        sm:items-center
        gap-3
      "
    >

      <span
        className="
          px-3
          py-2
          rounded-lg
          border
          border-cyan-800
          bg-cyan-600/10
          text-cyan-400
          text-sm
          font-semibold
        "
      >
        {assignedTo || "Unassigned"}
      </span>


      <select
        value={assignedTo}
        onChange={handleAssignmentChange}
        disabled={updatingAssignment}
        className="
          bg-slate-800
          border
          border-slate-700
          text-white
          px-4
          py-3
          rounded-lg
          outline-none
          focus:border-cyan-500
          disabled:opacity-50
        "
      >

        <option value="">
          Unassigned
        </option>

        <option value="SOC Analyst">
          SOC Analyst
        </option>

        <option value="Senior SOC Analyst">
          Senior SOC Analyst
        </option>

        <option value="Incident Response Team">
          Incident Response Team
        </option>

        <option value="SOC Manager">
          SOC Manager
        </option>

      </select>

    </div>

  </div>


  {updatingAssignment && (

    <p
      className="
        text-xs
        text-cyan-400
        mt-4
      "
    >
      Updating alert assignment...
    </p>

  )}

</section>

        {/* ===================================================
            INVESTIGATION NOTES
        =================================================== */}

        <section
          className="
            mt-6
            bg-slate-900
            border
            border-slate-800
            rounded-xl
            p-6
          "
        >

          <div className="mb-5">

            <p
              className="
                text-sm
                text-slate-500
              "
            >

              Analyst Workflow

            </p>


            <h2
              className="
                text-xl
                font-semibold
                text-cyan-400
                mt-1
              "
            >

              Investigation Notes

            </h2>


            <p
              className="
                text-sm
                text-slate-500
                mt-2
              "
            >

              Record observations, findings,
              and investigation actions.

            </p>

          </div>


          <textarea
            value={investigationNotes}
            onChange={(e) =>
              setInvestigationNotes(
                e.target.value
              )
            }
            placeholder="
              Enter investigation notes...
            "
            rows={7}
            className="
              w-full
              bg-slate-800
              border
              border-slate-700
              text-white
              p-4
              rounded-lg
              outline-none
              focus:border-cyan-500
              resize-y
            "
          />


          <div
            className="
              flex
              justify-end
              mt-4
            "
          >

            <button
              type="button"
              onClick={handleSaveNotes}
              disabled={savingNotes}
              className="
                bg-cyan-500
                hover:bg-cyan-600
                disabled:opacity-50
                text-slate-950
                font-semibold
                px-6
                py-3
                rounded-lg
                transition
              "
            >

              {savingNotes
                ? "Saving..."
                : "Save Investigation Notes"}

            </button>

          </div>

        </section>

        {/* ===================================================
    INVESTIGATION TIMELINE
=================================================== */}

<section className="mt-8">

  <div className="mb-4">

    <p className="text-sm text-slate-500">
      Analyst Workflow
    </p>

    <h2 className="text-xl font-semibold text-cyan-400 mt-1">
      Investigation Timeline
    </h2>

    <p className="text-sm text-slate-500 mt-2">
      Chronological history of actions performed on this alert.
    </p>

  </div>


  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

    {investigationHistory.length === 0 ? (

      <div className="text-center py-8 text-slate-500">
        No investigation activity recorded yet.
      </div>

    ) : (

      <div className="space-y-5">

        {investigationHistory.map((item) => (

          <div
            key={item.id}
            className="flex gap-4"
          >

            <div className="flex flex-col items-center">

              <div className="w-3 h-3 rounded-full bg-cyan-400 mt-2" />

              <div className="w-px flex-1 bg-slate-700 mt-2" />

            </div>


            <div className="flex-1 pb-2">

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">

                <h3 className="font-semibold text-white">
                  {item.action}
                </h3>

                <span className="text-xs text-slate-500">
                  {item.timestamp || "Unknown time"}
                </span>

              </div>


              <p className="text-sm text-slate-400 mt-1">
                Performed by:{" "}
                <span className="text-cyan-400">
                  {item.performed_by || "Analyst"}
                </span>
              </p>


              {(item.old_status || item.new_status) && (

                <p className="text-sm text-slate-500 mt-2">

                  {item.old_status && (
                    <>
                      <span className="text-slate-400">
                        {item.old_status}
                      </span>

                      {" → "}
                    </>
                  )}

                  {item.new_status && (
                    <span className="text-cyan-400">
                      {item.new_status}
                    </span>
                  )}

                </p>

              )}


              {item.notes && (

                <div className="mt-3 bg-slate-950 border border-slate-800 rounded-lg p-3">

                  <p className="text-sm text-slate-300 whitespace-pre-wrap">
                    {item.notes}
                  </p>

                </div>

              )}

            </div>

          </div>

        ))}

      </div>

    )}

  </div>

</section>


        {/* ===================================================
            ALERT INFORMATION
        =================================================== */}

        <section className="mt-8">

          <h2
            className="
              text-xl
              font-semibold
              mb-4
            "
          >

            Alert Information

          </h2>


          <div
            className="
              grid
              grid-cols-1
              md:grid-cols-2
              gap-5
            "
          >

            <InfoCard
              label="Alert ID"
              value={alert.alert_id}
            />


            <InfoCard
              label="Agent"
              value={
                alert.agent ||
                "Unknown"
              }
            />


            <InfoCard
              label="Rule ID"
              value={alert.rule_id}
              cyan
            />


            <InfoCard
              label="Rule Level"
              value={alert.level}
            />


            <InfoCard
              label="Severity"
              value={severityLabel(
                alert.level
              )}
              severity
              level={alert.level}
            />


            <InfoCard
              label="MITRE ATT&CK"
              value={
                alert.mitre ||
                "Not mapped"
              }
              purple
            />

          </div>

        </section>


        {/* ===================================================
            DESCRIPTION
        =================================================== */}

        <section className="mt-8">

          <h2
            className="
              text-xl
              font-semibold
              mb-4
            "
          >

            Description

          </h2>


          <div
            className="
              bg-slate-900
              border
              border-slate-800
              rounded-xl
              p-6
            "
          >

            <p
              className="
                text-slate-300
                leading-7
              "
            >

              {alert.description ||
                "No description available."}

            </p>

          </div>

        </section>


        {/* ===================================================
            EVENT METADATA
        =================================================== */}

        <section className="mt-8">

          <h2
            className="
              text-xl
              font-semibold
              mb-4
            "
          >

            Event Metadata

          </h2>


          <div
            className="
              grid
              grid-cols-1
              md:grid-cols-2
              gap-5
            "
          >

            <InfoCard
              label="Timestamp"
              value={
                alert.timestamp ||
                "Unknown"
              }
            />


            <InfoCard
              label="Location"
              value={
                alert.location ||
                "Unknown"
              }
            />

          </div>

        </section>


        {/* ===================================================
            FULL LOG
        =================================================== */}

        <section className="mt-8">

          <h2
            className="
              text-xl
              font-semibold
              mb-4
            "
          >

            Full Log

          </h2>


          <div
            className="
              bg-slate-950
              border
              border-slate-800
              rounded-xl
              p-5
              overflow-x-auto
            "
          >

            <pre
              className="
                text-sm
                text-cyan-100
                whitespace-pre-wrap
                break-words
              "
            >

              {alert.full_log ||
                "No full log available."}

            </pre>

          </div>

        </section>


        {/* ===================================================
            INVESTIGATION CONTEXT
        =================================================== */}

        <section
          className="
            mt-8
            bg-slate-900
            border
            border-cyan-900
            rounded-xl
            p-6
          "
        >

          <h2
            className="
              text-lg
              font-semibold
              text-cyan-400
            "
          >

            Investigation Context

          </h2>


          <p
            className="
              text-slate-400
              mt-2
              leading-7
            "
          >

            This alert was collected from Wazuh
            and stored in the CyberSentinelX
            security monitoring database. The
            rule level represents the severity
            assigned by the Wazuh ruleset.

          </p>

        </section>


        {/* ===================================================
            FOOTER
        =================================================== */}

        <div
          className="
            text-center
            text-slate-600
            text-sm
            py-8
          "
        >

          CyberSentinelX Security Operations Center

        </div>

      </main>

    </div>

  );

}


/* =========================================================
   REUSABLE INFO CARD
========================================================= */

function InfoCard({
  label,
  value,
  cyan = false,
  purple = false,
  severity = false,
  level,
}) {

  let valueClass =
    "text-white";


  if (cyan) {

    valueClass =
      "text-cyan-400";

  }


  if (purple) {

    valueClass =
      "text-purple-400";

  }


  if (severity) {

    valueClass = `
      inline-block
      px-3
      py-1
      rounded-full
      text-sm
      font-semibold
      ${
        Number(level) >= 12
          ? "bg-red-600/20 text-red-400"
          : Number(level) >= 9
          ? "bg-orange-600/20 text-orange-400"
          : Number(level) >= 6
          ? "bg-yellow-600/20 text-yellow-400"
          : "bg-green-600/20 text-green-400"
      }
    `;

  }


  return (

    <div
      className="
        bg-slate-900
        border
        border-slate-800
        rounded-xl
        p-5
      "
    >

      <p
        className="
          text-sm
          text-slate-500
        "
      >

        {label}

      </p>


      <p
        className={`
          text-lg
          mt-2
          break-words
          ${valueClass}
        `}
      >

        {value || "-"}

      </p>

    </div>

  );

}


export default WazuhAlertDetails;