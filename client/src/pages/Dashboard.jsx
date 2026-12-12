import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import NotificationBell from "../components/NotificationBell";
import DashboardCharts from "../components/DashboardCharts";
import ActivityTimeline from "../components/ActivityTimeline";

import { getDashboardSummary } from "../api/dashboard";


function Dashboard() {

  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");


  useEffect(() => {

    let mounted = true;

    async function loadDashboard() {

      try {

        const data = await getDashboardSummary();

        if (mounted) {
          setSummary(data);
          setError("");
        }

      } catch (err) {

        console.error("Dashboard Error:", err);

        if (mounted) {
          setError("Unable to load dashboard data. Please check the backend.");
        }

      }

    }

    loadDashboard();

    const interval = setInterval(loadDashboard, 10000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };

  }, []);


  if (!summary) {

    return (

      <div className="min-h-screen bg-slate-950 flex items-center justify-center">

        <div className="text-center">

          <h1 className="text-2xl text-white">
            {error ? "Dashboard Error" : "Loading Dashboard..."}
          </h1>

          {error && (
            <p className="text-red-400 mt-3">
              {error}
            </p>
          )}

        </div>

      </div>

    );

  }


  const frameworks = summary.frameworks || [];

  const frameworkColors = [
    "bg-green-500",
    "bg-cyan-500",
    "bg-yellow-500",
    "bg-purple-500",
    "bg-blue-500",
  ];


  function getProgressColor(value) {

    if (value >= 90) return "bg-green-500";
    if (value >= 70) return "bg-yellow-500";

    return "bg-red-500";

  }


  function StatCard({ title, value, description, color }) {

    return (

      <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">

        <h2 className="text-slate-400">
          {title}
        </h2>

        <p className={`text-4xl font-bold mt-3 ${color}`}>
          {value}
        </p>

        <p className="text-slate-500 mt-3 text-sm">
          {description}
        </p>

      </div>

    );

  }


  return (

    <div className="flex bg-slate-950 min-h-screen text-white">

      <Sidebar />

      <main className="flex-1 min-w-0 p-5 md:p-8 overflow-x-hidden">

        {/* HEADER */}

        <div className="flex flex-wrap justify-between items-start gap-4">

          <div>

            <h1 className="text-3xl md:text-4xl font-bold text-cyan-400">
              Cyber Sentinel X Dashboard
            </h1>

            <p className="text-slate-400 mt-2">
              Security Operations & Risk Management Platform
            </p>

            <p className="text-xs text-slate-500 mt-2">
              Dashboard data refreshes automatically every 10 seconds.
            </p>

          </div>

          <NotificationBell />

        </div>


        {/* SECURITY OVERVIEW */}

        <section className="mt-8">

          <h2 className="text-xl font-semibold mb-5">
            Security Overview
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

            <StatCard
              title="Security Score"
              value={`${summary.security_score}%`}
              description="Application security indicator"
              color="text-green-400"
            />

            <StatCard
              title="Active Alerts"
              value={summary.active_alerts}
              description="Open security events"
              color="text-red-400"
            />

            <StatCard
              title="Open Risks"
              value={summary.open_risks}
              description="Risks with Open status"
              color="text-yellow-400"
            />

            <StatCard
              title="Compliance Score"
              value={`${summary.compliance_score}%`}
              description="Average framework compliance"
              color="text-cyan-400"
            />

          </div>

        </section>


        {/* RISK OVERVIEW */}

        <section className="mt-10">

          <h2 className="text-xl font-semibold mb-5">
            Risk Overview
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

            <StatCard
              title="Total Risks"
              value={summary.total_risks}
              description="All registered risks"
              color="text-cyan-400"
            />

            <StatCard
              title="Open Risks"
              value={summary.open_risks}
              description="Risks requiring attention"
              color="text-yellow-400"
            />

            <StatCard
              title="Critical Risks"
              value={summary.critical_risks}
              description="Risks classified as Critical"
              color="text-red-400"
            />

          </div>

        </section>


        {/* COMPLIANCE CONTROL OVERVIEW */}

        <section className="mt-10">

          <h2 className="text-xl font-semibold mb-5">
            Compliance Control Overview
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

            <StatCard
              title="Total Controls"
              value={summary.total_controls}
              description="Controls across all frameworks"
              color="text-cyan-400"
            />

            <StatCard
              title="Implemented Controls"
              value={summary.implemented_controls}
              description="Controls marked Implemented"
              color="text-green-400"
            />

            <StatCard
              title="Compliance Gaps"
              value={summary.compliance_gaps}
              description="Not or partially implemented"
              color="text-red-400"
            />

          </div>

        </section>


        {/* ASSET OVERVIEW */}

        <section className="mt-10">

          <h2 className="text-xl font-semibold mb-5">
            Asset Overview
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

            <StatCard
              title="Total Assets"
              value={summary.total_assets}
              description="Registered organizational assets"
              color="text-cyan-400"
            />

            <StatCard
              title="Active Assets"
              value={summary.active_assets}
              description="Assets with Active status"
              color="text-green-400"
            />

            <StatCard
              title="Critical Assets"
              value={summary.critical_assets}
              description="Assets classified as Critical"
              color="text-red-400"
            />

          </div>

        </section>


        {/* ANALYTICS CHARTS */}

        <DashboardCharts />


        {/* MAIN DASHBOARD GRID */}

        <section className="grid grid-cols-1 xl:grid-cols-2 gap-8 mt-10">

          {/* ACTIVITY TIMELINE */}

          <ActivityTimeline />


          {/* COMPLIANCE FRAMEWORK OVERVIEW */}

          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">

            <h2 className="text-xl font-bold mb-2">
              Compliance Framework Overview
            </h2>

            <p className="text-sm text-slate-400 mb-6">
              Actual compliance percentages recorded in the database.
            </p>


            {frameworks.length === 0 ? (

              <p className="text-slate-400 text-center py-8">
                No compliance frameworks added yet.
              </p>

            ) : (

              <div className="space-y-6">

                {frameworks.map((framework, index) => {

                  const percentage = Math.min(
                    100,
                    Math.max(
                      0,
                      Number(framework.compliance_percentage) || 0
                    )
                  );

                  return (

                    <div key={framework.id}>

                      <div className="flex justify-between items-start gap-3 mb-2">

                        <div>

                          <p className="font-semibold">
                            {framework.framework}
                          </p>

                          <p className="text-xs text-slate-400 mt-1">
                            {framework.standard}
                          </p>

                          <p className="text-xs text-slate-500 mt-1">
                            Owner: {framework.owner}
                          </p>

                        </div>

                        <div className="text-right">

                          <p className="font-bold text-cyan-400">
                            {percentage}%
                          </p>

                          <p className="text-xs text-slate-400">
                            {framework.status}
                          </p>

                        </div>

                      </div>


                      <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">

                        <div
                          className={`h-3 rounded-full ${
                            getProgressColor(percentage)
                          }`}
                          style={{
                            width: `${percentage}%`,
                          }}
                        />

                      </div>

                    </div>

                  );

                })}

              </div>

            )}

          </div>

        </section>


        {/* FOOTER */}

        <div className="mt-10 border-t border-slate-800 pt-5">

          <p className="text-center text-xs text-slate-500">
            Cyber Sentinel X | Security Operations, Risk Management & Compliance
          </p>

        </div>

      </main>

    </div>

  );

}

export default Dashboard;