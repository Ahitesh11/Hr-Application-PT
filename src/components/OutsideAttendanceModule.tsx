import React, { useState, useEffect, useMemo, useRef } from "react";
import { api } from "../services/api";
import { OutsideAttendance } from "../types";
import { useAuth } from "../context/AuthContext";
import {
  Loader2, Plus, Search, Calendar, Clock, Send, X,
  MapPin, AlertCircle, CheckCircle, User, Hash,
  RefreshCw, Navigation, FileText, ImagePlus, Image
} from "lucide-react";
import { format } from "date-fns";

const DRIVE_FOLDER_ID = "1KPVwfYc-B7VL6HV7Jurscpm71cRHvwUq";

const StatusBadge = ({ status }: { status: string }) => {
  const s = status || "Pending";
  if (s === "Work Done") return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
      <CheckCircle className="w-3 h-3" /> Approved
    </span>
  );
  if (s === "Rejected") return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-red-50 text-red-500 border border-red-100">
      <X className="w-3 h-3" /> Rejected
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-600 border border-amber-100">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse inline-block" /> Pending
    </span>
  );
};

const ReadOnlyField = ({ label, value, icon: Icon, accent = "#db2777" }: { label: string; value: string; icon: any; accent?: string }) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-bold uppercase tracking-widest ml-1" style={{ color: accent }}>{label}</label>
    <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-white border border-slate-100 rounded-xl shadow-sm">
      <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
      <span className="text-sm font-bold text-slate-700 truncate">{value || "—"}</span>
    </div>
  </div>
);

export const OutsideAttendanceModule: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<OutsideAttendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    what: "",
    time: format(new Date(), "HH:mm"),
    remark: "",
    image: ""
  });

  const formTimestamp = format(new Date(), "dd/MM/yyyy HH:mm");
  const derivedMonth = formData.date ? format(new Date(formData.date), "MMMM") : "—";
  const derivedYear  = formData.date ? format(new Date(formData.date), "yyyy")  : "—";

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await api.getOutsideAttendance(user?.role === "Admin" ? undefined : user?.employeeId);
      setData(
        (res || [])
          .filter(d => d.timestamp && d.uniqueNo)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      );
    } catch (err) {
      console.error("Error fetching outside attendance:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onloadend = () => setFormData(prev => ({ ...prev, image: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    try {
      const now = new Date();
      const payload: Partial<OutsideAttendance> = {
        timestamp: format(now, "yyyy-MM-dd HH:mm:ss"),
        uniqueNo: user.employeeId,
        nameOfEmployee: user.name,
        month: format(new Date(formData.date), "MMMM"),
        year: format(new Date(formData.date), "yyyy"),
        date: formData.date,
        what: formData.what,
        time: formData.time,
        remark: formData.remark,
        image: formData.image || undefined,
        folderId: formData.image ? DRIVE_FOLDER_ID : undefined,
        status: "Pending",
        planned: "", actual: "", delay: ""
      };
      const success = await api.submitOutsideAttendance(payload);
      if (success) {
        // Optimistic update — instantly show in table without waiting for re-fetch
        setData(prev => [payload as OutsideAttendance, ...prev]);
        setIsFormOpen(false);
        setFormData({ date: format(new Date(), "yyyy-MM-dd"), what: "", time: format(new Date(), "HH:mm"), remark: "", image: "" });
        // Background sync after 4s to get real Drive URL if image was uploaded
        if (formData.image) setTimeout(fetchData, 4000);
      }
    } catch (err) {
      console.error("Error submitting:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredData = useMemo(() =>
    data.filter(item =>
      item.nameOfEmployee?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.uniqueNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.what?.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [data, searchTerm]
  );

  const stats = [
    { label: "Total Entries", value: data.length,                                      color: "#db2777", bg: "from-pink-500 to-rose-500",   icon: MapPin },
    { label: "Pending",       value: data.filter(d => d.status === "Pending").length,   color: "#d97706", bg: "from-amber-400 to-orange-500", icon: AlertCircle },
    { label: "Approved",      value: data.filter(d => d.status === "Work Done").length, color: "#059669", bg: "from-emerald-400 to-teal-500", icon: CheckCircle },
  ];

  const TABLE_COLS = ["#", "Timestamp", "Unique No.", "Name of Employee", "Month", "Year", "Date", "Time", "What", "Remark", "Image", "Status"];

  return (
    <div className="space-y-6">

      {/* ── Hero Banner ── */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl shadow-pink-100"
        style={{ background: "linear-gradient(135deg, #9d174d 0%, #be185d 40%, #e11d48 100%)" }}>
        <div className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
        <div className="relative px-8 py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="text-white">
            <div className="flex items-center gap-3 mb-1.5">
              <div className="p-2.5 bg-white/20 rounded-2xl backdrop-blur-sm">
                <Navigation className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-black tracking-tight">Outside Duty</h1>
            </div>
            <p className="text-pink-200 text-sm font-semibold ml-1">Off-site attendance tracking system</p>
          </div>
          <button
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2.5 px-7 py-3.5 bg-white text-pink-700 font-black rounded-2xl hover:bg-pink-50 shadow-2xl transition-all active:scale-95 text-sm whitespace-nowrap"
          >
            <Plus className="w-5 h-5" /> New Entry
          </button>
        </div>
      </div>

      {/* ── Stats + Search ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search records..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full h-full min-h-[68px] pl-11 pr-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-pink-400 outline-none font-semibold text-sm shadow-sm transition-all"
          />
        </div>
        {stats.map(({ label, value, color, bg, icon: Icon }) => (
          <div key={label} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all group">
            <div className={`h-1 w-full bg-gradient-to-r ${bg}`} />
            <div className="p-5 flex items-center gap-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${bg} shadow-md group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
                <p className="text-3xl font-black" style={{ color }}>{value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Records Table ── */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-pink-50 rounded-lg"><MapPin className="w-4 h-4 text-pink-500" /></div>
            <h3 className="font-black text-slate-800">All Records</h3>
            <span className="px-2 py-0.5 bg-pink-50 text-pink-600 text-[11px] font-black rounded-full">{filteredData.length}</span>
          </div>
          <button onClick={fetchData} className="p-2 hover:bg-pink-50 rounded-xl transition-colors text-slate-400 hover:text-pink-500">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: "520px" }}>
          <table className="w-full text-left min-w-[1050px]">
            <thead className="sticky top-0 z-10"
              style={{ background: "linear-gradient(135deg, #fff1f2 0%, #fdf2f8 100%)", borderBottom: "2px solid #fbcfe8" }}>
              <tr>
                {TABLE_COLS.map(h => (
                  <th key={h} className="px-4 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={TABLE_COLS.length} className="py-24 text-center">
                  <Loader2 className="w-10 h-10 animate-spin text-pink-500 mx-auto mb-3" />
                  <p className="text-slate-400 font-semibold text-sm">Fetching records...</p>
                </td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan={TABLE_COLS.length} className="py-24 text-center">
                  <div className="w-16 h-16 bg-pink-50 rounded-3xl flex items-center justify-center mx-auto mb-4">
                    <Navigation className="w-8 h-8 text-pink-300" />
                  </div>
                  <p className="text-slate-500 font-bold">No outside duty records found</p>
                  <p className="text-slate-400 text-sm mt-1">Click &quot;New Entry&quot; to add one</p>
                </td></tr>
              ) : filteredData.map((item, idx) => (
                <tr key={idx} className="transition-colors hover:bg-pink-50/30 align-middle border-b border-slate-50 last:border-0">
                  <td className="px-4 py-3.5">
                    <span className="w-6 h-6 flex items-center justify-center rounded-lg bg-slate-100 text-[11px] font-black text-slate-400">{idx + 1}</span>
                  </td>
                  <td className="px-4 py-3.5 text-[11px] text-slate-500 whitespace-nowrap font-semibold">
                    {item.timestamp ? format(new Date(item.timestamp), "dd/MM/yy HH:mm") : "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-1 bg-pink-50 text-pink-700 rounded-lg text-[11px] font-black whitespace-nowrap">{item.uniqueNo || "—"}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white text-xs font-black shadow-sm shadow-pink-100 shrink-0">
                        {(item.nameOfEmployee || "?").charAt(0).toUpperCase()}
                      </div>
                      <p className="text-sm font-bold text-slate-800 whitespace-nowrap">{item.nameOfEmployee || "—"}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm font-bold text-slate-600 whitespace-nowrap">{item.month || "—"}</td>
                  <td className="px-4 py-3.5 text-sm font-bold text-slate-600">{item.year || "—"}</td>
                  <td className="px-4 py-3.5 text-sm font-bold text-slate-700 whitespace-nowrap">{item.date || "—"}</td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-slate-600">{item.time || "—"}</td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-slate-700 max-w-[160px] truncate" title={item.what}>{item.what || "—"}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500 max-w-[130px] truncate" title={item.remark}>{item.remark || "—"}</td>
                  <td className="px-4 py-3.5">
                    {item.image ? (
                      <div
                        className="w-10 h-10 rounded-xl overflow-hidden border-2 border-pink-100 bg-slate-50 cursor-pointer hover:scale-110 hover:border-pink-400 transition-all shadow-sm"
                        onClick={() => window.open(item.image, "_blank")}
                        title="View image"
                      >
                        <img src={item.image} alt="Proof" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-300 font-bold italic">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5"><StatusBadge status={item.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Modal Form ── */}
      {isFormOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md">
          <div className="bg-white w-full max-w-xl rounded-[28px] shadow-2xl overflow-hidden">

            {/* Header */}
            <div className="relative p-6 flex items-center justify-between overflow-hidden"
              style={{ background: "linear-gradient(135deg, #9d174d 0%, #be185d 50%, #e11d48 100%)" }}>
              <div className="absolute inset-0 opacity-[0.08]"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff'%3E%3Cpath d='M20 20.5V18H0v5h5v5H0v5h20v-2.5h-5V20.5h5zm-5 0v5H5v-5h10zM10 5H0V0h10v5zm-5 5v5H0v-5h5zm15 15v5h-5v-5h5zm0-20V0h5v5h-5z'/%3E%3C/g%3E%3C/svg%3E\")" }} />
              <div className="relative flex items-center gap-3 text-white">
                <div className="p-2.5 bg-white/20 rounded-2xl backdrop-blur-sm">
                  <Navigation className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black">Outside Duty Entry</h3>
                  <p className="text-pink-200 text-[11px] font-semibold tracking-wide">Fill in all details below</p>
                </div>
              </div>
              <button onClick={() => setIsFormOpen(false)} className="relative p-2 bg-white/15 hover:bg-white/25 rounded-xl transition-colors">
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto custom-scrollbar" style={{ maxHeight: "72vh" }}>

              {/* Auto-filled block */}
              <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                <div className="px-4 py-2.5 flex items-center gap-2" style={{ background: "linear-gradient(135deg, #fff1f2, #fdf2f8)" }}>
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                  <p className="text-[10px] font-bold text-pink-600 uppercase tracking-widest">Auto-filled Information</p>
                </div>
                <div className="p-4 grid grid-cols-2 gap-3 bg-gradient-to-br from-slate-50/80 to-pink-50/20">
                  <ReadOnlyField label="Timestamp"        value={formTimestamp}           icon={Clock}    />
                  <ReadOnlyField label="Unique No."       value={user?.employeeId || "—"} icon={Hash}     />
                  <ReadOnlyField label="Name of Employee" value={user?.name || "—"}       icon={User}     />
                  <ReadOnlyField label="Month"            value={derivedMonth}            icon={Calendar} />
                  <ReadOnlyField label="Year"             value={derivedYear}             icon={Calendar} />
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Date <span className="text-red-400">*</span></label>
                  <input type="date" required value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-pink-400 focus:border-pink-400 outline-none font-bold text-sm transition-all hover:border-pink-300" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Time <span className="text-red-400">*</span></label>
                  <input type="time" required value={formData.time}
                    onChange={e => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-pink-400 focus:border-pink-400 outline-none font-bold text-sm transition-all hover:border-pink-300" />
                </div>
              </div>

              {/* What */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">What (Purpose / Location) <span className="text-red-400">*</span></label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input type="text" required placeholder="e.g. Client visit, Bank work, Site inspection..."
                    value={formData.what}
                    onChange={e => setFormData({ ...formData, what: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-pink-400 focus:border-pink-400 outline-none font-bold text-sm transition-all hover:border-pink-300" />
                </div>
              </div>

              {/* Remark */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Remark <span className="text-red-400">*</span></label>
                <div className="relative">
                  <FileText className="absolute left-4 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
                  <textarea required rows={3} placeholder="Additional details about the outside duty..."
                    value={formData.remark}
                    onChange={e => setFormData({ ...formData, remark: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-pink-400 focus:border-pink-400 outline-none font-bold text-sm resize-none transition-all hover:border-pink-300" />
                </div>
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-1.5">
                  <ImagePlus className="w-3.5 h-3.5 text-pink-400" />
                  Image Upload
                  <span className="text-slate-400 font-normal normal-case tracking-normal">(Optional · saved to Google Drive)</span>
                </label>

                {formData.image ? (
                  /* ── Preview ── */
                  <div className="relative rounded-2xl overflow-hidden border-2 border-pink-100 shadow-md group">
                    <img src={formData.image} alt="Preview" className="w-full max-h-52 object-cover" />
                    {/* overlay on hover */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => { setFormData(prev => ({ ...prev, image: "" })); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                        className="opacity-0 group-hover:opacity-100 transition-all flex items-center gap-2 px-4 py-2 bg-red-500 text-white text-sm font-bold rounded-xl shadow-lg"
                      >
                        <X className="w-4 h-4" /> Remove Image
                      </button>
                    </div>
                    {/* Drive badge */}
                    <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-full shadow text-[11px] font-bold text-emerald-600">
                      <CheckCircle className="w-3 h-3" /> Ready to upload
                    </div>
                  </div>
                ) : (
                  /* ── Drop Zone ── */
                  <div
                    onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed cursor-pointer transition-all
                      ${isDragging
                        ? "border-pink-400 bg-pink-50 scale-[1.01]"
                        : "border-slate-200 bg-slate-50 hover:border-pink-300 hover:bg-pink-50/50"
                      }`}
                  >
                    <div className={`p-4 rounded-2xl transition-all ${isDragging ? "bg-pink-100" : "bg-white shadow-sm"}`}>
                      <Image className={`w-7 h-7 transition-colors ${isDragging ? "text-pink-500" : "text-slate-300"}`} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-slate-600">
                        {isDragging ? "Drop image here" : "Click or drag & drop"}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">JPG, PNG, WEBP — saved to Google Drive</p>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold"
                      style={{ background: "linear-gradient(135deg, #ecfdf5, #d1fae5)", color: "#059669" }}>
                      <CheckCircle className="w-3 h-3" /> Google Drive connected
                    </div>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-3.5 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting}
                  className="flex-[2] py-3.5 font-black rounded-2xl text-white transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-pink-200 active:scale-[0.98] disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg, #be185d, #e11d48)" }}>
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-4 h-4" /> Submit Entry</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
