import { useEffect, useState } from "react";
import { getActivities } from "../services/activityService";

function ActivityTimeline() {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    async function loadActivities() {
      try {
        const data = await getActivities();
        setActivities(data);
      } catch (err) {
        console.error(err);
      }
    }

    loadActivities();

    const interval = setInterval(loadActivities, 5000);

    return () => clearInterval(interval);
  }, []);

  function getColor(activity) {
    const text = activity.toLowerCase();

    if (text.includes("delete")) {
      return "border-red-500";
    }

    if (text.includes("update")) {
      return "border-yellow-500";
    }

    if (text.includes("create")) {
      return "border-green-500";
    }

    return "border-cyan-500";
  }

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">

      <h2 className="text-xl font-semibold mb-5">
        Activity Timeline
      </h2>

      <div className="space-y-4 max-h-[400px] overflow-y-auto">

        {activities.length === 0 ? (

          <p className="text-slate-400">
            No activities found.
          </p>

        ) : (

          activities.map((item) => (

            <div
              key={item.id}
              className={`bg-slate-800 border-l-4 ${getColor(
                item.activity
              )} rounded-lg p-4`}
            >
              <h3 className="font-semibold">
                {item.activity}
              </h3>

              <p className="text-slate-400 text-sm mt-1">
                {item.module} • {item.performed_by}
              </p>

              <p className="text-slate-500 text-xs mt-2">
                {new Date(item.timestamp).toLocaleString()}
              </p>
            </div>

          ))

        )}

      </div>

    </div>
  );
}

export default ActivityTimeline;