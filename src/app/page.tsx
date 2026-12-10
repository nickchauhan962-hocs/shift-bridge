"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  ArrowRight,
  ArrowRightLeft,
  CheckCircle2,
  ClipboardList,
  Clock,
  Plus,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { getDashboardMetrics, isIssueOverdue } from "@/lib/domain-service";
import {
  HandoverStatusBadge,
  OverdueBadge,
  PriorityBadge,
  StatusBadge,
} from "@/components/StatusBadge";
import { IssueReportModal } from "@/components/IssueReportModal";
import { IssueDetailDrawer } from "@/components/IssueDetailDrawer";

export default function OverviewPage() {
  const { data } = useWorkspace();
  const [reportOpen, setReportOpen] = useState(false);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);

  if (!data) return null;

  const metrics = getDashboardMetrics(data);
  const attentionIssues = data.issues.filter(
    (i) =>
      i.status === "Blocked" ||
      isIssueOverdue(i) ||
      i.priority === "Critical",
  );
  const pendingHandovers = data.handovers.filter(
    (h) => h.status === "Pending Acknowledgment",
  );

  const kpis = [
    {
      label: "Total Reported",
      value: metrics.total,
      tone: "text-[#202735]",
      border: "border-[#E1E4EA]",
    },
    {
      label: "Open",
      value: metrics.open,
      tone: "text-[#244BD7]",
      border: "border-[#C7D6FF]",
    },
    {
      label: "In Progress",
      value: metrics.inProgress,
      tone: "text-[#7656D6]",
      border: "border-[#D9CEFF]",
    },
    {
      label: "Blocked",
      value: metrics.blocked,
      tone: "text-[#CE4444]",
      border: "border-[#F5BABA]",
    },
    {
      label: "Overdue",
      value: metrics.overdue,
      tone: "text-[#B87A19]",
      border: "border-[#F3D59B]",
    },
    {
      label: "Recently Resolved",
      value: metrics.resolved,
      tone: "text-[#25835B]",
      border: "border-[#B8DEC9]",
    },
    {
      label: "Pending Handovers",
      value: metrics.pendingHandovers,
      tone: "text-[#B87A19]",
      border: "border-[#F3D59B]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#202735]">
            Operational Overview
          </h1>
          <p className="text-sm text-[#687284] mt-0.5">
            Nothing important gets lost between people, teams, or shifts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/handover"
            className="inline-flex items-center gap-2 rounded-lg border border-[#D9CEFF] bg-[#F1EDFF] px-3.5 py-2 text-sm font-medium text-[#6042BC] hover:bg-[#E7E0FF]"
          >
            <ArrowRightLeft className="h-4 w-4 text-[#7656D6]" />
            Shift Handover
          </Link>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#244BD7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1939AE]"
          >
            <Plus className="h-4 w-4" />
            Report Issue
          </button>
        </div>
      </div>

      {/* Sample Data Notice (Subtle Lavender Highlight) */}
      <div className="rounded-xl border border-[#D9CEFF] bg-[#F1EDFF] px-4 py-3 text-xs text-[#202735] flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong className="text-[#6042BC]">Demonstration Data:</strong>{" "}
          Showing fictional factory operations for{" "}
          <span className="font-semibold text-[#202735]">
            {data.organizationName}
          </span>
          . Changes persist locally in your browser.
        </span>
        <Link
          href="/settings"
          className="text-[#244BD7] hover:text-[#1939AE] font-semibold"
        >
          Manage Demo Workspace →
        </Link>
      </div>

      {/* KPI Strip */}
      <section aria-label="Operational Metrics">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className={`rounded-xl border ${kpi.border} bg-[#FFFFFF] p-4 shadow-2xs`}
            >
              <div className="text-xs text-[#687284]">{kpi.label}</div>
              <div className={`mt-1.5 text-2xl font-semibold ${kpi.tone}`}>
                {kpi.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 cols: Priority Watchlist + Pending Handovers */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pending Shift Handovers */}
          <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="h-4 w-4 text-[#7656D6]" />
                <h2 className="text-base font-semibold text-[#202735]">
                  Pending Shift Handovers
                </h2>
              </div>
              <Link
                href="/handover"
                className="text-xs font-semibold text-[#244BD7] hover:text-[#1939AE] inline-flex items-center gap-1"
              >
                Open Handover Queue <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {pendingHandovers.length === 0 ? (
              <div className="rounded-lg border border-[#B8DEC9] bg-[#E9F5EF] p-4 text-sm text-[#25835B] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#25835B]" />
                All shift handovers have been acknowledged.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingHandovers.map((ho) => {
                  const dept = data.departments.find(
                    (d) => d.id === ho.departmentId,
                  );
                  const outSup = data.employees.find(
                    (e) => e.id === ho.outgoingSupervisorId,
                  );
                  const inSup = data.employees.find(
                    (e) => e.id === ho.incomingSupervisorId,
                  );
                  return (
                    <div
                      key={ho.id}
                      className="rounded-lg border border-[#F3D59B] bg-[#FEF6E8]/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#7656D6]">
                            {ho.code}
                          </span>
                          <span className="text-sm font-medium text-[#202735]">
                            {dept?.name ?? "Operations"}: {ho.outgoingShift} →{" "}
                            {ho.incomingShift}
                          </span>
                          <HandoverStatusBadge status={ho.status} />
                        </div>
                        <p className="text-xs text-[#687284]">
                          {ho.unresolvedIssueIds.length} unresolved issues (
                          {ho.blockedIssueIds.length} blocked) · Outgoing:{" "}
                          {outSup?.name ?? "—"} · Incoming:{" "}
                          {inSup?.name ?? "—"}
                        </p>
                      </div>
                      <Link
                        href="/handover"
                        className="shrink-0 rounded-lg bg-[#244BD7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1939AE] text-center"
                      >
                        Review & Acknowledge
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Urgent / Overdue / Blocked Issues */}
          <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertOctagon className="h-4 w-4 text-[#CE4444]" />
                <h2 className="text-base font-semibold text-[#202735]">
                  Blocked, Overdue & Critical Issues
                </h2>
              </div>
              <Link
                href="/issues"
                className="text-xs font-semibold text-[#244BD7] hover:text-[#1939AE] inline-flex items-center gap-1"
              >
                View All Issues <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {attentionIssues.length === 0 ? (
              <div className="rounded-lg border border-[#E1E4EA] bg-[#F0F2F6] p-4 text-sm text-[#687284]">
                No blocked or overdue issues right now.
              </div>
            ) : (
              <div className="space-y-2.5">
                {attentionIssues.map((issue) => {
                  const dept = data.departments.find(
                    (d) => d.id === issue.departmentId,
                  );
                  const owner = data.employees.find(
                    (e) => e.id === issue.assignedToId,
                  );
                  return (
                    <button
                      key={issue.id}
                      type="button"
                      onClick={() => setSelectedIssueId(issue.id)}
                      className="w-full text-left rounded-lg border border-[#E1E4EA] bg-[#F7F8FA] p-3.5 hover:border-[#244BD7] hover:bg-[#EAF0FF]/40 transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#244BD7]">
                            {issue.code}
                          </span>
                          <span className="text-sm font-medium text-[#202735]">
                            {issue.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {isIssueOverdue(issue) && <OverdueBadge />}
                          <PriorityBadge priority={issue.priority} />
                          <StatusBadge status={issue.status} />
                        </div>
                      </div>
                      <div className="mt-1.5 text-xs text-[#687284]">
                        {dept?.name ?? "—"} · {issue.location} · Owner:{" "}
                        <span className="text-[#202735] font-medium">
                          {owner?.name ?? "Unassigned"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right col: Recent Operational Activity */}
        <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-5 h-fit shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#244BD7]" />
              <h2 className="text-base font-semibold text-[#202735]">
                Recent Activity
              </h2>
            </div>
            <ClipboardList className="h-4 w-4 text-[#9199A7]" />
          </div>

          {data.activities.length === 0 ? (
            <p className="text-sm text-[#687284]">No activity recorded yet.</p>
          ) : (
            <ul className="space-y-3.5">
              {data.activities.slice(0, 10).map((act) => (
                <li
                  key={act.id}
                  className="border-l-2 border-[#CED4DF] pl-3 text-xs space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#244BD7]">
                      {act.entityCode}
                    </span>
                    <span className="text-[11px] text-[#9199A7]">
                      {new Date(act.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div className="text-[#202735] font-medium">{act.summary}</div>
                  {act.details && (
                    <div className="text-[#687284]">{act.details}</div>
                  )}
                  <div className="text-[#9199A7]">By {act.actorName}</div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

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
