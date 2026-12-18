import React from "react";
import {
  AppWindow,
  CheckCircle2,
  Database,
  History,
  MonitorCog,
  MousePointerClick,
  RotateCcw,
} from "lucide-react";
import { UndoTransaction, WindowsIntegrationConfig } from "../../types/algFilePro";

interface HistoryWindowsTabProps {
  history: UndoTransaction[];
  windowsConfig: WindowsIntegrationConfig;
  onUndoTransaction: (txId: string) => void;
  onUpdateWindowsConfig: (patch: Partial<WindowsIntegrationConfig>) => void;
  onTriggerContextMenuDemo: () => void;
}

export const HistoryWindowsTab: React.FC<HistoryWindowsTabProps> = ({
  history,
  windowsConfig,
  onUndoTransaction,
  onUpdateWindowsConfig,
  onTriggerContextMenuDemo,
}) => {
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Left: Time-Machine Undo Log */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              سجل العمليات والتراجع الآمن (Time-Machine)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-mono-tech text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Database className="h-3 w-3 text-blue-500" />
            {windowsConfig.dbPath}
          </span>
        </div>

        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-8 text-center text-xs text-slate-500">
              لا توجد عمليات مسجلة بعد. أي عملية فرز أو إعادة تسمية ستُحفظ هنا تلقائياً.
            </div>
          ) : (
            history.map((tx) => (
              <div
                key={tx.id}
                className={`rounded-xl border p-3.5 transition ${
                  tx.undone
                    ? "border-slate-200 bg-slate-50/50 opacity-70 dark:border-slate-800 dark:bg-slate-950/30"
                    : "border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {tx.title}
                      </span>
                      {tx.undone ? (
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          تم التراجع والاستعادة
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          قابلة للاستعادة
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 font-mono-tech text-[10px] text-slate-400">
                      {tx.timestamp} • ID: {tx.id} • {tx.itemsCount} عناصر
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={tx.undone}
                    onClick={() => onUndoTransaction(tx.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    تراجع آمن
                  </button>
                </div>

                {tx.entries.length > 0 && (
                  <div className="mt-2.5 space-y-1 rounded-lg bg-slate-50 p-2 font-mono-tech text-[10px] text-slate-500 dark:bg-slate-950/50 dark:text-slate-400">
                    {tx.entries.slice(0, 3).map((entry) => (
                      <div key={entry.id} className="truncate">
                        {entry.sourcePath} ⇄ {entry.destinationPath}
                      </div>
                    ))}
                    {tx.entries.length > 3 && (
                      <div className="text-blue-600 dark:text-blue-400">
                        + {tx.entries.length - 3} ملفات إضافية مسجلة في القاعدة المحلية...
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right: Windows Shell Integration */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-5">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <MonitorCog className="h-4 w-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            التكامل مع نظام Windows 11 / 10
          </h3>
        </div>

        <div className="space-y-3 text-xs">
          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200/80 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40">
            <div>
              <div className="font-bold text-slate-900 dark:text-white">
                قائمة النقر بالزر الأيمن في Windows Explorer
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                إضافة خيار «تنظيم بواسطة ALG-FILE-PRO» لفرز أي مجلد مباشرة من مستكشف الملفات.
              </p>
            </div>
            <input
              type="checkbox"
              checked={windowsConfig.contextMenuEnabled}
              onChange={(e) =>
                onUpdateWindowsConfig({ contextMenuEnabled: e.target.checked })
              }
              className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200/80 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40">
            <div>
              <div className="font-bold text-slate-900 dark:text-white">
                التصغير إلى شريط النظام (System Tray)
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                استمرار مراقبة المجلدات الحية بهدوء في الخلفية عند إغلاق النافذة الرئيسية.
              </p>
            </div>
            <input
              type="checkbox"
              checked={windowsConfig.minimizeToTray}
              onChange={(e) => onUpdateWindowsConfig({ minimizeToTray: e.target.checked })}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200/80 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40">
            <div>
              <div className="font-bold text-slate-900 dark:text-white">
                تشغيل المراقب التلقائي مع بدء Windows
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                تسجيل التشغيل التلقائي الآمن في مفتاح HKCU\Software\Microsoft\Windows\CurrentVersion\Run.
              </p>
            </div>
            <input
              type="checkbox"
              checked={windowsConfig.startWithWindows}
              onChange={(e) =>
                onUpdateWindowsConfig({ startWithWindows: e.target.checked })
              }
              className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600"
            />
          </label>
        </div>

        {/* Context Menu Visual Preview */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
          <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <AppWindow className="h-3.5 w-3.5 text-blue-600" />
              معاينة قائمة Windows Explorer
            </span>
            {windowsConfig.contextMenuEnabled && (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3 w-3" /> مسجّل بالريجستري
              </span>
            )}
          </div>
          <div className="w-64 rounded-xl border border-slate-200 bg-white p-1.5 text-xs shadow-md dark:border-slate-700 dark:bg-slate-900">
            <div className="rounded-lg px-2.5 py-1.5 text-slate-500">فتح في نافذة جديدة</div>
            <div className="rounded-lg px-2.5 py-1.5 text-slate-500">ضغط إلى ZIP</div>
            {windowsConfig.contextMenuEnabled && (
              <button
                type="button"
                onClick={onTriggerContextMenuDemo}
                className="flex w-full items-center gap-2 rounded-lg bg-blue-600/10 px-2.5 py-1.5 font-bold text-blue-700 transition hover:bg-blue-600/20 dark:text-blue-300"
              >
                <MousePointerClick className="h-3.5 w-3.5" />
                تنظيم بواسطة ALG-FILE-PRO
              </button>
            )}
            <div className="rounded-lg px-2.5 py-1.5 text-slate-500">خصائص</div>
          </div>
        </div>
      </div>
    </div>
  );
};
