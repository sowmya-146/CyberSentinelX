import { useMemo } from "react";

function WazuhMitre({ alerts = [] }) {

  const mitreStats = useMemo(() => {

    const counts = {};

    alerts.forEach((alert) => {

      if (!alert.mitre) return;

      const techniques = String(alert.mitre)
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      techniques.forEach((technique) => {

        counts[technique] =
          (counts[technique] || 0) + 1;

      });

    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

  }, [alerts]);


  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">

      <div className="mb-6">

        <h2 className="text-xl md:text-2xl font-semibold text-cyan-400">
          MITRE ATT&CK Techniques
        </h2>

        <p className="text-sm text-slate-400 mt-1">
          Top techniques detected from Wazuh alerts
        </p>

      </div>


      {mitreStats.length === 0 ? (

        <div className="text-center py-10 text-slate-500">
          No MITRE ATT&CK techniques detected.
        </div>

      ) : (

        <div className="space-y-4">

          {mitreStats.map(([technique, count]) => (

            <div
              key={technique}
              className="flex items-center justify-between bg-slate-800/60 border border-slate-700 rounded-lg p-4"
            >

              <div>

                <p className="text-cyan-400 font-semibold">
                  {technique}
                </p>

                <p className="text-xs text-slate-500 mt-1">
                  MITRE ATT&CK Technique
                </p>

              </div>


              <div className="text-right">

                <p className="text-2xl font-bold text-white">
                  {count}
                </p>

                <p className="text-xs text-slate-500">
                  alerts
                </p>

              </div>

            </div>

          ))}

        </div>

      )}

    </section>
  );
}

export default WazuhMitre;