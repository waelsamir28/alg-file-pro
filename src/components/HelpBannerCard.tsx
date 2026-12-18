import React from "react";
import { HelpCircle, Lightbulb, X } from "lucide-react";
import { TabHelpMeta } from "../data/tabHelpContent";

interface HelpBannerCardProps {
  meta: TabHelpMeta;
  visible: boolean;
  onClose: () => void;
  onOpen: () => void;
}

export const HelpBannerCard: React.FC<HelpBannerCardProps> = ({
  meta,
  visible,
  onClose,
  onOpen,
}) => {
  if (!visible) {
    return (
      <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <span>تحتاج إلى شرح سريع لخطوات استخدام «{meta.shortTitle}»؟</span>
        </div>
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1 font-semibold text-blue-700 transition hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          إظهار بطاقة الشرح
        </button>
      </div>
    );
  }

  return (
    <div className="mb-5 overflow-hidden rounded-2xl border border-blue-200/90 bg-gradient-to-l from-blue-50/90 via-white to-indigo-50/60 p-4 shadow-sm transition-all dark:border-blue-900/60 dark:from-blue-950/40 dark:via-slate-900/90 dark:to-indigo-950/30">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/30">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              دليل استخدام قسم: {meta.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {meta.summary}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          title="إغلاق بطاقة الشرح"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {meta.steps.map((step, idx) => (
          <div
            key={idx}
            className="flex items-start gap-2.5 rounded-xl border border-blue-100/80 bg-white/85 px-3 py-2.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-200"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-[11px] font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
              {idx + 1}
            </span>
            <span className="leading-relaxed">{step}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2 text-[11px] font-medium text-blue-800 dark:text-blue-300">
        <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-500" />
        <span>معلومة تقنية: {meta.tip}</span>
      </div>
    </div>
  );
};
