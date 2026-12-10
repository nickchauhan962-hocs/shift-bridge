# MVP Scope: ShiftBridge

**Document Status:** Proposed Scope (Pending Milestone 0 Validation)  
**Last Updated:** 2026-12-10

---

## 1. MVP Philosophy

The MVP must be the **smallest useful product** that validates whether an SME team will reliably capture operational issues, assign accountability, and carry unresolved work cleanly across shifts.

**Core MVP Thesis:**  
If a frontline worker can report an issue in under 30 seconds, a supervisor can assign an owner and due time, and the incoming shift can review and acknowledge inherited open issues on one screen, ShiftBridge will prevent critical operational items from getting lost.

---

## 2. Feature Triage: Must-Have vs. Deferred vs. Long-Term

### Must-Have MVP Features (Phase 1)
1. **Organization & Employee Accounts (Multi-Tenant Isolation):**
   - Organization workspace creation, employee invites/accounts, secure authentication, strict tenant data isolation.
2. **Roles & Permissions (Minimal Set):**
   - Essential roles only: `Admin` (org setup), `Manager / Supervisor` (assign, escalate, review dashboards, run handovers), `Member / Operator / Technician` (report issues, update assigned issues, comment).
3. **Departments & Shifts Structure:**
   - Configurable departments (e.g., Production, Maintenance, Quality) and shift definitions (e.g., Shift A, Shift B, Night Shift) so every issue and handover has operational context.
4. **Operational Issue Reporting:**
   - Fast creation form: Title/summary, description, department/location/machine tag, severity/priority, and reporter timestamp.
5. **Image Attachments:**
   - Upload/attach photos directly to an issue (essential for frontline clarity without typing long descriptions).
6. **Issue Assignment:**
   - Assign an accountable owner (specific user or department queue) + ability to reassign if cross-department handoff is needed.
7. **Priority & Due Dates:**
   - Priority levels (e.g., Low, Medium, High, Critical) and expected resolution date/time to make "overdue" objective.
8. **Status Tracking:**
   - Simple, unambiguous lifecycle: `Open` → `In Progress` → `Blocked` → `Resolved` → `Closed` (with optional verification note).
9. **Comments & Activity History:**
   - Chronological comment thread and immutable audit log of status changes, reassignments, priority changes, and handover events.
10. **Shift Handover Summaries:**
    - Dedicated handover view for a shift/department showing: newly reported issues, in-progress/blocked items, overdue items, and resolved items from the outgoing shift.
11. **Acknowledgment of Inherited Issues:**
    - Incoming shift supervisor/lead explicitly acknowledges receipt of carried-over open issues (recording *who* acknowledged and *when*).
12. **Basic Management Dashboard:**
    - Single operational overview: Open issues by department/priority, overdue count, unresolved issues carried across shifts, and basic resolution-time visibility.
13. **Essential Notifications:**
    - In-app and email (or push-ready) notifications for: new issue assigned, issue overdue/escalated, and shift handover awaiting acknowledgment.

---

### Deferred Features (Post-MVP / Milestone 3+)
- **Voice-to-Record & Multilingual Translation:** Valuable for noisy/diverse floors, but adds AI/UX complexity before core workflow is proven.
- **AI Shift Summaries & Trend Analysis:** Requires clean historical data first; premature in MVP.
- **Native Mobile Apps (iOS / Android) & Full Offline Sync:** Start with a fast, mobile-responsive web app; evaluate offline/PWA or native app only after validating shop-floor connectivity needs.
- **Preventive Maintenance (PM) Schedules & Spare Parts Inventory:** Avoid turning ShiftBridge into a full CMMS prematurely.
- **Custom Form/Checklist Builders & SOP Authoring:** Keep reporting friction near zero in MVP.
- **External Integrations (WhatsApp/Slack bots, ERP/MES/SCADA webhooks):** Validate core system adoption before building integration pipelines.
- **Multi-Site / Enterprise Rollups & SSO/SCIM:** Defer until multi-plant customers demand it.

---

### Long-Term Possibilities (Post-PMF)
- AI-assisted recurring root-cause detection and bottleneck forecasting (strictly advisory).
- QR-code asset/station scanning for instant issue pre-fill.
- Configurable SLA escalation rules and automated escalation chains.
- Multi-plant benchmarking and exportable compliance/audit packages.

---

## 3. Proposed MVP User Journeys

### Journey 1: Frontline Issue Capture
1. Operator notices a coolant leak on Line 2.
2. Opens ShiftBridge on mobile/tablet, taps **Report Issue**.
3. Snaps a photo, selects Line 2 / Production, sets priority to High, adds a 1-sentence note, and submits.
4. System logs reporter, shift, timestamp, and notifies the Shift Supervisor.

### Journey 2: Assignment & Cross-Department Tracking
1. Shift Supervisor reviews the new issue, assigns it to Maintenance (or a specific technician), and sets a due time (e.g., within 4 hours).
2. Technician receives notification, views photo and location, updates status to `In Progress`, and posts a progress comment.
3. If waiting on a spare part, Technician sets status to `Blocked` with a blocker reason.

### Journey 3: Shift Handover & Acknowledgment
1. At shift end, outgoing Shift Supervisor opens the **Shift Handover** view.
2. All unresolved (`Open`, `In Progress`, `Blocked`) and `Overdue` issues are automatically listed. Outgoing supervisor adds a brief shift summary note and marks handover ready.
3. Incoming Shift Supervisor opens the handover, reviews inherited issues, and clicks **Acknowledge Handover**.
4. System records timestamp and incoming owner; accountability is formally transferred.

### Journey 4: Verification, Closure & Management Review
1. Technician resolves the leak and marks the issue `Resolved` with a brief resolution note.
2. Supervisor/requester verifies the fix on the line and marks it `Closed`.
3. Operations Manager checks the dashboard to see overdue items, open blockers across departments, and recurring issues on Line 2.

---

## 4. MVP Acceptance Criteria (Definition of Ready for Pilot)

- [ ] An organization can be created with isolated data, departments, shifts, and role-based users.
- [ ] A frontline user can submit an issue with a photo in under 30–45 seconds on a mobile viewport.
- [ ] Every issue supports assignment, priority, due date/time, status transitions, and an immutable activity history.
- [ ] Overdue issues are visually highlighted and trigger a notification.
- [ ] Unresolved issues automatically appear in the Shift Handover summary and record explicit acknowledgment by incoming staff.
- [ ] Management dashboard accurately reflects live open, overdue, blocked, and resolved counts without manual spreadsheet work.
