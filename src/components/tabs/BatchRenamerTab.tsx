import React, { useMemo, useState } from "react";
import { Calendar, Camera, Check, FileEdit, Hash, RotateCcw } from "lucide-react";
import { BatchRenameConfig, BatchRenameFile } from "../../types/algFilePro";
import { formatBytes } from "../../data/mockWorkspace";

interface BatchRenamerTabProps {
  files: BatchRenameFile[];
  onApplyRename: (
    renamedPairs: { id: string; oldFullName: string; newFullName: string; folderPath: string }[]
  ) => void;
  onAddLocalFiles: (files: FileList) => void;
}

const DEFAULT_CONFIG: BatchRenameConfig = {
  prefix: "Project_Site",
  suffix: "",
  useSequence: true,
  sequenceStart: 1,
  sequencePadding: 3,
  insertTodayDate: false,
  useExifDate: true,
  findText: "",
  replaceText: "",
  separator: "_",
};

export const BatchRenamerTab: React.FC<BatchRenamerTabProps> = ({
  files,
  onApplyRename,
  onAddLocalFiles,
}) => {
  const [config, setConfig] = useState<BatchRenameConfig>(DEFAULT_CONFIG);

  const todayStr = new Date().toISOString().slice(0, 10);

  const previews = useMemo(() => {
    return files.map((file, idx) => {
      let baseName = file.originalName;
      if (config.findText) {
        baseName = baseName.split(config.findText).join(config.replaceText);
      }

      const parts: string[] = [];
      if (config.prefix.trim()) parts.push(config.prefix.trim());

      if (config.useExifDate) {
        parts.push(file.exifCaptureDate || file.modifiedDate);
      } else if (config.insertTodayDate) {
        parts.push(todayStr);
      }

      if (!config.useSequence || !config.prefix.trim()) {
        parts.push(baseName);
      }

      if (config.useSequence) {
        const seqNum = config.sequenceStart + idx;
        parts.push(String(seqNum).padStart(config.sequencePadding, "0"));
      }

      if (config.suffix.trim()) parts.push(config.suffix.trim());

      const sep = config.separator || "_";
      const finalBase = parts.filter(Boolean).join(sep);
      const newFullName = `${finalBase}.${file.extension}`;
      const oldFullName = `${file.originalName}.${file.extension}`;

      return {
        ...file,
        oldFullName,
        newFullName,
        changed: oldFullName !== newFullName,
      };
    });
  }, [files, config, todayStr]);

  const changedCount = previews.filter((p) => p.changed).length;

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Controls Column */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <FileEdit className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              قواعد التسمية الجماعية
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setConfig(DEFAULT_CONFIG)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-600"
          >
            <RotateCcw className="h-3 w-3" />
            إعادة ضبط
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              بادئة (Prefix)
            </label>
            <input
              type="text"
              value={config.prefix}
              onChange={(e) => setConfig({ ...config, prefix: e.target.value })}
              placeholder="مثال: Villa_2026"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tech text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              لاحقة (Suffix)
            </label>
            <input
              type="text"
              value={config.suffix}
              onChange={(e) => setConfig({ ...config, suffix: e.target.value })}
              placeholder="مثال: Final"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tech text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Sequence */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/30">
          <label className="flex cursor-pointer items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
            <span className="flex items-center gap-2">
              <Hash className="h-4 w-4 text-blue-600" />
              ترقيم تسلسلي تلقائي (001, 002...)
            </span>
            <input
              type="checkbox"
              checked={config.useSequence}
              onChange={(e) => setConfig({ ...config, useSequence: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
          </label>
          {config.useSequence && (
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-[11px] text-slate-500">يبدأ من</span>
                <input
                  type="number"
                  min={0}
                  value={config.sequenceStart}
                  onChange={(e) =>
                    setConfig({ ...config, sequenceStart: Number(e.target.value) || 1 })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono-tech text-xs dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-500">عدد الخانات</span>
                <select
                  value={config.sequencePadding}
                  onChange={(e) =>
                    setConfig({ ...config, sequencePadding: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value={2}>2 (01)</option>
                  <option value={3}>3 (001)</option>
                  <option value={4}>4 (0001)</option>
                </select>
              </div>
              <div>
                <span className="text-[11px] text-slate-500">الفاصل</span>
                <input
                  type="text"
                  maxLength={2}
                  value={config.separator}
                  onChange={(e) => setConfig({ ...config, separator: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono-tech text-xs dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>
          )}
        </div>

        {/* Date & EXIF */}
        <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/30">
          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
            <span className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-emerald-600" />
              استخدام تاريخ التقاط الصورة الفعلي (EXIF Date)
            </span>
            <input
              type="checkbox"
              checked={config.useExifDate}
              onChange={(e) =>
                setConfig({
                  ...config,
                  useExifDate: e.target.checked,
                  insertTodayDate: e.target.checked ? false : config.insertTodayDate,
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-emerald-600"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
            <span className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-amber-500" />
              إدراج تاريخ اليوم ({todayStr})
            </span>
            <input
              type="checkbox"
              checked={config.insertTodayDate}
              onChange={(e) =>
                setConfig({
                  ...config,
                  insertTodayDate: e.target.checked,
                  useExifDate: e.target.checked ? false : config.useExifDate,
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
          </label>
        </div>

        {/* Find & Replace */}
        <div className="grid gap-2 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              بحث عن نص في الاسم
            </label>
            <input
              type="text"
              value={config.findText}
              onChange={(e) => setConfig({ ...config, findText: e.target.value })}
              placeholder="مثال: (Copy)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono-tech text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              استبدال بـ
            </label>
            <input
              type="text"
              value={config.replaceText}
              onChange={(e) => setConfig({ ...config, replaceText: e.target.value })}
              placeholder="اتركه فارغاً للحذف"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono-tech text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <label className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            + اختيار ملفات
            <input
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) onAddLocalFiles(e.target.files);
              }}
            />
          </label>
          <button
            type="button"
            disabled={changedCount === 0}
            onClick={() =>
              onApplyRename(
                previews
                  .filter((p) => p.changed)
                  .map((p) => ({
                    id: p.id,
                    oldFullName: p.oldFullName,
                    newFullName: p.newFullName,
                    folderPath: p.folderPath,
                  }))
              )
            }
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-45"
          >
            <Check className="h-4 w-4" />
            تطبيق التسمية على {changedCount} ملف
          </button>
        </div>
      </div>

      {/* Live Preview Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="font-bold text-slate-900 dark:text-white">
            معاينة فورية للأسماء الناتجة ({previews.length} ملف)
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            المسار: <code className="font-mono-tech">D:\Projects\Site_Inspection</code>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/40 text-slate-500 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-400">
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">الاسم الحالي</th>
                <th className="px-3 py-2.5">بيانات EXIF / التعديل</th>
                <th className="px-3 py-2.5">الاسم الجديد المقترح</th>
                <th className="px-3 py-2.5">الحجم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {previews.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2.5 font-mono-tech text-slate-400">{idx + 1}</td>
                  <td className="px-3 py-2.5 font-mono-tech text-slate-600 dark:text-slate-300">
                    {item.oldFullName}
                  </td>
                  <td className="px-3 py-2.5">
                    {item.exifCaptureDate ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        EXIF: {item.exifCaptureDate}
                      </span>
                    ) : (
                      <span className="font-mono-tech text-[10px] text-slate-400">
                        {item.modifiedDate}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 font-mono-tech font-bold text-blue-700 dark:text-blue-300">
                    {item.newFullName}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-500 tabular-nums">
                    {formatBytes(item.sizeBytes)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
