import {
  ActivityEvent,
  CreateHandoverInput,
  CreateIssueInput,
  Employee,
  Issue,
  IssueFilters,
  IssuePriority,
  IssueStatus,
  ShiftHandover,
  WorkspaceData,
} from "@/types/domain";

export interface DashboardMetrics {
  total: number;
  open: number;
  inProgress: number;
  blocked: number;
  overdue: number;
  resolved: number;
  closed: number;
  pendingHandovers: number;
}

export function isIssueOverdue(issue: Issue, now: Date = new Date()): boolean {
  if (issue.status === "Resolved" || issue.status === "Closed") {
    return false;
  }
  const dueMs = new Date(issue.dueDate).getTime();
  if (Number.isNaN(dueMs)) return false;
  return dueMs < now.getTime();
}

export function getDashboardMetrics(
  data: WorkspaceData,
  now: Date = new Date(),
): DashboardMetrics {
  let open = 0;
  let inProgress = 0;
  let blocked = 0;
  let overdue = 0;
  let resolved = 0;
  let closed = 0;

  for (const issue of data.issues) {
    if (issue.status === "Open") open += 1;
    else if (issue.status === "In Progress") inProgress += 1;
    else if (issue.status === "Blocked") blocked += 1;
    else if (issue.status === "Resolved") resolved += 1;
    else if (issue.status === "Closed") closed += 1;

    if (isIssueOverdue(issue, now)) {
      overdue += 1;
    }
  }

  const pendingHandovers = data.handovers.filter(
    (h) => h.status === "Pending Acknowledgment",
  ).length;

  return {
    total: data.issues.length,
    open,
    inProgress,
    blocked,
    overdue,
    resolved,
    closed,
    pendingHandovers,
  };
}

export function filterIssues(
  issues: Issue[],
  filters: IssueFilters,
  now: Date = new Date(),
): Issue[] {
  const query = filters.search.trim().toLowerCase();

  return issues.filter((issue) => {
    if (filters.status !== "All" && issue.status !== filters.status) return false;
    if (filters.category !== "All" && issue.category !== filters.category) return false;
    if (filters.departmentId !== "All" && issue.departmentId !== filters.departmentId)
      return false;
    if (filters.priority !== "All" && issue.priority !== filters.priority) return false;
    if (filters.overdueOnly && !isIssueOverdue(issue, now)) return false;

    if (query) {
      const haystack = `${issue.code} ${issue.title} ${issue.description} ${issue.location}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

function findEmployee(employees: Employee[], id: string): Employee {
  return (
    employees.find((e) => e.id === id) ?? {
      id,
      name: "Unknown User",
      roleTitle: "Staff",
      departmentId: "",
      shift: "Shift A (Morning)",
      isSupervisor: false,
      badgeCode: "DEMO",
    }
  );
}

function nextIssueCode(issues: Issue[]): string {
  let maxNum = 100;
  for (const issue of issues) {
    const match = /^SB-(\d+)$/.exec(issue.code);
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }
  return `SB-${maxNum + 1}`;
}

function nextHandoverCode(handovers: ShiftHandover[]): string {
  let maxNum = 200;
  for (const ho of handovers) {
    const match = /^HO-(\d+)$/.exec(ho.code);
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }
  return `HO-${maxNum + 1}`;
}

function createId(prefix: string, now: Date): string {
  return `${prefix}-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createIssue(
  data: WorkspaceData,
  input: CreateIssueInput,
  now: Date = new Date(),
): { data: WorkspaceData; issue: Issue } {
  if (!input.title.trim()) {
    throw new Error("Issue title is required.");
  }
  if (!input.description.trim()) {
    throw new Error("Detailed description is required.");
  }
  if (!input.location.trim()) {
    throw new Error("Location or work area is required.");
  }
  if (!input.dueDate) {
    throw new Error("Due date is required.");
  }

  const timestamp = now.toISOString();
  const code = nextIssueCode(data.issues);
  const reporter = findEmployee(data.employees, input.reportedById);
  const assignee = findEmployee(data.employees, input.assignedToId);

  const issue: Issue = {
    id: createId("iss", now),
    code,
    title: input.title.trim(),
    description: input.description.trim(),
    departmentId: input.departmentId,
    location: input.location.trim(),
    category: input.category,
    priority: input.priority,
    status: "Open",
    reportedById: input.reportedById,
    assignedToId: input.assignedToId,
    dueDate: input.dueDate,
    imageDataUrl: input.imageDataUrl,
    imageName: input.imageName,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const activity: ActivityEvent = {
    id: createId("act", now),
    type: "issue_created",
    entityType: "issue",
    entityId: issue.id,
    entityCode: issue.code,
    actorId: reporter.id,
    actorName: reporter.name,
    summary: `Reported ${issue.code}: ${issue.title}`,
    details: `Assigned to ${assignee.name} (${issue.priority} priority).`,
    createdAt: timestamp,
  };

  return {
    issue,
    data: {
      ...data,
      issues: [issue, ...data.issues],
      activities: [activity, ...data.activities],
    },
  };
}

export function updateIssueAssignment(
  data: WorkspaceData,
  issueId: string,
  assignedToId: string,
  actorId: string,
  now: Date = new Date(),
): WorkspaceData {
  const existing = data.issues.find((i) => i.id === issueId);
  if (!existing || existing.assignedToId === assignedToId) return data;

  const timestamp = now.toISOString();
  const actor = findEmployee(data.employees, actorId);
  const nextOwner = findEmployee(data.employees, assignedToId);

  const activity: ActivityEvent = {
    id: createId("act", now),
    type: "assignment_changed",
    entityType: "issue",
    entityId: existing.id,
    entityCode: existing.code,
    actorId: actor.id,
    actorName: actor.name,
    summary: `Reassigned ${existing.code} to ${nextOwner.name}`,
    createdAt: timestamp,
  };

  return {
    ...data,
    issues: data.issues.map((i) =>
      i.id === issueId ? { ...i, assignedToId, updatedAt: timestamp } : i,
    ),
    activities: [activity, ...data.activities],
  };
}

export function updateIssuePriority(
  data: WorkspaceData,
  issueId: string,
  priority: IssuePriority,
  actorId: string,
  now: Date = new Date(),
): WorkspaceData {
  const existing = data.issues.find((i) => i.id === issueId);
  if (!existing || existing.priority === priority) return data;

  const timestamp = now.toISOString();
  const actor = findEmployee(data.employees, actorId);

  const activity: ActivityEvent = {
    id: createId("act", now),
    type: "status_updated",
    entityType: "issue",
    entityId: existing.id,
    entityCode: existing.code,
    actorId: actor.id,
    actorName: actor.name,
    summary: `Changed ${existing.code} priority from ${existing.priority} to ${priority}`,
    createdAt: timestamp,
  };

  return {
    ...data,
    issues: data.issues.map((i) =>
      i.id === issueId ? { ...i, priority, updatedAt: timestamp } : i,
    ),
    activities: [activity, ...data.activities],
  };
}

export function updateIssueDueDate(
  data: WorkspaceData,
  issueId: string,
  dueDate: string,
  actorId: string,
  now: Date = new Date(),
): WorkspaceData {
  const existing = data.issues.find((i) => i.id === issueId);
  if (!existing || !dueDate || existing.dueDate === dueDate) return data;

  const timestamp = now.toISOString();
  const actor = findEmployee(data.employees, actorId);

  const activity: ActivityEvent = {
    id: createId("act", now),
    type: "status_updated",
    entityType: "issue",
    entityId: existing.id,
    entityCode: existing.code,
    actorId: actor.id,
    actorName: actor.name,
    summary: `Updated due date for ${existing.code}`,
    createdAt: timestamp,
  };

  return {
    ...data,
    issues: data.issues.map((i) =>
      i.id === issueId ? { ...i, dueDate, updatedAt: timestamp } : i,
    ),
    activities: [activity, ...data.activities],
  };
}

export function transitionIssueStatus(
  data: WorkspaceData,
  issueId: string,
  nextStatus: IssueStatus,
  actorId: string,
  note?: string,
  now: Date = new Date(),
): WorkspaceData {
  const existing = data.issues.find((i) => i.id === issueId);
  if (!existing || existing.status === nextStatus) return data;

  const timestamp = now.toISOString();
  const actor = findEmployee(data.employees, actorId);

  const activityType =
    nextStatus === "Resolved"
      ? "issue_resolved"
      : nextStatus === "Closed"
        ? "issue_closed"
        : "status_updated";

  const summary =
    nextStatus === "Resolved"
      ? `Marked ${existing.code} as Resolved`
      : nextStatus === "Closed"
        ? `Verified and closed ${existing.code}`
        : `Updated ${existing.code} status from ${existing.status} to ${nextStatus}`;

  const activity: ActivityEvent = {
    id: createId("act", now),
    type: activityType,
    entityType: "issue",
    entityId: existing.id,
    entityCode: existing.code,
    actorId: actor.id,
    actorName: actor.name,
    summary,
    details: note?.trim() || undefined,
    createdAt: timestamp,
  };

  return {
    ...data,
    issues: data.issues.map((i) => {
      if (i.id !== issueId) return i;
      return {
        ...i,
        status: nextStatus,
        updatedAt: timestamp,
        resolvedAt:
          nextStatus === "Resolved"
            ? timestamp
            : nextStatus === "Open" || nextStatus === "In Progress" || nextStatus === "Blocked"
              ? undefined
              : i.resolvedAt ?? timestamp,
        closedAt: nextStatus === "Closed" ? timestamp : undefined,
      };
    }),
    activities: [activity, ...data.activities],
  };
}

export function addIssueComment(
  data: WorkspaceData,
  issueId: string,
  authorId: string,
  body: string,
  now: Date = new Date(),
): WorkspaceData {
  const trimmed = body.trim();
  if (!trimmed) {
    throw new Error("Comment text cannot be empty.");
  }

  const existing = data.issues.find((i) => i.id === issueId);
  if (!existing) {
    throw new Error("Issue not found.");
  }

  const timestamp = now.toISOString();
  const author = findEmployee(data.employees, authorId);

  const comment = {
    id: createId("cmt", now),
    issueId,
    authorId: author.id,
    authorName: author.name,
    body: trimmed,
    createdAt: timestamp,
  };

  const activity: ActivityEvent = {
    id: createId("act", now),
    type: "comment_added",
    entityType: "issue",
    entityId: existing.id,
    entityCode: existing.code,
    actorId: author.id,
    actorName: author.name,
    summary: `Commented on ${existing.code}`,
    details: trimmed.slice(0, 120),
    createdAt: timestamp,
  };

  return {
    ...data,
    issues: data.issues.map((i) =>
      i.id === issueId ? { ...i, updatedAt: timestamp } : i,
    ),
    comments: [...data.comments, comment],
    activities: [activity, ...data.activities],
  };
}

export function createShiftHandover(
  data: WorkspaceData,
  input: CreateHandoverInput,
  now: Date = new Date(),
): { data: WorkspaceData; handover: ShiftHandover } {
  if (input.outgoingShift === input.incomingShift) {
    throw new Error("Outgoing and incoming shifts must be different.");
  }
  if (!input.importantNotes.trim()) {
    throw new Error("Important handover notes are required.");
  }

  const timestamp = now.toISOString();
  const outgoingSupervisor = findEmployee(
    data.employees,
    input.outgoingSupervisorId,
  );

  // Include all unresolved issues (Open, In Progress, Blocked) in the workspace,
  // prioritizing the selected department first while keeping cross-department blockers visible.
  const unresolvedIssues = data.issues.filter(
    (i) => i.status !== "Resolved" && i.status !== "Closed",
  );
  const deptUnresolved = unresolvedIssues.filter(
    (i) => i.departmentId === input.departmentId,
  );
  const scopedIssues = deptUnresolved.length > 0 ? deptUnresolved : unresolvedIssues;

  const unresolvedIssueIds = scopedIssues.map((i) => i.id);
  const blockedIssueIds = scopedIssues
    .filter((i) => i.status === "Blocked")
    .map((i) => i.id);

  const code = nextHandoverCode(data.handovers);
  const handover: ShiftHandover = {
    id: createId("ho", now),
    code,
    departmentId: input.departmentId,
    outgoingShift: input.outgoingShift,
    incomingShift: input.incomingShift,
    handoverAt: input.handoverAt || timestamp,
    outgoingSupervisorId: input.outgoingSupervisorId,
    incomingSupervisorId: input.incomingSupervisorId,
    importantNotes: input.importantNotes.trim(),
    unresolvedIssueIds,
    blockedIssueIds,
    status: "Pending Acknowledgment",
  };

  const dept = data.departments.find((d) => d.id === input.departmentId);

  const activity: ActivityEvent = {
    id: createId("act", now),
    type: "handover_created",
    entityType: "handover",
    entityId: handover.id,
    entityCode: handover.code,
    actorId: outgoingSupervisor.id,
    actorName: outgoingSupervisor.name,
    summary: `Created ${handover.code} (${input.outgoingShift} → ${input.incomingShift})`,
    details: `${dept?.name ?? "Operations"}: ${unresolvedIssueIds.length} unresolved, ${blockedIssueIds.length} blocked.`,
    createdAt: timestamp,
  };

  return {
    handover,
    data: {
      ...data,
      handovers: [handover, ...data.handovers],
      activities: [activity, ...data.activities],
    },
  };
}

export function acknowledgeShiftHandover(
  data: WorkspaceData,
  handoverId: string,
  incomingSupervisorId: string,
  acknowledgmentNote?: string,
  now: Date = new Date(),
): WorkspaceData {
  const existing = data.handovers.find((h) => h.id === handoverId);
  if (!existing) {
    throw new Error("Handover record not found.");
  }
  if (existing.status === "Acknowledged") {
    return data;
  }

  const timestamp = now.toISOString();
  const incomingSupervisor = findEmployee(data.employees, incomingSupervisorId);

  const activity: ActivityEvent = {
    id: createId("act", now),
    type: "handover_acknowledged",
    entityType: "handover",
    entityId: existing.id,
    entityCode: existing.code,
    actorId: incomingSupervisor.id,
    actorName: incomingSupervisor.name,
    summary: `Acknowledged handover ${existing.code} (${existing.outgoingShift} → ${existing.incomingShift})`,
    details: acknowledgmentNote?.trim() || "Incoming shift accepted custody of open issues.",
    createdAt: timestamp,
  };

  // IMPORTANT: Acknowledging a handover NEVER automatically resolves or closes issues.
  return {
    ...data,
    handovers: data.handovers.map((h) =>
      h.id === handoverId
        ? {
            ...h,
            status: "Acknowledged",
            acknowledgedById: incomingSupervisor.id,
            acknowledgedAt: timestamp,
            acknowledgmentNote: acknowledgmentNote?.trim() || undefined,
          }
        : h,
    ),
    activities: [activity, ...data.activities],
  };
}
