import { WorkspaceData } from "@/types/domain";
import { createInitialSeedData, DEMO_SCHEMA_VERSION } from "./seed-data";

export const LOCAL_STORAGE_KEY = "shiftbridge.demo.workspace.v1";

/**
 * Repository contract designed so the local demonstration storage
 * can be swapped for a Supabase / PostgreSQL multi-tenant backend later.
 */
export interface ShiftBridgeRepository {
  load(): Promise<WorkspaceData>;
  save(data: WorkspaceData): Promise<void>;
  reset(): Promise<WorkspaceData>;
}

export class LocalDemoRepository implements ShiftBridgeRepository {
  private readonly storageKey: string;

  constructor(storageKey: string = LOCAL_STORAGE_KEY) {
    this.storageKey = storageKey;
  }

  async load(): Promise<WorkspaceData> {
    if (typeof window === "undefined") {
      return createInitialSeedData();
    }

    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) {
        const initial = createInitialSeedData();
        window.localStorage.setItem(this.storageKey, JSON.stringify(initial));
        return initial;
      }

      const parsed = JSON.parse(raw) as Partial<WorkspaceData>;
      if (
        !parsed ||
        parsed.version !== DEMO_SCHEMA_VERSION ||
        !Array.isArray(parsed.issues) ||
        !Array.isArray(parsed.handovers) ||
        !Array.isArray(parsed.employees) ||
        !Array.isArray(parsed.departments)
      ) {
        const fresh = createInitialSeedData();
        window.localStorage.setItem(this.storageKey, JSON.stringify(fresh));
        return fresh;
      }

      return parsed as WorkspaceData;
    } catch {
      return createInitialSeedData();
    }
  }

  async save(data: WorkspaceData): Promise<void> {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  async reset(): Promise<WorkspaceData> {
    const fresh = createInitialSeedData();
    if (typeof window !== "undefined") {
      window.localStorage.setItem(this.storageKey, JSON.stringify(fresh));
    }
    return fresh;
  }
}

export const defaultRepository: ShiftBridgeRepository = new LocalDemoRepository();
