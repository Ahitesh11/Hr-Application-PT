import React from "react";
import { SalaryRecord } from "../types";
import { format } from "date-fns";
import { Printer, X, Shield, CreditCard, Briefcase, Clock } from "lucide-react";
import { cn } from "../lib/utils";


interface SalarySlipProps {
  record: SalaryRecord;
  onClose: () => void;
}

// Parse sheet display values like "₹12,345.00" / "12,345" into numbers
export const num = (v?: string) => parseFloat((v || "").toString().replace(/[^0-9.-]/g, "")) || 0;
export const inr = (v?: string) => `₹${num(v).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export const empName = (r: SalaryRecord) => r.employeeNaam || r.employeeName || "";

export const SalarySlip: React.FC<SalarySlipProps> = ({ record, onClose }) => {
  const handlePrint = () => window.print();

  // Earnings side builds up to "Gross Salary"; time bank discrepancy is signed (+/-)
  const gross = [
    { label: "Total Salary (Payable Days)", value: num(record.totalSalary) },
    { label: "OT Salary", value: num(record.otSalary) },
    { label: "Time Bank Adjustment", value: num(record.netDiscrepancyInAmount) },
  ].filter(e => e.value !== 0);

  const deductions = [
    { label: "PF (12%)", value: num(record.pf12) },
    { label: "ESIC (0.75%)", value: num(record.esic075) },
    { label: "Advance", value: num(record.advance) },
  ].filter(d => d.value > 0);

  const totalGross = num(record.grossSalary) || gross.reduce((s, e) => s + e.value, 0);
  const totalDeductions = deductions.reduce((s, d) => s + d.value, 0);
  const netPay = num(record.netSalary) || (totalGross - totalDeductions);

  const fmt = (v: number) => v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const InfoCell = ({ label, value, icon: Icon }: { label: string; value?: string; icon: any }) => (
    <div className="flex items-start gap-3 p-3 bg-white rounded-2xl border border-slate-100">
      <div className="p-2 bg-pink-50 rounded-lg shrink-0">
        <Icon className="w-3.5 h-3.5 text-pink-600" />
      </div>
      <div className="min-w-0">
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{label}</p>
        <p className="text-xs font-bold text-slate-800 truncate">{value || "—"}</p>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @media print {
          body > *:not(#salary-slip-portal) { display: none !important; }
          #salary-slip-portal { position: fixed; inset: 0; z-index: 9999; background: white; padding: 0 !important; }
          .print\\:hidden { display: none !important; }
          .slip-paper { box-shadow: none !important; border-radius: 0 !important; max-width: 100% !important; margin: 0 !important; border: none !important; }
          .slip-header { background: #db2777 !important; -webkit-print-color-adjust: exact; }
          .net-banner { background: #1e293b !important; -webkit-print-color-adjust: exact; }
        }
      `}</style>

      <div id="salary-slip-portal" className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
        <div className="print:hidden fixed top-6 right-6 flex gap-3 z-[120]">
          <button onClick={handlePrint} className="flex items-center gap-2 px-6 py-3 bg-pink-600 text-white rounded-2xl font-black text-sm hover:bg-pink-700 transition-all shadow-xl shadow-pink-200"><Printer className="w-5 h-5" /> Print Slip</button>
          <button onClick={onClose} className="w-12 h-12 bg-white text-slate-400 rounded-2xl hover:bg-slate-50 transition-all flex items-center justify-center shadow-lg border border-slate-100"><X className="w-6 h-6" /></button>
        </div>

        <div className="slip-paper bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden my-12 border border-pink-50">
          {/* Header */}
          <div className="slip-header bg-gradient-to-r from-pink-700 via-pink-600 to-rose-600 px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shrink-0 shadow-lg border border-white/20">
                <Shield className="w-9 h-9 text-white" />
              </div>
              <div className="text-center md:text-left">
                <h1 className="text-2xl font-black text-white tracking-tight leading-none uppercase">Hr Portal</h1>
                <p className="text-pink-100 text-[10px] font-bold uppercase tracking-widest mt-2 bg-white/10 px-3 py-1 rounded-full inline-block">Official Salary Statement</p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-[11px] font-black text-pink-200 uppercase tracking-[0.3em] mb-1">Pay Period</p>
              <p className="text-3xl font-black text-white">{record.month} {record.year}</p>
              <p className="text-[10px] text-pink-200 mt-1 font-bold">Generated on {format(new Date(), "dd MMM yyyy")}</p>
            </div>
          </div>

          {/* Profile Section */}
          <div className="bg-pink-50/20 px-10 py-8 border-b border-pink-100">
            <div className="flex items-center gap-5 mb-8">
              <div className="w-14 h-14 bg-white rounded-2xl border border-pink-100 flex items-center justify-center text-pink-600 font-black text-xl shadow-sm">
                {(empName(record) || "E").charAt(0)}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-black text-slate-900">{empName(record)}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <Briefcase className="w-3 h-3 text-slate-400" />
                  <p className="text-xs font-bold text-slate-500">{record.designation}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Monthly Salary</p>
                <p className="text-lg font-black text-pink-600">₹{fmt(num(record.monthlySalary))}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <InfoCell label="Req Hr / Day" value={record.reqHrDay} icon={Clock} />
              <InfoCell label="Per Day Salary" value={inr(record.perDaySalary)} icon={CreditCard} />
              <InfoCell label="Per Hr Rate" value={inr(record.perHrRate)} icon={CreditCard} />
              <InfoCell label="Per Min Rate" value={inr(record.perMinRate)} icon={CreditCard} />
            </div>
          </div>

          {/* Attendance Stats */}
          <div className="px-10 py-6 bg-white border-b border-slate-50">
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: "Present Days", value: record.presentDays, color: "bg-pink-50 text-pink-600" },
                { label: "Total Absent", value: record.totalAbsent, color: "bg-red-50 text-red-600" },
                { label: "Half Day", value: record.halfDay05, color: "bg-amber-50 text-amber-600" },
                { label: "Extra Working", value: record.extraWorking, color: "bg-blue-50 text-blue-600" },
                { label: "OT", value: record.ot, color: "bg-violet-50 text-violet-600" },
                { label: "Payable Days", value: record.totalDayOfPayable, color: "bg-emerald-50 text-emerald-600" },
              ].map((s, i) => (
                <div key={i} className={cn("rounded-2xl px-4 py-3.5 text-center shadow-sm border border-transparent", s.color)}>
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-70 mb-1">{s.label}</p>
                  <p className="text-sm font-black">{s.value || "0"}</p>
                </div>
              ))}
            </div>

            {/* Time Bank */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
              {[
                { label: "Total Time Bank", value: record.totalTimeBank },
                { label: "Late In", value: record.lateIn },
                { label: "Early Out", value: record.earlyOut },
                { label: "Net Discrepancy (Min)", value: record.netDiscrepancyInMinutes },
              ].map((s, i) => (
                <div key={i} className="rounded-2xl px-4 py-3 text-center bg-slate-50 text-slate-600">
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-70 mb-1">{s.label}</p>
                  <p className="text-sm font-black">{s.value || "0"}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Earnings & Deductions Tables */}
          <div className="p-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="rounded-[32px] border border-emerald-100 overflow-hidden shadow-sm">
                <div className="bg-emerald-600 px-6 py-4 flex items-center justify-between">
                  <p className="text-xs font-black text-white uppercase tracking-[0.2em]">Earnings</p>
                  <span className="text-[10px] font-bold text-emerald-100">Additions</span>
                </div>
                <div className="bg-white divide-y divide-slate-50">
                  {gross.map(e => (
                    <div key={e.label} className="flex justify-between px-6 py-3.5 hover:bg-emerald-50/30 transition-colors">
                      <span className="text-[11px] font-bold text-slate-600">{e.label}</span>
                      <span className={cn("text-[11px] font-black", e.value < 0 ? "text-red-600" : "text-slate-900")}>{e.value < 0 ? "−" : ""}₹{fmt(Math.abs(e.value))}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-emerald-50 border-t border-emerald-100 px-6 py-4 flex justify-between items-center">
                  <span className="text-[11px] font-black text-emerald-700 uppercase tracking-widest">Gross Salary</span>
                  <span className="text-base font-black text-emerald-700">₹{fmt(totalGross)}</span>
                </div>
              </div>

              <div className="rounded-[32px] border border-red-100 overflow-hidden shadow-sm">
                <div className="bg-red-500 px-6 py-4 flex items-center justify-between">
                  <p className="text-xs font-black text-white uppercase tracking-[0.2em]">Deductions</p>
                  <span className="text-[10px] font-bold text-red-100">Reductions</span>
                </div>
                <div className="bg-white divide-y divide-slate-50">
                  {deductions.map(d => (
                    <div key={d.label} className="flex justify-between px-6 py-3.5 hover:bg-red-50/30 transition-colors">
                      <span className="text-[11px] font-bold text-slate-600">{d.label}</span>
                      <span className="text-[11px] font-black text-red-600">−₹{fmt(d.value)}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-red-50 border-t border-red-100 px-6 py-4 flex justify-between items-center">
                  <span className="text-[11px] font-black text-red-700 uppercase tracking-widest">Total Deductions</span>
                  <span className="text-base font-black text-red-700">₹{fmt(totalDeductions)}</span>
                </div>
              </div>
            </div>

            {/* Net Pay Banner */}
            <div className="mt-8 net-banner bg-slate-900 rounded-[32px] p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
              <div className="relative z-10 text-center md:text-left">
                <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] mb-2">Net Payable Amount</p>
                <div className="flex items-baseline gap-2 justify-center md:justify-start">
                  <span className="text-4xl font-black text-white tracking-tight">₹{fmt(netPay)}</span>
                  <span className="text-xs font-bold text-slate-500">Only</span>
                </div>
                <p className="text-[10px] text-slate-500 font-bold mt-3 uppercase tracking-widest bg-white/5 px-4 py-1.5 rounded-full inline-block">Take Home Salary</p>
              </div>
              <div className="relative z-10 flex flex-col items-center md:items-end gap-2">
                <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center border border-white/10">
                  <CreditCard className="w-10 h-10 text-white" />
                </div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Verified Statement</p>
              </div>
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-pink-600/10 rounded-full blur-3xl" />
            </div>

            {/* Signatures */}
            <div className="mt-12 grid grid-cols-3 gap-10">
              {["Employee", "HR Department", "Authorized Signatory"].map(label => (
                <div key={label} className="text-center">
                  <div className="h-14 border-b border-dashed border-slate-200 mb-3" />
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 px-10 py-5 flex items-center justify-between border-t border-slate-100">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">System Generated Document</p>
            <p className="text-[9px] font-black text-pink-600 uppercase tracking-widest">Hr Portal © 2026</p>
          </div>
        </div>
      </div>
    </>
  );
};
