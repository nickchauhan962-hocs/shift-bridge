"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, Lock, MessageSquare, X } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { isIssueOverdue } from "@/lib/domain-service";
import { IssuePriority, IssueStatus } from "@/types/domain";
import { OverdueBadge, PriorityBadge, StatusBadge } from "./StatusBadge";

const PRIORITIES: IssuePriority[] = ["Low", "Medium", "High", "Critical"];
const ACTIVE_STATUSES: IssueStatus[] = ["Open", "In Progress", "Blocked"];

function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export function IssueDetailDrawer({
  issueId,
  onClose,
}: {
  issueId: string | null;
  onClose: () => void;
}) {
  const {
    data,
    assignIssue,
    changePriority,
    changeDueDate,
    changeStatus,
    postComment,
  } = useWorkspace();

  const [commentBody, setCommentBody] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    if (!issueId) return;
    setCommentBody("");
    setStatusNote("");
    setCommentError(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [issueId, onClose]);

  if (!issueId || !data) return null;

  const issue = data.issues.find((i) => i.id === issueId);
  if (!issue) return null;

  const dept = data.departments.find((d) => d.id === issue.departmentId);
  const reporter = data.employees.find((e) => e.id === issue.reportedById);
  const overdue = isIssueOverdue(issue);
  const comments = data.comments.filter((c) => c.issueId === issue.id);
  const activities = data.activities.filter((a) => a.entityId === issue.id);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) {
      setCommentError("Please enter a comment.");
      return;
    }
    setCommentError(null);
    await postComment(issue.id, commentBody);
    setCommentBody("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#202735]/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="issue-detail-heading"
    >
      <div className="w-full max-w-2xl h-full overflow-y-auto border-l border-[#E1E4EA] bg-[#F7F8FA] shadow-2xl flex flex-col">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#E1E4EA] bg-[#FFFFFF] px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-mono text-xs font-semibold text-[#244BD7]">
                {issue.code}
              </span>
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
              {overdue && <OverdueBadge />}
            </div>
            <h2
              id="issue-detail-heading"
              className="text-lg font-semibold text-[#202735]"
            >
              {issue.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close issue details"
            className="rounded-lg p-1.5 text-[#687284] hover:bg-[#F0F2F6] hover:text-[#202735]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 flex-1">
          {/* Description & Metadata */}
          <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-4 space-y-3">
            <div className="text-xs font-medium uppercase tracking-wider text-[#687284]">
              Operational Context
            </div>
            <p className="text-sm text-[#202735] leading-relaxed">
              {issue.description}
            </p>
            {issue.imageDataUrl && (
              <div className="pt-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={issue.imageDataUrl}
                  alt={issue.imageName ?? "Issue attachment"}
                  className="max-h-56 rounded-lg border border-[#E1E4EA] object-contain bg-[#F0F2F6]"
                />
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#E1E4EA] text-xs">
              <div>
                <div className="text-[#9199A7]">Department</div>
                <div className="text-[#202735] font-medium mt-0.5">
                  {dept?.name ?? "—"}
                </div>
              </div>
              <div>
                <div className="text-[#9199A7]">Work Area</div>
                <div className="text-[#202735] font-medium mt-0.5">
                  {issue.location}
                </div>
              </div>
              <div>
                <div className="text-[#9199A7]">Category</div>
                <div className="text-[#202735] font-medium mt-0.5">
                  {issue.category}
                </div>
              </div>
              <div>
                <div className="text-[#9199A7]">Reported By</div>
                <div className="text-[#202735] font-medium mt-0.5">
                  {reporter?.name ?? "—"}
                </div>
              </div>
            </div>
          </section>

          {/* Ownership, Priority & Due Date Controls */}
          <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-4 space-y-4">
            <div className="text-xs font-medium uppercase tracking-wider text-[#687284]">
              Assignment & Scheduling
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="detail-owner"
                  className="block text-xs text-[#687284] mb-1"
                >
                  Assigned Owner
                </label>
                <select
                  id="detail-owner"
                  value={issue.assignedToId}
                  onChange={(e) => assignIssue(issue.id, e.target.value)}
                  className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
                >
                  {data.employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-priority"
                  className="block text-xs text-[#687284] mb-1"
                >
                  Priority
                </label>
                <select
                  id="detail-priority"
                  value={issue.priority}
                  onChange={(e) =>
                    changePriority(issue.id, e.target.value as IssuePriority)
                  }
                  className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-due-date"
                  className="block text-xs text-[#687284] mb-1"
                >
                  Due Date
                </label>
                <input
                  id="detail-due-date"
                  type="datetime-local"
                  value={toDatetimeLocal(issue.dueDate)}
                  onChange={(e) => {
                    if (e.target.value) {
                      changeDueDate(
                        issue.id,
                        new Date(e.target.value).toISOString(),
                      );
                    }
                  }}
                  className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Status Lifecycle */}
          <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <div className="text-xs font-medium uppercase tracking-wider text-[#687284]">
                Status & Verification Lifecycle
              </div>
              <span className="text-[11px] text-[#687284]">
                Resolved = fix applied · Closed = verified by supervisor
              </span>
            </div>

            <input
              type="text"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Optional status / resolution / verification note..."
              aria-label="Status transition note"
              className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-xs text-[#202735] placeholder-[#9199A7] focus:border-[#244BD7] focus:outline-none"
            />

            <div className="flex flex-wrap gap-2">
              {ACTIVE_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={issue.status === st}
                  onClick={() => {
                    changeStatus(issue.id, st, statusNote);
                    setStatusNote("");
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    issue.status === st
                      ? "border-[#C7D6FF] bg-[#EAF0FF] text-[#244BD7] cursor-default"
                      : "border-[#CED4DF] bg-[#FFFFFF] text-[#202735] hover:bg-[#F0F2F6]"
                  }`}
                >
                  {st}
                </button>
              ))}

              <button
                type="button"
                disabled={issue.status === "Resolved"}
                onClick={() => {
                  changeStatus(issue.id, "Resolved", statusNote);
                  setStatusNote("");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#B8DEC9] bg-[#E9F5EF] px-3 py-1.5 text-xs font-medium text-[#25835B] hover:bg-[#D7EFE3] disabled:opacity-45"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mark Resolved
              </button>

              <button
                type="button"
                disabled={issue.status === "Closed"}
                onClick={() => {
                  changeStatus(issue.id, "Closed", statusNote);
                  setStatusNote("");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#CED4DF] bg-[#F0F2F6] px-3 py-1.5 text-xs font-medium text-[#202735] hover:bg-[#E1E4EA] disabled:opacity-45"
              >
                <Lock className="h-3.5 w-3.5" />
                Verify & Close
              </button>
            </div>
          </section>

          {/* Comments */}
          <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#687284]">
              <MessageSquare className="h-3.5 w-3.5 text-[#7656D6]" />
              Comments ({comments.length})
            </div>

            {comments.length === 0 ? (
              <p className="text-xs text-[#9199A7]">
                No comments yet. Add an update for the team or incoming shift.
              </p>
            ) : (
              <div className="space-y-2.5">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg border border-[#E1E4EA] bg-[#F0F2F6] p-3"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#202735]">
                        {c.authorName}
                      </span>
                      <span className="text-[#9199A7]">
                        {new Date(c.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#202735] leading-relaxed">
                      {c.body}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleCommentSubmit} className="space-y-2 pt-1">
              {commentError && (
                <div className="text-xs text-[#CE4444]">{commentError}</div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Add progress update or blocker note..."
                  aria-label="New comment"
                  className="flex-1 rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-xs text-[#202735] placeholder-[#9199A7] focus:border-[#244BD7] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#244BD7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1939AE]"
                >
                  Post
                </button>
              </div>
            </form>
          </section>

          {/* Activity History */}
          <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#687284]">
              <Clock className="h-3.5 w-3.5 text-[#244BD7]" />
              Activity History
            </div>
            {activities.length === 0 ? (
              <p className="text-xs text-[#9199A7]">No recorded events yet.</p>
            ) : (
              <ul className="space-y-2.5">
                {activities.map((act) => (
                  <li
                    key={act.id}
                    className="flex items-start justify-between gap-3 border-l-2 border-[#7656D6]/50 pl-3 text-xs"
                  >
                    <div>
                      <div className="text-[#202735] font-medium">
                        {act.summary}
                      </div>
                      {act.details && (
                        <div className="text-[#687284] mt-0.5">
                          {act.details}
                        </div>
                      )}
                      <div className="text-[#9199A7] mt-0.5">
                        By {act.actorName}
                      </div>
                    </div>
                    <span className="text-[11px] text-[#9199A7] shrink-0">
                      {new Date(act.createdAt).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
