"use client";

import React, { useMemo, useState } from "react";
import { ShieldCheck, Users } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { ShiftName } from "@/types/domain";

const SHIFTS: Array<ShiftName | "All"> = [
  "All",
  "Shift A (Morning)",
  "Shift B (Afternoon)",
  "Shift C (Night)",
];

export default function TeamsPage() {
  const { data } = useWorkspace();
  const [deptFilter, setDeptFilter] = useState<string>("All");
  const [shiftFilter, setShiftFilter] = useState<ShiftName | "All">("All");

  const filteredEmployees = useMemo(() => {
    if (!data) return [];
    return data.employees.filter((emp) => {
      if (deptFilter !== "All" && emp.departmentId !== deptFilter) return false;
      if (shiftFilter !== "All" && emp.shift !== shiftFilter) return false;
      return true;
    });
  }, [data, deptFilter, shiftFilter]);

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#202735]">
          Teams & Shifts
        </h1>
        <p className="text-sm text-[#687284] mt-0.5">
          Fictional demonstration roster showing departments, shift assignments, and supervisors.
        </p>
      </div>

      {/* Departments Grid */}
      <section aria-label="Departments">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.departments.map((dept) => {
            const supervisor = data.employees.find(
              (e) => e.id === dept.supervisorId,
            );
            const memberCount = data.employees.filter(
              (e) => e.departmentId === dept.id,
            ).length;
            const openCount = data.issues.filter(
              (i) =>
                i.departmentId === dept.id &&
                i.status !== "Resolved" &&
                i.status !== "Closed",
            ).length;

            return (
              <div
                key={dept.id}
                className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-4 space-y-2.5 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#244BD7] bg-[#EAF0FF] border border-[#C7D6FF] rounded px-2 py-0.5">
                    {dept.code}
                  </span>
                  <span className="text-xs text-[#687284]">
                    {memberCount} staff · {openCount} open
                  </span>
                </div>
                <h2 className="text-base font-semibold text-[#202735]">
                  {dept.name}
                </h2>
                <p className="text-xs text-[#687284] leading-relaxed">
                  {dept.description}
                </p>
                <div className="pt-2 border-t border-[#E1E4EA] text-xs text-[#687284]">
                  Supervisor:{" "}
                  <span className="font-medium text-[#202735]">
                    {supervisor?.name ?? "—"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Roster Filter + Table */}
      <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] overflow-hidden shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E1E4EA] px-5 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#244BD7]" />
            <h2 className="text-base font-semibold text-[#202735]">
              Employee Roster ({filteredEmployees.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter roster by department"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
            >
              <option value="All">All Departments</option>
              {data.departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter roster by shift"
              value={shiftFilter}
              onChange={(e) =>
                setShiftFilter(e.target.value as ShiftName | "All")
              }
              className="rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
            >
              {SHIFTS.map((s) => (
                <option key={s} value={s}>
                  {s === "All" ? "All Shifts" : s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E1E4EA] bg-[#F0F2F6] text-[11px] uppercase tracking-wider text-[#687284]">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Assigned Shift</th>
                <th className="py-3 px-4">Authority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E4EA] text-sm">
              {filteredEmployees.map((emp) => {
                const dept = data.departments.find(
                  (d) => d.id === emp.departmentId,
                );
                return (
                  <tr key={emp.id} className="hover:bg-[#F7F8FA]">
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#202735]">
                        {emp.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#9199A7]">
                        {emp.badgeCode}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#687284]">
                      {emp.roleTitle}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#687284]">
                      {dept?.name ?? "—"}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#687284]">
                      {emp.shift}
                    </td>
                    <td className="py-3 px-4">
                      {emp.isSupervisor ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#D9CEFF] bg-[#F1EDFF] px-2 py-0.5 text-xs font-medium text-[#6042BC]">
                          <ShieldCheck className="h-3.5 w-3.5 text-[#7656D6]" />
                          Supervisor
                        </span>
                      ) : (
                        <span className="text-xs text-[#9199A7]">
                          Frontline / Tech
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
