import React, { useState, useEffect } from "react";
import API from "../utils/api";
import Sidebar from "../components/Sidebar";
import { FileCheck, FileX, X, AlertCircle, CheckCircle, RefreshCw } from "lucide-react";

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Rejection Modal states
  const [selectedApp, setSelectedApp] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/applications");
      if (res.data.success) {
        setApplications(res.data.applications);
      }
    } catch (err) {
      console.error("Error loading pending applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleApprove = async (appId) => {
    if (window.confirm("Are you sure you want to approve this restaurant?")) {
      try {
        const res = await API.put(`/admin/applications/${appId}`, {
          status: "approved",
        });
        if (res.data.success) {
          fetchApplications();
        }
      } catch (err) {
        console.error("Error approving application:", err);
        alert(err.response?.data?.message || "Approval failed");
      }
    }
  };

  const openRejectModal = (app) => {
    setSelectedApp(app);
    setRejectionReason("");
    setError("");
    setIsModalOpen(true);
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setModalSubmitting(true);

    if (!rejectionReason.trim()) {
      setError("Please specify a reason for rejecting this application");
      setModalSubmitting(false);
      return;
    }

    try {
      const res = await API.put(`/admin/applications/${selectedApp._id}`, {
        status: "rejected",
        rejectionReason,
      });

      if (res.data.success) {
        setIsModalOpen(false);
        fetchApplications();
      }
    } catch (err) {
      console.error("Error rejecting application:", err);
      setError(err.response?.data?.message || "Rejection failed");
    } finally {
      setModalSubmitting(false);
    }
  };

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar />

      <div className="flex-grow p-6 sm:p-8 overflow-y-auto max-w-7xl relative">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight">
              Restaurant Applications
            </h1>
            <p className="text-xs text-slate-body font-semibold mt-1">
              Approve or decline pending restaurant signups on the platform.
            </p>
          </div>

          <button
            onClick={fetchApplications}
            disabled={loading}
            className="self-start sm:self-center flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-heading shadow-sm hover:border-slate-300 transition-all active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin text-brand" : ""} />
            <span>Sync Queue</span>
          </button>
        </div>

        {/* Content Listing */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm animate-pulse h-40"></div>
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-150 shadow-sm max-w-md mx-auto">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100">
              <CheckCircle size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-heading">All clear!</h3>
            <p className="text-sm text-slate-body font-semibold mt-1 px-8">
              There are no pending restaurant applications awaiting verification.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {applications.map((app) => (
              <div
                key={app._id}
                className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm flex flex-col md:flex-row gap-6 justify-between items-start md:items-center hover:shadow-md transition-all duration-200"
              >
                {/* Info Card */}
                <div className="flex gap-4 items-start sm:items-center">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0">
                    <img
                      src={`https://nextgenztech-ziggy-1.onrender.com/uploads/${app.logoImage}`}
                      alt={app.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop";
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-heading">{app.name}</h3>
                    <p className="text-xs text-brand font-extrabold uppercase mt-0.5 tracking-wider">
                      {app.cuisineType}
                    </p>
                    <div className="mt-2 text-xs font-semibold text-slate-body space-y-0.5">
                      <p>Owner: {app.ownerId?.name} ({app.ownerId?.email})</p>
                      <p>Address: {app.address}</p>
                    </div>
                  </div>
                </div>

                {/* Approve/Reject Buttons */}
                <div className="flex gap-2.5 w-full md:w-auto mt-4 md:mt-0 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0">
                  <button
                    onClick={() => handleApprove(app._id)}
                    className="flex-1 md:flex-none py-2.5 px-5 bg-brand hover:bg-brand-hover text-white rounded-full text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5"
                  >
                    <FileCheck size={14} />
                    <span>Approve</span>
                  </button>

                  <button
                    onClick={() => openRejectModal(app)}
                    className="flex-1 md:flex-none py-2.5 px-5 bg-red-50 border border-red-100 text-red-655 hover:bg-red-100 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                  >
                    <FileX size={14} />
                    <span>Reject</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

        {/* Rejection Modal Overlay */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100 animate-slide-up">
              
              {/* Modal Header */}
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-heading">Decline Application</h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-650 hover:bg-slate-200 transition-all"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleRejectSubmit} className="p-6 space-y-4">
                {error && (
                  <div className="flex items-start gap-2 bg-red-50 text-red-600 text-xs font-semibold p-3.5 rounded-xl border border-red-100">
                    <AlertCircle size={15} className="flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-2">
                    Specify Rejection Feedback
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="E.g., Logo image is blurry / address coordinates are invalid..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading placeholder-slate-450"
                  ></textarea>
                  <p className="text-[10px] text-slate-body font-semibold mt-2">
                    This note will be visible to the kitchen owner when they attempt login.
                  </p>
                </div>

                {/* Footer Actions */}
                <div className="flex gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={modalSubmitting}
                    className="flex-grow py-3 bg-red-500 hover:bg-red-650 text-white font-bold rounded-full shadow-md transition-all text-xs disabled:opacity-50"
                  >
                    {modalSubmitting ? "Declining Application..." : "Decline Partnership"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="py-3 px-5 bg-slate-100 hover:bg-slate-200 text-slate-heading font-extrabold text-xs rounded-full border border-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Applications;
