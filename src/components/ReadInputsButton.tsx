import { Square, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  buildInputReadback,
  isSpeechSupported,
  speak,
  stopSpeaking,
} from "../utils/speech";
import type { Course } from "../types";

interface ReadInputsButtonProps {
  inputValues: Course[];
  className?: string;
}

/**
 * Lets the user hear everything they have typed so far (course code or
 * "Course N", units, and score for each row), e.g. while comparing against
 * a paper copy of their results. Acts as a stop button while speaking.
 */
function ReadInputsButton({ inputValues, className = "" }: ReadInputsButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const supported = isSpeechSupported();

  // Never leave speech running after leaving the screen.
  useEffect(() => stopSpeaking, []);

  // Stop if every course has been removed while reading.
  useEffect(() => {
    if (inputValues.length === 0 && speaking) {
      stopSpeaking();
      setSpeaking(false);
    }
  }, [inputValues.length, speaking]);

  function handleClick() {
    if (!supported) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speak(buildInputReadback(inputValues), () => setSpeaking(false));
  }

  if (inputValues.length === 0) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!supported}
      aria-pressed={speaking}
      aria-label={
        speaking
          ? "Stop reading my inputs"
          : "Read my inputs aloud so I can verify them"
      }
      className={`flex items-center justify-center gap-2 rounded-xl border-2 border-blue-500 font-bold font-manrope text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {speaking ? (
        <Square size={18} className="shrink-0" />
      ) : (
        <Volume2 size={18} className="shrink-0" />
      )}
      <span className="text-center">
        {!supported
          ? "Read aloud not supported on this device"
          : speaking
            ? "Stop reading"
            : "Read inputs"}
      </span>
    </button>
  );
}

export default ReadInputsButton;
