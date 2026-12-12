import { Sparkles, X } from "lucide-react";

interface UpdateBannerProps {
  visible: boolean;
  onDismiss: () => void;
  onOpenHistory: () => void;
}

function UpdateBanner({ visible, onDismiss, onOpenHistory }: UpdateBannerProps) {
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="App update announcement"
      className="fixed inset-x-0 top-10 z-30 bg-gradient-to-r from-[#193b78] to-[#102f65] text-white shadow-md"
    >
      <div className="relative mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-x-3 gap-y-1 px-10 py-2.5 text-center font-manrope">
        <p className="flex items-center gap-1.5 text-sm md:text-base">
          <Sparkles size={16} className="shrink-0" />
          <span>
            <strong>New update:</strong> export/import your saved history
            between devices, and verify your entries with{" "}
            <strong>Read my inputs</strong>.
          </span>
        </p>
        <button
          type="button"
          onClick={onOpenHistory}
          className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#193b78] hover:bg-blue-100 md:text-sm"
        >
          Open history panel
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss update banner"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 hover:bg-white/20"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export default UpdateBanner;
