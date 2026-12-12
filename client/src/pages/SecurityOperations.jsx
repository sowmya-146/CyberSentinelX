import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import { useNotifications } from "../context/NotificationContext";

import WazuhAlerts from "../components/WazuhAlerts";
import WazuhStats from "../components/WazuhStats";
import WazuhAnalytics from "../components/WazuhAnalytics";
import WazuhMitreAnalysis from "../components/WazuhMitreAnalysis";

function SecurityOperations() {

  // =========================================================
  // STATE
  // =========================================================

  const [wazuhAlerts, setWazuhAlerts] = useState([]);

  const [loading, setLoading] = useState(true);

  // =========================================================
  // WAZUH STATISTICS
  // =========================================================

  const wazuhStats = {

  total: wazuhAlerts.length,

  critical: wazuhAlerts.filter(
    (alert) => Number(alert.level) >= 14
  ).length,

  high: wazuhAlerts.filter(
    (alert) =>
      Number(alert.level) >= 12 &&
      Number(alert.level) < 14
  ).length,

  mediumLow: wazuhAlerts.filter(
    (alert) => Number(alert.level) < 12
  ).length,

  investigating: wazuhAlerts.filter(
    (alert) =>
      alert.investigation_status === "Investigating"
  ).length,

  resolved: wazuhAlerts.filter(
    (alert) =>
      alert.investigation_status === "Resolved"
  ).length,

  falsePositive: wazuhAlerts.filter(
    (alert) =>
      alert.investigation_status === "False Positive"
  ).length,

  unassigned: wazuhAlerts.filter(
    (alert) =>
      !alert.assigned_to ||
      alert.assigned_to === "Unassigned"
  ).length,

};

  // =========================================================
  // MAIN UI
  // =========================================================

  return (

    <div className="flex min-h-screen w-full bg-slate-950 text-white overflow-x-hidden">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <Sidebar />


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="flex-1 min-w-0 w-full p-4 md:p-6 lg:p-8 overflow-x-hidden">


        {/* ===================================================
            HEADER
        =================================================== */}

        <div className="mb-8">

          <h1 className="text-3xl md:text-4xl font-bold text-cyan-400">

            Security Operations Center

          </h1>

          <p className="text-slate-400 mt-2">

            Monitor and manage security incidents and live Wazuh alerts.

          </p>

        </div>

        {/* ===================================================
            WAZUH MONITORING
        =================================================== */}

        <section className="mt-10 w-full min-w-0">

          <div className="mb-5">

            <h2 className="text-2xl md:text-3xl font-bold text-cyan-400">

              Wazuh Monitoring

            </h2>

            <p className="text-slate-400 mt-1">

              Live security alerts collected from the Wazuh SIEM.

            </p>

          </div>


          {/* Wazuh KPI Cards */}

          <div className="w-full min-w-0">

            <WazuhStats
              stats={wazuhStats}
            />
            

          </div>


          {/* Wazuh Alert Table */}

          <div className="mt-8 w-full min-w-0 overflow-hidden">

            <WazuhAlerts
              onAlertsLoaded={setWazuhAlerts}
            />

          </div>
          <div className="mt-8 w-full min-w-0">
            <WazuhMitreAnalysis alerts={wazuhAlerts} />
          </div>
          <WazuhAnalytics
            alerts={wazuhAlerts}
          />

        </section>

        {/* ===================================================
            FOOTER
        =================================================== */}

        <div className="text-center text-slate-600 text-sm py-8">

          CyberSentinelX Security Operations Center

        </div>


      </main>

    </div>

  );

}


export default SecurityOperations;