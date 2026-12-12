function SecurityEvents() {

  const events = [
    {
      name: "Brute Force Attack",
      severity: "High",
      status: "Blocked",
    },
    {
      name: "Malware Detection",
      severity: "Critical",
      status: "Investigating",
    },
    {
      name: "Multiple Login Failures",
      severity: "Medium",
      status: "Resolved",
    },
  ];


  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">

      <h2 className="text-xl font-semibold text-cyan-400 mb-5">
        Recent Security Events
      </h2>


      <div className="overflow-x-auto">

        <table className="w-full text-left">

          <thead>
            <tr className="text-slate-400 border-b border-slate-700">

              <th className="pb-3">
                Event
              </th>

              <th className="pb-3">
                Severity
              </th>

              <th className="pb-3">
                Status
              </th>

            </tr>
          </thead>


          <tbody>

            {events.map((event, index) => (

              <tr
                key={index}
                className="border-b border-slate-800"
              >

                <td className="py-3">
                  {event.name}
                </td>


                <td className="py-3">

                  <span
                    className={
                      event.severity === "Critical"
                      ? "text-red-400"
                      :
                      event.severity === "High"
                      ? "text-orange-400"
                      :
                      "text-yellow-400"
                    }
                  >
                    {event.severity}
                  </span>

                </td>


                <td className="py-3 text-slate-300">
                  {event.status}
                </td>


              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default SecurityEvents;