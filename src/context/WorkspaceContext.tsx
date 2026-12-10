"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  acknowledgeShiftHandover,
  addIssueComment,
  createIssue,
  createShiftHandover,
  transitionIssueStatus,
  updateIssueAssignment,
  updateIssueDueDate,
  updateIssuePriority,
} from "@/lib/domain-service";
import { defaultRepository } from "@/lib/repository";
import {
  CreateHandoverInput,
  CreateIssueInput,
  Issue,
  IssuePriority,
  IssueStatus,
  ShiftHandover,
  WorkspaceData,
} from "@/types/domain";

interface ToastMessage {
  id: number;
  type: "success" | "error";
  text: string;
}

interface WorkspaceContextValue {
  data: WorkspaceData | null;
  isLoading: boolean;
  error: string | null;
  toast: ToastMessage | null;
  clearToast: () => void;
  setActiveUser: (userId: string) => Promise<void>;
  submitIssue: (input: CreateIssueInput) => Promise<Issue>;
  assignIssue: (issueId: string, assignedToId: string) => Promise<void>;
  changePriority: (issueId: string, priority: IssuePriority) => Promise<void>;
  changeDueDate: (issueId: string, dueDate: string) => Promise<void>;
  changeStatus: (
    issueId: string,
    nextStatus: IssueStatus,
    note?: string,
  ) => Promise<void>;
  postComment: (issueId: string, body: string) => Promise<void>;
  submitHandover: (input: CreateHandoverInput) => Promise<ShiftHandover>;
  acknowledgeHandover: (
    handoverId: string,
    incomingSupervisorId: string,
    note?: string,
  ) => Promise<void>;
  resetDemoWorkspace: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(
  undefined,
);

export function WorkspaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [data, setData] = useState<WorkspaceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    let active = true;
    defaultRepository
      .load()
      .then((loaded) => {
        if (!active) return;
        setData(loaded);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load demonstration workspace.",
        );
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback(
    async (next: WorkspaceData, successMessage?: string) => {
      setData(next);
      try {
        await defaultRepository.save(next);
        if (successMessage) {
          showToast("success", successMessage);
        }
      } catch (err) {
        showToast(
          "error",
          err instanceof Error ? err.message : "Failed to save changes locally.",
        );
      }
    },
    [showToast],
  );

  const setActiveUser = useCallback(
    async (userId: string) => {
      if (!data) return;
      await persist({ ...data, activeUserId: userId });
    },
    [data, persist],
  );

  const submitIssue = useCallback(
    async (input: CreateIssueInput): Promise<Issue> => {
      if (!data) throw new Error("Workspace is not loaded yet.");
      const result = createIssue(data, input);
      await persist(result.data, `Issue ${result.issue.code} reported.`);
      return result.issue;
    },
    [data, persist],
  );

  const assignIssue = useCallback(
    async (issueId: string, assignedToId: string) => {
      if (!data) return;
      const next = updateIssueAssignment(
        data,
        issueId,
        assignedToId,
        data.activeUserId,
      );
      await persist(next, "Issue owner updated.");
    },
    [data, persist],
  );

  const changePriority = useCallback(
    async (issueId: string, priority: IssuePriority) => {
      if (!data) return;
      const next = updateIssuePriority(
        data,
        issueId,
        priority,
        data.activeUserId,
      );
      await persist(next, `Priority updated to ${priority}.`);
    },
    [data, persist],
  );

  const changeDueDate = useCallback(
    async (issueId: string, dueDate: string) => {
      if (!data) return;
      const next = updateIssueDueDate(
        data,
        issueId,
        dueDate,
        data.activeUserId,
      );
      await persist(next, "Due date updated.");
    },
    [data, persist],
  );

  const changeStatus = useCallback(
    async (issueId: string, nextStatus: IssueStatus, note?: string) => {
      if (!data) return;
      const next = transitionIssueStatus(
        data,
        issueId,
        nextStatus,
        data.activeUserId,
        note,
      );
      await persist(next, `Status updated to ${nextStatus}.`);
    },
    [data, persist],
  );

  const postComment = useCallback(
    async (issueId: string, body: string) => {
      if (!data) return;
      const next = addIssueComment(data, issueId, data.activeUserId, body);
      await persist(next, "Comment added.");
    },
    [data, persist],
  );

  const submitHandover = useCallback(
    async (input: CreateHandoverInput): Promise<ShiftHandover> => {
      if (!data) throw new Error("Workspace is not loaded yet.");
      const result = createShiftHandover(data, input);
      await persist(
        result.data,
        `Shift handover ${result.handover.code} created.`,
      );
      return result.handover;
    },
    [data, persist],
  );

  const acknowledgeHandover = useCallback(
    async (handoverId: string, incomingSupervisorId: string, note?: string) => {
      if (!data) return;
      const next = acknowledgeShiftHandover(
        data,
        handoverId,
        incomingSupervisorId,
        note,
      );
      await persist(
        next,
        "Shift handover acknowledged. Open issues remain active until resolved.",
      );
    },
    [data, persist],
  );

  const resetDemoWorkspace = useCallback(async () => {
    const fresh = await defaultRepository.reset();
    setData(fresh);
    showToast("success", "Demonstration workspace reset to initial factory data.");
  }, [showToast]);

  return (
    <WorkspaceContext.Provider
      value={{
        data,
        isLoading,
        error,
        toast,
        clearToast,
        setActiveUser,
        submitIssue,
        assignIssue,
        changePriority,
        changeDueDate,
        changeStatus,
        postComment,
        submitHandover,
        acknowledgeHandover,
        resetDemoWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider.");
  }
  return ctx;
}
