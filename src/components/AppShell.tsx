"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  ClipboardList,
  Info,
  LayoutDashboard,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/issues", label: "Issues", icon: ClipboardList },
  { href: "/handover", label: "Shift Handover", icon: ArrowRightLeft },
  { href: "/teams", label: "Teams", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data, isLoading, error, toast, clearToast, setActiveUser } =
    useWorkspace();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activeUser = data?.employees.find((e) => e.id === data.activeUserId);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#202735] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between border-b border-[#E1E4EA] bg-[#FFFFFF] px-4 py-3 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#244BD7] text-white font-bold text-sm">
            SB
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-[#202735]">
              ShiftBridge
            </div>
            <div className="text-[11px] font-medium text-[#7656D6]">
              Local Demo Mode
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
          className="rounded-lg border border-[#CED4DF] bg-[#FFFFFF] p-2 text-[#202735] hover:bg-[#F0F2F6]"
        >
          {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? "fixed inset-y-0 left-0 z-40 flex" : "hidden"
        } lg:sticky lg:top-0 lg:flex lg:h-screen w-68 shrink-0 flex-col border-r border-[#E1E4EA] bg-[#FFFFFF]`}
      >
        <div className="px-5 py-5 border-b border-[#E1E4EA]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#244BD7] text-white font-bold text-sm shadow-xs">
              SB
            </div>
            <div>
              <div className="text-base font-semibold tracking-tight text-[#202735]">
                ShiftBridge
              </div>
              <div className="text-xs text-[#687284]">
                Operational Continuity
              </div>
            </div>
          </div>
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[#D9CEFF] bg-[#F1EDFF] px-2.5 py-1 text-[11px] font-medium text-[#6042BC]">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#7656D6]" />
            Local Demo Workspace
          </div>
        </div>

        <nav aria-label="Primary Navigation" className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#EAF0FF] text-[#244BD7] border border-[#C7D6FF]"
                    : "text-[#687284] hover:bg-[#F0F2F6] hover:text-[#202735] border border-transparent"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? "text-[#244BD7]" : "text-[#9199A7]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Demo Identity Switcher */}
        <div className="border-t border-[#E1E4EA] p-4 bg-[#F0F2F6]">
          <label
            htmlFor="demo-actor-select"
            className="block text-[11px] font-medium uppercase tracking-wider text-[#687284] mb-1.5"
          >
            Acting Demo User
          </label>
          {data ? (
            <>
              <select
                id="demo-actor-select"
                value={data.activeUserId}
                onChange={(e) => setActiveUser(e.target.value)}
                className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#202735] focus:border-[#244BD7] focus:outline-none"
              >
                {data.employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} — {emp.roleTitle}
                  </option>
                ))}
              </select>
              {activeUser && (
                <div className="mt-2 text-[11px] text-[#687284]">
                  {activeUser.shift} · {activeUser.badgeCode}
                </div>
              )}
            </>
          ) : (
            <div className="text-xs text-[#9199A7]">Loading workspace...</div>
          )}
        </div>
      </aside>

      {/* Mobile backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#202735]/35 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Demo Notice Bar */}
        <div className="border-b border-[#E1E4EA] bg-[#FFFFFF] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#687284]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#244BD7]" />
            <span className="font-medium text-[#202735]">
              {data?.organizationName ?? "ShiftBridge Demo Plant"}
            </span>
            <span className="hidden sm:inline text-[#CED4DF]">|</span>
            <span className="hidden sm:inline text-[#687284]">
              Demonstration environment using local browser storage (not production multi-tenant auth).
            </span>
          </div>
          {activeUser && (
            <div className="text-[#687284]">
              Signed in as{" "}
              <span className="text-[#202735] font-medium">
                {activeUser.name}
              </span>
            </div>
          )}
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {isLoading ? (
            <div className="rounded-xl border border-[#E1E4EA] bg-[#FFFFFF] p-8 text-center text-sm text-[#687284]">
              Loading ShiftBridge demonstration workspace...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-[#F5BABA] bg-[#FDECEC] p-6 text-sm text-[#CE4444] flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#CE4444]" />
              <div>{error}</div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm shadow-lg ${
            toast.type === "success"
              ? "border-[#B8DEC9] bg-[#E9F5EF] text-[#25835B]"
              : "border-[#F5BABA] bg-[#FDECEC] text-[#CE4444]"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-[#25835B] shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-[#CE4444] shrink-0" />
          )}
          <span className="font-medium">{toast.text}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Dismiss notification"
            className="ml-2 text-[#687284] hover:text-[#202735]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
