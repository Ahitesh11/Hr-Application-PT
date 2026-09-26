type ReactNode = React.ReactNode;
import { Search, RefreshCw } from "lucide-react";
import { cn } from "../lib/utils";

/* Shared page building blocks so every module matches the Outside Duty layout. */

type IconType = (props: { className?: string }) => any;

export const cardCls = "bg-white rounded-2xl border border-[#e8edf7] shadow-[0_1px_3px_rgba(15,23,42,0.04)]";

/* ── Hero banner: icon + title + subtitle, optional actions on the right ── */
export const PageHero = ({ icon: Icon, title, subtitle, actions }: {
  icon: IconType;
  title: string;
  subtitle: ReactNode;
  actions?: ReactNode;
}) => (
  <div className="ui-hero relative rounded-2xl overflow-hidden">
    <div className="relative px-6 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2 bg-white text-blue-600 rounded-xl border border-white shadow-sm">
            <Icon className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h1>
        </div>
        <p className="text-slate-500 text-sm ml-1">{subtitle}</p>
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  </div>
);

/* ── Buttons used in the hero ── */
export const PrimaryButton = ({ icon: Icon, children, onClick }: { icon?: IconType; children: ReactNode; onClick?: () => void }) => (
  <button onClick={onClick}
    className="ui-btn-primary flex items-center gap-2 px-5 h-10 text-white font-semibold rounded-xl transition-all active:scale-95 text-sm whitespace-nowrap">
    {Icon && <Icon className="w-5 h-5" />} {children}
  </button>
);

export const SecondaryButton = ({ icon: Icon, children, onClick, spinning }: { icon?: IconType; children: ReactNode; onClick?: () => void; spinning?: boolean }) => (
  <button onClick={onClick}
    className="flex items-center gap-2 px-4 h-10 bg-white/90 hover:bg-white text-slate-600 font-semibold rounded-xl border border-white shadow-sm transition-all active:scale-95 text-sm whitespace-nowrap">
    {Icon && <Icon className={cn("w-4 h-4", spinning && "animate-spin")} />} {children}
  </button>
);

/* ── Search box + stat cards row ── */
export type Stat = { label: string; value: ReactNode; icon: IconType; color: string };

export const StatsRow = ({ search, stats }: {
  search?: { value: string; onChange: (v: string) => void; placeholder: string };
  stats: Stat[];
}) => {
  const count = stats.length + (search ? 1 : 0);
  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-2 gap-4", count >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
      {search && (
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none z-10" />
          <input
            type="text"
            placeholder={search.placeholder}
            value={search.value}
            onChange={e => search.onChange(e.target.value)}
            className="w-full h-full min-h-[60px] pl-11 pr-4 bg-white border border-[#e8edf7] rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all"
          />
        </div>
      )}
      {stats.map(({ label, value, color, icon: Icon }) => (
        <div key={label} className={cn(cardCls, "overflow-hidden hover:shadow-md transition-all group")}>
          <div className="px-4 py-3.5 flex items-center gap-3.5">
            <div className="p-3 rounded-xl group-hover:scale-105 transition-transform" style={{ background: `${color}14`, color }}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-500 truncate">{label}</p>
              <p className="text-2xl font-bold text-slate-900 truncate">{value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

/* ── Header row at the top of a table card ── */
export const TableCardHeader = ({ icon: Icon, title, count, onRefresh, loading, children }: {
  icon: IconType;
  title: string;
  count?: number;
  onRefresh?: () => void;
  loading?: boolean;
  children?: ReactNode;
}) => (
  <div className="px-6 py-4 border-b border-slate-50 flex flex-wrap items-center justify-between gap-3">
    <div className="flex items-center gap-2.5">
      <div className="p-1.5 bg-blue-50 rounded-lg"><Icon className="w-4 h-4 text-blue-500" /></div>
      <h3 className="text-[15px] font-bold text-slate-800">{title}</h3>
      {count !== undefined && (
        <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[11px] font-bold rounded-full">{count}</span>
      )}
    </div>
    <div className="flex items-center gap-2 flex-wrap">
      {children}
      {onRefresh && (
        <button onClick={onRefresh} disabled={loading} title="Refresh"
          className="p-2 hover:bg-blue-50 rounded-xl transition-colors text-slate-400 hover:text-blue-500 disabled:opacity-50">
          <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
        </button>
      )}
    </div>
  </div>
);
