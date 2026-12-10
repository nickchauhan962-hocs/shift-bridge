export type IssueStatus =
  | "Open"
  | "In Progress"
  | "Blocked"
  | "Resolved"
  | "Closed";

export type IssueCategory =
  | "Equipment"
  | "Production"
  | "Maintenance"
  | "Quality"
  | "Safety"
  | "Inventory"
  | "Other";

export type IssuePriority = "Low" | "Medium" | "High" | "Critical";

export type ShiftName =
  | "Shift A (Morning)"
  | "Shift B (Afternoon)"
  | "Shift C (Night)";

export type ActivityType =
  | "issue_created"
  | "assignment_changed"
  | "status_updated"
  | "comment_added"
  | "handover_created"
  | "handover_acknowledged"
  | "issue_resolved"
  | "issue_closed";

export interface Department {
  id: string;
  name: string;
  code: string;
  supervisorId: string;
  description: string;
}

export interface Employee {
  id: string;
  name: string;
  roleTitle: string;
  departmentId: string;
  shift: ShiftName;
  isSupervisor: boolean;
  badgeCode: string;
}

export interface Issue {
  id: string;
  code: string;
  title: string;
  description: string;
  departmentId: string;
  location: string;
  category: IssueCategory;
  priority: IssuePriority;
  status: IssueStatus;
  reportedById: string;
  assignedToId: string;
  dueDate: string; // ISO date or datetime string
  imageDataUrl?: string;
  imageName?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
}

export interface IssueComment {
  id: string;
  issueId: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  entityType: "issue" | "handover";
  entityId: string;
  entityCode: string;
  actorId: string;
  actorName: string;
  summary: string;
  details?: string;
  createdAt: string;
}

export type HandoverStatus = "Pending Acknowledgment" | "Acknowledged";

export interface ShiftHandover {
  id: string;
  code: string;
  departmentId: string;
  outgoingShift: ShiftName;
  incomingShift: ShiftName;
  handoverAt: string;
  outgoingSupervisorId: string;
  incomingSupervisorId: string;
  importantNotes: string;
  unresolvedIssueIds: string[];
  blockedIssueIds: string[];
  status: HandoverStatus;
  acknowledgedById?: string;
  acknowledgedAt?: string;
  acknowledgmentNote?: string;
}

export interface WorkspaceData {
  version: number;
  organizationName: string;
  workspaceMode: "local_demo";
  activeUserId: string;
  departments: Department[];
  employees: Employee[];
  issues: Issue[];
  comments: IssueComment[];
  handovers: ShiftHandover[];
  activities: ActivityEvent[];
}

export interface IssueFilters {
  search: string;
  status: IssueStatus | "All";
  category: IssueCategory | "All";
  departmentId: string | "All";
  priority: IssuePriority | "All";
  overdueOnly: boolean;
}

export interface CreateIssueInput {
  title: string;
  description: string;
  departmentId: string;
  location: string;
  category: IssueCategory;
  priority: IssuePriority;
  reportedById: string;
  assignedToId: string;
  dueDate: string;
  imageDataUrl?: string;
  imageName?: string;
}

export interface CreateHandoverInput {
  departmentId: string;
  outgoingShift: ShiftName;
  incomingShift: ShiftName;
  handoverAt: string;
  outgoingSupervisorId: string;
  incomingSupervisorId: string;
  importantNotes: string;
}
