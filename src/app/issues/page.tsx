"use client";

import React, { useMemo, useState } from "react";
import { Plus, RotateCcw, Search } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { filterIssues, isIssueOverdue } from "@/lib/domain-service";
import {
  IssueCategory,
  IssueFilters,
  IssuePriority,
  IssueStatus,
} from "@/types/domain";
import {
  OverdueBadge,
  PriorityBadge,
  StatusBadge,
} from "@/components/StatusBadge";
import { IssueReportModal } from "@/components/IssueReportModal";
import { IssueDetailDrawer } from "@/components/IssueDetailDrawer";

const STATUSES: Array<IssueStatus | "All"> = [
  "All",
  "Open",
  "In Progress",
  "Blocked",
  "Resolved",
  "Closed",
];

const CATEGORIES: Array<IssueCategory | "All"> = [
  "All",
  "Equipment",
  "Production",
  "Maintenance",
  "Quality",
  "Safety",
  "Inventory",
  "Other",
];

const PRIORITIES: Array<IssuePriority | "All"> = [
  "All",
  "Critical",
  "High",
  "Medium",
  "Low",
];

const DEFAULT_FILTERS: IssueFilters = {
  search: "",
  status: "All",
  category: "All",
  departmentId: "All",
  priority: "All",
  overdueOnly: false,
};

export default function IssuesPage() {
  const { data } = useWorkspace();
  const [filters, setFilters] = useState<IssueFilters>(DEFAULT_FILTERS);
  const [reportOpen, setReportOpen] = useState(false);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);

  const filteredIssues = useMemo(() => {
    if (!data) return [];
    return filterIssues(data.issues, filters);
  }, [data, filters]);

  if (!data) return null;

  const hasActiveFilters =
    filters.search !== "" ||
    filters.status !== "All" ||
    filters.category !== "All" ||
    filters.departmentId !== "All" ||
    filters.priority !== "All" ||
    filters.overdueOnly;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#202735]">
            Operational Issues
          </h1>
          <p className="text-sm text-[#687284] mt-0.5">
            Track ownership, priority, blockers, resolution, and verification across shifts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244BD7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1939AE]"
        >
          <Plus className="h-4 w-4" />
          Report Issue
        </button>
      </div>

      {/* Search & Filters */}
      <section
        aria-label="Issue Filters"
        className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-4 space-y-3 shadow-2xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="h-4 w-4 text-[#9199A7] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) =>
                setFilters((f) => ({ ...f, search: e.target.value }))
              }
              placeholder="Search by code, title, or location..."
              aria-label="Search issues"
              className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] pl-9 pr-3 py-2 text-xs text-[#202735] placeholder-[#9199A7] focus:border-[#244BD7] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                status: e.target.value as IssueStatus | "All",
              }))
            }
            className="rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                Status: {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                category: e.target.value as IssueCategory | "All",
              }))
            }
            className="rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by department"
            value={filters.departmentId}
            onChange={(e) =>
              setFilters((f) => ({ ...f, departmentId: e.target.value }))
            }
            className="rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
          >
            <option value="All">Department: All</option>
            {data.departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                priority: e.target.value as IssuePriority | "All",
              }))
            }
            className="rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                Priority: {p}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <label className="inline-flex items-center gap-2 text-[#202735] cursor-pointer">
            <input
              type="checkbox"
              checked={filters.overdueOnly}
              onChange={(e) =>
                setFilters((f) => ({ ...f, overdueOnly: e.target.checked }))
              }
              className="rounded border-[#CED4DF] text-[#244BD7] focus:ring-[#244BD7]"
            />
            Show overdue issues only
          </label>

          <div className="flex items-center gap-3 text-[#687284]">
            <span>
              Showing{" "}
              <strong className="text-[#202735]">{filteredIssues.length}</strong>{" "}
              of {data.issues.length} issues
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="inline-flex items-center gap-1 font-medium text-[#244BD7] hover:text-[#1939AE]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Issues Table / Empty State */}
      {filteredIssues.length === 0 ? (
        <div className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-10 text-center space-y-3">
          <div className="text-base font-medium text-[#202735]">
            No matching issues found
          </div>
          <p className="text-sm text-[#687284]">
            Try adjusting your search or filters, or report a new operational issue.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#202735] hover:bg-[#F0F2F6]"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E1E4EA] bg-[#F0F2F6] text-[11px] uppercase tracking-wider text-[#687284]">
                  <th className="py-3 px-4">Issue</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E4EA] text-sm">
                {filteredIssues.map((issue) => {
                  const dept = data.departments.find(
                    (d) => d.id === issue.departmentId,
                  );
                  const owner = data.employees.find(
                    (e) => e.id === issue.assignedToId,
                  );
                  const overdue = isIssueOverdue(issue);

                  return (
                    <tr
                      key={issue.id}
                      tabIndex={0}
                      onClick={() => setSelectedIssueId(issue.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedIssueId(issue.id);
                        }
                      }}
                      className="hover:bg-[#EAF0FF]/45 focus:bg-[#EAF0FF]/45 focus:outline-none cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-2">
                          <span className="font-mono text-xs font-semibold text-[#244BD7] whitespace-nowrap shrink-0 mt-0.5">
                            {issue.code}
                          </span>
                          <span className="font-medium text-[#202735]">
                            {issue.title}
                          </span>
                        </div>
                        <div className="text-xs text-[#687284] mt-0.5">
                          {issue.location}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#687284]">
                        {dept?.name ?? "—"}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#687284]">
                        {issue.category}
                      </td>
                      <td className="py-3.5 px-4">
                        <PriorityBadge priority={issue.priority} />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={issue.status} />
                          {overdue && <OverdueBadge />}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#202735] font-medium">
                        {owner?.name ?? "Unassigned"}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#687284] whitespace-nowrap">
                        {new Date(issue.dueDate).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <IssueReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
      />
      <IssueDetailDrawer
        issueId={selectedIssueId}
        onClose={() => setSelectedIssueId(null)}
      />
    </div>
  );
}
