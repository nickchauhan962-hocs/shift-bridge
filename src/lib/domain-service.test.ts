import { describe, expect, it } from "vitest";
import {
  acknowledgeShiftHandover,
  addIssueComment,
  createIssue,
  createShiftHandover,
  filterIssues,
  getDashboardMetrics,
  isIssueOverdue,
  transitionIssueStatus,
  updateIssueAssignment,
  updateIssuePriority,
} from "./domain-service";
import { createInitialSeedData } from "./seed-data";

const FIXED_NOW = new Date("2026-12-10T12:00:00.000Z");

describe("ShiftBridge issue management workflows", () => {
  it("computes dashboard metrics accurately including overdue and pending handovers", () => {
    const seed = createInitialSeedData(FIXED_NOW);
    const metrics = getDashboardMetrics(seed, FIXED_NOW);

    expect(metrics.total).toBe(6);
    expect(metrics.open).toBe(2);
    expect(metrics.inProgress).toBe(1);
    expect(metrics.blocked).toBe(1);
    expect(metrics.resolved).toBe(1);
    expect(metrics.closed).toBe(1);
    expect(metrics.overdue).toBe(2); // iss-1 and iss-3 are due before FIXED_NOW and unresolved
    expect(metrics.pendingHandovers).toBe(1);
  });

  it("creates a new issue, validates required fields, and logs an activity event", () => {
    const seed = createInitialSeedData(FIXED_NOW);

    expect(() =>
      createIssue(
        seed,
        {
          title: "   ",
          description: "Valid description",
          departmentId: "dept-prod",
          location: "Line 1",
          category: "Equipment",
          priority: "High",
          reportedById: "emp-3",
          assignedToId: "emp-4",
          dueDate: "2026-12-11T12:00:00.000Z",
        },
        FIXED_NOW,
      ),
    ).toThrow("Issue title is required.");

    const { data: updated, issue } = createIssue(
      seed,
      {
        title: "Spindle vibration on Lathe 2",
        description: "Abnormal chatter above 1800 RPM during roughing.",
        departmentId: "dept-prod",
        location: "Bay 1 — Lathe 2",
        category: "Equipment",
        priority: "High",
        reportedById: "emp-3",
        assignedToId: "emp-4",
        dueDate: "2026-12-11T12:00:00.000Z",
      },
      FIXED_NOW,
    );

    expect(issue.code).toBe("SB-107");
    expect(issue.status).toBe("Open");
    expect(updated.issues.length).toBe(seed.issues.length + 1);
    expect(updated.activities[0].type).toBe("issue_created");
    expect(updated.activities[0].entityCode).toBe("SB-107");
  });

  it("filters issues by search, status, category, department, priority, and overdue state", () => {
    const seed = createInitialSeedData(FIXED_NOW);

    const bySearch = filterIssues(
      seed.issues,
      {
        search: "coolant",
        status: "All",
        category: "All",
        departmentId: "All",
        priority: "All",
        overdueOnly: false,
      },
      FIXED_NOW,
    );
    expect(bySearch.map((i) => i.code)).toEqual(["SB-101"]);

    const overdueOnly = filterIssues(
      seed.issues,
      {
        search: "",
        status: "All",
        category: "All",
        departmentId: "All",
        priority: "All",
        overdueOnly: true,
      },
      FIXED_NOW,
    );
    expect(overdueOnly.map((i) => i.code)).toEqual(["SB-101", "SB-103"]);
  });

  it("supports assignment, priority updates, comments, and distinct Resolved vs Closed transitions", () => {
    let state = createInitialSeedData(FIXED_NOW);

    state = updateIssueAssignment(state, "iss-3", "emp-5", "emp-1", FIXED_NOW);
    expect(state.issues.find((i) => i.id === "iss-3")?.assignedToId).toBe("emp-5");

    state = updateIssuePriority(state, "iss-3", "Critical", "emp-1", FIXED_NOW);
    expect(state.issues.find((i) => i.id === "iss-3")?.priority).toBe("Critical");

    state = addIssueComment(
      state,
      "iss-3",
      "emp-5",
      "Adjusted tool offset and verified first 5 parts.",
      FIXED_NOW,
    );
    expect(state.comments.some((c) => c.issueId === "iss-3")).toBe(true);

    // Transition to Resolved (sets resolvedAt, leaves closedAt undefined)
    state = transitionIssueStatus(
      state,
      "iss-3",
      "Resolved",
      "emp-5",
      "Offset calibrated",
      FIXED_NOW,
    );
    const resolvedIssue = state.issues.find((i) => i.id === "iss-3")!;
    expect(resolvedIssue.status).toBe("Resolved");
    expect(resolvedIssue.resolvedAt).toBe(FIXED_NOW.toISOString());
    expect(resolvedIssue.closedAt).toBeUndefined();
    expect(isIssueOverdue(resolvedIssue, FIXED_NOW)).toBe(false);

    // Transition to Closed (supervisor verification)
    state = transitionIssueStatus(
      state,
      "iss-3",
      "Closed",
      "emp-6",
      "QA verified next 20 parts in spec",
      FIXED_NOW,
    );
    const closedIssue = state.issues.find((i) => i.id === "iss-3")!;
    expect(closedIssue.status).toBe("Closed");
    expect(closedIssue.closedAt).toBe(FIXED_NOW.toISOString());
    expect(state.activities[0].type).toBe("issue_closed");
  });
});

describe("ShiftBridge shift handover workflows", () => {
  it("creates a shift handover capturing unresolved and blocked issues", () => {
    const seed = createInitialSeedData(FIXED_NOW);

    const { data: next, handover } = createShiftHandover(
      seed,
      {
        departmentId: "dept-maint",
        outgoingShift: "Shift A (Morning)",
        incomingShift: "Shift B (Afternoon)",
        handoverAt: FIXED_NOW.toISOString(),
        outgoingSupervisorId: "emp-4",
        incomingSupervisorId: "emp-6",
        importantNotes: "Seal kit arriving at 14:00 for CNC Cell 4.",
      },
      FIXED_NOW,
    );

    expect(handover.code).toBe("HO-205");
    expect(handover.status).toBe("Pending Acknowledgment");
    expect(handover.unresolvedIssueIds).toContain("iss-1");
    expect(handover.blockedIssueIds).toContain("iss-1");
    expect(next.activities[0].type).toBe("handover_created");
  });

  it("acknowledges a shift handover without marking carried-over issues as resolved", () => {
    const seed = createInitialSeedData(FIXED_NOW);
    const pendingHandover = seed.handovers.find(
      (h) => h.status === "Pending Acknowledgment",
    )!;
    const beforeStatuses = pendingHandover.unresolvedIssueIds.map(
      (id) => seed.issues.find((i) => i.id === id)?.status,
    );

    const next = acknowledgeShiftHandover(
      seed,
      pendingHandover.id,
      "emp-6",
      "Reviewed all 4 open items at shift huddle.",
      FIXED_NOW,
    );

    const updatedHandover = next.handovers.find(
      (h) => h.id === pendingHandover.id,
    )!;
    expect(updatedHandover.status).toBe("Acknowledged");
    expect(updatedHandover.acknowledgedById).toBe("emp-6");
    expect(updatedHandover.acknowledgedAt).toBe(FIXED_NOW.toISOString());
    expect(next.activities[0].type).toBe("handover_acknowledged");

    const afterStatuses = pendingHandover.unresolvedIssueIds.map(
      (id) => next.issues.find((i) => i.id === id)?.status,
    );
    expect(afterStatuses).toEqual(beforeStatuses);
    expect(afterStatuses).not.toContain("Resolved");
    expect(afterStatuses).not.toContain("Closed");
  });
});
