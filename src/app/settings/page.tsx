"use client";

import React, { useState } from "react";
import { Database, Info, RotateCcw } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function SettingsPage() {
  const { data, setActiveUser, resetDemoWorkspace } = useWorkspace();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!data) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#202735]">
          Workspace Settings
        </h1>
        <p className="text-sm text-[#687284] mt-0.5">
          Local demonstration configuration and data management.
        </p>
      </div>

      {/* Environment Warning / Notice */}
      <section className="rounded-xl border border-[#F3D59B] bg-[#FEF6E8] p-5 space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#B87A19]">
          <Info className="h-4 w-4 text-[#D9952B]" />
          Local Demonstration Environment
        </div>
        <p className="text-xs text-[#202735] leading-relaxed">
          This Milestone 1 prototype stores workspace state in your browser&apos;s{" "}
          <code className="rounded bg-[#FFFFFF] px-1.5 py-0.5 text-[#244BD7] border border-[#E1E4EA]">
            localStorage
          </code>{" "}
          through a repository abstraction. It does <strong>not</strong> provide
          server-side authentication, multi-tenant database isolation, or
          encrypted cloud storage. Do not enter real passwords, secrets, or
          confidential company records.
        </p>
      </section>

      {/* Active Demo Identity */}
      <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-5 space-y-3 shadow-2xs">
        <h2 className="text-base font-semibold text-[#202735]">
          Active Demonstration Identity
        </h2>
        <p className="text-xs text-[#687284]">
          Switch between fictional plant roles to test issue reporting,
          reassignment, resolution, and incoming shift handover acknowledgment.
        </p>
        <div>
          <label
            htmlFor="settings-user-select"
            className="block text-xs font-medium text-[#202735] mb-1"
          >
            Current Acting Employee
          </label>
          <select
            id="settings-user-select"
            value={data.activeUserId}
            onChange={(e) => setActiveUser(e.target.value)}
            className="w-full max-w-md rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#202735] focus:border-[#244BD7] focus:outline-none"
          >
            {data.employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name} — {emp.roleTitle} ({emp.shift})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Persistence & Reset */}
      <section className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-5 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[#244BD7]" />
          <h2 className="text-base font-semibold text-[#202735]">
            Local Storage & Demo Reset
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-lg border border-[#E1E4EA] bg-[#F0F2F6] p-3">
            <div className="text-[#687284]">Issues</div>
            <div className="text-lg font-semibold text-[#202735] mt-0.5">
              {data.issues.length}
            </div>
          </div>
          <div className="rounded-lg border border-[#E1E4EA] bg-[#F0F2F6] p-3">
            <div className="text-[#687284]">Handovers</div>
            <div className="text-lg font-semibold text-[#202735] mt-0.5">
              {data.handovers.length}
            </div>
          </div>
          <div className="rounded-lg border border-[#E1E4EA] bg-[#F0F2F6] p-3">
            <div className="text-[#687284]">Comments</div>
            <div className="text-lg font-semibold text-[#202735] mt-0.5">
              {data.comments.length}
            </div>
          </div>
          <div className="rounded-lg border border-[#E1E4EA] bg-[#F0F2F6] p-3">
            <div className="text-[#687284]">Activity Events</div>
            <div className="text-lg font-semibold text-[#202735] mt-0.5">
              {data.activities.length}
            </div>
          </div>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#F5BABA] bg-[#FDECEC] px-4 py-2 text-xs font-medium text-[#CE4444] hover:bg-[#FADADA]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demonstration Data
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#F5BABA] bg-[#FDECEC] p-3 text-xs">
            <span className="text-[#CE4444] font-medium">
              Restore initial factory seed data? Your local test changes will be cleared.
            </span>
            <button
              type="button"
              onClick={async () => {
                await resetDemoWorkspace();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-[#CE4444] px-3 py-1.5 font-semibold text-white hover:bg-[#B33636]"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-1.5 text-[#202735] hover:bg-[#F0F2F6]"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
