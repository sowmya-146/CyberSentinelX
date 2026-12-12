function ComplianceStatus() {
  const frameworks = [
    {
      name: "ISO 27001",
      score: "92%",
      status: "Compliant",
    },
    {
      name: "NIST CSF",
      score: "88%",
      status: "In Progress",
    },
    {
      name: "SOC 2",
      score: "95%",
      status: "Compliant",
    },
    {
      name: "ISO 22301",
      score: "80%",
      status: "Needs Review",
    },
  ];

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">

      <h2 className="text-xl font-semibold text-cyan-400 mb-5">
        Compliance Status
      </h2>

      <div className="space-y-4">

        {frameworks.map((framework, index) => (

          <div
            key={index}
            className="flex justify-between items-center bg-slate-800 rounded-lg p-4"
          >

            <div>
              <h3 className="font-semibold">
                {framework.name}
              </h3>

              <p className="text-slate-400 text-sm">
                Compliance Score : {framework.score}
              </p>
            </div>

            <span
              className={
                framework.status === "Compliant"
                  ? "text-green-400 font-semibold"
                  : framework.status === "In Progress"
                  ? "text-yellow-400 font-semibold"
                  : "text-red-400 font-semibold"
              }
            >
              {framework.status}
            </span>

          </div>

        ))}

      </div>

    </div>
  );
}

export default ComplianceStatus;