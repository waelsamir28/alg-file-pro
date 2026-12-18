import React, { useRef, useState } from "react";
import {
  Archive,
  FolderInput,
  Layers,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { DropShelfItem } from "../types/algFilePro";
import { formatBytes } from "../data/mockWorkspace";

interface FloatingDropShelfProps {
  open: boolean;
  items: DropShelfItem[];
  onClose: () => void;
  onAddItems: (items: DropShelfItem[]) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onMoveAll: (destinationDir: string) => void;
  onCompressZip: (zipName: string, destinationDir: string) => void;
}

export const FloatingDropShelf: React.FC<FloatingDropShelfProps> = ({
  open,
  items,
  onClose,
  onAddItems,
  onRemoveItem,
  onClearAll,
  onMoveAll,
  onCompressZip,
}) => {
  const [targetDir, setTargetDir] = useState("D:\\ALG_Collected_Batch");
  const [zipName, setZipName] = useState("ALG_Package_2026.zip");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const totalSize = items.reduce((sum, i) => sum + i.sizeBytes, 0);

  const handleFileList = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const mapped: DropShelfItem[] = Array.from(files).map((file, idx) => {
      const ext = file.name.includes(".")
        ? file.name.split(".").pop()!.toLowerCase()
        : "file";
      return {
        id: `drop-${Date.now()}-${idx}`,
        fileName: file.name,
        sourcePath: `C:\\Users\\Wael\\Selected\\${file.name}`,
        sizeBytes: file.size || 245_000,
        extension: ext,
      };
    });
    onAddItems(mapped);
  };

  return (
    <div className="fixed bottom-14 left-5 z-50 w-[400px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-2xl shadow-slate-900/20 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 bg-gradient-to-l from-blue-600 to-indigo-700 px-4 py-3 text-white dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <Layers className="h-4 w-4 text-cyan-300" />
          <div>
            <h4 className="text-sm font-bold leading-tight">صندوق التجميع المؤقت</h4>
            <p className="text-[11px] text-blue-100">
              استدعاء سريع بالاختصار{" "}
              <kbd className="rounded bg-white/20 px-1.5 py-0.5 font-mono-tech text-[10px]">
                Ctrl + Space
              </kbd>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-white/80 transition hover:bg-white/20 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Drop Zone */}
      <div className="p-3.5">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFileList(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-3 text-center transition ${
            isDragging
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40"
              : "border-slate-300 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/40"
          }`}
        >
          <UploadCloud className="mb-1 h-6 w-6 text-blue-600 dark:text-blue-400" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            أسقط الملفات هنا من أي مجلد لتجميعها مؤقتاً
          </p>
          <div className="mt-2 flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => handleFileList(e.target.files)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700"
            >
              <Plus className="h-3.5 w-3.5 text-blue-600" />
              اختيار ملفات من الجهاز
            </button>
          </div>
        </div>

        {/* Collected list */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            العناصر المجمّعة:{" "}
            <strong className="text-slate-800 dark:text-slate-100 tabular-nums">
              {items.length}
            </strong>{" "}
            ({formatBytes(totalSize)})
          </span>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400"
            >
              تفريغ الصندوق
            </button>
          )}
        </div>

        <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto pl-1">
          {items.length === 0 ? (
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/50 py-5 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900/40">
              لا توجد ملفات في الصندوق حالياً. أضف ملفات من التبويبات أو بالسحب والإفلات.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-800/70"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold text-slate-800 dark:text-slate-100">
                    {item.fileName}
                  </div>
                  <div className="truncate font-mono-tech text-[10px] text-slate-400">
                    {item.sourcePath}
                  </div>
                </div>
                <span className="shrink-0 text-[10px] text-slate-500 tabular-nums">
                  {formatBytes(item.sizeBytes)}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Actions */}
        <div className="mt-3 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              المجلد الوجهة
            </label>
            <input
              type="text"
              value={targetDir}
              onChange={(e) => setTargetDir(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono-tech text-[11px] text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => onMoveAll(targetDir)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <FolderInput className="h-3.5 w-3.5" />
              نقل الكل دفعة واحدة
            </button>
            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => onCompressZip(zipName, targetDir)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Archive className="h-3.5 w-3.5" />
              ضغط في ملف ZIP
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>اسم الأرشيف:</span>
            <input
              type="text"
              value={zipName}
              onChange={(e) => setZipName(e.target.value)}
              className="flex-1 rounded border border-slate-200 bg-transparent px-2 py-0.5 font-mono-tech text-[11px] dark:border-slate-700"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
