import React, { useState } from "react";
import {
  CopyCheck,
  FileCheck2,
  HardDrive,
  ScanLine,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { DiskDriveInfo, DuplicateGroup } from "../../types/algFilePro";
import { computeSha256Hex, formatBytes } from "../../data/mockWorkspace";

interface DuplicatesDiskTabProps {
  drives: DiskDriveInfo[];
  groups: DuplicateGroup[];
  onToggleFileRecycle: (groupId: string, fileId: string) => void;
  onRecycleSelected: () => void;
  onRescanDuplicates: () => void;
  onAddComputedDuplicateFiles: (
    files: { fileName: string; sizeBytes: number; sha256: string }[]
  ) => void;
}

export const DuplicatesDiskTab: React.FC<DuplicatesDiskTabProps> = ({
  drives,
  groups,
  onToggleFileRecycle,
  onRecycleSelected,
  onRescanDuplicates,
  onAddComputedDuplicateFiles,
}) => {
  const [hashingBusy, setHashingBusy] = useState(false);

  const selectedCount = groups.reduce(
    (sum, g) => sum + g.files.filter((f) => !f.isOriginal && f.selectedForRecycle).length,
    0
  );
  const reclaimableBytes = groups.reduce(
    (sum, g) =>
      sum +
      g.files
        .filter((f) => !f.isOriginal && f.selectedForRecycle)
        .reduce((s, f) => s + f.sizeBytes, 0),
    0
  );

  const handleRealHashInput = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setHashingBusy(true);
    try {
      const results: { fileName: string; sizeBytes: number; sha256: string }[] = [];
      for (const file of Array.from(fileList)) {
        const buffer = await file.arrayBuffer();
        const sha256 = await computeSha256Hex(buffer);
        results.push({ fileName: file.name, sizeBytes: file.size, sha256 });
      }
      onAddComputedDuplicateFiles(results);
    } finally {
      setHashingBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Disk Analyzer Visual Bars */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HardDrive className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              تحليل استهلاك المساحة على أقراص Windows
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            توزيع بصري لنسب المساحة المستخدمة والحرة
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {drives.map((drive) => {
            const usedPct = Math.round((drive.usedGb / drive.totalGb) * 100);
            return (
              <div
                key={drive.letter}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/40"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-white">
                      {drive.letter}\\
                    </span>
                    <span className="mr-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {drive.label}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-700 tabular-nums dark:text-slate-200">
                    {drive.usedGb} GB / {drive.totalGb} GB ({usedPct}%)
                  </div>
                </div>

                {/* Multi-segment bar */}
                <div className="mt-2.5 flex h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  {drive.segments.map((seg, idx) => {
                    const widthPct = (seg.sizeGb / drive.totalGb) * 100;
                    return (
                      <div
                        key={idx}
                        style={{ width: `${widthPct}%`, backgroundColor: seg.color }}
                        title={`${seg.label}: ${seg.sizeGb} GB`}
                        className="h-full transition-all first:rounded-r-full"
                      />
                    );
                  })}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {drive.segments.map((seg, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: seg.color }}
                        />
                        {seg.label} ({seg.sizeGb}G)
                      </span>
                    ))}
                  </div>
                  <span className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                    متاح: {drive.freeGb} GB
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Duplicate Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
            <CopyCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              نتائج فحص التطابق ببصمة SHA-256
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              تم رصد <strong className="tabular-nums">{groups.length} مجموعات</strong> متطابقة
              المحتوى — مساحة قابلة للاسترداد:{" "}
              <strong className="text-emerald-600 tabular-nums dark:text-emerald-400">
                {formatBytes(reclaimableBytes)}
              </strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {hashingBusy ? "جارٍ حساب SHA-256..." : "فحص ملفات محلية حقيقية (SHA-256)"}
            <input
              type="file"
              multiple
              className="hidden"
              onChange={(e) => handleRealHashInput(e.target.files)}
            />
          </label>
          <button
            type="button"
            onClick={onRescanDuplicates}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
          >
            <ScanLine className="h-4 w-4" />
            إعادة الفحص العميق
          </button>
          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={onRecycleSelected}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Trash2 className="h-4 w-4" />
            نقل المحدد لسلة المهملات ({selectedCount})
          </button>
        </div>
      </div>

      {/* Duplicate Groups */}
      <div className="space-y-3">
        {groups.length === 0 ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <FileCheck2 className="mx-auto mb-2 h-8 w-8 text-emerald-600" />
            <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              ممتاز! لا توجد ملفات مكررة متبقية
            </h4>
            <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
              تم نقل جميع النسخ المكررة بأمان إلى سلة مهملات Windows.
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <div
              key={group.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/80"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-violet-100 px-2 py-0.5 font-bold text-violet-700 dark:bg-violet-950/70 dark:text-violet-300">
                    {group.fileType}
                  </span>
                  <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                    الحجم لكل نسخة: {formatBytes(group.sizeBytes)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span>SHA-256:</span>
                  <code className="rounded bg-slate-200/70 px-2 py-0.5 font-mono-tech text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {group.sha256.slice(0, 24)}...
                  </code>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {group.files.map((file) => (
                  <div
                    key={file.id}
                    className={`flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs ${
                      file.isOriginal
                        ? "bg-emerald-50/40 dark:bg-emerald-950/15"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {file.isOriginal ? (
                        <span
                          title="محمية تلقائياً"
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-emerald-600 text-white"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <input
                          type="checkbox"
                          checked={file.selectedForRecycle}
                          onChange={() => onToggleFileRecycle(group.id, file.id)}
                          className="h-4 w-4 shrink-0 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                        />
                      )}

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-bold text-slate-900 dark:text-slate-100">
                            {file.fileName}
                          </span>
                          {file.isOriginal ? (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                              النسخة الأصلية — محفوظة
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                              نسخة مكررة
                            </span>
                          )}
                        </div>
                        <div className="truncate font-mono-tech text-[11px] text-slate-500 dark:text-slate-400">
                          {file.fullPath}
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 tabular-nums">
                      تعديل: {file.modifiedAt}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
