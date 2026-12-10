# Customer Validation Scorecard & Gate: ShiftBridge (Milestone 0.5)

**Document Status:** Empty Evaluation Framework (No Interviews Conducted Yet)  
**Last Updated:** 2026-12-10

> **Integrity Rule:** Do not fabricate scores, interview counts, or customer feedback. Populate this scorecard only from completed, anonymized [Customer Interview Templates](CUSTOMER_INTERVIEW_TEMPLATE.md).

---

## 1. Evidence vs. Opinion Standard

When scoring any dimension below, separate:
- **Observed Evidence (High Weight):** Concrete past incidents (with dates/impact), actual workarounds shown, measured downtime/rework, duplicate data entry, and past/current software spend.
- **Participant Opinion (Low Weight):** Hypothetical enthusiasm (*"We'd definitely use that"*), generic complaints without examples, or unverified guesses about what other teams would do.

---

## 2. Ten-Dimension Validation Rubric (Per Organization)

Score each independent organization on a **0–3 scale** per dimension based primarily on **Observed Evidence**:
- **0 = No Evidence / Contradicts Hypothesis**
- **1 = Weak / Opinion Only** (mentions frustration, no concrete recent incident or impact)
- **2 = Moderate Observed Evidence** (clear recent incident or workaround limitation, moderate impact)
- **3 = Strong Observed Evidence** (frequent, high-impact incidents, clear cost/time lost, active search or budget)

| # | Dimension | What Constitutes Strong Observed Evidence (Score 3) |
| :--- | :--- | :--- |
| **1** | **Problem Frequency** | Missed issues or handover drops happen weekly/daily across shifts. |
| **2** | **Problem Severity** | Causes measurable production stops, scrap, missed shipments, or safety risks. |
| **3** | **Existing Workaround Limitations** | WhatsApp/paper/Excel visibly fails (buried messages, lost logs, duplicate entry). |
| **4** | **Time or Money Lost** | Quantifiable downtime, rework cost, or hours/week spent chasing statuses. |
| **5** | **Accountability Failures** | Repeated disputes over ownership; no reliable way to verify closure or overdue work. |
| **6** | **Cross-Shift Communication Failures** | Incoming shifts repeatedly lose startup time or repeat troubleshooting due to missing context. |
| **7** | **Existing Software Overlap** | Low overlap (no CMMS/handover tool fits) OR current tool fails on cross-shift continuity. *(Score 0–1 if existing CMMS already solves it well.)* |
| **8** | **Employee Adoption Barriers** | Frontline has devices/access and low friction; minimal literacy/connectivity blockers. *(Score low if no devices, no Wi-Fi, or strong union/cultural resistance.)* |
| **9** | **Decision-Maker Interest** | Owner/Operations Manager actively wants to solve this now (not just polite curiosity). |
| **10** | **Willingness & Ability to Pay** | Has paid for operational software before or states a realistic, viable budget threshold. |

---

## 3. Organization Evidence Tracker *(Unpopulated)*

*Rule: Multiple interviews within the same company roll up into **one** organization row.*

| Org ID | Org Type & Size | Roles Interviewed | 1. Freq | 2. Sev | 3. Workaround | 4. Cost/Time | 5. Acct | 6. Cross-Shift | 7. Overlap | 8. Adoption | 9. DM Interest | 10. Pay | Total (/30) | Evidence vs. Opinion Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| *ORG-01* | *Pending* | *Pending* | — | — | — | — | — | — | — | — | — | — | — | *Awaiting interview* |

---

## 4. Validation Gate Criteria (Go / Pivot / Stop Decision)

### Minimum Sample Requirement
- **Minimum 6–8 independent organizations** interviewed (ideally **10–15 total interviews** across frontline, supervisor, maintenance, and owner/manager roles).
- Multiple interviews at the same company count as **one independent organization** to prevent single-company bias.

### Decision Matrix

| Decision | Explicit Criteria |
| :--- | :--- |
| **1. Continue with Current Direction** | ≥ 5 of 8 independent organizations score **≥ 20/30** with strong *observed evidence* on Frequency, Severity, Cross-Shift/Accountability failures, and Willingness to Pay, AND no fatal frontline adoption blocker. |
| **2. Narrow Target Customer** | Strong evidence appears only in a specific sub-segment (e.g., 3-shift discrete manufacturers with 50–200 staff, or warehouses rather than job shops), while other segments score poorly. Focus Milestone 1 solely on the validated niche. |
| **3. Change the Initial Problem** | Customers confirm operational pain, but it is **not** shift handover (e.g., the real bottleneck is preventive maintenance, quality CAPA, or supplier/customer issue tracking). Pivot problem statement before designing UX. |
| **4. Reconsider the MVP** | Core problem is validated, but key MVP assumptions fail (e.g., shop floors have no Wi-Fi so offline-first is mandatory in MVP; or operators have no phones so kiosk/shared-tablet mode is required; or WhatsApp integration is non-negotiable). |
| **5. Stop Pursuing the Hypothesis** | Across ≥ 6–8 independent organizations, teams either experience low frequency/severity, are already well-served by existing CMMS/WhatsApp workflows, or show zero willingness to pay or adopt a new tool. |
