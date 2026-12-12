import {
  Calculator,
  Download,
  FileClock,
  GraduationCap,
  RefreshCcw,
  Upload,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type Dispatch,
  type SetStateAction,
} from "react";
import roundToTwo from "../utils/roundToTwo";
import {
  buildBackup,
  CGPA_HISTORY_KEY,
  downloadBackup,
  mergeHistories,
  parseBackup,
  SCALE_PREFERENCE_KEY,
} from "../utils/backup";
import type { CgpaRecord, Course } from "../types";

interface PendingImport {
  history: CgpaRecord[];
  scalePreference: string | null;
  addedCount: number;
  skippedCount: number;
}

interface BackupMessage {
  type: "success" | "error";
  text: string;
}

function readStoredHistory(): CgpaRecord[] {
  try {
    const stored = localStorage.getItem(CGPA_HISTORY_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? (parsed as CgpaRecord[]) : [];
  } catch {
    return [];
  }
}

interface ResultsHistoryProps {
  setSideNav: Dispatch<SetStateAction<boolean>>;
  setInputValues: Dispatch<SetStateAction<Course[]>>;
  setScaleModal: Dispatch<SetStateAction<boolean>>;
  setCodeState: Dispatch<SetStateAction<boolean>>;
  scalePref: string | null;
}

function ResultsHistory({
  setSideNav,
  setInputValues,
  setScaleModal,
  setCodeState,
  scalePref,
}: ResultsHistoryProps) {
  const [results, setResults] = useState<CgpaRecord[] | "">("");
  const [levelsGroup, setLevelsGroup] = useState<Record<
    string,
    CgpaRecord[]
  > | null>(null);
  const [scale, setScale] = useState(0);
  const [cgpa, setCGPA] = useState<string | number>(0);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(
    null,
  );
  const [backupMessage, setBackupMessage] = useState<BackupMessage | null>(
    null,
  );
  const importFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (window && window.localStorage) {
      const scalePref = localStorage.getItem("UI_CGPA_SCALE_PREFERENCE");
      const storedHistory = localStorage.getItem("CGPA");
      if (storedHistory) {
        const history: CgpaRecord[] = JSON.parse(storedHistory);
        const groupedByLevels: Record<string, CgpaRecord[]> = {};
        for (const record of history) {
          const level = record[4];
          const semester = record[5];
          if (level && semester) {
            if (!groupedByLevels[level]) {
              groupedByLevels[level] = [];
            }
            groupedByLevels[level].push(record);
            groupedByLevels[level].sort((a, b) => Number(a[5]) - Number(b[5]));
          } else {
            const key = "unsaved";
            if (!groupedByLevels[key]) {
              groupedByLevels[key] = [];
            }
            groupedByLevels[key].push(record);
            // groupedByLevels[key].sort((a,b) => Number(a[5]) - Number(b[5]))
          }
        }

        let noOfLevels = 0;
        let levelGPASum = 0;
        for (const lvl in groupedByLevels) {
          if (Number(lvl)) {
            noOfLevels++;
            const levelResults = groupedByLevels[lvl];
            const levelGPA = roundToTwo(
              levelResults.reduce((sum, result) => sum + Number(result[0]), 0) /
                levelResults.length,
            ).toFixed(2)
            

            levelGPASum += Number(levelGPA);
          }
        }
        

        const gpaSum = roundToTwo(levelGPASum / noOfLevels).toFixed(2)
        setCGPA(gpaSum);
        setResults(history);
        setLevelsGroup(groupedByLevels);
      }
      if (scalePref) {
        setScale(parseInt(scalePref));
        // setScaleModal(false);
      }
    }
  }, [scale]);

  function deleteResult(id: string | undefined) {
    const storedHistory = localStorage.getItem("CGPA");
    if (storedHistory) {
      const history: CgpaRecord[] = JSON.parse(storedHistory);
      const filteredHistory = history.filter((h) => h[3] !== id);
      localStorage.setItem("CGPA", JSON.stringify(filteredHistory));
      setScale(Math.random());
    }
  }

  function handleExport() {
    const history = readStoredHistory();
    const scalePreference = localStorage.getItem(SCALE_PREFERENCE_KEY);
    if (history.length === 0 && !scalePreference) {
      setBackupMessage({
        type: "error",
        text: "Nothing to export yet — calculate and save a result first.",
      });
      return;
    }
    downloadBackup(buildBackup(history, scalePreference));
    setBackupMessage({
      type: "success",
      text: `Exported ${history.length} saved result(s). Keep the file safe and import it on your other device.`,
    });
  }

  async function handleImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Reset so the same file can be selected again later.
    e.target.value = "";
    if (!file) return;
    try {
      const parsed = parseBackup(await file.text());
      if (parsed.history.length === 0 && !parsed.scalePreference) {
        throw new Error("This backup file contains no saved results.");
      }
      const { addedCount, skippedCount } = mergeHistories(
        readStoredHistory(),
        parsed.history,
      );
      setPendingImport({ ...parsed, addedCount, skippedCount });
      setBackupMessage(null);
    } catch (err) {
      setPendingImport(null);
      setBackupMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not read that file. Please try exporting a fresh backup.",
      });
    }
  }

  function applyImport(mode: "merge" | "replace") {
    if (!pendingImport) return;
    const existing = readStoredHistory();
    const finalHistory =
      mode === "merge"
        ? mergeHistories(existing, pendingImport.history).merged
        : pendingImport.history;

    localStorage.setItem(CGPA_HISTORY_KEY, JSON.stringify(finalHistory));
    localStorage.setItem("markedResults", "yes");
    if (
      pendingImport.scalePreference &&
      (mode === "replace" ||
        !localStorage.getItem(SCALE_PREFERENCE_KEY))
    ) {
      localStorage.setItem(
        SCALE_PREFERENCE_KEY,
        pendingImport.scalePreference,
      );
    }
    // Start a fresh in-progress session so the next calculation is not
    // mistaken for an edit of an imported record with the same session id.
    localStorage.setItem(
      "cgpa_calculation_session_id",
      crypto.randomUUID(),
    );

    setPendingImport(null);
    setBackupMessage({
      type: "success",
      text:
        mode === "merge"
          ? `Imported ${pendingImport.addedCount} new result(s); ${pendingImport.skippedCount} duplicate(s) were skipped.`
          : `Replaced this device's history with the ${pendingImport.history.length} result(s) from the file.`,
    });
    // Re-run the load effect (same pattern as deleteResult) to refresh.
    setScale(Math.random());
  }

  return (
    <div
      onClick={() => {
        setSideNav(false);
      }}
      className="fixed font-manrope z-20 w-full h-screen bg-black bg-opacity-70 slide-in-left "
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
        }}
        className="space-y-2 absolute max-w-[70%] xl:w-1/3 xl:max-w-[300px] h-full bg-white overflow-scroll no-scrollbar p-2"
      >
        {/* CGPA Banner */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#193b78] to-[#102f65] px-4 py-3 text-white">
          <div className="relative z-10 flex items-center gap-3">
            <GraduationCap className="h-9 w-9 shrink-0" />

            <div>
              <p className="text-xs md:text-base text-white/80 font-instrument-serif ">
                Your CGPA is
              </p>

              <div className="flex items-center gap-2">
                <span className="text-3xl font-bold leading-none  ">
                  {isNaN(Number(cgpa)) ? "N/A" : cgpa}
                </span>
              </div>
            </div>
          </div>

          {/* Decorative glow */}
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-blue-400/10 blur-xl" />
        </div>

        <div>
          <button
            onClick={() => window.location.reload()}
            className="flex w-full items-start text-left gap-2 bg-slate-700 p-2 rounded-md text-white"
          >
            <div className=" bg-slate-700 rounded-full flex items-center justify-center">
              <Calculator color="#ffffff" size={15} />
            </div>

            <p className="text-xs">Start a new GPA calculation</p>
          </button>
        </div>

        <div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setScaleModal(true);
            }}
            className="flex w-full items-start text-left gap-2 bg-blue-200/20 border p-2 rounded-md"
          >
            <div className=" rounded-full flex items-center justify-center">
              <RefreshCcw size={15} />
            </div>

            <div>
              <p className="text-xs font-semibold">Reset Grade Point Scale</p>
              <p className="text-xs">
                You are currently using {scalePref} pts{" "}
              </p>
            </div>
          </button>
        </div>

        {/* Export / Import backup */}
        <div className="space-y-2 rounded-md border p-2">
          <p className="text-xs font-semibold">Backup &amp; Transfer</p>
          <p className="text-xs text-slate-500">
            Export your saved results to a file, then import that file on
            another device or browser to continue where you left off.
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="flex flex-1 items-center justify-center gap-1 rounded-md bg-slate-700 px-2 py-1.5 text-xs font-semibold text-white hover:bg-slate-600"
            >
             
               <Upload size={14} />
              Export
            </button>
            <button
              onClick={() => importFileRef.current?.click()}
              className="flex flex-1 items-center justify-center gap-1 rounded-md border border-slate-700 px-2 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Download size={14} />
              Import
            </button>
          </div>
          <input
            ref={importFileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={handleImportFile}
          />
          {backupMessage && (
            <p
              role="status"
              className={`text-xs ${
                backupMessage.type === "error"
                  ? "text-red-600"
                  : "text-green-700"
              }`}
            >
              {backupMessage.text}
            </p>
          )}
          {pendingImport && (
            <div className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-2">
              <p className="text-xs">
                This file has{" "}
                <strong>{pendingImport.history.length}</strong> saved
                result(s). Merging adds{" "}
                <strong>{pendingImport.addedCount}</strong> new one(s) and
                skips <strong>{pendingImport.skippedCount}</strong>{" "}
                duplicate(s) already on this device.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => applyImport("merge")}
                  className="flex-1 rounded-md bg-blue-600 px-2 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Merge
                </button>
                <button
                  onClick={() => applyImport("replace")}
                  className="flex-1 rounded-md border border-red-500 px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  Replace all
                </button>
                <button
                  onClick={() => setPendingImport(null)}
                  aria-label="Cancel import"
                  className="rounded-md border px-1.5 text-slate-600 hover:bg-white"
                >
                  <X size={14} />
                </button>
              </div>
              <p className="text-[10px] text-slate-500">
                Replace all deletes the history currently on this device
                before importing.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-0">
          <div className="flex justify-between items-center mb-1">
            <p className="text-sm xl:text-base font-medium object-cover">
              History
            </p>
            {results && (
              <button
                onClick={() => {
                  localStorage.removeItem("CGPA");
                  setResults("");
                }}
                className="text-red-600 text-xs font-bold hover:text-red-700 hover:bg-white py-1 px-2 rounded-md"
              >
                Clear All
              </button>
            )}
          </div>
          <div>
            {levelsGroup &&
              (Object.keys(levelsGroup)?.length ?? 0) > 0 &&
              Object.keys(levelsGroup).map((lvl) => {
                return (
                  <div key={lvl} className="ml-1 mb-2">
                    <p className="font-instrument-serif text-sm font-medium capitalize">
                      {lvl} {Number(lvl) % 100 === 0 && "level"}{" "}
                    </p>
                    <div className="">
                      {levelsGroup[lvl].map((result, idx) => {
                        return (
                          <div key={result[3]}>
                            <p hidden={lvl.toLowerCase() === "unsaved"} className="px-2 leading-0 text-[10px]">
                              {idx === 0 ? "1st" : "2nd"} semester{" "}
                            </p>
                            <div className="p-2 w-full text-left rounded-md flex items-center gap-2 -mt-1">
                              <div className="">
                                <FileClock strokeWidth={2} size={15} />
                              </div>
                              <div className="flex items-center justify-between w-full">
                                <p className="text-sm">
                                  <span className="text-base">
                                    {" "}
                                    {result[0]}
                                  </span>{" "}
                                  /{result[2]}
                                </p>

                                <div className="text-xs tw-all-center gap-1">
                                  <button
                                    hidden={!result[3]}
                                    onClick={() => deleteResult(result[3])}
                                    className="text-red-500 font-medium"
                                  >
                                    Delete <span className="text-black">/</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      setSideNav(false);
                                      setInputValues(result[1]);
                                      // Force "Show Course Code" on when the
                                      // loaded record has any course codes.
                                      setCodeState(
                                        result[1].some((course) =>
                                          String(course.code ?? "").trim(),
                                        ),
                                      );
                                      localStorage.setItem(
                                        "cgpa_calculation_session_id",
                                        String(result[3]),
                                      );
                                    }}
                                    className="text-blue-500 font-medium"
                                  >
                                    Open
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}{" "}
              
          </div>

          {levelsGroup && (Object.keys(levelsGroup)?.length ?? 0) === 0 && (
            <p className="text-slate-400">No History</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResultsHistory;
