import React, { useEffect, useState, useCallback } from "react";
import {
  fetchAdminDesigns,
  fetchAdminOverview,
  fetchAdminReports,
  fetchAdminUsers,
  moderateAdminDesign,
  resolveAdminReport,
  updateAdminUser,
} from "./designApi.js";

export default function AdminPanelModal({
  isOpen,
  user,
  onClose,
  onDesignsUpdated,
}) {
  const [activeTab, setActiveTab] = useState("moderation");
  const [overview, setOverview] = useState(null);
  const [designs, setDesigns] = useState([]);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [usersList, setUsersList] = useState([]);
  const [reportsList, setReportsList] = useState([]);
  const [moderationNotes, setModerationNotes] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  const loadAdminData = useCallback(async () => {
    if (!isOpen || user?.role !== "admin") return;
    setLoading(true);
    setErrorMsg("");
    try {
      const [ov, des, usrs, reps] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminDesigns(statusFilter),
        fetchAdminUsers(),
        fetchAdminReports(),
      ]);
      setOverview(ov);
      setDesigns(Array.isArray(des) ? des : []);
      setUsersList(Array.isArray(usrs) ? usrs : []);
      setReportsList(Array.isArray(reps) ? reps : []);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to load admin control data.");
    } finally {
      setLoading(false);
    }
  }, [isOpen, user?.role, statusFilter]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (!isOpen || user?.role !== "admin") return null;

  const handleModerate = async (slotId, nextStatus) => {
    setErrorMsg("");
    try {
      const note = moderationNotes[slotId] || "";
      await moderateAdminDesign(slotId, nextStatus, note);
      setActionMsg(`Design "${slotId}" marked as ${nextStatus}.`);
      setTimeout(() => setActionMsg(""), 3500);
      await loadAdminData();
      if (typeof onDesignsUpdated === "function") {
        onDesignsUpdated();
      }
    } catch (err) {
      setErrorMsg(err?.message || "Moderation update failed.");
    }
  };

  const handleUserChange = async (email, updates) => {
    setErrorMsg("");
    try {
      const updated = await updateAdminUser(email, updates);
      setUsersList((prev) =>
        prev.map((u) => (u.email === email ? { ...u, ...updated } : u)),
      );
      setActionMsg(`Updated account for ${email}.`);
      setTimeout(() => setActionMsg(""), 3500);
    } catch (err) {
      setErrorMsg(err?.message || "Could not update user.");
    }
  };

  const handleResolveReport = async (reportId, status) => {
    setErrorMsg("");
    try {
      await resolveAdminReport(reportId, status);
      setReportsList((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status } : r)),
      );
      setActionMsg(`Report marked as ${status}.`);
      setTimeout(() => setActionMsg(""), 3500);
    } catch (err) {
      setErrorMsg(err?.message || "Could not update report.");
    }
  };

  return (
    <>
      <div
        className="modal-backdrop fade show"
        onClick={onClose}
        style={{ zIndex: 1090 }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin Control Panel"
        className="modal fade show d-block"
        style={{ zIndex: 1095 }}
        onClick={onClose}
      >
        <div
          className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="modal-content border-0 shadow-lg"
            style={{ backgroundColor: "#FAF6F0", borderRadius: "18px" }}
          >
            <div className="modal-header border-bottom">
              <div>
                <span
                  className="text-uppercase fw-bold d-block"
                  style={{ fontSize: "0.68rem", color: "#8B1E24" }}
                >
                  Admin Control Center
                </span>
                <h5 className="modal-title font-serif-editorial fw-bold mb-0">
                  Content Moderation, Users &amp; Reports
                </h5>
              </div>
              <button
                type="button"
                className="btn-close shadow-none"
                onClick={onClose}
              />
            </div>

            <div className="px-4 pt-3 pb-2 border-bottom bg-white d-flex flex-wrap align-items-center justify-content-between gap-2">
              <div className="d-flex flex-wrap gap-2">
                {[
                  {
                    id: "moderation",
                    label: `Design Review (${overview?.pendingDesigns ?? 0} Pending)`,
                  },
                  {
                    id: "users",
                    label: `Users & Creators (${overview?.totalUsers ?? usersList.length})`,
                  },
                  {
                    id: "reports",
                    label: `Reports (${overview?.openReports ?? 0} Open)`,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className="btn btn-sm rounded-pill px-3 fw-semibold"
                    style={{
                      backgroundColor:
                        activeTab === tab.id ? "#23140E" : "#FAF6F0",
                      color: activeTab === tab.id ? "#E6C77E" : "#23140E",
                      border: "1px solid rgba(200, 155, 60, 0.55)",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={loadAdminData}
                disabled={loading}
                className="btn btn-sm rounded-pill px-3"
                style={{
                  border: "1px solid rgba(35, 20, 14, 0.2)",
                  backgroundColor: "#FFFFFF",
                }}
              >
                <i className="bi bi-arrow-clockwise me-1" />
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            <div className="modal-body p-4">
              {overview && (
                <div className="row g-2 mb-4">
                  {[
                    { label: "Total Users", value: overview.totalUsers },
                    { label: "Creators", value: overview.totalCreators },
                    { label: "Pending Review", value: overview.pendingDesigns },
                    { label: "Approved", value: overview.approvedDesigns },
                    { label: "Purchases", value: overview.totalPurchases },
                    { label: "Open Reports", value: overview.openReports },
                  ].map((stat) => (
                    <div key={stat.label} className="col-6 col-md-4 col-lg-2">
                      <div className="p-2 rounded-3 bg-white border text-center">
                        <div
                          className="fw-bold fs-5"
                          style={{ color: "#8B1E24" }}
                        >
                          {stat.value}
                        </div>
                        <div
                          className="text-muted text-uppercase"
                          style={{
                            fontSize: "0.62rem",
                            letterSpacing: "0.08em",
                          }}
                        >
                          {stat.label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {errorMsg && (
                <div className="alert alert-danger py-2 small">{errorMsg}</div>
              )}
              {actionMsg && (
                <div className="alert alert-success py-2 small">
                  {actionMsg}
                </div>
              )}

              {activeTab === "moderation" && (
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                    <span className="small fw-semibold text-muted">
                      Filter:
                    </span>
                    {["pending", "approved", "rejected", ""].map((st) => (
                      <button
                        key={st || "all"}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className="btn btn-sm rounded-pill px-3"
                        style={{
                          backgroundColor:
                            statusFilter === st ? "#8B1E24" : "#FFFFFF",
                          color: statusFilter === st ? "#FFFFFF" : "#23140E",
                          border: "1px solid rgba(200, 155, 60, 0.45)",
                          fontSize: "0.75rem",
                        }}
                      >
                        {st ? st.toUpperCase() : "ALL"}
                      </button>
                    ))}
                  </div>

                  {designs.length === 0 ? (
                    <div className="p-4 rounded-4 bg-white border text-center text-muted">
                      No designs in this moderation queue.
                    </div>
                  ) : (
                    <div className="row g-3">
                      {designs.map((item) => (
                        <div key={item.slotId} className="col-12 col-md-6">
                          <div className="p-3 rounded-4 bg-white border h-100 d-flex flex-column justify-content-between">
                            <div className="d-flex gap-3">
                              {item.assetUrl ? (
                                <img
                                  src={item.assetUrl}
                                  alt={item.title}
                                  className="rounded-3 border flex-shrink-0"
                                  style={{
                                    width: "90px",
                                    height: "120px",
                                    objectFit: "cover",
                                  }}
                                />
                              ) : (
                                <div
                                  className="rounded-3 border bg-light d-flex align-items-center justify-content-center text-muted small flex-shrink-0"
                                  style={{ width: "90px", height: "120px" }}
                                >
                                  No Image
                                </div>
                              )}

                              <div className="flex-grow-1">
                                <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 mb-1">
                                  <span className="badge bg-secondary text-uppercase">
                                    {item.category}
                                  </span>
                                  <span
                                    className={`badge text-uppercase ${
                                      item.status === "rejected"
                                        ? "bg-danger"
                                        : item.status === "pending"
                                          ? "bg-warning text-dark"
                                          : "bg-success"
                                    }`}
                                  >
                                    {item.status || "approved"}
                                  </span>
                                </div>

                                <h6 className="fw-bold mb-1">{item.title}</h6>
                                <div className="small text-muted mb-1">
                                  Creator:{" "}
                                  <strong>
                                    {item.ownerName || "Atelier"} (
                                    {item.ownerEmail || "atelier@noelandco.com"}
                                    )
                                  </strong>
                                </div>
                                <div className="small text-muted">
                                  Price: ₹{item.price ?? 149} • Rights:{" "}
                                  {item.rightsConfirmed
                                    ? "Confirmed"
                                    : "Unverified"}
                                </div>
                                {item.evaluation?.warnings?.length > 0 && (
                                  <div className="small text-warning mt-1">
                                    Note: {item.evaluation.warnings.join(" ")}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="mt-3 pt-2 border-top">
                              <input
                                type="text"
                                placeholder="Moderation note / feedback for creator..."
                                value={
                                  moderationNotes[item.slotId] ??
                                  item.moderationNote ??
                                  ""
                                }
                                onChange={(e) =>
                                  setModerationNotes((prev) => ({
                                    ...prev,
                                    [item.slotId]: e.target.value,
                                  }))
                                }
                                className="form-control form-control-sm mb-2"
                              />
                              <div className="d-flex gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleModerate(item.slotId, "approved")
                                  }
                                  className="btn btn-sm btn-success flex-grow-1 fw-semibold"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleModerate(item.slotId, "rejected")
                                  }
                                  className="btn btn-sm btn-outline-danger flex-grow-1 fw-semibold"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "users" && (
                <div className="table-responsive bg-white rounded-4 border p-2">
                  <table className="table table-sm align-middle mb-0">
                    <thead>
                      <tr className="small text-muted text-uppercase">
                        <th>Name / Studio</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Uploads</th>
                        <th>Orders</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map((u) => (
                        <tr key={u.email}>
                          <td>
                            <div className="fw-semibold small">{u.name}</div>
                            {u.studioName && (
                              <div
                                className="text-muted"
                                style={{ fontSize: "0.72rem" }}
                              >
                                {u.studioName}
                              </div>
                            )}
                          </td>
                          <td className="small">{u.email}</td>
                          <td>
                            <select
                              value={u.role}
                              onChange={(e) =>
                                handleUserChange(u.email, {
                                  role: e.target.value,
                                })
                              }
                              disabled={u.email === user.email}
                              className="form-select form-select-sm"
                              style={{ width: "110px" }}
                            >
                              <option value="user">User</option>
                              <option value="creator">Creator</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="small">{u.Count ?? 0}</td>
                          <td className="small">{u.purchaseCount ?? 0}</td>
                          <td>
                            <button
                              type="button"
                              disabled={u.email === user.email}
                              onClick={() =>
                                handleUserChange(u.email, {
                                  status:
                                    u.status === "suspended"
                                      ? "active"
                                      : "suspended",
                                })
                              }
                              className={`btn btn-sm ${
                                u.status === "suspended"
                                  ? "btn-outline-success"
                                  : "btn-outline-danger"
                              }`}
                              style={{ fontSize: "0.72rem" }}
                            >
                              {u.status === "suspended"
                                ? "Activate"
                                : "Suspend"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "reports" && (
                <div className="d-flex flex-column gap-2">
                  {reportsList.length === 0 ? (
                    <div className="p-4 rounded-4 bg-white border text-center text-muted">
                      No content reports submitted yet.
                    </div>
                  ) : (
                    reportsList.map((rep) => (
                      <div
                        key={rep.id}
                        className="p-3 rounded-4 bg-white border d-flex flex-wrap justify-content-between align-items-center gap-2"
                      >
                        <div>
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <span className="badge bg-dark">{rep.slotId}</span>
                            <span
                              className={`badge ${
                                rep.status === "open"
                                  ? "bg-danger"
                                  : "bg-secondary"
                              }`}
                            >
                              {rep.status}
                            </span>
                          </div>
                          <div className="small fw-semibold">{rep.reason}</div>
                          <div
                            className="text-muted"
                            style={{ fontSize: "0.74rem" }}
                          >
                            Reported by {rep.reporterName} ({rep.reporterEmail})
                          </div>
                        </div>

                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleResolveReport(rep.id, "resolved")
                            }
                            className="btn btn-sm btn-success"
                          >
                            Resolve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleResolveReport(rep.id, "dismissed")
                            }
                            className="btn btn-sm btn-outline-secondary"
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
