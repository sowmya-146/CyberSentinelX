import { Bell } from "lucide-react";
import { useState } from "react";
import { useNotifications } from "../context/NotificationContext";

function NotificationBell() {
  const {
    notifications,
    clearNotifications,
  } = useNotifications();

  const [open, setOpen] = useState(false);

  return (
    <div className="relative">

      <button
        onClick={() => setOpen(!open)}
        className="relative bg-slate-800 hover:bg-slate-700 p-3 rounded-full"
      >
        <Bell size={22} />

        {notifications.length > 0 && (

          <span className="absolute -top-1 -right-1 bg-red-600 text-xs w-5 h-5 rounded-full flex items-center justify-center">

            {notifications.length}

          </span>

        )}

      </button>

      {open && (

        <div className="absolute right-0 mt-3 w-96 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50">

          <div className="flex justify-between items-center p-4 border-b border-slate-700">

            <h2 className="font-semibold">
              Notifications
            </h2>

            <button
              onClick={clearNotifications}
              className="text-cyan-400 text-sm"
            >
              Clear
            </button>

          </div>

          <div className="max-h-96 overflow-y-auto">

            {notifications.length === 0 ? (

              <p className="p-5 text-slate-400">
                No Notifications
              </p>

            ) : (

              notifications.map((item) => (

                <div
                  key={item.id}
                  className="p-4 border-b border-slate-800 hover:bg-slate-800"
                >

                  <p>{item.message}</p>

                  <p className="text-xs text-slate-500 mt-2">
                    {item.time}
                  </p>

                </div>

              ))

            )}

          </div>

        </div>

      )}

    </div>
  );
}

export default NotificationBell;