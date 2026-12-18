import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  FolderPlus,
  FolderSearch,
  Play,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import {
  FileCategoryId,
  SortItem,
  TargetFolderConfig,
} from "../../types/algFilePro";
import {
  CATEGORY_DEFINITIONS,
  classifyExtension,
  formatBytes,
} from "../../data/mockWorkspace";

interface SmartSortTabProps {
  folders: TargetFolderConfig[];
  items: SortItem[];
  destinationRoot: string;
  onDestinationRootChange: (path: string) => void;
  onToggleFolder: (id: string) => void;
  onAddCustomFolder: (path: string) => void;
  onRunDryScan: () => void;
  onToggleIncludeItem: (id: string) => void;
  onToggleIncludeAll: (included: boolean) => void;
  onApplySort: () => void;
  onAddSampleLocalFiles: (files: FileList) => void;
}

export const SmartSortTab: React.FC<SmartSortTabProps> = ({
  folders,
  items,
  destinationRoot,
  onDestinationRootChange,
  onToggleFolder,
  onAddCustomFolder,
  onRunDryScan,
  onToggleIncludeItem,
  onToggleIncludeAll,
  onApplySort,
  onAddSampleLocalFiles,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<FileCategoryId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [newFolderPath, setNewFolderPath] = useState("");

  const statsByCategory = useMemo(() => {
    const map: Record<FileCategoryId, { count: number; bytes: number }> = {
      documents: { count: 0, bytes: 0 },
      images: { count: 0, bytes: 0 },
      cad3d: { count: 0, bytes: 0 },
      archives: { count: 0, bytes: 0 },
      media: { count: 0, bytes: 0 },
      other: { count: 0, bytes: 0 },
    };
    items.forEach((item) => {
      map[item.categoryId].count += 1;
      map[item.categoryId].bytes += item.sizeBytes;
    });
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== "all" && item.categoryId !== selectedCategory) return false;
      if (
        searchQuery.trim() &&
        !item.fileName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.currentPath.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [items, selectedCategory, searchQuery]);

  const includedPendingCount = items.filter(
    (i) => i.included && i.status === "pending"
  ).length;
  const totalSelectedBytes = items
    .filter((i) => i.included && i.status === "pending")
    .reduce((acc, i) => acc + i.sizeBytes, 0);

  return (
    <div className="space-y-5">
      {/* Top configuration row */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Source Folders */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderSearch className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                المجلدات المستهدفة للفحص
              </h3>
            </div>
            <label className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
              + إدراج ملفات محلية للمعاينة
              <input
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) onAddSampleLocalFiles(e.target.files);
                }}
              />
            </label>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {folders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => onToggleFolder(folder.id)}
                className={`flex flex-col items-start rounded-xl border p-3 text-right transition ${
                  folder.enabled
                    ? "border-blue-500 bg-blue-50/70 dark:border-blue-500/70 dark:bg-blue-950/35"
                    : "border-slate-200 bg-slate-50/50 opacity-75 hover:opacity-100 dark:border-slate-800 dark:bg-slate-800/40"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {folder.label}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      folder.enabled ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-600"
                    }`}
                  />
                </div>
                <span className="mt-1 w-full truncate font-mono-tech text-[10px] text-slate-500 dark:text-slate-400">
                  {folder.path}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={newFolderPath}
              onChange={(e) => setNewFolderPath(e.target.value)}
              placeholder="أضف مسار مجلد مخصص (مثال: D:\Temp_Drop)"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono-tech text-xs text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => {
                if (newFolderPath.trim()) {
                  onAddCustomFolder(newFolderPath.trim());
                  setNewFolderPath("");
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              إضافة مجلد
            </button>
          </div>
        </div>

        {/* Destination & Dry Run Execution */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              وجهة التنظيم وإطلاق المحاكاة (Dry Run)
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              يُنشئ المحرك مجلدات فرعية مصنفة داخل المسار الجذري التالي بعد موافقتك:
            </p>
            <input
              type="text"
              value={destinationRoot}
              onChange={(e) => onDestinationRootChange(e.target.value)}
              className="mt-2.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tech text-xs text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRunDryScan}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
            >
              <RefreshCw className="h-4 w-4" />
              فحص ومعاينة (Dry Run)
            </button>
            <button
              type="button"
              disabled={includedPendingCount === 0}
              onClick={onApplySort}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-600/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              تطبيق الفرز الفعلي ({includedPendingCount})
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              selectedCategory === "all"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800"
            }`}
          >
            الكل ({items.length})
          </button>
          {(["documents", "images", "cad3d", "archives", "media"] as FileCategoryId[]).map(
            (catId) => {
              const info = CATEGORY_DEFINITIONS[catId];
              const stat = statsByCategory[catId];
              const active = selectedCategory === catId;
              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => setSelectedCategory(catId)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800"
                  }`}
                >
                  <span>{info.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {stat.count}
                  </span>
                </button>
              );
            }
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم الملف أو المسار..."
            className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pr-9 pl-3 text-xs text-slate-800 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Preview Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleIncludeAll(true)}
              className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              تحديد الكل
            </button>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <button
              type="button"
              onClick={() => onToggleIncludeAll(false)}
              className="font-semibold text-slate-600 hover:underline dark:text-slate-400"
            >
              إلغاء التحديد
            </button>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>
              المحدد للنقل:{" "}
              <strong className="tabular-nums">{includedPendingCount} ملف</strong> (
              <span className="tabular-nums">{formatBytes(totalSelectedBytes)}</span>)
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/40 text-slate-500 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-400">
                <th className="w-10 px-3 py-3 text-center">نقل</th>
                <th className="px-3 py-3 font-bold">الملف</th>
                <th className="px-3 py-3 font-bold">التصنيف</th>
                <th className="px-3 py-3 font-bold">المسار الحالي</th>
                <th className="px-3 py-3 font-bold">المسار المقترح</th>
                <th className="px-3 py-3 font-bold">الحجم</th>
                <th className="px-3 py-3 font-bold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredItems.map((item) => {
                const catInfo = CATEGORY_DEFINITIONS[item.categoryId];
                const { folderName } = classifyExtension(item.extension);
                const dynamicProposed = `${destinationRoot.replace(/\\+$/, "")}\\${folderName}\\${item.fileName}`;
                return (
                  <tr
                    key={item.id}
                    className={`transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                      !item.included ? "opacity-55" : ""
                    }`}
                  >
                    <td className="px-3 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={item.included}
                        disabled={item.status === "moved"}
                        onChange={() => onToggleIncludeItem(item.id)}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-bold text-slate-900 dark:text-slate-100">
                        {item.fileName}
                      </div>
                      <span className="font-mono-tech text-[10px] uppercase text-slate-400">
                        .{item.extension}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${catInfo.badgeClass}`}
                      >
                        {item.categoryLabel}
                      </span>
                    </td>
                    <td className="max-w-[220px] truncate px-3 py-2.5 font-mono-tech text-[11px] text-slate-500 dark:text-slate-400">
                      {item.currentPath}
                    </td>
                    <td className="max-w-[240px] truncate px-3 py-2.5 font-mono-tech text-[11px] font-medium text-blue-700 dark:text-blue-300">
                      {dynamicProposed}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-600 tabular-nums dark:text-slate-300">
                      {formatBytes(item.sizeBytes)}
                    </td>
                    <td className="px-3 py-2.5">
                      {item.status === "moved" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          تم النقل
                        </span>
                      ) : item.included ? (
                        <span className="inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                          جاهز للمعاينة
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          مستثنى
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
