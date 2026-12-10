# Architecture Decisions: ShiftBridge

**Document Status:** Preliminary Considerations (No Stack Selected Yet)  
**Last Updated:** 2026-12-10

---

## 1. Guiding Technical Philosophy

- **Affordable, maintainable, and security-conscious:** Avoid over-engineering, premature microservices, or expensive infrastructure before product-market fit is validated.
- **Product requirements drive technology:** Final stack selection will happen in **Milestone 2**, after Milestone 0 discovery and Milestone 1 UX/requirements are complete.

---

## 2. Preliminary Architectural Considerations

1. **Multi-Tenant Organization Architecture:**
   - Every organization (tenant) must have strict logical data isolation so no organization can ever view, query, or infer another organization's operational issues, users, or attachments.
   - Support clean organization onboarding, user invitations, and role assignments within each tenant.
2. **Role-Based Access Control (RBAC):**
   - Enforce permissions server-side (not just in the UI) for actions such as creating issues, reassigning across departments, closing/verifying issues, acknowledging shift handovers, and managing org settings.
3. **Audit Trails & Immutability:**
   - Operational accountability requires an append-only activity log for key events (issue creation, assignment changes, status transitions, handover acknowledgments, and closures) with actor ID and UTC timestamps.
4. **File & Image Storage:**
   - Frontline photo attachments must be stored securely in private object storage with tenant-scoped access controls (e.g., signed/authenticated URLs, file size/type validation, and metadata stripping where appropriate).
5. **Reliable Notifications:**
   - Support asynchronous, reliable delivery (in-app + email initially, extensible to push/SMS later) for assignments, overdue escalations, and pending shift handovers, without blocking core request paths.
6. **Responsive Web First, Mobile-Ready API:**
   - Design backend boundaries cleanly so a responsive web client can serve desktops, tablets, and mobile browsers first, while keeping the door open for a future PWA/offline cache or native mobile app.
7. **Practical, Isolated AI Integration (Future):**
   - Any future AI features (voice transcription, translation, shift summaries) should run via modular, optional services with human-in-the-loop review and zero autonomous write authority over safety-critical or operational state.

---

## 3. Security Requirements (Foundational)

- **Tenant Isolation:** Row-level or query-level tenant scoping enforced across all data access and file storage paths.
- **Authentication & Session Security:** Industry-standard passwordless/MFA-ready or strong password auth, secure session handling, and rate limiting.
- **Least Privilege:** Operators should not have administrative or cross-tenant access; audit logs must not be editable or deletable by standard users.
- **Data Privacy:** Encrypt data in transit (TLS) and at rest; ensure clear data retention and export/deletion capabilities for customer organizations.

---

## 4. Technology Decisions Still Pending (Deferred to Milestone 2)

| Decision Area | Options to Evaluate Later | Key Criteria |
| :--- | :--- | :--- |
| **Frontend Framework** | Modern SSR/SPA web framework (responsive-first) | Fast mobile performance, low maintenance, strong form/photo UX |
| **Backend & API Layer** | Monolithic/modular backend vs. BaaS | Cost, server-side RBAC enforcement, background job support |
| **Database** | Managed relational SQL (e.g., PostgreSQL) | Strong relational integrity, multi-tenant isolation, auditability |
| **Object Storage** | Managed cloud object storage (S3-compatible / GCS) | Private bucket security, low cost, reliable mobile uploads |
| **Background Jobs / Cron** | Lightweight queue or scheduled worker | Reliable overdue checks, shift-end reminders, notifications |
| **Hosting & Deployment** | Low-ops PaaS / managed cloud | Affordable baseline cost, simple CI/CD, easy backups |

---

## 5. Dependencies and Risks

- **Connectivity Risk:** If Milestone 0 interviews reveal that target SME shop floors have severe Wi-Fi dead zones, offline-first/PWA caching may become a higher-priority architectural requirement earlier than expected.
- **Over-Engineering Risk:** Prematurely adopting multi-region clusters, event buses, or complex microservices would slow iteration and inflate costs before customer validation.
- **Notification Fatigue Risk:** Poorly tuned alerts could cause supervisors to ignore notifications; notification triggers must be configurable and high-signal.
