import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { Attendance } from "../types";
import { Search, Loader2, Download } from "lucide-react";
import { cn } from "../lib/utils";
import { format, parseISO, isValid } from "date-fns";

export const AttendanceModule: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const result = await api.getAttendance(user?.role === "Admin" ? undefined : user?.employeeId);
      setData(result || []);
    } catch (error) {
      console.error("Error fetching attendance data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const formatValue = (val: string, type: 'date' | 'time') => {
    if (!val || typeof val !== 'string') return val;
    if (val.includes('T') && val.includes('Z')) {
      const date = parseISO(val);
      if (isValid(date)) {
        return type === 'date' ? format(date, "dd/MM/yyyy") : format(date, "h:mm a");
      }
    }
    return val;
  };

  const filteredData = data.filter(item => 
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.empId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.date?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search attendance..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-pink-500 outline-none transition-all font-medium text-sm"
          />
        </div>
        <button className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-pink-50 text-pink-600 font-bold rounded-2xl hover:bg-pink-100 transition-all text-sm">
          <Download className="w-5 h-5" />
          Export Report
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto" style={{ maxHeight: "600px" }}>
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(135deg, #fff1f2, #fdf2f8)", borderBottom: "2px solid #fbcfe8" }}>
              <tr>
                {["Year", "Month", "Department", "Employee ID", "Name", "Designation", "Date", "In Time", "Out Time", "Working Hours"].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr><td colSpan={10} className="px-6 py-20 text-center"><Loader2 className="w-10 h-10 animate-spin text-pink-600 mx-auto mb-4" /><p className="text-slate-500 font-bold">Loading attendance records...</p></td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan={10} className="px-6 py-20 text-center text-slate-300 font-bold">No attendance records found</td></tr>
              ) : (
                filteredData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-pink-50/20 transition-colors align-middle">
                    <td className="px-6 py-4 text-xs text-slate-500 text-center font-bold">{item.year}</td>
                    <td className="px-6 py-4 text-xs text-slate-500 text-center font-bold">{item.month}</td>
                    <td className="px-6 py-4 text-xs text-slate-600 text-center font-semibold">{item.department}</td>
                    <td className="px-6 py-4 text-xs text-slate-900 text-center font-black">{item.empId}</td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-800 text-center whitespace-nowrap">{item.name}</td>
                    <td className="px-6 py-4 text-xs text-slate-500 text-center font-medium">{item.designation}</td>
                    <td className="px-6 py-4 text-xs font-black text-pink-600 text-center whitespace-nowrap">{formatValue(item.date, 'date')}</td>
                    <td className="px-6 py-4 text-xs text-slate-600 text-center font-bold">{formatValue(item.in, 'time')}</td>
                    <td className="px-6 py-4 text-xs text-slate-600 text-center font-bold">{formatValue(item.out, 'time')}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-black",
                        parseFloat(item.workingHour) >= 8 ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                      )}>
                        {item.workingHour} Hrs
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
