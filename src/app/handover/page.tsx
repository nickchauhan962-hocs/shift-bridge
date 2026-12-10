"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  ClipboardCheck,
  Clock,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { ShiftName } from "@/types/domain";
import {
  HandoverStatusBadge,
  PriorityBadge,
  StatusBadge,
} from "@/components/StatusBadge";
import { IssueDetailDrawer } from "@/components/IssueDetailDrawer";

const SHIFTS: ShiftName[] = [
  "Shift A (Morning)",
  "Shift B (Afternoon)",
  "Shift C (Night)",
];

function nowLocalInput(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export default function HandoverPage() {
  const { data, submitHandover, acknowledgeHandover } = useWorkspace();

  const [departmentId, setDepartmentId] = useState("dept-prod");
  const [outgoingShift, setOutgoingShift] =
    useState<ShiftName>("Shift A (Morning)");
  const [incomingShift, setIncomingShift] =
    useState<ShiftName>("Shift B (Afternoon)");
  const [handoverAt, setHandoverAt] = useState(nowLocalInput());
  const [outgoingSupervisorId, setOutgoingSupervisorId] = useState("emp-2");
  const [incomingSupervisorId, setIncomingSupervisorId] = useState("emp-6");
  const [importantNotes, setImportantNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [ackNotes, setAckNotes] = useState<Record<string, string>>({});
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);

  const previewUnresolved = useMemo(() => {
    if (!data) return [];
    const unresolved = data.issues.filter(
      (i) => i.status !== "Resolved" && i.status !== "Closed",
    );
    const deptScoped = unresolved.filter((i) => i.departmentId === departmentId);
    return deptScoped.length > 0 ? deptScoped : unresolved;
  }, [data, departmentId]);

  if (!data) return null;

  const supervisors = data.employees.filter((e) => e.isSupervisor);
  const supervisorPool = supervisors.length > 0 ? supervisors : data.employees;

  const handleCreateHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (outgoingShift === incomingShift) {
      setFormError("Outgoing and incoming shifts must be different.");
      return;
    }
    if (!importantNotes.trim()) {
      setFormError("Please enter important handover notes for the incoming shift.");
      return;
    }

    setSubmitting(true);
    try {
      await submitHandover({
        departmentId,
        outgoingShift,
        incomingShift,
        handoverAt: new Date(handoverAt).toISOString(),
        outgoingSupervisorId,
        incomingSupervisorId,
        importantNotes,
      });
      setImportantNotes("");
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create handover.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#202735]">
          Shift Handover
        </h1>
        <p className="text-sm text-[#687284] mt-0.5">
          Transfer unresolved and blocked issues between shifts with explicit incoming acknowledgment.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left 2 cols: Create New Handover */}
        <section className="lg:col-span-2 rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-5 h-fit space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 border-b border-[#E1E4EA] pb-3">
            <ArrowRightLeft className="h-4 w-4 text-[#7656D6]" />
            <h2 className="text-base font-semibold text-[#202735]">
              Create Shift Handover
            </h2>
          </div>

          <form onSubmit={handleCreateHandover} className="space-y-3.5">
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-[#F5BABA] bg-[#FDECEC] px-3 py-2 text-xs text-[#CE4444]"
              >
                {formError}
              </div>
            )}

            <div>
              <label
                htmlFor="ho-dept"
                className="block text-xs font-medium text-[#202735] mb-1"
              >
                Department
              </label>
              <select
                id="ho-dept"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
              >
                {data.departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="ho-out-shift"
                  className="block text-xs font-medium text-[#202735] mb-1"
                >
                  Outgoing Shift
                </label>
                <select
                  id="ho-out-shift"
                  value={outgoingShift}
                  onChange={(e) =>
                    setOutgoingShift(e.target.value as ShiftName)
                  }
                  className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
                >
                  {SHIFTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ho-in-shift"
                  className="block text-xs font-medium text-[#202735] mb-1"
                >
                  Incoming Shift
                </label>
                <select
                  id="ho-in-shift"
                  value={incomingShift}
                  onChange={(e) =>
                    setIncomingShift(e.target.value as ShiftName)
                  }
                  className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
                >
                  {SHIFTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="ho-datetime"
                className="block text-xs font-medium text-[#202735] mb-1"
              >
                Handover Date & Time
              </label>
              <input
                id="ho-datetime"
                type="datetime-local"
                value={handoverAt}
                onChange={(e) => setHandoverAt(e.target.value)}
                className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="ho-out-sup"
                  className="block text-xs font-medium text-[#202735] mb-1"
                >
                  Outgoing Responsible
                </label>
                <select
                  id="ho-out-sup"
                  value={outgoingSupervisorId}
                  onChange={(e) => setOutgoingSupervisorId(e.target.value)}
                  className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
                >
                  {supervisorPool.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ho-in-sup"
                  className="block text-xs font-medium text-[#202735] mb-1"
                >
                  Incoming Supervisor
                </label>
                <select
                  id="ho-in-sup"
                  value={incomingSupervisorId}
                  onChange={(e) => setIncomingSupervisorId(e.target.value)}
                  className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
                >
                  {supervisorPool.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="ho-notes"
                className="block text-xs font-medium text-[#202735] mb-1"
              >
                Important Shift Notes <span className="text-[#CE4444]">*</span>
              </label>
              <textarea
                id="ho-notes"
                rows={3}
                value={importantNotes}
                onChange={(e) => setImportantNotes(e.target.value)}
                placeholder="Summarize machine state, safety precautions, temporary workarounds, and immediate priorities..."
                className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-xs text-[#202735] placeholder-[#9199A7] focus:border-[#244BD7] focus:outline-none"
                required
              />
            </div>

            {/* Carried Forward Preview (Subtle Lavender Highlight) */}
            <div className="rounded-lg border border-[#D9CEFF] bg-[#F1EDFF] p-3 text-xs space-y-1">
              <div className="font-semibold text-[#6042BC]">
                Issues Carried Forward ({previewUnresolved.length})
              </div>
              <div className="text-[#687284]">
                {
                  previewUnresolved.filter((i) => i.status === "Blocked")
                    .length
                }{" "}
                blocked ·{" "}
                {
                  previewUnresolved.filter((i) => i.status !== "Blocked")
                    .length
                }{" "}
                open / in-progress
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#244BD7] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1939AE] disabled:opacity-50"
            >
              {submitting ? "Creating Handover..." : "Publish Shift Handover"}
            </button>
          </form>
        </section>

        {/* Right 3 cols: Handover Queue & Acknowledgment Log */}
        <section className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#202735]">
              Handover Queue & Acknowledgment Record ({data.handovers.length})
            </h2>
          </div>

          {data.handovers.length === 0 ? (
            <div className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-8 text-center text-sm text-[#687284]">
              No shift handovers recorded yet. Create one using the form.
            </div>
          ) : (
            data.handovers.map((ho) => {
              const dept = data.departments.find(
                (d) => d.id === ho.departmentId,
              );
              const outSup = data.employees.find(
                (e) => e.id === ho.outgoingSupervisorId,
              );
              const inSup = data.employees.find(
                (e) => e.id === ho.incomingSupervisorId,
              );
              const ackBy = data.employees.find(
                (e) => e.id === ho.acknowledgedById,
              );
              const linkedIssues = data.issues.filter((i) =>
                ho.unresolvedIssueIds.includes(i.id),
              );
              const blockedCount = linkedIssues.filter(
                (i) => i.status === "Blocked",
              ).length;

              return (
                <article
                  key={ho.id}
                  className={`rounded-xl border p-5 space-y-4 shadow-2xs ${
                    ho.status === "Pending Acknowledgment"
                      ? "border-[#F3D59B] bg-[#FFFFFF]"
                      : "border-[#E1E4EA] bg-[#FFFFFF]"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#7656D6]">
                          {ho.code}
                        </span>
                        <span className="text-base font-semibold text-[#202735]">
                          {dept?.name ?? "Operations"}
                        </span>
                        <HandoverStatusBadge status={ho.status} />
                      </div>
                      <div className="text-xs text-[#687284] mt-1">
                        {ho.outgoingShift} → {ho.incomingShift} ·{" "}
                        {new Date(ho.handoverAt).toLocaleString()}
                      </div>
                    </div>

                    <div className="text-xs text-[#687284] text-right">
                      <div>
                        Outgoing:{" "}
                        <span className="text-[#202735] font-medium">
                          {outSup?.name ?? "—"}
                        </span>
                      </div>
                      <div>
                        Incoming:{" "}
                        <span className="text-[#202735] font-medium">
                          {inSup?.name ?? "—"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Important Notes */}
                  <div className="rounded-lg border border-[#E1E4EA] bg-[#F0F2F6] p-3.5 text-xs text-[#202735] leading-relaxed">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-[#687284] mb-1">
                      Handover Notes
                    </div>
                    {ho.importantNotes}
                  </div>

                  {/* Unresolved & Blocked Issues */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#202735]">
                        Carried-Over Issues ({linkedIssues.length})
                      </span>
                      {blockedCount > 0 && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#CE4444]">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {blockedCount} Blocked
                        </span>
                      )}
                    </div>

                    {linkedIssues.length === 0 ? (
                      <div className="text-xs text-[#9199A7]">
                        No open issues carried over.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {linkedIssues.map((iss) => {
                          const owner = data.employees.find(
                            (e) => e.id === iss.assignedToId,
                          );
                          return (
                            <button
                              key={iss.id}
                              type="button"
                              onClick={() => setSelectedIssueId(iss.id)}
                              className="w-full text-left rounded-lg border border-[#E1E4EA] bg-[#F7F8FA] px-3 py-2.5 hover:border-[#244BD7] hover:bg-[#EAF0FF]/40 flex flex-wrap items-center justify-between gap-2 transition-colors"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs font-semibold text-[#244BD7]">
                                    {iss.code}
                                  </span>
                                  <span className="text-xs font-medium text-[#202735] truncate">
                                    {iss.title}
                                  </span>
                                </div>
                                <div className="text-[11px] text-[#687284] mt-0.5">
                                  Owner: {owner?.name ?? "Unassigned"} ·{" "}
                                  {iss.location}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <PriorityBadge priority={iss.priority} />
                                <StatusBadge status={iss.status} />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Acknowledgment Section */}
                  {ho.status === "Pending Acknowledgment" ? (
                    <div className="border-t border-[#E1E4EA] pt-4 space-y-2.5">
                      <div className="text-xs font-medium text-[#B87A19]">
                        Acknowledging confirms incoming shift custody. Open issues remain active until resolved and verified.
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={ackNotes[ho.id] ?? ""}
                          onChange={(e) =>
                            setAckNotes((prev) => ({
                              ...prev,
                              [ho.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional incoming supervisor acknowledgment note..."
                          aria-label={`Acknowledgment note for ${ho.code}`}
                          className="flex-1 rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-xs text-[#202735] placeholder-[#9199A7] focus:border-[#244BD7] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            acknowledgeHandover(
                              ho.id,
                              data.activeUserId || ho.incomingSupervisorId,
                              ackNotes[ho.id],
                            )
                          }
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#244BD7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1939AE] shrink-0"
                        >
                          <ClipboardCheck className="h-4 w-4" />
                          Acknowledge Handover
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-t border-[#E1E4EA] pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#25835B]">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#25835B]" />
                        <span>
                          Acknowledged by{" "}
                          <strong className="text-[#202735]">
                            {ackBy?.name ?? "Supervisor"}
                          </strong>
                          {ho.acknowledgmentNote
                            ? ` — "${ho.acknowledgmentNote}"`
                            : ""}
                        </span>
                      </div>
                      {ho.acknowledgedAt && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#687284]">
                          <Clock className="h-3 w-3" />
                          {new Date(ho.acknowledgedAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      </div>

      <IssueDetailDrawer
        issueId={selectedIssueId}
        onClose={() => setSelectedIssueId(null)}
      />
    </div>
  );
}
