import React, { useState, useEffect } from "react";
import {
  Users,
  MessageSquare,
  ShieldAlert,
  Plus,
  Trash2,
  Loader2,
  Mail,
  MapPin,
  Star,
  ShieldCheck,
  Ban,
  UserCog,
  Edit,
  ClipboardCheck,
  CheckCircle,
  XCircle,
  FileText,
} from "lucide-react";

const AdminDashboard = ({ userToken, userRole, onNavigate }) => {
  const [activeTab, setActiveTab] = useState("users"); // 'users', 'employees', 'blocklist', 'feedbacks', 'reports'

  // State for data
  const [users, setUsers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [blockedEmails, setBlockedEmails] = useState([]);
  const [stationReports, setStationReports] = useState([]); // NEW: For Field Reports
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for Modals & Inputs
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "" });
  const [addingUser, setAddingUser] = useState(false);

  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState({
    id: "",
    name: "",
    email: "",
    password: "",
  });
  const [updatingUser, setUpdatingUser] = useState(false);

  const [showAddEmpModal, setShowAddEmpModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [addingEmp, setAddingEmp] = useState(false);

  const [blockEmailInput, setBlockEmailInput] = useState("");
  const [blockingEmail, setBlockingEmail] = useState(false);

  // Security Kick-out
  useEffect(() => {
    if (!userToken || userRole !== "admin") {
      onNavigate("auth");
    }
  }, [userToken, userRole, onNavigate]);

  // Fetch Data based on active tab
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        let endpoint = "";
        if (activeTab === "users") endpoint = "/api/admin/users";
        else if (activeTab === "employees") endpoint = "/api/admin/employees";
        else if (activeTab === "feedbacks") endpoint = "/api/admin/feedbacks";
        else if (activeTab === "blocklist")
          endpoint = "/api/admin/blocked-emails";
        else if (activeTab === "reports")
          endpoint = "/api/admin/station-reports"; // NEW Route

        const response = await fetch(`http://localhost:5000${endpoint}`, {
          headers: { Authorization: `Bearer ${userToken}` },
        });

        if (!response.ok) throw new Error("Failed to fetch data");
        const data = await response.json();

        if (activeTab === "users") setUsers(data);
        else if (activeTab === "employees") setEmployees(data);
        else if (activeTab === "feedbacks") setFeedbacks(data);
        else if (activeTab === "blocklist") setBlockedEmails(data);
        else if (activeTab === "reports") setStationReports(data); // NEW State
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userToken && userRole === "admin") fetchData();
  }, [activeTab, userToken]);

  // ==========================================
  // STATION REPORT APPROVAL (NEW)
  // ==========================================
  const handleUpdateReportStatus = async (reportId, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/station-reports/${reportId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify({ status }),
        }
      );
      if (!response.ok) throw new Error("Failed to update report status");

      // Update local state to reflect the change immediately
      setStationReports(
        stationReports.map((report) =>
          report._id === reportId ? { ...report, status } : report
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // ==========================================
  // USER MANAGEMENT
  // ==========================================
  const handleAddUser = async (e) => {
    e.preventDefault();
    setAddingUser(true);
    try {
      const response = await fetch("http://localhost:5000/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify(newUser),
      });
      if (!response.ok) throw new Error("Failed to create user");

      setShowAddUserModal(false);
      setNewUser({ name: "", email: "", password: "" });
      setActiveTab("feedbacks");
      setTimeout(() => setActiveTab("users"), 50);
    } catch (err) {
      alert(err.message);
    } finally {
      setAddingUser(false);
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setUpdatingUser(true);
    try {
      const payload = { name: editingUser.name, email: editingUser.email };
      if (editingUser.password) payload.password = editingUser.password;

      const response = await fetch(
        `http://localhost:5000/api/admin/users/${editingUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify(payload),
        }
      );
      if (!response.ok) throw new Error("Failed to update user");

      setShowEditUserModal(false);
      setEditingUser({ id: "", name: "", email: "", password: "" });
      setActiveTab("feedbacks");
      setTimeout(() => setActiveTab("users"), 50);
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingUser(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (
      !window.confirm("Are you sure you want to permanently delete this user?")
    )
      return;
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${userId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${userToken}` },
        }
      );
      if (!response.ok) throw new Error("Failed to delete user");
      setUsers(users.filter((u) => u._id !== userId));
    } catch (err) {
      alert("Error deleting user");
    }
  };

  // ==========================================
  // EMPLOYEE MANAGEMENT
  // ==========================================
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setAddingEmp(true);
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/employees",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify(newEmployee),
        }
      );
      if (!response.ok) throw new Error("Failed to create employee");

      setShowAddEmpModal(false);
      setNewEmployee({ name: "", email: "", password: "" });
      setActiveTab("users");
      setTimeout(() => setActiveTab("employees"), 50);
    } catch (err) {
      alert(err.message);
    } finally {
      setAddingEmp(false);
    }
  };

  const handleDeleteEmployee = async (empId) => {
    if (!window.confirm("Are you sure you want to revoke this agent's access?"))
      return;
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/employees/${empId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${userToken}` },
        }
      );
      if (!response.ok) throw new Error("Failed to delete");
      setEmployees(employees.filter((emp) => emp._id !== empId));
    } catch (err) {
      alert("Error deleting agent");
    }
  };

  // ==========================================
  // BLOCKLIST MANAGEMENT
  // ==========================================
  const handleBlockEmail = async (e) => {
    e.preventDefault();
    if (!blockEmailInput) return;
    setBlockingEmail(true);
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/blocked-emails",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify({ email: blockEmailInput.toLowerCase() }),
        }
      );
      if (!response.ok) throw new Error("Failed to block email");

      setBlockEmailInput("");
      setActiveTab("users");
      setTimeout(() => setActiveTab("blocklist"), 50);
    } catch (err) {
      alert(err.message);
    } finally {
      setBlockingEmail(false);
    }
  };

  const handleUnblockEmail = async (email) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/blocked-emails/${email}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${userToken}` },
        }
      );
      if (!response.ok) throw new Error("Failed to unblock email");
      setBlockedEmails(blockedEmails.filter((b) => b.email !== email));
    } catch (err) {
      alert("Error unblocking email");
    }
  };

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-emerald-600" />
            System Administration
          </h1>
          <p className="text-slate-600 mt-1">
            Manage users, agents, blocklists, and verify field data.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap bg-slate-200 p-1 rounded-xl gap-1">
          <button
            onClick={() => setActiveTab("users")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm transition-all ${
              activeTab === "users"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Users className="w-4 h-4" /> Users
          </button>
          <button
            onClick={() => setActiveTab("employees")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm transition-all ${
              activeTab === "employees"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <UserCog className="w-4 h-4" /> Agents
          </button>
          <button
            onClick={() => setActiveTab("blocklist")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm transition-all ${
              activeTab === "blocklist"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Ban className="w-4 h-4" /> Blocklist
          </button>
          <button
            onClick={() => setActiveTab("reports")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm transition-all ${
              activeTab === "reports"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ClipboardCheck className="w-4 h-4" /> Field Reports
          </button>
          <button
            onClick={() => setActiveTab("feedbacks")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm transition-all ${
              activeTab === "feedbacks"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MessageSquare className="w-4 h-4" /> User Feedback
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3 border border-red-200">
          <ShieldAlert className="w-5 h-5" /> {error}
        </div>
      )}

      {/* ================= USERS TAB ================= */}
      {activeTab === "users" && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-800">Standard Users</h2>
            <button
              onClick={() => setShowAddUserModal(true)}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-emerald-700 transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add User
            </button>
          </div>
          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              No standard users registered yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-sm uppercase tracking-wider border-b border-slate-200">
                    <th className="p-4 font-semibold">Name</th>
                    <th className="p-4 font-semibold">Email</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr
                      key={u._id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="p-4 font-bold text-slate-800">{u.name}</td>
                      <td className="p-4 text-slate-600 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-slate-400" /> {u.email}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => {
                            setEditingUser({
                              id: u._id,
                              name: u.name,
                              email: u.email,
                              password: "",
                            });
                            setShowEditUserModal(true);
                          }}
                          className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition mr-2"
                          title="Edit User"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition"
                          title="Delete User"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================= EMPLOYEES TAB ================= */}
      {activeTab === "employees" && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
            <h2 className="text-xl font-bold text-slate-800">Field Agents</h2>
            <button
              onClick={() => setShowAddEmpModal(true)}
              className="bg-slate-800 text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-slate-900 transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Agent
            </button>
          </div>
          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            </div>
          ) : employees.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              No agents found. Add one above!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-sm uppercase tracking-wider border-b border-slate-200">
                    <th className="p-4 font-semibold">Name</th>
                    <th className="p-4 font-semibold">Contact</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map((emp) => (
                    <tr
                      key={emp._id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="p-4 font-bold text-slate-800">
                        {emp.name}
                      </td>
                      <td className="p-4 text-slate-600 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-slate-400" /> {emp.email}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDeleteEmployee(emp._id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition"
                          title="Revoke Access"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================= BLOCKLIST TAB ================= */}
      {activeTab === "blocklist" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">
              Block an Email
            </h2>
            <form onSubmit={handleBlockEmail} className="flex gap-4">
              <input
                type="email"
                required
                placeholder="suspicious@email.com"
                value={blockEmailInput}
                onChange={(e) => setBlockEmailInput(e.target.value)}
                className="flex-1 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              />
              <button
                type="submit"
                disabled={blockingEmail}
                className="bg-red-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-red-700 transition flex items-center gap-2 disabled:bg-red-400"
              >
                {blockingEmail ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Ban className="w-5 h-5" /> Block
                  </>
                )}
              </button>
            </form>
          </div>
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">
                Restricted Emails
              </h2>
            </div>
            {loading ? (
              <div className="p-12 flex justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-red-600" />
              </div>
            ) : blockedEmails.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                The blocklist is currently empty.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-sm uppercase tracking-wider border-b border-slate-200">
                      <th className="p-4 font-semibold">Email Address</th>
                      <th className="p-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {blockedEmails.map((b) => (
                      <tr
                        key={b._id}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="p-4 font-bold text-slate-800">
                          {b.email}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleUnblockEmail(b.email)}
                            className="text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 px-3 py-1.5 rounded-lg font-semibold text-sm transition"
                          >
                            Unblock
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= REPORTS TAB (NEW) ================= */}
      {activeTab === "reports" && (
        <div className="space-y-6">
          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            </div>
          ) : stationReports.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-slate-200 text-center text-slate-500">
              No station reports have been submitted by field agents yet.
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-6">
              {stationReports.map((report) => (
                <div
                  key={report._id}
                  className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        {report.station_name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {report.district},{" "}
                        {report.state} | {report.visit_date}
                      </p>
                    </div>
                    <div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          report.status === "approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : report.status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {report.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <div className="text-center">
                      <p className="text-[10px] font-bold text-red-600 uppercase">
                        Violent
                      </p>
                      <p className="font-bold text-slate-800">
                        {report.stats.violent_crimes}
                      </p>
                    </div>
                    <div className="text-center border-l border-slate-200">
                      <p className="text-[10px] font-bold text-amber-600 uppercase">
                        Property
                      </p>
                      <p className="font-bold text-slate-800">
                        {report.stats.property_crimes}
                      </p>
                    </div>
                    <div className="text-center border-l border-slate-200">
                      <p className="text-[10px] font-bold text-purple-600 uppercase">
                        Sexual
                      </p>
                      <p className="font-bold text-slate-800">
                        {report.stats.sexual_crimes}
                      </p>
                    </div>
                    <div className="text-center border-l border-slate-200">
                      <p className="text-[10px] font-bold text-emerald-600 uppercase">
                        Fraud
                      </p>
                      <p className="font-bold text-slate-800">
                        {report.stats.fraud_crimes}
                      </p>
                    </div>
                  </div>

                  {report.notes && (
                    <div className="mb-4 flex-1">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Agent Notes
                      </p>
                      <p className="text-sm text-slate-700 italic bg-white p-3 rounded-lg border border-slate-100">
                        "{report.notes}"
                      </p>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-auto">
                    <span className="text-xs text-slate-400 font-medium">
                      Agent: {report.employee_name}
                    </span>

                    {report.status === "pending_review" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            handleUpdateReportStatus(report._id, "rejected")
                          }
                          className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-md font-semibold text-xs transition"
                        >
                          <XCircle className="w-4 h-4" /> Reject
                        </button>
                        <button
                          onClick={() =>
                            handleUpdateReportStatus(report._id, "approved")
                          }
                          className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-md font-semibold text-xs transition"
                        >
                          <CheckCircle className="w-4 h-4" /> Approve
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= FEEDBACKS TAB ================= */}
      {activeTab === "feedbacks" && (
        <div className="space-y-6">
          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            </div>
          ) : feedbacks.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-slate-200 text-center text-slate-500">
              No user feedback has been submitted yet.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {feedbacks.map((fb) => (
                <div
                  key={fb._id}
                  className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-emerald-600" />
                        {fb.district}, {fb.state}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        Travel Date: {fb.travel_date}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        AI Prediction
                      </p>
                      <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded font-bold text-sm">
                        {fb.prediction?.safety_level}
                      </span>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-slate-600">
                        Actual Experience:
                      </span>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= fb.feedback_data?.actual_rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-slate-600">
                        AI Accuracy:
                      </span>
                      <span className="text-sm font-bold text-emerald-600 capitalize">
                        {fb.feedback_data?.accuracy_rating?.replace("-", " ")}
                      </span>
                    </div>
                  </div>
                  {fb.feedback_data?.text && (
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        User Comments
                      </p>
                      <p className="text-sm text-slate-700 italic bg-white p-3 rounded-lg border border-slate-100">
                        "{fb.feedback_data.text}"
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= MODALS ================= */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">Add New User</h2>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Password
                </label>
                <input
                  required
                  type="password"
                  minLength="6"
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-xl font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingUser}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 disabled:bg-emerald-400 flex justify-center items-center"
                >
                  {addingUser ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Create User"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddEmpModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">
                Provision Field Agent
              </h2>
              <button
                onClick={() => setShowAddEmpModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddEmployee} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={newEmployee.name}
                  onChange={(e) =>
                    setNewEmployee({ ...newEmployee, name: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Agent Email
                </label>
                <input
                  required
                  type="email"
                  value={newEmployee.email}
                  onChange={(e) =>
                    setNewEmployee({ ...newEmployee, email: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Initial Password
                </label>
                <input
                  required
                  type="password"
                  minLength="6"
                  value={newEmployee.password}
                  onChange={(e) =>
                    setNewEmployee({ ...newEmployee, password: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddEmpModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-xl font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingEmp}
                  className="flex-1 px-4 py-2 bg-slate-800 text-white rounded-xl font-semibold hover:bg-slate-900 disabled:bg-slate-500 flex justify-center items-center"
                >
                  {addingEmp ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Create Agent"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditUserModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">
                Edit User Details
              </h2>
              <button
                onClick={() => setShowEditUserModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={editingUser.name}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, name: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={editingUser.email}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, email: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Reset Password{" "}
                  <span className="text-xs text-slate-400 font-normal">
                    (Leave blank to keep current)
                  </span>
                </label>
                <input
                  type="password"
                  minLength="6"
                  placeholder="••••••••"
                  value={editingUser.password}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, password: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditUserModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-xl font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingUser}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:bg-blue-400 flex justify-center items-center"
                >
                  {updatingUser ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
