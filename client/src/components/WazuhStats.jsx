function WazuhStats({ stats }) {

  const cards = [

    {
      title: "Total Wazuh Alerts",
      value: stats?.total ?? 0,
      color: "text-cyan-400",
      border: "border-slate-700",
    },

    {
      title: "Critical Alerts",
      value: stats?.critical ?? 0,
      color: "text-red-400",
      border: "border-red-800",
    },

    {
      title: "High Alerts",
      value: stats?.high ?? 0,
      color: "text-orange-400",
      border: "border-orange-800",
    },

    {
      title: "Medium / Low",
      value: stats?.mediumLow ?? 0,
      color: "text-yellow-400",
      border: "border-yellow-800",
    },

    {
      title: "Investigating",
      value: stats?.investigating ?? 0,
      color: "text-cyan-400",
      border: "border-cyan-800",
    },

    {
      title: "Resolved",
      value: stats?.resolved ?? 0,
      color: "text-green-400",
      border: "border-green-800",
    },

    {
      title: "False Positive",
      value: stats?.falsePositive ?? 0,
      color: "text-purple-400",
      border: "border-purple-800",
    },

    {
      title: "Unassigned",
      value: stats?.unassigned ?? 0,
      color: "text-slate-300",
      border: "border-slate-600",
    },

  ];


  return (

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">

      {cards.map((card) => (

        <div
          key={card.title}
          className={`
            bg-slate-900
            border
            ${card.border}
            rounded-xl
            p-6
            transition
            hover:border-cyan-700
          `}
        >

          <p className="text-slate-400 text-sm">
            {card.title}
          </p>

          <h2
            className={`
              text-4xl
              font-bold
              mt-3
              ${card.color}
            `}
          >
            {card.value}
          </h2>

        </div>

      ))}

    </div>

  );

}


export default WazuhStats;