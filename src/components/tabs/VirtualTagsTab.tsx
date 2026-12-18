import React, { useMemo, useState } from "react";
import { Layers, Plus, Tag } from "lucide-react";
import { DropShelfItem, TaggedFile, VirtualTag } from "../../types/algFilePro";
import { formatBytes } from "../../data/mockWorkspace";

interface VirtualTagsTabProps {
  tags: VirtualTag[];
  files: TaggedFile[];
  onCreateTag: (name: string, color: string) => void;
  onToggleFileTag: (fileId: string, tagId: string) => void;
  onAddTaggedFile: (fileName: string, fullPath: string, tagId: string) => void;
  onSendToDropShelf: (items: DropShelfItem[]) => void;
}

const PRESET_COLORS = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

export const VirtualTagsTab: React.FC<VirtualTagsTabProps> = ({
  tags,
  files,
  onCreateTag,
  onToggleFileTag,
  onAddTaggedFile,
  onSendToDropShelf,
}) => {
  const [activeTagId, setActiveTagId] = useState<string>("all");
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState(PRESET_COLORS[0]);
  const [newFilePath, setNewFilePath] = useState("");

  const filteredFiles = useMemo(() => {
    if (activeTagId === "all") return files;
    return files.filter((f) => f.tagIds.includes(activeTagId));
  }, [files, activeTagId]);

  return (
    <div className="space-y-5">
      {/* Tag Filter Strip & Creator */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              الوسوم الافتراضية الملونة (بدون تغيير المسار الفعلي)
            </h3>
          </div>
          {filteredFiles.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onSendToDropShelf(
                  filteredFiles.map((f) => ({
                    id: `shelf-${f.id}-${Date.now()}`,
                    fileName: f.fileName,
                    sourcePath: f.fullPath,
                    sizeBytes: f.sizeBytes,
                    extension: f.fileName.split(".").pop() || "file",
                  }))
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-700"
            >
              <Layers className="h-3.5 w-3.5" />
              إرسال ملفات الوسم لصندوق التجميع ({filteredFiles.length})
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTagId("all")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              activeTagId === "all"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            كافة الملفات الموسومة ({files.length})
          </button>

          {tags.map((tag) => {
            const count = files.filter((f) => f.tagIds.includes(tag.id)).length;
            const active = activeTagId === tag.id;
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => setActiveTagId(tag.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? "border-transparent text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                }`}
                style={active ? { backgroundColor: tag.color } : undefined}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: active ? "#ffffff" : tag.color }}
                />
                <span>{tag.name}</span>
                <span className="text-[10px] opacity-80 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="اسم وسم جديد (مثال: مشروع العاصمة)"
            className="w-56 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <div className="flex items-center gap-1.5">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewTagColor(c)}
                className={`h-6 w-6 rounded-full border-2 transition ${
                  newTagColor === c
                    ? "scale-110 border-slate-900 dark:border-white"
                    : "border-transparent"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (!newTagName.trim()) return;
              onCreateTag(newTagName.trim(), newTagColor);
              setNewTagName("");
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" />
            إنشاء وسم
          </button>

          <div className="mr-auto flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newFilePath}
              onChange={(e) => setNewFilePath(e.target.value)}
              placeholder="ربط مسار ملف من أي قرص (E:\Docs\Plan.pdf)"
              className="w-64 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono-tech text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="button"
              onClick={() => {
                if (!newFilePath.trim()) return;
                const clean = newFilePath.trim();
                const parts = clean.split(/[\\/]/);
                const name = parts[parts.length - 1] || "File.dat";
                const tagToApply =
                  activeTagId !== "all" ? activeTagId : tags[0]?.id || "tag-urgent";
                onAddTaggedFile(name, clean, tagToApply);
                setNewFilePath("");
              }}
              className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              + ربط ملف بالوسم
            </button>
          </div>
        </div>
      </div>

      {/* Files Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <table className="w-full text-right text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/60 text-slate-500 dark:border-slate-800 dark:bg-slate-950/30">
              <th className="px-4 py-3">الملف</th>
              <th className="px-4 py-3">القرص</th>
              <th className="px-4 py-3">المسار الفعلي (ثابت)</th>
              <th className="px-4 py-3">الوسوم المرتبطة</th>
              <th className="px-4 py-3">الحجم</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredFiles.map((file) => (
              <tr key={file.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                  {file.fileName}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono-tech text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {file.drive}
                  </span>
                </td>
                <td className="max-w-xs truncate px-4 py-3 font-mono-tech text-[11px] text-slate-500">
                  {file.fullPath}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((tag) => {
                      const has = file.tagIds.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => onToggleFileTag(file.id, tag.id)}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                            has
                              ? "text-white"
                              : "border border-slate-200 text-slate-400 opacity-50 hover:opacity-100 dark:border-slate-700"
                          }`}
                          style={has ? { backgroundColor: tag.color } : undefined}
                        >
                          {tag.name}
                        </button>
                      );
                    })}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600 tabular-nums dark:text-slate-300">
                  {formatBytes(file.sizeBytes)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
