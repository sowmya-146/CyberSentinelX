import {
  LayoutDashboard,
  Shield,
  AlertTriangle,
  FileCheck,
  Server,
  FileBarChart,
  Users,
  LogOut,
} from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const menuItems = [
    {
      name: "Dashboard",
      icon: <LayoutDashboard size={20} />,
      path: "/dashboard",
      disabled: false,
    },
    {
      name: "Security Operations",
      icon: <Shield size={20} />,
      path: "/soc",
      disabled: false,
    },
    {
      name: "Risk Register",
      icon: <AlertTriangle size={20} />,
      path: "/risk",
      disabled: false,
    },
    {
      name: "Compliance",
      icon: <FileCheck size={20} />,
      path: "/compliance",
      disabled: false,
    },
    {
      name: "Assets",
      icon: <Server size={20} />,
      path: "/assets",
      disabled: false,
    },
    {
      name: "User Management",
      icon: <Users size={20} />,
      path: "/users",
      disabled: false,
    },
    {
      name: "Reports",
      icon: <FileBarChart size={20} />,
      path: "/reports",
      disabled: false,
    },
  ];

  return (
    <div className="w-72 min-h-screen bg-slate-900 border-r border-slate-800 flex flex-col">

      {/* Logo */}
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-cyan-400">
          Cyber Sentinel X
        </h1>

        <p className="text-slate-400 text-sm mt-2">
          SOC + GRC Platform
        </p>
      </div>

      {/* Menu */}
      <div className="flex-1 p-5 space-y-3">

        {menuItems.map((item) => (

          <button
            key={item.name}
            disabled={item.disabled}
            onClick={() => {
              if (!item.disabled) {
                navigate(item.path);
              }
            }}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200
              ${
                location.pathname === item.path
                  ? "bg-cyan-600 text-white"
                  : item.disabled
                  ? "bg-slate-900 text-slate-600 cursor-not-allowed"
                  : "hover:bg-slate-800 text-white"
              }`}
          >
            {item.icon}
            <span>{item.name}</span>
          </button>

        ))}

      </div>

      {/* Logout */}
      <div className="p-5 border-t border-slate-800">

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 bg-red-600 hover:bg-red-700 p-3 rounded-lg transition-all"
        >
          <LogOut size={20} />
          Logout
        </button>

      </div>

    </div>
  );
}

export default Sidebar;