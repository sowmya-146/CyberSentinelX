import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../services/userManagementService";

function UserManagement() {

  const emptyForm = {
    username: "",
    email: "",
    role: "Analyst",
    department: "",
    status: "Active",
  };

  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  async function loadUsers() {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    try {

      if (editingId) {

        await updateUser(editingId, form);

      } else {

        await createUser(form);

      }

      setForm(emptyForm);
      setEditingId(null);

      loadUsers();

    } catch (err) {

      alert(err.message);

    }
  }

  function handleEdit(user) {

    setEditingId(user.id);

    setForm({
      username: user.username,
      email: user.email,
      role: user.role,
      department: user.department,
      status: user.status,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

  }

  async function handleDelete(id) {

    const confirmDelete = window.confirm(
      "Delete this user?"
    );

    if (!confirmDelete) return;

    try {

      await deleteUser(id);

      loadUsers();

    } catch (err) {

      alert(err.message);

    }

  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  const filteredUsers = users.filter((user) => {

    const searchMatch =
      user.username
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||

      user.email
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||

      user.department
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const roleMatch =
      roleFilter === "All" ||
      user.role === roleFilter;

    const statusMatch =
      statusFilter === "All" ||
      user.status === statusFilter;

    return (
      searchMatch &&
      roleMatch &&
      statusMatch
    );

  });
  function exportPDF() {

  const doc = new jsPDF();

  doc.text("Cyber Sentinel X - User Report", 14, 15);

  autoTable(doc, {

    head: [[
      "Username",
      "Email",
      "Role",
      "Department",
      "Status",
    ]],

    body: filteredUsers.map((user) => [

      user.username,

      user.email,

      user.role,

      user.department,

      user.status,

    ]),

    startY: 25,

  });

  doc.save("Users.pdf");

}

function exportExcel() {

  const worksheet = XLSX.utils.json_to_sheet(filteredUsers);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Users"
  );

  const excelBuffer = XLSX.write(
    workbook,
    {
      bookType: "xlsx",
      type: "array",
    }
  );

  const file = new Blob(
    [excelBuffer],
    {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }
  );

  saveAs(file, "Users.xlsx");

}
  return (
    <div className="flex min-h-screen bg-slate-950 text-white">

      <Sidebar />

      <div className="flex-1 p-8">

        <h1 className="text-4xl font-bold text-cyan-400">
          User Management
        </h1>

        <p className="text-slate-400 mt-2">
          Manage Users, Roles & Departments
        </p>

        {/* ================= FORM ================= */}

        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 border border-slate-700 rounded-xl p-6 mt-8"
        >

          <h2 className="text-xl font-semibold mb-5">

            {editingId
              ? "Edit User"
              : "Add User"}

          </h2>

          <div className="grid md:grid-cols-2 gap-4">

            <input
              className="bg-slate-800 rounded-lg p-3"
              placeholder="Username"
              value={form.username}
              onChange={(e) =>
                setForm({
                  ...form,
                  username: e.target.value,
                })
              }
            />

            <input
              className="bg-slate-800 rounded-lg p-3"
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
            />

            <select
              className="bg-slate-800 rounded-lg p-3"
              value={form.role}
              onChange={(e) =>
                setForm({
                  ...form,
                  role: e.target.value,
                })
              }
            >

              <option>Admin</option>
              <option>Analyst</option>
              <option>Auditor</option>

            </select>

            <input
              className="bg-slate-800 rounded-lg p-3"
              placeholder="Department"
              value={form.department}
              onChange={(e) =>
                setForm({
                  ...form,
                  department: e.target.value,
                })
              }
            />

            <select
              className="bg-slate-800 rounded-lg p-3"
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value,
                })
              }
            >

              <option>Active</option>
              <option>Inactive</option>

            </select>

          </div>

          <div className="flex gap-3 mt-6">

            <button
              className="bg-cyan-600 hover:bg-cyan-700 px-6 py-3 rounded-lg"
            >
              {editingId ? "Update User" : "Add User"}
            </button>

            {editingId && (

              <button
                type="button"
                onClick={cancelEdit}
                className="bg-gray-600 hover:bg-gray-700 px-6 py-3 rounded-lg"
              >
                Cancel
              </button>

            )}

          </div>

        </form>
        <div className="flex gap-3 mt-8">

  <button
    onClick={exportPDF}
    className="bg-red-600 hover:bg-red-700 px-5 py-3 rounded-lg"
  >
    Export PDF
  </button>

  <button
    onClick={exportExcel}
    className="bg-green-600 hover:bg-green-700 px-5 py-3 rounded-lg"
  >
    Export Excel
  </button>

</div>

        {/* ================= FILTERS ================= */}

        <div className="grid md:grid-cols-3 gap-4 mt-8">

          <input
            className="bg-slate-900 border border-slate-700 rounded-lg p-3"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(e.target.value)
            }
          />

          <select
            className="bg-slate-900 border border-slate-700 rounded-lg p-3"
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value)
            }
          >
            <option>All</option>
            <option>Admin</option>
            <option>Analyst</option>
            <option>Auditor</option>
          </select>

          <select
            className="bg-slate-900 border border-slate-700 rounded-lg p-3"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >
            <option>All</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>

        </div>

        {/* ================= TABLE ================= */}

        <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden mt-8">

          <table className="w-full">

            <thead className="bg-slate-800">

              <tr>

                <th className="p-4 text-left">Username</th>
                <th className="p-4 text-left">Email</th>
                <th className="p-4 text-left">Role</th>
                <th className="p-4 text-left">Department</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-center">Actions</th>

              </tr>

            </thead>

            <tbody>

              {filteredUsers.map((user) => (

                <tr
                  key={user.id}
                  className="border-t border-slate-700"
                >

                  <td className="p-4">{user.username}</td>

                  <td className="p-4">{user.email}</td>

                  <td className="p-4">{user.role}</td>

                  <td className="p-4">{user.department}</td>

                  <td className="p-4">

                    <span
                      className={`px-3 py-1 rounded-full ${
                        user.status === "Active"
                          ? "bg-green-600"
                          : "bg-red-600"
                      }`}
                    >
                      {user.status}
                    </span>

                  </td>

                  <td className="p-4 flex justify-center gap-2">

                    <button
                      onClick={() => handleEdit(user)}
                      className="bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(user.id)}
                      className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default UserManagement;
