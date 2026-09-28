import { useState, useEffect, type ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { SalaryRecord } from "../types";
import { Loader2, Eye, CreditCard, Users, CalendarDays } from "lucide-react";
import { PageHero, StatsRow, TableCardHeader, cardCls } from "./PageKit";
import { SalarySlip, inr, empName } from "./SalarySlip";

// Main headings from "Salary Paid Records" sheet shown in the table
const COLUMNS: { label: string; render: (r: SalaryRecord, idx: number) => ReactNode }[] = [
  { label: "S. No.", render: (r, i) => r.sNo || i + 1 },
  { label: "Employee Naam", render: r => (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm shadow-blue-100 text-white shrink-0" style={{ background: "linear-gradient(135deg, #3b82f6, #6366f1)" }}>
        {(empName(r) || "?").charAt(0)}
      </div>
      <div className="text-left">
        <p className="text-sm font-bold text-slate-800 whitespace-nowrap">{empName(r)}</p>
        <p className="text-[10px] font-bold text-slate-400 uppercase">{r.designation}</p>
      </div>
    </div>
  ) },
  { label: "Month & Year", render: r => <span className="text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{r.month} {r.year}</span> },
  { label: "Monthly Salary", render: r => inr(r.monthlySalary) },
  { label: "Present Days", render: r => r.presentDays || "0" },
  { label: "Total Absent", render: r => r.totalAbsent || "0" },
  { label: "Half Day", render: r => r.halfDay05 || "0" },
  { label: "OT", render: r => r.ot || "0" },
  { label: "Payable Days", render: r => r.totalDayOfPayable || "0" },
  { label: "Total Salary", render: r => inr(r.totalSalary) },
  { label: "Time Bank Adj.", render: r => inr(r.netDiscrepancyInAmount) },
  { label: "Gross Salary", render: r => inr(r.grossSalary) },
  { label: "PF 12%", render: r => inr(r.pf12) },
  { label: "ESIC 0.75%", render: r => inr(r.esic075) },
  { label: "Advance", render: r => inr(r.advance) },
  { label: "Net Salary", render: r => (
    <span className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-sm font-black whitespace-nowrap">{inr(r.netSalary)}</span>
  ) },
];

export const SalaryModule = () => {
  const { user } = useAuth();
  const [data, setData] = useState<SalaryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<SalaryRecord | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const isAdmin = user?.role === "Admin";
      const result = await api.getSalaryRecords(isAdmin ? undefined : user?.employeeId, isAdmin ? undefined : user?.name);
      setData((result || []).filter(r => empName(r).trim()));
    } catch (error) {
      console.error("Error fetching salary records:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const q = searchTerm.toLowerCase();
  const filteredData = data.filter(item =>
    empName(item).toLowerCase().includes(q) ||
    item.designation?.toLowerCase().includes(q) ||
    item.month?.toLowerCase().includes(q) ||
    item.year?.toString().includes(q)
  );

  const colCount = COLUMNS.length + 1;

  return (
    <div className="space-y-6">
      <PageHero
        icon={CreditCard}
        title="Salary Slips"
        subtitle="View and download monthly salary slips"
      />

      <StatsRow
        search={{ value: searchTerm, onChange: setSearchTerm, placeholder: "Search by name, designation or month..." }}
        stats={[
          { label: "Total Slips", value: filteredData.length, icon: CreditCard, color: "#1d4ed8" },
          { label: "Employees", value: new Set(filteredData.map(empName)).size, icon: Users, color: "#9333ea" },
          { label: "Months", value: new Set(filteredData.map(d => `${d.month} ${d.year}`)).size, icon: CalendarDays, color: "#059669" },
        ]}
      />

      <div className={`${cardCls} overflow-hidden`}>
        <TableCardHeader icon={CreditCard} title="Salary Paid Records" count={filteredData.length} onRefresh={fetchData} loading={isLoading} />
        <div className="overflow-x-auto overflow-y-auto" style={{ maxHeight: "600px" }}>
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 ui-thead">
              <tr>
                {[...COLUMNS.map(c => c.label), "Action"].map(h => (
                  <th key={h} className="px-4 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr><td colSpan={colCount} className="px-6 py-20 text-center"><Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-4" /><p className="text-slate-500 font-bold">Loading records...</p></td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan={colCount} className="px-6 py-20 text-center text-slate-300 font-bold">No salary records found</td></tr>
              ) : (
                filteredData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-blue-50/20 transition-colors align-middle">
                    {COLUMNS.map(c => (
                      <td key={c.label} className="px-4 py-4 text-sm font-bold text-slate-700 text-center whitespace-nowrap">{c.render(item, idx)}</td>
                    ))}
                    <td className="px-4 py-4 text-center">
                      <button
                        onClick={() => setSelectedRecord(item)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-white rounded-xl transition-all shadow-lg shadow-blue-100 group"
                        style={{ background: "linear-gradient(135deg, #2563eb, #4f46e5)" }}
                      >
                        <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-bold uppercase tracking-wider whitespace-nowrap">View Slip</span>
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
