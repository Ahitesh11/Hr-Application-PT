import { useState, useEffect, useMemo, useRef } from "react";
import { api } from "../services/api";
import { JoiningFms } from "../types";
import { useAuth } from "../context/AuthContext";
import {
  Loader2, Plus, Search, User,
  CreditCard, Send, X, Upload, Users, CheckCircle,
  RefreshCw, UserPlus, Image, LogOut, AlertTriangle, UserCheck
} from "lucide-react";
import { format } from "date-fns";

const DRIVE_FOLDER_ID = "1KPVwfYc-B7VL6HV7Jurscpm71cRHvwUq";

const generateNextId = (existingData: JoiningFms[]): string => {
  const nums = existingData
    .map(d => d.employeeIdCode || "")
    .filter(id => /^PT-\d+$/i.test(id))
    .map(id => parseInt(id.replace(/^PT-/i, ""), 10))
    .filter(n => !isNaN(n));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `PT-${next < 10 ? String(next).padStart(2, "0") : next}`;
};

const EMPTY_FORM: Partial<JoiningFms> = {
  employeeIdCode: "",
  nameOfEmployee: "",
  fatherName: "",
  dateOfJoining: format(new Date(), "yyyy-MM-dd"),
  designation: "",
  salary: "",
  aadharFrontsidePhoto: "",
  currentAddress: "",
  dateOfBirthAsPerAadharCard: "",
  gender: "Male",
  mobileNo: "",
  familyMobileNo: "",
  pastPfIdNo: "",
  currentBankAcNo: "",
  ifscCode: "",
  branchName: "",
  photoOfFrontBankPassbook: "",
  esicNo: "",
  qualificationPhoto: "",
  paymentMode: "Bank Transfer"
};

const FieldLabel = ({ children, required }: { children: React.ReactNode; required?: boolean }) => (
  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">
    {children}{required && <span className="text-red-400 ml-0.5">*</span>}
  </label>
);

const Field = ({ label, required, type = "text", placeholder, value, onChange, mono }: {
  label: string; required?: boolean; type?: string;
  placeholder?: string; value: string; onChange: (v: string) => void; mono?: boolean;
}) => (
  <div className="space-y-1.5">
    <FieldLabel required={required}>{label}</FieldLabel>
    <input
      type={type} required={required} placeholder={placeholder}
      value={value} onChange={e => onChange(e.target.value)}
      className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl
        focus:ring-2 focus:ring-pink-400 focus:border-pink-400 outline-none text-sm
        transition-all hover:border-pink-300 font-bold ${mono ? "font-mono" : ""}`}
    />
  </div>
);

const ImageUploadCard = ({ label, value, onChange, inputRef }: {
  label: string; value: string;
  onChange: (b64: string) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
}) => {
  const localRef = useRef<HTMLInputElement>(null);
  const ref = inputRef || localRef;

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onloadend = () => onChange(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <FieldLabel>{label}</FieldLabel>
      {value ? (
        <div className="relative rounded-2xl overflow-hidden border-2 border-pink-100 shadow group">
          <img src={value} alt={label} className="w-full h-36 object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
            <button type="button"
              onClick={() => { onChange(""); if (ref.current) ref.current.value = ""; }}
              className="opacity-0 group-hover:opacity-100 transition-all flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white text-xs font-bold rounded-xl">
              <X className="w-3.5 h-3.5" /> Remove
            </button>
          </div>
          <div className="absolute top-2 right-2 px-2 py-0.5 bg-white/90 rounded-full text-[10px] font-bold text-emerald-600 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Ready
          </div>
        </div>
      ) : (
        <div
          onClick={() => ref.current?.click()}
          className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 hover:border-pink-300 hover:bg-pink-50/40 cursor-pointer transition-all">
          <div className="p-3 bg-white rounded-xl shadow-sm">
            <Image className="w-6 h-6 text-slate-300" />
          </div>
          <p className="text-xs font-bold text-slate-400">Click to upload</p>
          <p className="text-[10px] text-slate-300">Saves to Google Drive</p>
        </div>
      )}
      <input ref={ref} type="file" accept="image/*" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
    </div>
  );
};

const SectionHead = ({ icon: Icon, label, color }: { icon: any; label: string; color: string }) => (
  <div className="col-span-full pb-3 border-b flex items-center gap-3" style={{ borderColor: `${color}30` }}>
    <div className="p-2 rounded-xl" style={{ background: `${color}18` }}>
      <Icon className="w-4 h-4" style={{ color }} />
    </div>
    <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">{label}</h4>
  </div>
);

type ViewMode = "all" | "present" | "left";

export const JoiningModule: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<JoiningFms[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<Partial<JoiningFms>>(EMPTY_FORM);
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [leavingEmployee, setLeavingEmployee] = useState<JoiningFms | null>(null);
  const [leavingDate, setLeavingDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [leavingReason, setLeavingReason] = useState("");
  const [isLeavingSubmitting, setIsLeavingSubmitting] = useState(false);

  const set = (field: keyof JoiningFms) => (value: string) =>
    setFormData(prev => ({ ...prev, [field]: value }));

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await api.getJoining(user?.role === "Admin" ? undefined : user?.employeeId);
      setData(
        (res || [])
          .filter(d => d.timestamp && d.employeeIdCode)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      );
    } catch (err) {
      console.error("Error fetching joining data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        timestamp: format(new Date(), "yyyy-MM-dd HH:mm:ss"),
        planned: "", actual: "", delay: "",
        dateOfLeaving: "", reasonOfLeaving: "",
        folderId: DRIVE_FOLDER_ID,
        pastPfIdNoIfAny:  formData.pastPfIdNo,
        currentBankACNo:  formData.currentBankAcNo,
        esicNoIfAny:      formData.esicNo,
        qualicationPhoto: formData.qualificationPhoto,
      } as any;

      const success = await api.submitJoining(payload);
      if (success) {
        setData(prev => [{ ...payload, status: "Active" } as JoiningFms, ...prev]);
        setIsFormOpen(false);
        setFormData(EMPTY_FORM);
        setTimeout(fetchData, 5000);
      }
    } catch (err) {
      console.error("Error submitting:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecordLeaving = async () => {
    if (!leavingEmployee || !leavingDate || !leavingReason.trim()) return;
    setIsLeavingSubmitting(true);
    try {
      const success = await api.recordLeaving(
        leavingEmployee._row,
        leavingEmployee.employeeIdCode,
        leavingDate,
        leavingReason
      );
      if (success) {
        setData(prev => prev.map(d =>
          d.employeeIdCode === leavingEmployee.employeeIdCode
            ? { ...d, dateOfLeaving: leavingDate, reasonOfLeaving: leavingReason }
            : d
        ));
        setLeavingEmployee(null);
        setLeavingReason("");
        setLeavingDate(format(new Date(), "yyyy-MM-dd"));
        setTimeout(fetchData, 3000);
      } else {
        alert("Failed to record leaving. Please try again.");
      }
    } catch (err) {
      console.error("Error recording leaving:", err);
    } finally {
      setIsLeavingSubmitting(false);
    }
  };

  const filteredData = useMemo(() =>
    data.filter(item =>
      item.nameOfEmployee?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.employeeIdCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.designation?.toLowerCase().includes(searchTerm.toLowerCase())
    ), [data, searchTerm]);

  const displayData = useMemo(() => {
    if (viewMode === "present") return filteredData.filter(d => !d.dateOfLeaving);
    if (viewMode === "left") return filteredData.filter(d => !!d.dateOfLeaving);
    return filteredData;
  }, [filteredData, viewMode]);

  const activeCount = data.filter(d => !d.dateOfLeaving).length;
  const leftCount = data.filter(d => d.dateOfLeaving).length;

  const stats = [
    { label: "Total Registered", value: data.length,   color: "#1d4ed8", bg: "from-blue-600 to-indigo-600",   icon: Users },
    { label: "Active Staff",     value: activeCount,    color: "#059669", bg: "from-emerald-500 to-teal-500",  icon: CheckCircle },
    { label: "Staff Left",       value: leftCount,      color: "#881337", bg: "from-rose-700 to-red-700",      icon: LogOut },
  ];

  const viewTabs: { id: ViewMode; label: string; count: number; activeGrad: string }[] = [
    { id: "all",     label: "All Employees", count: filteredData.length,                             activeGrad: "linear-gradient(135deg,#1e40af,#4f46e5)" },
    { id: "present", label: "Present",       count: filteredData.filter(d => !d.dateOfLeaving).length, activeGrad: "linear-gradient(135deg,#059669,#0d9488)" },
    { id: "left",    label: "Staff Left",    count: filteredData.filter(d =>  d.dateOfLeaving).length, activeGrad: "linear-gradient(135deg,#881337,#be123c)" },
  ];

  const TABLE_COLS = [
    "#", "Timestamp", "Employee ID Code", "Name Of Employee", "Father Name",
    "Date Of Joining", "Designation", "Salary", "Aadhar", "Current Address",
    "Date Of Birth", "Gender", "Mobile No", "Family Mobile No", "Past PF ID",
    "Bank A.C No", "IFSC Code", "Branch Name", "Passbook", "ESIC No",
    "Qualification", "Payment Mode", "Status", "Action"
  ];

  return (
    <div className="space-y-6">

      {/* ── Hero Banner ── */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl shadow-blue-100"
        style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 40%, #4f46e5 70%, #6d28d9 100%)" }}>
        <div className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
        <div className="relative px-8 py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="text-white">
            <div className="flex items-center gap-3 mb-1.5">
              <div className="p-2.5 bg-white/20 rounded-2xl backdrop-blur-sm">
                <UserPlus className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-black tracking-tight">Employee Joining</h1>
            </div>
            <p className="text-purple-200 text-sm font-semibold ml-1">New employee registration & onboarding</p>
          </div>
          <button
            onClick={() => {
              setFormData({ ...EMPTY_FORM, employeeIdCode: generateNextId(data) });
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2.5 px-7 py-3.5 bg-white text-blue-800 font-black rounded-2xl hover:bg-blue-50 shadow-2xl transition-all active:scale-95 text-sm whitespace-nowrap">
            <Plus className="w-5 h-5" /> New Joining
          </button>
        </div>
      </div>

      {/* ── Stats + Search ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input type="text" placeholder="Search employees..."
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            className="w-full h-full min-h-[68px] pl-11 pr-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-purple-400 outline-none font-semibold text-sm shadow-sm transition-all" />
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
        <div className="px-6 py-4 border-b border-slate-50 flex flex-wrap items-center justify-between gap-3">
          {/* View Tabs */}
          <div className="flex items-center gap-2 flex-wrap">
            {viewTabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setViewMode(tab.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                style={viewMode === tab.id
                  ? { background: tab.activeGrad, color: "white", boxShadow: "0 4px 14px rgba(30,64,175,0.25)" }
                  : { background: "#f8fafc", color: "#64748b", border: "1px solid #e2e8f0" }}
              >
                {tab.id === "all"     && <Users       className="w-3.5 h-3.5" />}
                {tab.id === "present" && <UserCheck   className="w-3.5 h-3.5" />}
                {tab.id === "left"    && <LogOut      className="w-3.5 h-3.5" />}
                {tab.label}
                <span className={`px-1.5 py-0.5 text-[10px] font-black rounded-full
                  ${viewMode === tab.id ? "bg-white/20 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
          <button onClick={fetchData} className="p-2 hover:bg-purple-50 rounded-xl transition-colors text-slate-400 hover:text-purple-500">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: "520px" }}>
          <table className="w-full text-left" style={{ minWidth: "2700px" }}>
            <thead className="sticky top-0 z-10"
              style={{ background: "linear-gradient(135deg, #eff6ff 0%, #eef2ff 100%)", borderBottom: "2px solid #bfdbfe" }}>
              <tr>
                {TABLE_COLS.map(h => (
                  <th key={h} className="px-4 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={TABLE_COLS.length} className="py-24 text-center">
                  <Loader2 className="w-10 h-10 animate-spin text-purple-500 mx-auto mb-3" />
                  <p className="text-slate-400 font-semibold text-sm">Loading profiles...</p>
                </td></tr>
              ) : displayData.length === 0 ? (
                <tr><td colSpan={TABLE_COLS.length} className="py-24 text-center">
                  <div className="w-16 h-16 bg-purple-50 rounded-3xl flex items-center justify-center mx-auto mb-4">
                    <UserPlus className="w-8 h-8 text-purple-300" />
                  </div>
                  <p className="text-slate-500 font-bold">No records found</p>
                </td></tr>
              ) : displayData.map((item, idx) => (
                <tr key={idx}
                  className={`transition-colors hover:bg-purple-50/20 align-middle border-b border-slate-50 last:border-0 ${item.dateOfLeaving ? "bg-red-50/20" : ""}`}>
                  <td className="px-4 py-3.5">
                    <span className="w-6 h-6 flex items-center justify-center rounded-lg bg-slate-100 text-[11px] font-black text-slate-400">{idx + 1}</span>
                  </td>
                  <td className="px-4 py-3.5 text-[11px] text-slate-400 whitespace-nowrap font-semibold">
                    {item.timestamp ? format(new Date(item.timestamp), "dd/MM/yy HH:mm") : "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-1 bg-purple-50 text-purple-700 rounded-lg text-[11px] font-black whitespace-nowrap">{item.employeeIdCode}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black shadow-sm shrink-0
                        ${item.dateOfLeaving ? "bg-gradient-to-br from-rose-700 to-red-700" : "bg-gradient-to-br from-blue-600 to-indigo-600"}`}>
                        {(item.nameOfEmployee || "?").charAt(0).toUpperCase()}
                      </div>
                      <p className="text-sm font-bold text-slate-800 whitespace-nowrap">{item.nameOfEmployee}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-slate-600 whitespace-nowrap">{item.fatherName || "—"}</td>
                  <td className="px-4 py-3.5 text-sm font-bold text-purple-600 whitespace-nowrap">{item.dateOfJoining || "—"}</td>
                  <td className="px-4 py-3.5 text-sm font-bold text-slate-700 whitespace-nowrap">{item.designation || "—"}</td>
                  <td className="px-4 py-3.5 text-sm font-black text-slate-800 whitespace-nowrap">₹{item.salary || "—"}</td>
                  <td className="px-4 py-3.5">
                    {item.aadharFrontsidePhoto ? (
                      <div className="w-10 h-10 rounded-xl border-2 border-purple-100 overflow-hidden cursor-pointer hover:scale-110 hover:border-purple-400 transition-all shadow-sm"
                        onClick={() => window.open(item.aadharFrontsidePhoto, "_blank")}>
                        <img src={item.aadharFrontsidePhoto} className="w-full h-full object-cover" />
                      </div>
                    ) : <span className="text-[10px] text-slate-300 italic">None</span>}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500 max-w-[160px] truncate" title={item.currentAddress}>{item.currentAddress || "—"}</td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-slate-600 whitespace-nowrap">{item.dateOfBirthAsPerAadharCard || "—"}</td>
                  <td className="px-4 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${item.gender === "Male" ? "bg-blue-50 text-blue-600" : "bg-pink-50 text-pink-600"}`}>
                      {item.gender || "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-sm font-bold text-slate-700 whitespace-nowrap">{item.mobileNo || "—"}</td>
                  <td className="px-4 py-3.5 text-sm text-slate-500 whitespace-nowrap">{item.familyMobileNo || "—"}</td>
                  <td className="px-4 py-3.5 text-xs font-mono text-slate-400">{item.pastPfIdNo || "—"}</td>
                  <td className="px-4 py-3.5 text-xs font-mono font-bold text-slate-800 whitespace-nowrap">{item.currentBankAcNo || "—"}</td>
                  <td className="px-4 py-3.5 text-xs font-mono text-slate-500">{item.ifscCode || "—"}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{item.branchName || "—"}</td>
                  <td className="px-4 py-3.5">
                    {item.photoOfFrontBankPassbook ? (
                      <div className="w-10 h-10 rounded-xl border-2 border-purple-100 overflow-hidden cursor-pointer hover:scale-110 hover:border-purple-400 transition-all shadow-sm"
                        onClick={() => window.open(item.photoOfFrontBankPassbook, "_blank")}>
                        <img src={item.photoOfFrontBankPassbook} className="w-full h-full object-cover" />
                      </div>
                    ) : <span className="text-[10px] text-slate-300 italic">None</span>}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-400 font-mono">{item.esicNo || "—"}</td>
                  <td className="px-4 py-3.5">
                    {item.qualificationPhoto ? (
                      <div className="w-10 h-10 rounded-xl border-2 border-purple-100 overflow-hidden cursor-pointer hover:scale-110 hover:border-purple-400 transition-all shadow-sm"
                        onClick={() => window.open(item.qualificationPhoto, "_blank")}>
                        <img src={item.qualificationPhoto} className="w-full h-full object-cover" />
                      </div>
                    ) : <span className="text-[10px] text-slate-300 italic">None</span>}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-bold text-slate-600">{item.paymentMode || "—"}</td>

                  {/* Status */}
                  <td className="px-4 py-3.5">
                    {item.dateOfLeaving ? (
                      <div className="space-y-1">
                        <div className="bg-red-50 px-2.5 py-1.5 rounded-xl border border-red-100 inline-block">
                          <p className="text-[10px] font-black text-red-600 uppercase">Left</p>
                          <p className="text-[9px] text-red-400 font-bold whitespace-nowrap">{item.dateOfLeaving}</p>
                        </div>
                        {item.reasonOfLeaving && (
                          <p className="text-[9px] text-slate-400 max-w-[110px] truncate" title={item.reasonOfLeaving}>{item.reasonOfLeaving}</p>
                        )}
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-emerald-600">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />Active
                      </span>
                    )}
                  </td>

                  {/* Action */}
                  <td className="px-4 py-3.5">
                    {!item.dateOfLeaving ? (
                      <button
                        onClick={() => {
                          setLeavingEmployee(item);
                          setLeavingDate(format(new Date(), "yyyy-MM-dd"));
                          setLeavingReason("");
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-200 text-red-600 text-[11px] font-bold rounded-xl hover:bg-red-100 transition-all whitespace-nowrap shadow-sm">
                        <LogOut className="w-3.5 h-3.5" /> Mark Leaving
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-300 italic">Processed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── New Employee Modal ── */}
      {isFormOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md">
          <div className="bg-white w-full max-w-4xl rounded-[28px] shadow-2xl overflow-hidden">

            <div className="relative p-6 flex items-center justify-between overflow-hidden"
              style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 50%, #4f46e5 100%)" }}>
              <div className="absolute inset-0 opacity-[0.08]"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff'%3E%3Cpath d='M20 20.5V18H0v5h5v5H0v5h20v-2.5h-5V20.5h5zm-5 0v5H5v-5h10zM10 5H0V0h10v5zm-5 5v5H0v-5h5zm15 15v5h-5v-5h5zm0-20V0h5v5h-5z'/%3E%3C/g%3E%3C/svg%3E\")" }} />
              <div className="relative flex items-center gap-3 text-white">
                <div className="p-2.5 bg-white/20 rounded-2xl backdrop-blur-sm">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black">New Employee Profile</h3>
                  <p className="text-purple-200 text-[11px] font-semibold tracking-wide">Complete joining form — all documents saved to Google Drive</p>
                </div>
              </div>
              <button onClick={() => setIsFormOpen(false)} className="relative p-2 bg-white/15 hover:bg-white/25 rounded-xl transition-colors">
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto custom-scrollbar" style={{ maxHeight: "78vh" }}>
              <div className="p-6 space-y-8">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <SectionHead icon={User} label="Personal Information" color="#9333ea" />
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between ml-1">
                      <FieldLabel required>Employee ID Code</FieldLabel>
                      <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full"
                        style={{ background: "linear-gradient(135deg,#eff6ff,#eef2ff)", color: "#1d4ed8" }}>
                        ✦ Auto Generated
                      </span>
                    </div>
                    <div className="relative">
                      <input type="text" required
                        value={formData.employeeIdCode || ""}
                        onChange={e => set("employeeIdCode")(e.target.value)}
                        className="w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none text-sm font-black transition-all font-mono"
                        style={{ background: "linear-gradient(135deg,#eff6ff,#eef2ff)", borderColor: "#93c5fd" }}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-purple-400">PT-01 → PT-1000</span>
                    </div>
                    <p className="text-[10px] text-slate-400 ml-1">Auto-filled · can be changed if needed</p>
                  </div>
                  <Field label="Name Of Employee" required placeholder="Full name" value={formData.nameOfEmployee || ""} onChange={set("nameOfEmployee")} />
                  <Field label="Father Name" required placeholder="Father's full name" value={formData.fatherName || ""} onChange={set("fatherName")} />
                  <Field label="Date Of Joining" required type="date" value={formData.dateOfJoining || ""} onChange={set("dateOfJoining")} />
                  <Field label="Designation" required placeholder="e.g. Driver, Supervisor" value={formData.designation || ""} onChange={set("designation")} />
                  <Field label="Salary" required placeholder="Monthly gross salary" value={formData.salary || ""} onChange={set("salary")} />
                  <Field label="Date Of Birth As Per Aadhar Card" required type="date" value={formData.dateOfBirthAsPerAadharCard || ""} onChange={set("dateOfBirthAsPerAadharCard")} />
                  <div className="space-y-1.5">
                    <FieldLabel required>Gender</FieldLabel>
                    <select value={formData.gender || "Male"} onChange={e => set("gender")(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none font-bold text-sm transition-all hover:border-purple-300">
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <Field label="Mobile No." required type="tel" placeholder="10-digit mobile number" value={formData.mobileNo || ""} onChange={set("mobileNo")} />
                  <Field label="Family Mobile No." placeholder="Emergency contact" value={formData.familyMobileNo || ""} onChange={set("familyMobileNo")} />
                  <div className="md:col-span-3 space-y-1.5">
                    <FieldLabel required>Current Address</FieldLabel>
                    <textarea required rows={2} placeholder="Full current address..."
                      value={formData.currentAddress || ""}
                      onChange={e => set("currentAddress")(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none font-bold text-sm resize-none transition-all hover:border-purple-300" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <SectionHead icon={CreditCard} label="Bank & Identity" color="#059669" />
                  <Field label="Current Bank A.C No." mono placeholder="Account number" value={formData.currentBankAcNo || ""} onChange={set("currentBankAcNo")} />
                  <Field label="IFSC Code" mono placeholder="e.g. SBIN0001234" value={formData.ifscCode || ""} onChange={set("ifscCode")} />
                  <Field label="Branch Name" placeholder="Bank branch name" value={formData.branchName || ""} onChange={set("branchName")} />
                  <Field label="Past PF ID No. (If Any)" mono placeholder="Previous PF number" value={formData.pastPfIdNo || ""} onChange={set("pastPfIdNo")} />
                  <Field label="ESIC No (If Any)" mono placeholder="ESIC number" value={formData.esicNo || ""} onChange={set("esicNo")} />
                  <div className="space-y-1.5">
                    <FieldLabel required>Payment Mode</FieldLabel>
                    <select value={formData.paymentMode || "Bank Transfer"} onChange={e => set("paymentMode")(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none font-bold text-sm transition-all hover:border-purple-300">
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cash">Cash</option>
                      <option value="Cheque">Cheque</option>
                      <option value="UPI">UPI</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <SectionHead icon={Upload} label="Document Uploads — Saved to Google Drive" color="#db2777" />
                  <ImageUploadCard label="Aadhar Frontside Photo" value={formData.aadharFrontsidePhoto || ""} onChange={v => set("aadharFrontsidePhoto")(v)} />
                  <ImageUploadCard label="Photo Of Front Bank Passbook" value={formData.photoOfFrontBankPassbook || ""} onChange={v => set("photoOfFrontBankPassbook")(v)} />
                  <ImageUploadCard label="Qualification Photo" value={formData.qualificationPhoto || ""} onChange={v => set("qualificationPhoto")(v)} />
                </div>

              </div>

              <div className="px-6 py-5 border-t border-slate-100 flex gap-4 bg-slate-50/50 sticky bottom-0">
                <button type="button" onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-100 transition-all text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting}
                  className="flex-[3] py-4 font-black rounded-2xl text-white transition-all flex items-center justify-center gap-2.5 text-sm shadow-lg active:scale-[0.98] disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg, #1e3a8a, #1d4ed8, #4f46e5)" }}>
                  {isSubmitting
                    ? <Loader2 className="w-5 h-5 animate-spin" />
                    : <><Send className="w-4 h-4" /> Register Employee &amp; Save Documents to Drive</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Leaving Modal ── */}
      {leavingEmployee && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-md rounded-[28px] shadow-2xl overflow-hidden">

            {/* Header */}
            <div className="p-6 text-center relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)" }}>
              <div className="absolute inset-0 opacity-[0.06]"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23dc2626'%3E%3Cpath d='M0 0h20v20H0zm20 20h20v20H20z'/%3E%3C/g%3E%3C/svg%3E\")" }} />
              <div className="relative">
                <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm">
                  <LogOut className="w-7 h-7 text-red-500" />
                </div>
                <h3 className="text-xl font-black text-red-800">Record Employee Leaving</h3>
                <p className="text-red-400 text-sm font-semibold mt-1">This will mark the employee as no longer active</p>
              </div>
            </div>

            {/* Employee Info */}
            <div className="px-6 py-4 flex items-center gap-3 border-b border-red-50 bg-red-50/40">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center text-white font-black text-lg shadow-sm shrink-0">
                {(leavingEmployee.nameOfEmployee || "?").charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-black text-slate-800">{leavingEmployee.nameOfEmployee}</p>
                <p className="text-xs text-slate-500 font-semibold">
                  {leavingEmployee.employeeIdCode}&nbsp;·&nbsp;{leavingEmployee.designation}&nbsp;·&nbsp;Joined {leavingEmployee.dateOfJoining}
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Date of Leaving *</label>
                <input
                  type="date"
                  value={leavingDate}
                  onChange={e => setLeavingDate(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-red-400 focus:border-red-400 outline-none font-bold text-sm transition-all hover:border-red-300"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Reason of Leaving *</label>
                <textarea
                  rows={3}
                  value={leavingReason}
                  onChange={e => setLeavingReason(e.target.value)}
                  placeholder="e.g. Resignation, Contract ended, Personal reasons..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-red-400 focus:border-red-400 outline-none font-bold text-sm resize-none transition-all hover:border-red-300"
                />
              </div>

              <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-200 rounded-2xl">
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <p className="text-[11px] text-amber-700 font-semibold leading-relaxed">
                  This action moves the employee from Active to Left. The record will appear in HR Approvals for confirmation.
                </p>
              </div>
            </div>

            {/* Buttons */}
            <div className="px-6 pb-6 flex gap-3">
              <button
                type="button"
                onClick={() => { setLeavingEmployee(null); setLeavingReason(""); }}
                className="flex-1 py-3.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-50 transition-all text-sm">
                Cancel
              </button>
              <button
                type="button"
                disabled={!leavingDate || !leavingReason.trim() || isLeavingSubmitting}
                onClick={handleRecordLeaving}
                className="flex-[2] py-3.5 font-black rounded-2xl text-white transition-all flex items-center justify-center gap-2 text-sm shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg, #dc2626, #e11d48)" }}>
                {isLeavingSubmitting
                  ? <Loader2 className="w-5 h-5 animate-spin" />
                  : <><LogOut className="w-4 h-4" /> Confirm Leaving</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
