"use client";

import React, { useEffect, useState } from "react";
import { ImagePlus, Trash2, X } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { IssueCategory, IssuePriority } from "@/types/domain";

const CATEGORIES: IssueCategory[] = [
  "Equipment",
  "Production",
  "Maintenance",
  "Quality",
  "Safety",
  "Inventory",
  "Other",
];

const PRIORITIES: IssuePriority[] = ["Low", "Medium", "High", "Critical"];

function defaultDueDateInput(): string {
  const d = new Date(Date.now() + 8 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export function IssueReportModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { data, submitIssue } = useWorkspace();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState<IssueCategory>("Equipment");
  const [priority, setPriority] = useState<IssuePriority>("High");
  const [reportedById, setReportedById] = useState("");
  const [assignedToId, setAssignedToId] = useState("");
  const [dueDate, setDueDate] = useState(defaultDueDateInput());
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>();
  const [imageName, setImageName] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !data) return;
    setDepartmentId((prev) => prev || data.departments[0]?.id || "");
    setReportedById((prev) => prev || data.activeUserId || data.employees[0]?.id || "");
    setAssignedToId((prev) => prev || data.employees[1]?.id || data.employees[0]?.id || "");
    setDueDate(defaultDueDateInput());
    setFormError(null);
  }, [isOpen, data]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !data) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setFormError("Image attachment must be 1.5 MB or smaller for local demo storage.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageDataUrl(reader.result);
        setImageName(file.name);
        setFormError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim() || !description.trim() || !location.trim() || !dueDate) {
      setFormError("Please complete all required fields before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      await submitIssue({
        title,
        description,
        departmentId,
        location,
        category,
        priority,
        reportedById,
        assignedToId,
        dueDate: new Date(dueDate).toISOString(),
        imageDataUrl,
        imageName,
      });
      setTitle("");
      setDescription("");
      setLocation("");
      setImageDataUrl(undefined);
      setImageName(undefined);
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to submit issue.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#202735]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-issue-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#CED4DF] bg-[#FFFFFF] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E1E4EA] px-6 py-4">
          <div>
            <h2
              id="report-issue-title"
              className="text-lg font-semibold text-[#202735]"
            >
              Report Operational Issue
            </h2>
            <p className="text-xs text-[#687284]">
              Capture problem context, assign an owner, and set expected resolution time.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close issue reporting modal"
            className="rounded-lg p-1.5 text-[#687284] hover:bg-[#F0F2F6] hover:text-[#202735]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-[#F5BABA] bg-[#FDECEC] px-3.5 py-2.5 text-sm text-[#CE4444]"
            >
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="issue-title"
              className="block text-xs font-medium text-[#202735] mb-1"
            >
              Issue Title <span className="text-[#CE4444]">*</span>
            </label>
            <input
              id="issue-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Hydraulic pressure drop on Press 3"
              className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#202735] placeholder-[#9199A7] focus:border-[#244BD7] focus:outline-none"
              required
            />
          </div>

          <div>
            <label
              htmlFor="issue-description"
              className="block text-xs font-medium text-[#202735] mb-1"
            >
              Detailed Description <span className="text-[#CE4444]">*</span>
            </label>
            <textarea
              id="issue-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe symptoms, machine behavior, temporary workaround, and safety impact..."
              className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#202735] placeholder-[#9199A7] focus:border-[#244BD7] focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="issue-department"
                className="block text-xs font-medium text-[#202735] mb-1"
              >
                Department
              </label>
              <select
                id="issue-department"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#202735] focus:border-[#244BD7] focus:outline-none"
              >
                {data.departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="issue-location"
                className="block text-xs font-medium text-[#202735] mb-1"
              >
                Location / Work Area <span className="text-[#CE4444]">*</span>
              </label>
              <input
                id="issue-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Bay 2 — CNC Cell 4"
                className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#202735] placeholder-[#9199A7] focus:border-[#244BD7] focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="issue-category"
                className="block text-xs font-medium text-[#202735] mb-1"
              >
                Issue Category
              </label>
              <select
                id="issue-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#202735] focus:border-[#244BD7] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="issue-priority"
                className="block text-xs font-medium text-[#202735] mb-1"
              >
                Priority
              </label>
              <select
                id="issue-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as IssuePriority)}
                className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#202735] focus:border-[#244BD7] focus:outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="issue-reporter"
                className="block text-xs font-medium text-[#202735] mb-1"
              >
                Reported By
              </label>
              <select
                id="issue-reporter"
                value={reportedById}
                onChange={(e) => setReportedById(e.target.value)}
                className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#202735] focus:border-[#244BD7] focus:outline-none"
              >
                {data.employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.roleTitle})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="issue-assignee"
                className="block text-xs font-medium text-[#202735] mb-1"
              >
                Assigned Owner
              </label>
              <select
                id="issue-assignee"
                value={assignedToId}
                onChange={(e) => setAssignedToId(e.target.value)}
                className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#202735] focus:border-[#244BD7] focus:outline-none"
              >
                {data.employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.roleTitle})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="issue-due-date"
              className="block text-xs font-medium text-[#202735] mb-1"
            >
              Due Date & Time <span className="text-[#CE4444]">*</span>
            </label>
            <input
              id="issue-due-date"
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#202735] focus:border-[#244BD7] focus:outline-none"
              required
            />
          </div>

          <div>
            <label
              htmlFor="issue-image"
              className="block text-xs font-medium text-[#202735] mb-1"
            >
              Optional Photo Attachment (max 1.5 MB)
            </label>
            {!imageDataUrl ? (
              <label
                htmlFor="issue-image"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#CED4DF] bg-[#F0F2F6] px-4 py-4 text-xs text-[#687284] hover:border-[#244BD7] hover:text-[#202735]"
              >
                <ImagePlus className="h-4 w-4 text-[#244BD7]" />
                <span>Attach equipment or defect photo (PNG, JPG, WebP)</span>
                <input
                  id="issue-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="flex items-center justify-between rounded-lg border border-[#E1E4EA] bg-[#F0F2F6] p-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageDataUrl}
                    alt="Issue attachment preview"
                    className="h-12 w-12 rounded object-cover border border-[#CED4DF]"
                  />
                  <span className="text-xs text-[#202735] truncate max-w-xs">
                    {imageName ?? "Attached image"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setImageDataUrl(undefined);
                    setImageName(undefined);
                  }}
                  aria-label="Remove attached image"
                  className="rounded p-1.5 text-[#687284] hover:bg-[#FFFFFF] hover:text-[#CE4444]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E1E4EA]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#CED4DF] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#202735] hover:bg-[#F0F2F6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#244BD7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1939AE] disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Issue Report"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
