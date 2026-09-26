import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { SalaryRecord } from "../types";
import { Loader2, Eye, CreditCard, Users, CalendarDays } from "lucide-react";
import { PageHero, StatsRow, TableCardHeader, cardCls } from "./PageKit";
import { SalarySlip } from "./SalarySlip";

export const SalaryModule = () => {
  const { user } = useAuth();
  const [data, setData] = useState<SalaryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<SalaryRecord | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const result = await api.getSalaryRecords(user?.role === "Admin" ? undefined : user?.employeeId);
      setData(result || []);
    } catch (error) {
      console.error("Error fetching salary records:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredData = data.filter(item =>
    item.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.employeeCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.month?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHero
        icon={CreditCard}
        title="Salary Slips"
        subtitle="View and download monthly salary slips"
      />

      <StatsRow
        search={{ value: searchTerm, onChange: setSearchTerm, placeholder: "Search by name, code or month..." }}
        stats={[
          { label: "Total Slips", value: filteredData.length, icon: CreditCard, color: "#1d4ed8" },
          { label: "Employees", value: new Set(filteredData.map(d => d.employeeCode)).size, icon: Users, color: "#9333ea" },
          { label: "Months", value: new Set(filteredData.map(d => d.month)).size, icon: CalendarDays, color: "#059669" },
        ]}
      />

      <div className={`${cardCls} overflow-hidden`}>
        <TableCardHeader icon={CreditCard} title="All Records" count={filteredData.length} onRefresh={fetchData} loading={isLoading} />
        <div className="overflow-x-auto overflow-y-auto" style={{ maxHeight: "600px" }}>
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 ui-thead">
              <tr>
                {["Employee Code", "Name", "Working Days", "Net Payable", "Month & Year", "Action"].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-20 text-center"><Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-4" /><p className="text-slate-500 font-bold">Loading records...</p></td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-20 text-center text-slate-300 font-bold">No salary records found</td></tr>
              ) : (
                filteredData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-blue-50/20 transition-colors align-middle">
                    <td className="px-6 py-4 text-xs font-black text-slate-900 text-center">{item.employeeCode}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3 justify-center">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm shadow-blue-100 text-white" style={{ background: "linear-gradient(135deg, #3b82f6, #6366f1)" }}>
                          {(item.employeeName || "?").charAt(0)}
                        </div>
                        <span className="text-sm font-bold text-slate-800">{item.employeeName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-black text-slate-700">{item.noOfDaysPresent}</span>
                      <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase">Days</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-sm font-black">
                        ₹{parseFloat(item.payment || "0").toLocaleString("en-IN")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{item.month} {item.year}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => setSelectedRecord(item)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-white rounded-xl transition-all shadow-lg shadow-blue-100 group"
                        style={{ background: "linear-gradient(135deg, #2563eb, #4f46e5)" }}
                      >
                        <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-bold uppercase tracking-wider">View Slip</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRecord && (
        <SalarySlip
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </div>
  );
};
