import React, { useState } from "react";
import { CheckCircle2, FileText, FolderGit2, FolderTree, Plus } from "lucide-react";
import { ProjectTemplate } from "../../types/algFilePro";

interface ProjectTemplatesTabProps {
  templates: ProjectTemplate[];
  onCreateWorkspace: (template: ProjectTemplate, projectName: string, basePath: string) => void;
  onAddCustomTemplate: (tpl: ProjectTemplate) => void;
}

export const ProjectTemplatesTab: React.FC<ProjectTemplatesTabProps> = ({
  templates,
  onCreateWorkspace,
  onAddCustomTemplate,
}) => {
  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? "");
  const [projectName, setProjectName] = useState("New_Tower_2026");
  const [basePath, setBasePath] = useState("D:\\Projects");
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customFoldersText, setCustomFoldersText] = useState(
    "01_Inputs\n02_Working\n03_Deliverables\n04_Archive"
  );

  const selected = templates.find((t) => t.id === selectedId) ?? templates[0];

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Templates List */}
      <div className="space-y-3 lg:col-span-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderGit2 className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              قوالب هياكل المشاريع الجاهزة
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setCustomOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <Plus className="h-3.5 w-3.5 text-blue-600" />
            قالب مخصص
          </button>
        </div>

        {customOpen && (
          <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-3.5 text-xs dark:border-blue-900/60 dark:bg-blue-950/30">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="اسم القالب الجديد"
              className="mb-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800"
            />
            <textarea
              rows={3}
              value={customFoldersText}
              onChange={(e) => setCustomFoldersText(e.target.value)}
              placeholder="اكتب كل مسار مجلد فرعي في سطر"
              className="w-full rounded-xl border border-slate-200 bg-white p-2 font-mono-tech text-[11px] dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="button"
              onClick={() => {
                if (!customName.trim()) return;
                const folders = customFoldersText
                  .split(/\r?\n/)
                  .map((s) => s.trim())
                  .filter(Boolean);
                const tpl: ProjectTemplate = {
                  id: `tpl-custom-${Date.now()}`,
                  name: customName.trim(),
                  description: "قالب مخصص تم إنشاؤه بواسطة المستخدم.",
                  category: "قالب مخصص",
                  folders,
                  starterFiles: ["README.txt"],
                };
                onAddCustomTemplate(tpl);
                setSelectedId(tpl.id);
                setCustomName("");
                setCustomOpen(false);
              }}
              className="mt-2 rounded-xl bg-blue-600 px-3 py-1.5 font-bold text-white hover:bg-blue-700"
            >
              حفظ القالب
            </button>
          </div>
        )}

        <div className="space-y-2.5">
          {templates.map((tpl) => {
            const active = tpl.id === selected?.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedId(tpl.id)}
                className={`w-full rounded-2xl border p-4 text-right transition ${
                  active
                    ? "border-blue-500 bg-blue-50/70 shadow-sm dark:border-blue-500/70 dark:bg-blue-950/35"
                    : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {tpl.name}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {tpl.category}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {tpl.description}
                </p>
                <div className="mt-2 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                  {tpl.folders.length} مجلدات قياسية • {tpl.starterFiles.length} ملفات تأسيسية
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tree Preview & Generator */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-7">
        <div>
          <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <FolderTree className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              إعداد ومعاينة شجرة المشروع
            </h3>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                اسم المشروع الجديد
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tech text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                المسار الأساسي (Base Path)
              </label>
              <input
                type="text"
                value={basePath}
                onChange={(e) => setBasePath(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tech text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          {selected && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-950 p-4 text-slate-100 dark:border-slate-800">
              <div className="mb-2 font-mono-tech text-xs font-bold text-cyan-400">
                {basePath.replace(/\\+$/, "")}\{projectName || "Project"}\
              </div>
              <div className="space-y-1 font-mono-tech text-[11px] text-slate-300">
                {selected.folders.map((folder, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-slate-500">├──</span>
                    <span className="text-amber-300">📁 {folder}</span>
                  </div>
                ))}
                {selected.starterFiles.map((file, idx) => (
                  <div key={`f-${idx}`} className="flex items-center gap-2">
                    <span className="text-slate-500">
                      {idx === selected.starterFiles.length - 1 ? "└──" : "├──"}
                    </span>
                    <FileText className="h-3 w-3 text-blue-400" />
                    <span className="text-slate-200">{file}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-end">
          <button
            type="button"
            disabled={!selected || !projectName.trim()}
            onClick={() =>
              selected && onCreateWorkspace(selected, projectName.trim(), basePath.trim())
            }
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-blue-600 to-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-600/25 transition hover:brightness-110 disabled:opacity-45"
          >
            <CheckCircle2 className="h-4 w-4" />
            إنشاء هيكل المشروع بنقرة واحدة
          </button>
        </div>
      </div>
    </div>
  );
};
