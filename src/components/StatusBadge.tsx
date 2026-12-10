import { HandoverStatus, IssuePriority, IssueStatus } from "@/types/domain";

const STATUS_STYLES: Record<IssueStatus, string> = {
  Open: "bg-[#EAF0FF] text-[#244BD7] border-[#C7D6FF]",
  "In Progress": "bg-[#F1EDFF] text-[#7656D6] border-[#D9CEFF]",
  Blocked: "bg-[#FDECEC] text-[#CE4444] border-[#F5BABA]",
  Resolved: "bg-[#E9F5EF] text-[#25835B] border-[#B8DEC9]",
  Closed: "bg-[#F0F2F6] text-[#687284] border-[#CED4DF]",
};

const PRIORITY_STYLES: Record<IssuePriority, string> = {
  Low: "bg-[#F0F2F6] text-[#687284] border-[#E1E4EA]",
  Medium: "bg-[#EAF0FF] text-[#244BD7] border-[#C7D6FF]",
  High: "bg-[#FEF6E8] text-[#B87A19] border-[#F3D59B]",
  Critical: "bg-[#FDECEC] text-[#CE4444] border-[#F5BABA]",
};

const HANDOVER_STYLES: Record<HandoverStatus, string> = {
  "Pending Acknowledgment": "bg-[#FEF6E8] text-[#B87A19] border-[#F3D59B]",
  Acknowledged: "bg-[#E9F5EF] text-[#25835B] border-[#B8DEC9]",
};

export function StatusBadge({ status }: { status: IssueStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: IssuePriority }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[priority]}`}
    >
      {priority}
    </span>
  );
}

export function OverdueBadge() {
  return (
    <span className="inline-flex items-center rounded-md border border-[#F5BABA] bg-[#FDECEC] px-2 py-0.5 text-xs font-medium text-[#CE4444]">
      Overdue
    </span>
  );
}

export function HandoverStatusBadge({ status }: { status: HandoverStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${HANDOVER_STYLES[status]}`}
    >
      {status}
    </span>
  );
}
