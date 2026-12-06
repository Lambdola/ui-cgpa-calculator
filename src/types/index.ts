export interface Aggregate {
  value: string;
  color: string;
}

export interface Course {
  id: number;
  code: string;
  unit: string;
  grade: string;
  aggregate: Aggregate;
}

/**
 * A calculation record persisted in localStorage under the "CGPA" key.
 * Records written by older versions of the app may only contain the first
 * three entries; the session id is back-filled on load, and level/semester
 * are only present once the user saves the result as a semester result.
 */
export type CgpaRecord = [
  cgpa: string | number,
  courses: Course[],
  scale: string | null,
  sessionId?: string,
  level?: string,
  semester?: number,
];

export interface CgpaState {
  cgpa: string | number;
  degreeClass: string;
  rank: string;
  state: boolean;
  text: string;
}
