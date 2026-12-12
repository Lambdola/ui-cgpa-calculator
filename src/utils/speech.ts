import type { Course } from "../types";

/**
 * Subject prefixes that are genuine words/short forms and are spoken as
 * written ("MAT" as "mat"). Any other alphabetic prefix is spelled out
 * letter by letter, because speech engines otherwise try to pronounce it
 * as a word and mangle it ("GES" not as "jess", "PHY" not as "fee").
 */
const PRONOUNCED_AS_WORD = new Set([
  "ANT",
  "BIO",
  "ECO",
  "ENG",
  "GEO",
  "HIS",
  "LIT",
  "MAT",
  "ZOO",
]);

/** Spaces out every run of digits so each one is spoken individually
 * ("102" -> "1 0 2"). */
function spaceOutNumbers(text: string): string {
  return text.replace(/\d+/g, (digits) => digits.split("").join(" "));
}

/**
 * Formats a course code for speaking: known word-like prefixes are kept
 * as-is ("MAT351" -> "MAT 3 5 1"), all other alphabetic prefixes are
 * spaced out so they are spelled ("GES101" -> "G E S 1 0 1",
 * "PHY101" -> "P H Y 1 0 1"). Digits are always spoken individually.
 */
export function formatCourseCodeForSpeech(code: string): string {
  const trimmed = code.trim().toUpperCase();
  const match = /^([A-Z]+)(.*)$/.exec(trimmed);
  if (!match) return spaceOutNumbers(trimmed);
  const [, letters, rest] = match;
  const spokenRest = rest ? ` ${spaceOutNumbers(rest)}` : "";
  if (letters.length === 1 || PRONOUNCED_AS_WORD.has(letters)) {
    return `${letters}${spokenRest}`;
  }
  const spelled = letters.split("").join(" ");
  return `${spelled}${spokenRest}`;
}

/**
 * Builds the text read aloud when a user wants to verify their inputs by
 * listening. Each course is spoken as its course code when one was entered
 * ("MAT351, units 4, score 67"), otherwise by its position ("course 1,
 * units 4, score 67"). Blank units/scores are announced as not entered so
 * they are not silently skipped during verification.
 */
export function buildInputReadback(courses: Course[]): string {
  if (courses.length === 0) {
    return "No courses entered yet.";
  }

  const parts = courses.map((course, index) => {
    const code = String(course.code ?? "").trim();
    const heading = code
      ? formatCourseCodeForSpeech(code)
      : `course ${index + 1}`;
    const unit = String(course.unit ?? "").trim();
    const units = unit ? `units ${unit}` : "units not entered";
    const grade = String(course.grade ?? "").trim();
    const score = grade ? `score ${grade}` : "score not entered";
    return `${heading}, ${units}, ${score}`;
  });

  return parts.join("; ");
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Speaks `text` aloud, cancelling anything already being spoken. */
export function speak(text: string, onEnd?: () => void): void {
  if (!isSpeechSupported()) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = window.navigator.language || "en-US";
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}
