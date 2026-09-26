import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { PunchMissFms } from "../types";
import { Plus, Search, CheckCircle, Clock, AlertCircle, Loader2, X, Send, Camera } from "lucide-react";
import { cn, compressImage } from "../lib/utils";
import { format } from "date-fns";
import { PageHero, PrimaryButton, StatsRow, TableCardHeader, cardCls } from "./PageKit";

const StatusBadge = ({ status }: { status: string }) => {
  const s = status || "Pending";
  const cfg =
    s === "Work Done" ? { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe", label: "Approved" } :
    s === "Rejected"  ? { bg: "#fef2f2", color: "#dc2626", border: "#fecaca", label: "Rejected" } :
                        { bg: "#fffbeb", color: "#d97706", border: "#fde68a", label: "Pending" };
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
      {cfg.label}
    </span>
  );
};

export const PunchMissModule = () => {
  const { user } = useAuth();
  const [data, setData] = useState<PunchMissFms[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    inOut: "In",
    date: format(new Date(), "yyyy-MM-dd"),
    reason: "",
    punchMissTime: "",
    ampm: "AM",
    image: ""
  });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const b64 = await compressImage(file);
      setFormData(prev => ({ ...prev, image: b64 }));
    }
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const result = await api.getPunchMiss(user?.role === "Admin" ? undefined : user?.employeeId);
      setData(result || []);
    } catch (error) {
      console.error("Error fetching punch miss data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        timestamp: format(new Date(), "yyyy-MM-dd HH:mm:ss"),
        pmNo: "",
        inOut: formData.inOut,
        date: formData.date,
        employeeId: user?.employeeId,
        name: user?.name,
        punchMissTime: formData.punchMissTime ? `${formData.punchMissTime} ${formData.ampm}` : "",
        reason: formData.reason,
        image: formData.image
      };
      const success = await api.submitPunchMiss(payload as any);
      if (success) {
        setIsFormOpen(false);
        setFormData({ inOut: "In", date: format(new Date(), "yyyy-MM-dd"), reason: "", punchMissTime: "", ampm: "AM", image: "" });
        fetchData();
      }
    } catch (error) {
      console.error("Error submitting punch miss:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredData = useMemo(() => data.filter(item =>
    item.status !== "Work Done" && (
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.pmNo?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  ), [data, searchTerm]);

  return (
    <div className="space-y-6">
      <PageHero
        icon={Clock}
        title="Punch Miss"
        subtitle="Report a missed punch and track approval"
        actions={<PrimaryButton icon={Plus} onClick={() => setIsFormOpen(true)}>New Request</PrimaryButton>}
      />

      <StatsRow
        search={{ value: searchTerm, onChange: setSearchTerm, placeholder: "Search punch miss records..." }}
        stats={[
          { label: "Total Requests", value: data.length, icon: Clock, color: "#1d4ed8" },
          { label: "Pending", value: data.filter(d => (d.status || "Pending") === "Pending").length, icon: AlertCircle, color: "#d97706" },
          { label: "Approved", value: data.filter(d => d.status === "Work Done").length, icon: CheckCircle, color: "#059669" },
        ]}
      />

      <div className={`${cardCls} overflow-hidden`}>
        <TableCardHeader icon={Clock} title="All Records" count={filteredData.length} onRefresh={fetchData} loading={isLoading} />
        <div className="overflow-x-auto overflow-y-auto" style={{ maxHeight: "550px" }}>
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead className="sticky top-0 z-10 ui-thead">
              <tr>
                {["PM No", "In/Out", "Date", "Employee", "Reason", "Time", "Photo", "Status"].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr><td colSpan={8} className="px-6 py-20 text-center"><Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-4" /><p className="text-slate-500 font-bold">Loading records...</p></td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-20 text-center text-slate-300 font-bold">No punch miss records found</td></tr>
              ) : (
                filteredData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-blue-50/20 align-middle transition-colors">
                    <td className="px-6 py-4 text-xs font-black text-slate-900 text-center">{item.pmNo}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-black uppercase", item.inOut === "In" ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600")}>{item.inOut}</span>
                    </td>
                    <td className="px-6 py-4 text-xs font-black text-blue-600 text-center whitespace-nowrap">{item.date}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3 justify-center">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm shadow-blue-100 text-white" style={{ background: "linear-gradient(135deg, #3b82f6, #6366f1)" }}>{(item.name || "?").charAt(0)}</div>
                        <div><p className="text-sm font-bold text-slate-800">{item.name}</p><p className="text-[10px] text-slate-400 font-bold">{item.employeeId}</p></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 text-center max-w-[150px] truncate">{item.reason}</td>
                    <td className="px-6 py-4 text-xs font-black text-slate-700 text-center">{item.punchMissTime}</td>
                    <td className="px-6 py-4 text-center">
                      {item.image ? (
                        <div className="w-10 h-10 rounded-xl border border-slate-200 overflow-hidden cursor-pointer mx-auto shadow-sm hover:scale-110 transition-transform" onClick={() => window.open(item.image, '_blank')}>
                          <img src={item.image} className="w-full h-full object-cover" />
                        </div>
                      ) : <span className="text-slate-300 text-[10px]">No Photo</span>}
                    </td>
                    <td className="px-6 py-4 text-center"><StatusBadge status={item.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-5 border-b border-slate-100 bg-blue-50/30 flex items-center justify-between">
              <div><h3 className="text-lg font-bold text-slate-900">Punch Miss Request</h3><p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-widest">Attendance adjustment</p></div>
              <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-white rounded-xl transition-colors shadow-sm"><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">Type</label><select value={formData.inOut} onChange={(e) => setFormData({...formData, inOut: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-sm"><option value="In">In</option><option value="Out">Out</option></select></div>
                <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">Date <span className="text-red-400">*</span></label><input type="date" required value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-sm" /></div>
              </div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">Missed Time <span className="text-red-400">*</span></label><div className="flex gap-2"><input type="time" required value={formData.punchMissTime} onChange={(e) => setFormData({...formData, punchMissTime: e.target.value})} className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-sm" /><div className="flex rounded-2xl overflow-hidden border border-slate-200 shrink-0"><button type="button" onClick={() => setFormData({...formData, ampm: "AM"})} className={cn("px-4 font-black text-xs transition-all", formData.ampm === "AM" ? "text-white" : "bg-white text-slate-400")} style={formData.ampm === "AM" ? { background: "linear-gradient(135deg, #2563eb, #4f46e5)" } : {}}>AM</button><button type="button" onClick={() => setFormData({...formData, ampm: "PM"})} className={cn("px-4 font-black text-xs transition-all", formData.ampm === "PM" ? "text-white" : "bg-white text-slate-400")} style={formData.ampm === "PM" ? { background: "linear-gradient(135deg, #2563eb, #4f46e5)" } : {}}>PM</button></div></div></div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">Reason <span className="text-red-400">*</span></label><textarea required value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none font-bold text-sm" placeholder="Why did you miss the punch?" /></div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">Evidence Photo</label><div className="relative group p-6 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center hover:bg-blue-50/30 hover:border-blue-300 transition-all cursor-pointer"><Camera className="w-8 h-8 text-slate-300 group-hover:text-blue-500 mb-2" /><p className="text-[10px] font-black text-slate-400 uppercase group-hover:text-blue-600">{formData.image ? "Photo Attached ✓" : "Upload Proof"}</p><input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />{formData.image && <div className="mt-3 w-16 h-16 rounded-xl overflow-hidden border-2 border-white shadow-md"><img src={formData.image} className="w-full h-full object-cover" /></div>}</div></div>
              <div className="pt-4 flex gap-4"><button type="button" onClick={() => setIsFormOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all">Cancel</button><button type="submit" disabled={isLoading} className="flex-[2] py-4 text-white font-bold rounded-2xl hover:opacity-90 shadow-xl shadow-blue-100 transition-all flex items-center justify-center gap-3" style={{ background: "linear-gradient(135deg, #2563eb, #4f46e5)" }}>{isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5" /> Submit Request</>}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
