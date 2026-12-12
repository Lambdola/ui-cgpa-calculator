import type { CalculatorBackup, CgpaRecord, Course } from "../types";

export const CGPA_HISTORY_KEY = "CGPA";
export const SCALE_PREFERENCE_KEY = "UI_CGPA_SCALE_PREFERENCE";

const BACKUP_APP_ID = "ui-cgpa-calculator";
export const BACKUP_VERSION = 1;

export function buildBackup(
  history: CgpaRecord[],
  scalePreference: string | null,
  exportedAt: Date = new Date(),
): CalculatorBackup {
  return {
    app: BACKUP_APP_ID,
    version: BACKUP_VERSION,
    exportedAt: exportedAt.toISOString(),
    scalePreference,
    history,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toStringOrEmpty(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

function normalizeCourse(raw: unknown, index: number, recordIndex: number): Course {
  if (!isPlainObject(raw)) {
    throw new Error(
      `Record ${recordIndex + 1}, course ${index + 1} is not a course entry.`,
    );
  }
  const aggregate = isPlainObject(raw.aggregate) ? raw.aggregate : {};
  const id = Number(raw.id);
  return {
    id: Number.isFinite(id) ? id : index,
    code: toStringOrEmpty(raw.code),
    unit: toStringOrEmpty(raw.unit),
    grade: toStringOrEmpty(raw.grade),
    aggregate: {
      value: toStringOrEmpty(aggregate.value),
      color: toStringOrEmpty(aggregate.color),
    },
  };
}

function normalizeRecord(raw: unknown, index: number): CgpaRecord {
  if (!Array.isArray(raw) || raw.length < 3 || raw.length > 6) {
    throw new Error(
      `Record ${index + 1} is malformed and cannot be imported.`,
    );
  }

  const cgpa = raw[0];
  if (
    (typeof cgpa !== "string" && typeof cgpa !== "number") ||
    String(cgpa).trim() === "" ||
    !Number.isFinite(Number(cgpa))
  ) {
    throw new Error(`Record ${index + 1} has no valid GPA value.`);
  }

  if (!Array.isArray(raw[1])) {
    throw new Error(`Record ${index + 1} has no course list.`);
  }
  const courses = raw[1].map((course, i) => normalizeCourse(course, i, index));

  const scale =
    raw[2] === null || raw[2] === undefined || String(raw[2]) === ""
      ? null
      : String(raw[2]);

  // Every imported record needs a session id: the history panel uses it as
  // the React key and for delete/open, so back-fill one when it is missing.
  const sessionId =
    typeof raw[3] === "string" && raw[3].trim() !== ""
      ? raw[3]
      : crypto.randomUUID();

  const record: CgpaRecord = [cgpa, courses, scale, sessionId];

  if (raw[4] !== undefined && raw[4] !== null && String(raw[4]) !== "") {
    record.push(String(raw[4]));
    const semester = Number(raw[5]);
    record.push(Number.isFinite(semester) ? semester : undefined);
  }

  return record;
}

/** Two records describe the same calculation if they share a session id,
 * or if both are saved for the same level + semester. */
function isDuplicate(a: CgpaRecord, b: CgpaRecord): boolean {
  if (a[3] && b[3] && a[3] === b[3]) return true;
  if (
    a[4] !== undefined &&
    a[5] !== undefined &&
    b[4] !== undefined &&
    b[5] !== undefined &&
    String(a[4]) === String(b[4]) &&
    String(a[5]) === String(b[5])
  ) {
    return true;
  }
  return false;
}

export interface MergeResult {
  merged: CgpaRecord[];
  addedCount: number;
  skippedCount: number;
}

export function mergeHistories(
  existing: CgpaRecord[],
  imported: CgpaRecord[],
): MergeResult {
  const merged = [...existing];
  let addedCount = 0;
  let skippedCount = 0;
  for (const record of imported) {
    if (merged.some((kept) => isDuplicate(kept, record))) {
      skippedCount++;
    } else {
      merged.push(record);
      addedCount++;
    }
  }
  return { merged, addedCount, skippedCount };
}

/**
 * Parses and validates backup file contents. Accepts both the versioned
 * envelope written by Export and a bare history array (the raw contents of
 * the "CGPA" localStorage key), and normalizes every record so it is safe
 * to store. Throws an Error with a user-facing message on invalid input;
 * callers must not touch localStorage when it throws.
 */
export function parseBackup(text: string): {
  history: CgpaRecord[];
  scalePreference: string | null;
} {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file is not valid JSON. Please choose a backup file exported from this app.");
  }

  let rawHistory: unknown;
  let scalePreference: string | null = null;

  if (Array.isArray(data)) {
    rawHistory = data;
  } else if (isPlainObject(data)) {
    if (
      "app" in data &&
      data.app !== undefined &&
      data.app !== BACKUP_APP_ID
    ) {
      throw new Error("This file does not look like a UI CGPA Calculator backup.");
    }
    rawHistory = data.history;
    if (
      typeof data.scalePreference === "string" &&
      /^(4|5)$/.test(data.scalePreference.trim())
    ) {
      scalePreference = data.scalePreference.trim();
    }
  } else {
    throw new Error("This file does not look like a UI CGPA Calculator backup.");
  }

  if (!Array.isArray(rawHistory)) {
    throw new Error("This backup file has no saved history to import.");
  }

  const normalized = rawHistory.map((record, i) => normalizeRecord(record, i));

  // Drop duplicates contained within the file itself, keeping the first.
  const history: CgpaRecord[] = [];
  for (const record of normalized) {
    if (!history.some((kept) => isDuplicate(kept, record))) {
      history.push(record);
    }
  }

  return { history, scalePreference };
}

/** Triggers a download of the backup as a dated JSON file. */
export function downloadBackup(backup: CalculatorBackup): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ui-cgpa-calculator-backup-${backup.exportedAt.slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
