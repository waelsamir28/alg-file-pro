import React, { useState } from "react";
import {
  Activity,
  FolderSync,
  Plus,
  Radio,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import {
  AutomationRule,
  RuleActionType,
  RuleConditionType,
  WatchedFolder,
  WatcherLogEntry,
} from "../../types/algFilePro";

interface WatcherRulesTabProps {
  folders: WatchedFolder[];
  rules: AutomationRule[];
  logs: WatcherLogEntry[];
  onToggleFolderWatch: (id: string) => void;
  onAddWatchedFolder: (name: string, path: string) => void;
  onToggleRule: (id: string) => void;
  onDeleteRule: (id: string) => void;
  onAddRule: (rule: Omit<AutomationRule, "id" | "matchCount">) => void;
  onSimulateIncomingFile: (fileName: string) => void;
}

export const WatcherRulesTab: React.FC<WatcherRulesTabProps> = ({
  folders,
  rules,
  logs,
  onToggleFolderWatch,
  onAddWatchedFolder,
  onToggleRule,
  onDeleteRule,
  onAddRule,
  onSimulateIncomingFile,
}) => {
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderPath, setNewFolderPath] = useState("");

  const [ruleName, setRuleName] = useState("");
  const [condType, setCondType] = useState<RuleConditionType>("name_contains");
  const [condVal, setCondVal] = useState("عقد");
  const [actType, setActType] = useState<RuleActionType>("move_to_folder");
  const [actTarget, setActTarget] = useState("D:\\Legal\\Contracts");

  const [simFileName, setSimFileName] = useState("فاتورة_مشتريات_2026.pdf");

  const activeWatchersCount = folders.filter((f) => f.active).length;

  return (
    <div className="space-y-5">
      {/* Watched Folders */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 animate-pulse text-emerald-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              مراقبة المجلدات الحية (FileSystemWatcher)
            </h3>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              {activeWatchersCount} مجلدات نشطة
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={simFileName}
              onChange={(e) => setSimFileName(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono-tech text-[11px] dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="button"
              onClick={() => onSimulateIncomingFile(simFileName)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-700"
            >
              <Zap className="h-3.5 w-3.5" />
              اختبار التقاط ملف فوري
            </button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {folders.map((folder) => (
            <div
              key={folder.id}
              className={`rounded-xl border p-3 transition ${
                folder.active
                  ? "border-emerald-300 bg-emerald-50/40 dark:border-emerald-800/70 dark:bg-emerald-950/20"
                  : "border-slate-200 bg-slate-50/60 opacity-75 dark:border-slate-800 dark:bg-slate-900"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FolderSync
                    className={`h-4 w-4 ${
                      folder.active ? "text-emerald-600" : "text-slate-400"
                    }`}
                  />
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {folder.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFolderWatch(folder.id)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                    folder.active
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {folder.active ? "يعمل" : "متوقف"}
                </button>
              </div>
              <div className="mt-1.5 truncate font-mono-tech text-[10px] text-slate-500">
                {folder.path}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                <span>أحداث منفذة: {folder.eventsHandled}</span>
                <span>{folder.lastActivity}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="اسم المجلد (مثال: مخرجات الطابعة)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:w-52 dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            type="text"
            value={newFolderPath}
            onChange={(e) => setNewFolderPath(e.target.value)}
            placeholder="المسار الكامل (مثال: D:\Shared\Inbox)"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono-tech text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="button"
            onClick={() => {
              if (newFolderName.trim() && newFolderPath.trim()) {
                onAddWatchedFolder(newFolderName.trim(), newFolderPath.trim());
                setNewFolderName("");
                setNewFolderPath("");
              }
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" />
            إضافة للمراقبة
          </button>
        </div>
      </div>

      {/* Rules + Live Log Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Automation Rules Builder */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              قواعد الأتمتة الذكية (بدون برمجة No-Code)
            </h3>
          </div>

          <div className="space-y-2.5">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-950/30"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {rule.name}
                    </span>
                    <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 tabular-nums dark:bg-blue-950/60 dark:text-blue-300">
                      {rule.matchCount} تطابق
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span>
                      الشرط:{" "}
                      <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono-tech dark:bg-slate-800">
                        {rule.conditionType} = {rule.conditionValue}
                      </code>
                    </span>
                    <span>←</span>
                    <span className="truncate font-mono-tech text-blue-700 dark:text-blue-300">
                      {rule.actionTarget}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleRule(rule.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      rule.enabled
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {rule.enabled ? "مفعّلة" : "معطّلة"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRule(rule.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add new rule */}
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-3 dark:border-slate-700 dark:bg-slate-950/20">
            <h4 className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-200">
              إنشاء قاعدة أتمتة جديدة
            </h4>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                placeholder="اسم القاعدة (مثال: فرز العقود)"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-800"
              />
              <select
                value={condType}
                onChange={(e) => setCondType(e.target.value as RuleConditionType)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="name_contains">اسم الملف يحتوي على</option>
                <option value="extension_is">امتداد الملف يساوي</option>
                <option value="inactive_days">لم يُفتح منذ (أيام)</option>
                <option value="is_archive">ملف مضغوط ZIP</option>
              </select>
              <input
                type="text"
                value={condVal}
                onChange={(e) => setCondVal(e.target.value)}
                placeholder="القيمة (مثال: فاتورة أو 30)"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <select
                value={actType}
                onChange={(e) => setActType(e.target.value as RuleActionType)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="move_to_folder">نقل إلى مجلد محدد</option>
                <option value="auto_extract_zip">فك الضغط تلقائياً</option>
                <option value="archive_to_cold">أرشفة تلقائية</option>
                <option value="smart_categorize">تصنيف ذكي</option>
              </select>
              <input
                type="text"
                value={actTarget}
                onChange={(e) => setActTarget(e.target.value)}
                placeholder="المسار المستهدف"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono-tech text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!ruleName.trim()) return;
                onAddRule({
                  name: ruleName.trim(),
                  enabled: true,
                  conditionType: condType,
                  conditionValue: condVal.trim() || "*",
                  actionType: actType,
                  actionTarget: actTarget.trim() || "D:\\ALG_Organized",
                });
                setRuleName("");
              }}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              حفظ وتفعيل القاعدة
            </button>
          </div>
        </div>

        {/* Live Watcher Event Log */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                سجل أحداث المراقبة المباشر
              </h3>
            </div>
            <span className="font-mono-tech text-[10px] text-emerald-600 dark:text-emerald-400">
              LIVE STREAM
            </span>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto max-h-[380px]">
            {logs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {log.fileName}
                  </span>
                  <span className="font-mono-tech text-[10px] text-slate-400">
                    {log.timestamp}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {log.message}
                </p>
                <div className="mt-1 truncate font-mono-tech text-[10px] text-slate-400">
                  {log.folderPath}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
