import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../services/api";
import type { User } from "../types";

export type SidebarCounts = Record<string, number>;

const REFRESH_INTERVAL_MS = 2 * 60 * 1000;
const MIN_GAP_MS = 30 * 1000;

// A blank status is shown as "Pending" in the tables, so count it that way too
const isPending = (s?: string) => (s || "Pending") === "Pending";

/**
 * Per-tab pending counts for the sidebar badges.
 * Counting rules mirror each module so the numbers match what the page shows.
 */
export const useSidebarCounts = (user: User | null, activeTab: string) => {
  const [counts, setCounts] = useState<SidebarCounts>({});
  const lastFetch = useRef(0);
  const inFlight = useRef(false);

  const load = useCallback(async (force = false) => {
    if (!user || inFlight.current) return;
    if (!force && Date.now() - lastFetch.current < MIN_GAP_MS) return;
    inFlight.current = true;
    lastFetch.current = Date.now();

    const isAdmin = user.role === "Admin";
    const empId = isAdmin ? undefined : user.employeeId;
    const safe = <T,>(p: Promise<T[] | null | undefined>) => p.then(r => r || []).catch(() => [] as T[]);

    try {
      const [lv, pm, hw, oa] = await Promise.all([
        safe(api.getLeaves(empId)),
        safe(api.getPunchMiss(empId)),
        safe(api.getHolidayWorking(empId)),
        safe(api.getOutsideAttendance(empId)),
      ]);

      const leaves = lv.filter(d => d.timestamp);
      const holidays = hw.filter(d => d.timestamp);
      const outside = oa.filter(d => d.timestamp && d.uniqueNo);

      const leavePending = leaves.filter(d => isPending(d.status2)).length;
      const punchPending = pm.filter(d => isPending(d.status)).length;
      const holidayPending = holidays.filter(d => isPending(d.status3)).length;
      const outsidePending = outside.filter(d => isPending(d.status)).length;

      const next: SidebarCounts = {
        "leave": leavePending,
        "punch-miss": punchPending,
        "holiday": holidayPending,
        "outside-attendance": outsidePending,
        "history": leavePending + punchPending + holidayPending + outsidePending,
      };

      if (isAdmin) {
        // Same rules as ApprovalModule: rows still waiting for their approval step
        const approvals =
          lv.filter(d => d.timestamp && !d.actual2).length +
          pm.filter(d => d.timestamp && d.planned && !d.actual).length +
          hw.filter(d => d.timestamp && !d.actual2).length +
          oa.filter(d => d.status === "Pending").length;
        next["hr-approvals"] = approvals;
        next["dashboard"] = approvals;
      }

      setCounts(next);
    } finally {
      inFlight.current = false;
    }
  }, [user]);

  // Initial load + periodic refresh
  useEffect(() => {
    load(true);
    const id = window.setInterval(() => load(true), REFRESH_INTERVAL_MS);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => { window.clearInterval(id); window.removeEventListener("focus", onFocus); };
  }, [load]);

  // Refresh (throttled) when the user moves between tabs, so counts follow new submissions / approvals
  useEffect(() => { load(); }, [activeTab, load]);

  return counts;
};
