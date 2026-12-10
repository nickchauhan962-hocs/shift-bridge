# Problem Discovery: ShiftBridge (Milestone 0)

**Document Status:** Preliminary Discovery — Secondary Research + Unvalidated Hypotheses  
**Last Updated:** 2026-12-10

---

## 1. Secondary Research Findings (SME Manufacturing)

Based on published industry analyses of SME manufacturing operations and shift handovers (see [COMPETITOR_RESEARCH.md](COMPETITOR_RESEARCH.md) for sources), the following operational patterns are documented in the market:

- **The "Tribal Knowledge" Trap:** In SMEs without formal Manufacturing Execution Systems (MES), machine quirks, temporary workarounds, and recent adjustments often reside solely with veteran operators. When they are off-shift, incoming teams lack context.
- **Informal & Incomplete Passdowns:** Handovers frequently degrade into brief verbal exchanges (*"Line 2 was acting up, seems okay now"*) or handwritten clipboard notes. Micro-stoppages and intermittent defects are rarely captured.
- **The "Silent Startup" Penalty:** Incoming shifts often spend the first 30–60 minutes troubleshooting, re-verifying settings, or investigating unrecorded alarms due to missing context from the prior shift.
- **Departmental Silos:** Shift handovers often emphasize production output counts while failing to transfer pending maintenance flags, quality holds, or safety tags between Production, Maintenance, and Quality.
- **Fragmented Communication Channels:** Operational updates are split across paper logbooks, whiteboards, WhatsApp/SMS threads, and emails—causing missed alerts, buried messages, and no single source of truth.
- **Language & Literacy Friction:** Diverse shop-floor workforces face barriers with text-heavy or complex software interfaces in noisy, fast-paced environments.
- **Accountability & Blame Gaps:** Without a timestamped, acknowledged handover record, teams cannot trace who reported or accepted a machine state, leading to blame between outgoing and incoming shifts.

---

## 2. Operational Problem Categories

| Category | Description | Primary Failure Mode |
| :--- | :--- | :--- |
| **Equipment & Maintenance Issues** | Breakdowns, abnormal noise/vibration, tooling wear, overdue repairs | Reported verbally or in chat; no owner or SLA; lost between shifts |
| **Shift Handover Continuity** | Open blockers, temporary workarounds, pending setups, safety/LOTO tags | Verbal passdown or unread paper log; incoming shift unaware |
| **Cross-Department Requests** | Production → Maintenance, Production → Quality, Floor → Warehouse | Requests sit in limbo with no clear handoff or status visibility |
| **Recurring Micro-Failures** | Repeated minor jams, calibration drift, recurring defects | Fixed ad-hoc repeatedly; never logged or analyzed as a pattern |
| **Management Blind Spots** | Overdue tasks, chronic bottlenecks, shift-to-shift delay trends | Discovered days later or only during manual review meetings |

---

## 3. Current Workflow Mapping & Failure Points

Typical operational issue lifecycle in an SME without a dedicated continuity system:

```text
[1. Problem Discovered]
        │  (Delay/Loss: Operator ignores minor fault or applies undocumented workaround)
        ▼
[2. Problem Reported]
        │  (Failure: Reported verbally or in busy WhatsApp group; no photo or asset context)
        ▼
[3. Responsible Person Assigned]
        │  (Failure: Broadcast to group; "bystander effect" — nobody owns it; no due time)
        ▼
[4. Work Started]
        │  (Delay: Technician lacks context, parts, or priority clarity; duplicate triage)
        ▼
[5. Progress Updated]
        │  (Failure: Updates stay in technician's head or private text; requester left guessing)
        ▼
[6. Shift Handover]
        │  (CRITICAL FAILURE: Shift ends; outgoing team leaves; incoming team has no
        │   structured list or formal acknowledgment of inherited open issues)
        ▼
[7. Resolution]
        │  (Failure: Temporary patch applied without noting root cause or follow-up needed)
        ▼
[8. Verification]
        │  (Failure: Nobody confirms with production/quality that the issue is truly fixed)
        ▼
[9. Closure]
           (Failure: Issue never formally closed, or closed prematurely; no audit trail)
```

---

## 4. Preliminary User Personas

> **Important:** All personas below are **preliminary hypotheses** synthesized from secondary research. None have been validated through primary customer interviews yet.

### Persona 1: Factory Operator (Frontline Reporter)
- **Daily Responsibilities:** Operates machines/lines, meets shift production targets, performs basic quality checks, flags anomalies.
- **Frustrations:** Reporting an issue takes too long or requires walking to a supervisor's desk; issues reported yesterday are still broken today; gets blamed for scrap caused by an uncommunicated problem from the previous shift.
- **Information Needs:** Simple confirmation that an issue was received, who owns it, and whether a machine is safe/ready to run.
- **Adopt / Reject Triggers:**
  - *Adopt if:* Reporting takes <30 seconds on a shared tablet or phone with a quick photo and minimal typing.
  - *Reject if:* Requires complex forms, rigid desktop logins, or feels like surveillance/extra paperwork.

### Persona 2: Shift Supervisor / Line Lead
- **Daily Responsibilities:** Coordinates shift startup and handovers, allocates operators, resolves immediate bottlenecks, escalates maintenance/quality issues.
- **Frustrations:** Spending the start of every shift chasing down what happened on the previous shift; juggling WhatsApp messages, paper logs, and verbal updates; no clear view of what is overdue.
- **Information Needs:** One-screen view of open issues inherited from the outgoing shift, what is blocked, and what needs escalation.
- **Adopt / Reject Triggers:**
  - *Adopt if:* Cuts handover confusion and eliminates manual status chasing across shifts.
  - *Reject if:* Takes longer than their current 5-minute verbal/clipboard routine without clear payoff.

### Persona 3: Maintenance Technician / Engineer
- **Daily Responsibilities:** Diagnoses and repairs equipment, handles urgent breakdowns alongside preventive maintenance, documents fixes.
- **Frustrations:** Vague tickets (*"Machine 4 broken"* with no photo or symptom); interruptions from multiple supervisors asking for ETAs; losing track of half-finished repairs across shift changes.
- **Information Needs:** Clear problem description, photo/location context, priority, and a place to log progress or hand off unfinished work to the next tech.
- **Adopt / Reject Triggers:**
  - *Adopt if:* Reduces vague callouts and keeps repair notes in one place.
  - *Reject if:* Duplicates their existing CMMS or forces heavy administrative data entry.

### Persona 4: Operations / Plant Manager
- **Daily Responsibilities:** Oversees plant throughput, downtime, quality, cross-department coordination, and continuous improvement.
- **Frustrations:** Lack of visibility into why issues stall between departments; recurring problems that never get root-caused; relying on biased or incomplete manual shift reports.
- **Information Needs:** Real-time visibility into overdue/escalated blockers, handover compliance, resolution times, and recurring issue hotspots.
- **Adopt / Reject Triggers:**
  - *Adopt if:* Surfaces real bottlenecks without requiring managers to micromanage chat groups.
  - *Reject if:* Frontline staff refuse to use it, resulting in empty or unreliable dashboards.

### Persona 5: Business Owner / Managing Director (SME)
- **Daily Responsibilities:** P&L ownership, customer delivery commitments, capital allocation, overall operational risk.
- **Frustrations:** Costly unplanned downtime and missed shipments caused by preventable communication breakdowns; dependence on key individuals ("tribal knowledge"); software tools that cost too much and sit unused.
- **Information Needs:** Confidence that issues are owned, nothing critical is falling through the cracks, and recurring operational losses are decreasing.
- **Adopt / Reject Triggers:**
  - *Adopt if:* Fast time-to-value, predictable SME pricing, and measurable reduction in lost handoffs/downtime.
  - *Reject if:* Long implementation timelines, high per-user fees, or requires dedicated IT staff.

---

## 5. Assumptions Requiring Real-World Validation

1. **Problem Severity & Willingness to Pay:** Do SME manufacturers perceive "lost issues and broken shift handovers" as painful enough to adopt and pay for a dedicated tool, versus sticking with WhatsApp + Excel?
2. **Device & Connectivity Reality:** Do frontline operators use personal phones, shared line tablets, or kiosk terminals? Is shop-floor Wi-Fi reliable, or is offline support mandatory in MVP?
3. **CMMS Overlap:** How many target SMEs already use a CMMS (e.g., MaintainX, UpKeep, Limble) vs. nothing at all? Would ShiftBridge replace spreadsheets/chat or sit alongside a CMMS?
4. **Handover Acknowledgment Friction:** Will incoming shift supervisors actually click "Acknowledge" on inherited issues, or will it become a rubber-stamp habit?
5. **Buyer vs. User Dynamic:** Who holds the budget (Owner / Operations Manager) vs. who determines daily survival (Shift Supervisor / Operators)?

---

## 6. Customer Interview Questions (Discovery Guide)

### For Operations Managers & Business Owners
1. Walk me through what happens when a machine or process issue occurs during the night shift—how do you find out about it, and when?
2. What tools or channels do your teams currently use to communicate operational problems (WhatsApp, paper logs, Excel, CMMS, ERP)?
3. Tell me about the last time an important issue fell through the cracks between shifts or departments. What did that cost in downtime, scrap, or rework?
4. How do you currently know which open issues are overdue or stalled?
5. Have you tried any software tools for this before? If so, why did you keep or abandon them?

### For Shift Supervisors & Maintenance Technicians
6. Walk me through the first 20 minutes of your shift. How do you learn what happened on the previous shift?
7. When an operator reports a problem, what information is usually missing that slows down resolution?
8. How do you hand off an unfinished repair or unresolved quality/production issue to the next shift?
9. What happens when a problem requires both Production and Maintenance (or Quality) to resolve?

### For Frontline Operators
10. When something goes wrong on your line/station, how do you report it today?
11. What makes it annoying or difficult to report issues right now?
12. Do you usually hear back about whether a problem you reported was fixed?
