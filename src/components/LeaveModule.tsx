import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { LeaveFms } from "../types";
import { Plus, Search, CheckCircle, AlertCircle, Loader2, Calendar, User, X, Upload } from "lucide-react";
import { compressImage } from "../lib/utils";
import { format } from "date-fns";

const StatusBadge = ({ status }: { status: string }) => {
  const s = status || "Pending";
  const cfg =
    s === "Work Done" ? { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe", label: "Approved" } :
    s === "Rejected"  ? { bg: "#fef2f2", color: "#dc2626", border: "#fecaca", label: "Rejected" } :
                        { bg: "#fffbeb", color: "#d97706", border: "#fde68a", label: "Pending" };
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
    >
      {s === "Pending" && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse" />}
      {cfg.label}
    </span>
  );
};

export const LeaveModule = () => {
  const { user } = useAuth();
  const [data, setData] = useState<LeaveFms[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    reasonForRequestedLeave: "",
    dateRequestedFrom: format(new Date(), "yyyy-MM-dd"),
    dateRequestedTo: format(new Date(), "yyyy-MM-dd"),
    noOfDays: 1,
    medicalCertificate: ""
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const result = await api.getLeaves(user?.role === "Admin" ? undefined : user?.employeeId);
      setData((result || []).filter(d => d.timestamp));
    } catch (error) {
      console.error("Error fetching leave data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (formData.dateRequestedFrom && formData.dateRequestedTo) {
      const from = new Date(formData.dateRequestedFrom);
      const to = new Date(formData.dateRequestedTo);
      if (!isNaN(from.getTime()) && !isNaN(to.getTime())) {
        const diffDays = (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24) + 1;
        setFormData(prev => ({ ...prev, noOfDays: diffDays > 1 ? diffDays : 1 }));
      }
    }
  }, [formData.dateRequestedFrom, formData.dateRequestedTo]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const b64 = await compressImage(file);
      setFormData(prev => ({ ...prev, medicalCertificate: b64 }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const success = await api.submitLeave({
        ...formData,
        typeOfLeave: "General",
        company: "N/A",
        employeeIdCode: user?.employeeId,
        nameOfEmployee: user?.name,
        timestamp: format(new Date(), "yyyy-MM-dd HH:mm:ss"),
        folderId: "1KPVwfYc-B7VL6HV7Jurscpm71cRHvwUq"
      } as any);

      if (success) {
        // Send a telegram notification
        const msg = `🔔 *New Leave Request*\n\n*Employee:* ${user?.name} (${user?.employeeId})\n*From:* ${formData.dateRequestedFrom}\n*To:* ${formData.dateRequestedTo}\n*Days:* ${formData.noOfDays}\n*Reason:* ${formData.reasonForRequestedLeave}`;
        await api.sendTelegramMessage(msg);

        setIsFormOpen(false);
        setFormData({
          reasonForRequestedLeave: "",
          dateRequestedFrom: format(new Date(), "yyyy-MM-dd"),
          dateRequestedTo: format(new Date(), "yyyy-MM-dd"),
          noOfDays: 1,
          medicalCertificate: ""
        });
        fetchData();
      }
    } catch (error) {
      console.error("Error submitting leave:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredData = useMemo(() => data.filter(item =>
    (item.nameOfEmployee?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.employeeIdCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.leaveNo?.toLowerCase().includes(searchTerm.toLowerCase()))
  ), [data, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search leaves..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 text-white font-bold rounded-xl shadow-lg shadow-blue-100 transition-all active:scale-[0.98]"
          style={{ background: "linear-gradient(135deg, #1e3a8a, #1d4ed8)" }}
        >
          <Plus className="w-5 h-5" />
          Request Leave
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-all hover:shadow-md" style={{ borderTop: "4px solid #1d4ed8" }}>
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-semibold">Total Requests</p>
            <p className="text-3xl font-bold text-slate-900 tracking-tight">{data.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-all hover:shadow-md" style={{ borderTop: "4px solid #d97706" }}>
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-semibold">Pending</p>
            <p className="text-3xl font-bold text-slate-900 tracking-tight">{data.filter(d => d.status2 === "Pending").length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-all hover:shadow-md" style={{ borderTop: "4px solid #059669" }}>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-semibold">Approved</p>
            <p className="text-3xl font-bold text-slate-900 tracking-tight">{data.filter(d => d.status2 === "Work Done").length}</p>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto" style={{ maxHeight: "520px" }}>
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(135deg, #eff6ff, #eef2ff)", borderBottom: "2px solid #bfdbfe" }}>
              <tr>
                <th className="px-5 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">Date/Time</th>
                <th className="px-5 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">Leave No</th>
                <th className="px-5 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">Employee</th>
                <th className="px-5 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">Reason</th>
                <th className="px-5 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">Duration</th>
                <th className="px-5 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">Medical</th>
                <th className="px-5 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
                    <p className="text-slate-500 font-medium">Fetching leave records...</p>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400 font-medium">No records found</td>
                </tr>
              ) : (
                filteredData.map((item, idx) => (
                  <tr key={idx} className="transition-colors hover:bg-blue-50/30 align-middle">
                    <td className="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">
                      {item.timestamp ? format(new Date(item.timestamp), "dd/MM/yy HH:mm") : "-"}
                    </td>
                    <td className="px-5 py-4 text-sm font-bold text-slate-800 whitespace-nowrap">{item.leaveNo}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm shadow-blue-100">
                          {(item.nameOfEmployee || "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800 whitespace-nowrap">{item.nameOfEmployee}</p>
                          <p className="text-[11px] text-slate-400 font-semibold">{item.employeeIdCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 max-w-[200px] truncate leading-relaxed" title={item.reasonForRequestedLeave}>
                      {item.reasonForRequestedLeave}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="text-xs font-bold text-slate-700 whitespace-nowrap">
                          {item.dateRequestedFrom} <span className="text-slate-400 mx-1">→</span> {item.dateRequestedTo}
                        </div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 w-fit">
                          {item.noOfDays} Day(s)
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-center">
                        {item.medicalCertificate ? (
                          <div
                            className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-sm"
                            onClick={() => window.open(item.medicalCertificate, '_blank')}
                          >
                            <img src={item.medicalCertificate} alt="Cert" className="w-full h-full object-cover" />
                          </div>
                        ) : <span className="text-[10px] text-slate-300 italic">None</span>}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <StatusBadge status={item.status2} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-blue-50/30">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Request Leave</h3>
                <p className="text-xs text-slate-500 font-semibold">Submit your leave application</p>
              </div>
              <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-slate-200/50 rounded-xl transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 ml-1">From Date <span className="text-red-400">*</span></label>
                  <input type="date" required value={formData.dateRequestedFrom} onChange={e => setFormData({ ...formData, dateRequestedFrom: e.target.value })} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium text-sm transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 ml-1">To Date <span className="text-red-400">*</span></label>
                  <input type="date" required value={formData.dateRequestedTo} onChange={e => setFormData({ ...formData, dateRequestedTo: e.target.value })} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium text-sm transition-all" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 ml-1">Number of Days <span className="text-red-400">*</span></label>
                <input type="number" step="0.5" required value={formData.noOfDays} onChange={e => setFormData({ ...formData, noOfDays: parseFloat(e.target.value) })} className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl font-bold text-sm text-slate-600" readOnly />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 ml-1">Leave Reason <span className="text-red-400">*</span></label>
                <textarea required placeholder="Briefly explain why you need leave..." value={formData.reasonForRequestedLeave} onChange={e => setFormData({ ...formData, reasonForRequestedLeave: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none h-28 resize-none transition-all text-sm font-medium"></textarea>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 ml-1">Medical Certificate (Optional)</label>
                <div className="relative">
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="leave-upload" />
                  <label htmlFor="leave-upload" className="flex items-center gap-3 px-4 py-2.5 bg-slate-50 border border-dashed border-slate-300 rounded-xl hover:bg-white hover:border-blue-400 cursor-pointer transition-all group">
                    <Upload className="w-5 h-5 text-slate-400 group-hover:text-blue-500" />
                    <span className="text-sm text-slate-600 font-medium">{formData.medicalCertificate ? "Image Selected ✓" : "Upload Document"}</span>
                  </label>
                </div>
                {formData.medicalCertificate && (
                  <div className="mt-3 w-20 h-20 rounded-2xl overflow-hidden border-2 border-blue-100 shadow-md relative group">
                    <img src={formData.medicalCertificate} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setFormData({ ...formData, medicalCertificate: "" })} className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-5 h-5 text-white" />
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setIsFormOpen(false)} className="flex-1 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-all text-sm">Cancel</button>
                <button type="submit" disabled={isLoading} className="flex-1 py-3 text-white font-bold rounded-xl hover:opacity-90 shadow-lg shadow-blue-100 transition-all flex items-center justify-center gap-2 text-sm" style={{ background: "linear-gradient(135deg, #1e3a8a, #1d4ed8)" }}>
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
