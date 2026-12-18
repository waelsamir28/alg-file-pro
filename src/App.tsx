import React, { useCallback, useEffect, useState } from "react";
import {
  CopyCheck,
  FileEdit,
  FolderGit2,
  FolderKanban,
  HelpCircle,
  History,
  Layers,
  Moon,
  Radio,
  RotateCcw,
  Sparkles,
  Sun,
  Tag,
  Wand2,
  X,
} from "lucide-react";
import bannerImg from "./assets/banner.png";
import { invokeHost, isWebView2Host, subscribeHostEvents } from "./bridge/webviewBridge";
import { FloatingDropShelf } from "./components/FloatingDropShelf";
import { HelpBannerCard } from "./components/HelpBannerCard";
import { BatchRenamerTab } from "./components/tabs/BatchRenamerTab";
import { DuplicatesDiskTab } from "./components/tabs/DuplicatesDiskTab";
import { HistoryWindowsTab } from "./components/tabs/HistoryWindowsTab";
import { ProjectTemplatesTab } from "./components/tabs/ProjectTemplatesTab";
import { SmartSortTab } from "./components/tabs/SmartSortTab";
import { VaultFlattenerTab } from "./components/tabs/VaultFlattenerTab";
import { VirtualTagsTab } from "./components/tabs/VirtualTagsTab";
import { WatcherRulesTab } from "./components/tabs/WatcherRulesTab";
import {
  classifyExtension,
  INITIAL_AUTOMATION_RULES,
  INITIAL_BATCH_FILES,
  INITIAL_DRIVES,
  INITIAL_DUPLICATE_GROUPS,
  INITIAL_FLATTEN_ITEMS,
  INITIAL_PROJECT_TEMPLATES,
  INITIAL_SORT_ITEMS,
  INITIAL_TAGGED_FILES,
  INITIAL_TAGS,
  INITIAL_TARGET_FOLDERS,
  INITIAL_UNDO_HISTORY,
  INITIAL_VAULT_ITEMS,
  INITIAL_WATCHED_FOLDERS,
  INITIAL_WATCHER_LOGS,
  INITIAL_WINDOWS_CONFIG,
} from "./data/mockWorkspace";
import { TAB_HELP_ITEMS, TAB_ORDER } from "./data/tabHelpContent";
import {
  AutomationRule,
  BatchRenameFile,
  DropShelfItem,
  DuplicateGroup,
  FlattenPreviewItem,
  ProjectTemplate,
  SortItem,
  TabId,
  TaggedFile,
  TargetFolderConfig,
  ToastMessage,
  UndoTransaction,
  VaultItem,
  VirtualTag,
  WatchedFolder,
  WatcherLogEntry,
  WindowsIntegrationConfig,
} from "./types/algFilePro";

const STORAGE_HISTORY_KEY = "alg_file_pro_undo_history_v1";
const STORAGE_THEME_KEY = "alg_file_pro_theme_v1";

const TAB_ICONS: Record<TabId, React.ReactNode> = {
  "smart-sort": <Wand2 className="h-4 w-4" />,
  duplicates: <CopyCheck className="h-4 w-4" />,
  "batch-rename": <FileEdit className="h-4 w-4" />,
  watcher: <Radio className="h-4 w-4" />,
  templates: <FolderGit2 className="h-4 w-4" />,
  tags: <Tag className="h-4 w-4" />,
  vault: <FolderKanban className="h-4 w-4" />,
  history: <History className="h-4 w-4" />,
};

export function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === "dark";
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<TabId>("smart-sort");
  const [openHelpTabs, setOpenHelpTabs] = useState<Record<TabId, boolean>>({
    "smart-sort": false,
    duplicates: false,
    "batch-rename": false,
    watcher: false,
    templates: false,
    tags: false,
    vault: false,
    history: false,
  });

  const [hostConnected] = useState<boolean>(() => isWebView2Host());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Module states
  const [targetFolders, setTargetFolders] = useState<TargetFolderConfig[]>(
    INITIAL_TARGET_FOLDERS
  );
  const [destinationRoot, setDestinationRoot] = useState("D:\\ALG_Organized");
  const [sortItems, setSortItems] = useState<SortItem[]>(INITIAL_SORT_ITEMS);

  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>(
    INITIAL_DUPLICATE_GROUPS
  );

  const [batchFiles, setBatchFiles] = useState<BatchRenameFile[]>(INITIAL_BATCH_FILES);

  const [watchedFolders, setWatchedFolders] = useState<WatchedFolder[]>(
    INITIAL_WATCHED_FOLDERS
  );
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>(
    INITIAL_AUTOMATION_RULES
  );
  const [watcherLogs, setWatcherLogs] = useState<WatcherLogEntry[]>(INITIAL_WATCHER_LOGS);

  const [templates, setTemplates] = useState<ProjectTemplate[]>(INITIAL_PROJECT_TEMPLATES);

  const [tags, setTags] = useState<VirtualTag[]>(INITIAL_TAGS);
  const [taggedFiles, setTaggedFiles] = useState<TaggedFile[]>(INITIAL_TAGGED_FILES);

  const [vaultItems, setVaultItems] = useState<VaultItem[]>(INITIAL_VAULT_ITEMS);
  const [flattenRoot, setFlattenRoot] = useState("C:\\Messy_Export");
  const [flattenItems, setFlattenItems] = useState<FlattenPreviewItem[]>(
    INITIAL_FLATTEN_ITEMS
  );

  const [dropShelfOpen, setDropShelfOpen] = useState(false);
  const [dropShelfItems, setDropShelfItems] = useState<DropShelfItem[]>([]);

  const [windowsConfig, setWindowsConfig] = useState<WindowsIntegrationConfig>(
    INITIAL_WINDOWS_CONFIG
  );

  const [undoHistory, setUndoHistory] = useState<UndoTransaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_UNDO_HISTORY;
  });

  const pushToast = useCallback(
    (type: ToastMessage["type"], title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  // Sync theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
    try {
      localStorage.setItem(STORAGE_THEME_KEY, darkMode ? "dark" : "light");
    } catch {
      // ignore
    }
  }, [darkMode]);

  // Persist Undo history locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(undoHistory));
    } catch {
      // ignore
    }
  }, [undoHistory]);

  // Ctrl + Space shortcut for Floating Drop Shelf
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.code === "Space") {
        e.preventDefault();
        setDropShelfOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Subscribe to C# Host events when running in WebView2
  useEffect(() => {
    if (!hostConnected) return;
    const unsub = subscribeHostEvents(({ event, payload }) => {
      if (event === "watcher:fileEvent") {
        const p = payload as WatcherLogEntry;
        setWatcherLogs((prev) => [p, ...prev.slice(0, 49)]);
      } else if (event === "contextMenu:sortFolder") {
        const p = payload as { folderPath: string };
        pushToast(
          "info",
          "تم استدعاء ALG-FILE-PRO من مستكشف Windows",
          `جارٍ فحص المجلد: ${p.folderPath}`
        );
        setActiveTab("smart-sort");
      }
    });

    // Hydrate initial history/config from %LOCALAPPDATA%\ALG-FILE-PRO
    invokeHost<{ history: UndoTransaction[]; windowsConfig: WindowsIntegrationConfig }>(
      "app:initialize"
    )
      .then((res) => {
        if (res?.ok && res.data) {
          if (res.data.history?.length) setUndoHistory(res.data.history);
          if (res.data.windowsConfig) setWindowsConfig(res.data.windowsConfig);
        }
      })
      .catch(() => {
        // fallback gracefully
      });

    return unsub;
  }, [hostConnected, pushToast]);

  const latestUndoableTx = undoHistory.find((tx) => !tx.undone);

  const handleOpenHelpForTab = (tabId: TabId, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveTab(tabId);
    setOpenHelpTabs((prev) => ({
      ...prev,
      [tabId]: activeTab === tabId ? !prev[tabId] : true,
    }));
  };

  // Smart Sort actions
  const handleRunDryScan = async () => {
    const enabledPaths = targetFolders.filter((f) => f.enabled).map((f) => f.path);
    if (enabledPaths.length === 0) {
      pushToast("warning", "يرجى تحديد مجلد واحد على الأقل للفحص");
      return;
    }

    if (hostConnected) {
      try {
        const res = await invokeHost<SortItem[]>("sort:dryRun", {
          sourceFolders: enabledPaths,
          destinationRoot,
        });
        if (res?.ok && res.data) {
          setSortItems(res.data);
          pushToast(
            "info",
            "اكتمل الفحص والمعاينة (Dry Run)",
            `تم تحليل ${res.data.length} ملف بنجاح.`
          );
          return;
        }
      } catch (err) {
        pushToast("error", "تعذّر الفحص عبر محرك Windows", String(err));
        return;
      }
    }

    setSortItems((prev) =>
      prev.map((item) => ({
        ...item,
        status: "pending",
      }))
    );
    pushToast(
      "info",
      "اكتملت محاكاة الفرز (Dry Run)",
      `تم تحليل ${sortItems.length} ملف في ${enabledPaths.length} مجلدات دون نقل أي ملف.`
    );
  };

  const handleApplySort = async () => {
    const targets = sortItems.filter((i) => i.included && i.status === "pending");
    if (targets.length === 0) {
      pushToast("warning", "لا توجد ملفات محددة وجاهزة للنقل");
      return;
    }

    if (hostConnected) {
      try {
        const res = await invokeHost<{
          movedCount: number;
          errors: string[];
          transaction: UndoTransaction;
        }>("sort:apply", { items: targets, destinationRoot });
        if (res?.ok && res.data) {
          setUndoHistory((prev) => [res.data!.transaction, ...prev]);
          setSortItems((prev) =>
            prev.map((item) =>
              targets.some((t) => t.id === item.id) ? { ...item, status: "moved" } : item
            )
          );
          if (res.data.errors?.length) {
            pushToast(
              "warning",
              `تم نقل ${res.data.movedCount} ملف مع تعذر ${res.data.errors.length}`,
              res.data.errors[0]
            );
          } else {
            pushToast(
              "success",
              `تم تنظيم ونقل ${res.data.movedCount} ملف بنجاح`,
              "يمكنك التراجع عن العملية في أي وقت عبر زر Undo."
            );
          }
          return;
        }
      } catch (err) {
        pushToast("error", "فشل تنفيذ الفرز", String(err));
        return;
      }
    }

    const tx: UndoTransaction = {
      id: `tx-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 19).replace("T", " "),
      title: `فرز ذكي وتنظيم (${targets.length} ملفات)`,
      actionType: "sort",
      itemsCount: targets.length,
      undone: false,
      storageLocation: "%LOCALAPPDATA%\\ALG-FILE-PRO\\history.json",
      entries: targets.map((t) => {
        const { folderName } = classifyExtension(t.extension);
        return {
          id: `e-${t.id}`,
          sourcePath: t.currentPath,
          destinationPath: `${destinationRoot.replace(/\\+$/, "")}\\${folderName}\\${t.fileName}`,
          originalName: t.fileName,
          newName: t.fileName,
          actionType: "move",
        };
      }),
    };

    setUndoHistory((prev) => [tx, ...prev]);
    setSortItems((prev) =>
      prev.map((item) =>
        targets.some((t) => t.id === item.id) ? { ...item, status: "moved" } : item
      )
    );
    pushToast(
      "success",
      `تم فرز ونقل ${targets.length} ملف بنجاح`,
      "تم حفظ سجل العملية محلياً لزر التراجع الآمن (Undo)."
    );
  };

  // Navbar primary CTA: "تنظيف وفرز تلقائي الآن"
  const handleQuickCleanAndSort = async () => {
    setActiveTab("smart-sort");
    const pendingCount = sortItems.filter(
      (i) => i.included && i.status === "pending"
    ).length;
    if (pendingCount > 0) {
      await handleApplySort();
    } else {
      await handleRunDryScan();
    }
  };

  // Time-Machine Undo
  const handleUndoTransaction = async (txId: string) => {
    const tx = undoHistory.find((t) => t.id === txId);
    if (!tx || tx.undone) return;

    if (hostConnected) {
      try {
        const res = await invokeHost<{ restoredCount: number }>("history:undo", { txId });
        if (!res?.ok) {
          pushToast("error", "تعذّر التراجع عن العملية", res?.error);
          return;
        }
      } catch (err) {
        pushToast("error", "خطأ أثناء استعادة الملفات", String(err));
        return;
      }
    }

    setUndoHistory((prev) =>
      prev.map((t) => (t.id === txId ? { ...t, undone: true } : t))
    );

    if (tx.actionType === "sort") {
      const restoredPaths = new Set(tx.entries.map((e) => e.sourcePath));
      setSortItems((prev) =>
        prev.map((item) =>
          restoredPaths.has(item.currentPath) ? { ...item, status: "pending" } : item
        )
      );
    } else if (tx.actionType === "rename") {
      setBatchFiles((prev) =>
        prev.map((bf) => {
          const match = tx.entries.find(
            (e) => e.newName === `${bf.originalName}.${bf.extension}`
          );
          if (!match) return bf;
          const origParts = match.originalName.split(".");
          origParts.pop();
          return { ...bf, originalName: origParts.join(".") || bf.originalName };
        })
      );
    }

    pushToast(
      "success",
      "تم التراجع الآمن واستعادة الملفات",
      `أُعيدت ${tx.itemsCount} عناصر إلى مساراتها وأسمائها الأصلية بنجاح.`
    );
  };

  // Duplicates actions
  const handleRecycleSelectedDuplicates = async () => {
    const pathsToRecycle: string[] = [];
    duplicateGroups.forEach((g) =>
      g.files.forEach((f) => {
        if (!f.isOriginal && f.selectedForRecycle) pathsToRecycle.push(f.fullPath);
      })
    );
    if (pathsToRecycle.length === 0) return;

    if (hostConnected) {
      await invokeHost("duplicates:sendToRecycleBin", { paths: pathsToRecycle });
    }

    setDuplicateGroups((prev) =>
      prev
        .map((g) => ({
          ...g,
          files: g.files.filter((f) => f.isOriginal || !f.selectedForRecycle),
        }))
        .filter((g) => g.files.length > 1)
    );

    pushToast(
      "success",
      `تم نقل ${pathsToRecycle.length} ملف مكرر إلى سلة المهملات`,
      "تم الاحتفاظ بجميع النسخ الأصلية بأمان."
    );
  };

  // Batch Rename Apply
  const handleApplyBatchRename = async (
    pairs: { id: string; oldFullName: string; newFullName: string; folderPath: string }[]
  ) => {
    if (pairs.length === 0) return;

    if (hostConnected) {
      await invokeHost("rename:applyBatch", { pairs });
    }

    setBatchFiles((prev) =>
      prev.map((bf) => {
        const match = pairs.find((p) => p.id === bf.id);
        if (!match) return bf;
        const parts = match.newFullName.split(".");
        const ext = parts.pop() || bf.extension;
        return {
          ...bf,
          originalName: parts.join("."),
          extension: ext,
        };
      })
    );

    const tx: UndoTransaction = {
      id: `tx-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 19).replace("T", " "),
      title: `إعادة تسمية جماعية (${pairs.length} ملفات)`,
      actionType: "rename",
      itemsCount: pairs.length,
      undone: false,
      storageLocation: "%LOCALAPPDATA%\\ALG-FILE-PRO\\history.json",
      entries: pairs.map((p) => ({
        id: `ren-${p.id}`,
        sourcePath: `${p.folderPath}\\${p.oldFullName}`,
        destinationPath: `${p.folderPath}\\${p.newFullName}`,
        originalName: p.oldFullName,
        newName: p.newFullName,
        actionType: "rename",
      })),
    };
    setUndoHistory((prev) => [tx, ...prev]);

    pushToast(
      "success",
      `تمت إعادة تسمية ${pairs.length} ملف بنجاح`,
      "يمكنك التراجع واستعادة الأسماء الأصلية في أي وقت."
    );
  };

  // Simulate Watcher Incoming File
  const handleSimulateIncomingFile = (fileName: string) => {
    const cleanName = fileName.trim() || "New_File.pdf";
    const matchedRule = automationRules.find((r) => {
      if (!r.enabled) return false;
      if (r.conditionType === "name_contains")
        return cleanName.toLowerCase().includes(r.conditionValue.toLowerCase());
      if (r.conditionType === "is_archive" || r.conditionType === "extension_is")
        return cleanName.toLowerCase().endsWith(r.conditionValue.toLowerCase());
      return false;
    });

    const nowTime = new Date().toTimeString().slice(0, 8);
    const log: WatcherLogEntry = matchedRule
      ? {
          id: `wl-${Date.now()}`,
          timestamp: nowTime,
          eventType: "RuleApplied",
          fileName: cleanName,
          folderPath: "C:\\Users\\Wael\\Downloads",
          message: `تم تطبيق قاعدة «${matchedRule.name}» ← ${matchedRule.actionTarget}`,
        }
      : {
          id: `wl-${Date.now()}`,
          timestamp: nowTime,
          eventType: "Created",
          fileName: cleanName,
          folderPath: "C:\\Users\\Wael\\Downloads",
          message: "رصد المراقب ملفاً جديداً وتم تصنيفه وفق القواعد الافتراضية",
        };

    setWatcherLogs((prev) => [log, ...prev]);
    if (matchedRule) {
      setAutomationRules((prev) =>
        prev.map((r) =>
          r.id === matchedRule.id ? { ...r, matchCount: r.matchCount + 1 } : r
        )
      );
    }
    pushToast("info", "رصد FileSystemWatcher حدثاً جديداً", log.message);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6fa] text-slate-900 transition-colors dark:bg-[#090e1a] dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand Logo & Status */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md shadow-blue-600/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-tech text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  ALG-FILE-PRO
                </span>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                  v2.6 Windows x64
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <span
                  className={`h-2 w-2 rounded-full ${
                    hostConnected ? "bg-emerald-500" : "bg-blue-500"
                  }`}
                />
                <span>
                  {hostConnected
                    ? "محرك C# .NET 8 متصل عبر WebView2"
                    : "وضع المعاينة التفاعلية المحلية (بدون خوادم)"}
                </span>
              </div>
            </div>
          </div>

          {/* Navbar Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDropShelfOpen((v) => !v)}
              title="صندوق التجميع المؤقت (Ctrl + Space)"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                dropShelfOpen
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              }`}
            >
              <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <span className="hidden sm:inline">صندوق التجميع</span>
              {dropShelfItems.length > 0 && (
                <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] text-white tabular-nums">
                  {dropShelfItems.length}
                </span>
              )}
            </button>

            <button
              type="button"
              disabled={!latestUndoableTx}
              onClick={() => latestUndoableTx && handleUndoTransaction(latestUndoableTx.id)}
              title={
                latestUndoableTx
                  ? `تراجع آمن عن: ${latestUndoableTx.title}`
                  : "لا توجد عملية متاحة للتراجع"
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
            >
              <RotateCcw className="h-4 w-4" />
              <span>تراجع آمن (Undo)</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              title={darkMode ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {darkMode ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" />
                  <span className="hidden md:inline">نهاري</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-indigo-600" />
                  <span className="hidden md:inline">ليلي</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleQuickCleanAndSort}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-blue-600 to-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-blue-600/25 transition hover:brightness-110"
            >
              <Wand2 className="h-4 w-4" />
              <span>تنظيف وفرز تلقائي الآن</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-4 pb-16 sm:px-6">
        {/* Header Graphic PNG Banner (assets/banner.png) */}
        <div className="mb-4 overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm dark:border-slate-800">
          <img
            src={bannerImg}
            alt="ALG-FILE-PRO Header Banner"
            className="h-28 w-full object-cover object-center sm:h-36 md:h-44"
          />
        </div>

        {/* Toolbar Tabs with Interactive (?) Help Icon */}
        <nav
          aria-label="أدوات ALG-FILE-PRO"
          className="mb-4 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
        >
          {TAB_ORDER.map((tabId) => {
            const meta = TAB_HELP_ITEMS[tabId];
            const active = activeTab === tabId;
            const helpOpen = openHelpTabs[tabId];
            return (
              <div
                key={tabId}
                onClick={() => setActiveTab(tabId)}
                role="tab"
                tabIndex={0}
                aria-selected={active}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveTab(tabId);
                  }
                }}
                className={`group flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition select-none ${
                  active
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                }`}
              >
                <span className={active ? "text-cyan-200" : "text-slate-400 group-hover:text-blue-500"}>
                  {TAB_ICONS[tabId]}
                </span>
                <span>{meta.shortTitle}</span>
                <button
                  type="button"
                  onClick={(e) => handleOpenHelpForTab(tabId, e)}
                  title={`شرح قسم ${meta.shortTitle}`}
                  aria-label={`شرح قسم ${meta.shortTitle}`}
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold transition ${
                    active
                      ? helpOpen
                        ? "bg-white text-blue-700"
                        : "bg-white/20 text-white hover:bg-white/35"
                      : helpOpen
                      ? "bg-blue-600 text-white"
                      : "bg-slate-200/80 text-slate-600 hover:bg-blue-100 hover:text-blue-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-blue-900/60"
                  }`}
                >
                  ؟
                </button>
              </div>
            );
          })}
        </nav>

        {/* Interactive Tab Explanation Card */}
        <HelpBannerCard
          meta={TAB_HELP_ITEMS[activeTab]}
          visible={openHelpTabs[activeTab]}
          onClose={() =>
            setOpenHelpTabs((prev) => ({ ...prev, [activeTab]: false }))
          }
          onOpen={() =>
            setOpenHelpTabs((prev) => ({ ...prev, [activeTab]: true }))
          }
        />

        {/* Active Module View */}
        <section>
          {activeTab === "smart-sort" && (
            <SmartSortTab
              folders={targetFolders}
              items={sortItems}
              destinationRoot={destinationRoot}
              onDestinationRootChange={setDestinationRoot}
              onToggleFolder={(id) =>
                setTargetFolders((prev) =>
                  prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f))
                )
              }
              onAddCustomFolder={(path) => {
                setTargetFolders((prev) => [
                  ...prev,
                  {
                    id: `tf-${Date.now()}`,
                    label: path.split(/[\\/]/).pop() || "مجلد مخصص",
                    path,
                    enabled: true,
                    fileCount: 0,
                  },
                ]);
                pushToast("success", "تمت إضافة المجلد لقائمة الفحص", path);
              }}
              onRunDryScan={handleRunDryScan}
              onToggleIncludeItem={(id) =>
                setSortItems((prev) =>
                  prev.map((i) => (i.id === id ? { ...i, included: !i.included } : i))
                )
              }
              onToggleIncludeAll={(included) =>
                setSortItems((prev) =>
                  prev.map((i) => (i.status === "pending" ? { ...i, included } : i))
                )
              }
              onApplySort={handleApplySort}
              onAddSampleLocalFiles={(files) => {
                const newItems: SortItem[] = Array.from(files).map((file, idx) => {
                  const ext = file.name.includes(".")
                    ? file.name.split(".").pop()!.toLowerCase()
                    : "dat";
                  const cls = classifyExtension(ext);
                  return {
                    id: `local-${Date.now()}-${idx}`,
                    fileName: file.name,
                    extension: ext,
                    categoryId: cls.categoryId,
                    categoryLabel: cls.categoryLabel,
                    currentPath: `C:\\Users\\Wael\\Selected\\${file.name}`,
                    proposedPath: `${destinationRoot}\\${cls.folderName}\\${file.name}`,
                    sizeBytes: file.size || 128_000,
                    modifiedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
                    included: true,
                    status: "pending",
                  };
                });
                setSortItems((prev) => [...newItems, ...prev]);
                pushToast(
                  "info",
                  `تمت إضافة ${newItems.length} ملف لجدول المعاينة`,
                  "يمكنك مراجعة المسارات المقترحة قبل النقل."
                );
              }}
            />
          )}

          {activeTab === "duplicates" && (
            <DuplicatesDiskTab
              drives={INITIAL_DRIVES}
              groups={duplicateGroups}
              onToggleFileRecycle={(groupId, fileId) =>
                setDuplicateGroups((prev) =>
                  prev.map((g) =>
                    g.id !== groupId
                      ? g
                      : {
                          ...g,
                          files: g.files.map((f) =>
                            f.id === fileId && !f.isOriginal
                              ? { ...f, selectedForRecycle: !f.selectedForRecycle }
                              : f
                          ),
                        }
                  )
                )
              }
              onRecycleSelected={handleRecycleSelectedDuplicates}
              onRescanDuplicates={() => {
                setDuplicateGroups(INITIAL_DUPLICATE_GROUPS);
                pushToast("info", "تم تحديث فحص التطابق ببصمة SHA-256");
              }}
              onAddComputedDuplicateFiles={(computed) => {
                const byHash = new Map<string, typeof computed>();
                computed.forEach((c) => {
                  const arr = byHash.get(c.sha256) || [];
                  arr.push(c);
                  byHash.set(c.sha256, arr);
                });
                const addedGroups: DuplicateGroup[] = [];
                byHash.forEach((arr, sha256) => {
                  if (arr.length > 1) {
                    addedGroups.push({
                      id: `dup-real-${Date.now()}-${sha256.slice(0, 6)}`,
                      sha256,
                      fileType: "ملفات محلية مفحوصة",
                      sizeBytes: arr[0].sizeBytes,
                      files: arr.map((f, idx) => ({
                        id: `df-real-${idx}-${Date.now()}`,
                        fileName: f.fileName,
                        fullPath: `C:\\Local\\${f.fileName}`,
                        sizeBytes: f.sizeBytes,
                        modifiedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
                        isOriginal: idx === 0,
                        selectedForRecycle: idx > 0,
                      })),
                    });
                  }
                });
                if (addedGroups.length > 0) {
                  setDuplicateGroups((prev) => [...addedGroups, ...prev]);
                  pushToast(
                    "success",
                    `تم اكتشاف ${addedGroups.length} مجموعات متطابقة ببصمة SHA-256`
                  );
                } else {
                  pushToast(
                    "info",
                    `تم فحص ${computed.length} ملف ببصمة SHA-256`,
                    "الملفات المختارة مختلفة المحتوى ولا توجد نسخ مكررة بينها."
                  );
                }
              }}
            />
          )}

          {activeTab === "batch-rename" && (
            <BatchRenamerTab
              files={batchFiles}
              onApplyRename={handleApplyBatchRename}
              onAddLocalFiles={(fileList) => {
                const added: BatchRenameFile[] = Array.from(fileList).map((f, idx) => {
                  const parts = f.name.split(".");
                  const ext = parts.length > 1 ? parts.pop()! : "dat";
                  return {
                    id: `br-local-${Date.now()}-${idx}`,
                    originalName: parts.join(".") || f.name,
                    extension: ext,
                    folderPath: "C:\\Users\\Wael\\Selected",
                    sizeBytes: f.size || 240_000,
                    modifiedDate: new Date(f.lastModified).toISOString().slice(0, 10),
                    exifCaptureDate: ["jpg", "jpeg", "png"].includes(ext.toLowerCase())
                      ? new Date(f.lastModified).toISOString().slice(0, 10)
                      : undefined,
                  };
                });
                setBatchFiles((prev) => [...added, ...prev]);
                pushToast("info", `تمت إضافة ${added.length} ملف لقائمة التسمية الجماعية`);
              }}
            />
          )}

          {activeTab === "watcher" && (
            <WatcherRulesTab
              folders={watchedFolders}
              rules={automationRules}
              logs={watcherLogs}
              onToggleFolderWatch={(id) => {
                setWatchedFolders((prev) =>
                  prev.map((f) => (f.id === id ? { ...f, active: !f.active } : f))
                );
                if (hostConnected) invokeHost("watcher:toggleFolder", { id });
              }}
              onAddWatchedFolder={(name, path) => {
                setWatchedFolders((prev) => [
                  ...prev,
                  {
                    id: `wf-${Date.now()}`,
                    name,
                    path,
                    active: true,
                    eventsHandled: 0,
                    lastActivity: "الآن",
                  },
                ]);
                pushToast("success", "تم تفعيل المراقبة الحية للمجلد", path);
              }}
              onToggleRule={(id) =>
                setAutomationRules((prev) =>
                  prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
                )
              }
              onDeleteRule={(id) =>
                setAutomationRules((prev) => prev.filter((r) => r.id !== id))
              }
              onAddRule={(rule) => {
                setAutomationRules((prev) => [
                  ...prev,
                  { ...rule, id: `rule-${Date.now()}`, matchCount: 0 },
                ]);
                pushToast("success", "تم إنشاء وتفعيل قاعدة الأتمتة", rule.name);
              }}
              onSimulateIncomingFile={handleSimulateIncomingFile}
            />
          )}

          {activeTab === "templates" && (
            <ProjectTemplatesTab
              templates={templates}
              onAddCustomTemplate={(tpl) => {
                setTemplates((prev) => [...prev, tpl]);
                pushToast("success", "تم حفظ قالب المشروع المخصص", tpl.name);
              }}
              onCreateWorkspace={async (tpl, projectName, basePath) => {
                if (hostConnected) {
                  await invokeHost("templates:createWorkspace", {
                    template: tpl,
                    projectName,
                    basePath,
                  });
                }
                pushToast(
                  "success",
                  `تم إنشاء هيكل مشروع «${projectName}»`,
                  `أُنشئ ${tpl.folders.length} مجلدات في ${basePath}\\${projectName}`
                );
              }}
            />
          )}

          {activeTab === "tags" && (
            <VirtualTagsTab
              tags={tags}
              files={taggedFiles}
              onCreateTag={(name, color) => {
                setTags((prev) => [...prev, { id: `tag-${Date.now()}`, name, color }]);
                pushToast("success", "تم إنشاء الوسم الافتراضي", name);
              }}
              onToggleFileTag={(fileId, tagId) =>
                setTaggedFiles((prev) =>
                  prev.map((f) =>
                    f.id !== fileId
                      ? f
                      : {
                          ...f,
                          tagIds: f.tagIds.includes(tagId)
                            ? f.tagIds.filter((t) => t !== tagId)
                            : [...f.tagIds, tagId],
                        }
                  )
                )
              }
              onAddTaggedFile={(fileName, fullPath, tagId) => {
                const driveMatch = fullPath.match(/^([A-Za-z]:)/);
                setTaggedFiles((prev) => [
                  {
                    id: `tf-${Date.now()}`,
                    fileName,
                    fullPath,
                    drive: driveMatch ? driveMatch[1].toUpperCase() : "C:",
                    sizeBytes: 1_240_000,
                    tagIds: [tagId],
                    modifiedAt: new Date().toISOString().slice(0, 10),
                  },
                  ...prev,
                ]);
                pushToast("success", "تم ربط الملف بالوسم دون تغيير مساره الفعلي", fileName);
              }}
              onSendToDropShelf={(items) => {
                setDropShelfItems((prev) => [...prev, ...items]);
                setDropShelfOpen(true);
                pushToast(
                  "info",
                  `تم إرسال ${items.length} ملف لصندوق التجميع المؤقت`,
                  "يمكنك الآن نقلها أو ضغطها في أرشيف ZIP."
                );
              }}
            />
          )}

          {activeTab === "vault" && (
            <VaultFlattenerTab
              vaultItems={vaultItems}
              flattenItems={flattenItems}
              flattenRoot={flattenRoot}
              onFlattenRootChange={setFlattenRoot}
              onLockFile={async (item) => {
                if (hostConnected) {
                  await invokeHost("vault:encryptFile", { item });
                }
                setVaultItems((prev) => [item, ...prev]);
                pushToast(
                  "success",
                  "تم تشفير وقفل الملف بمعيار AES-256",
                  item.originalName
                );
              }}
              onUnlockFile={async (id, password) => {
                if (!password || password.length < 4) {
                  pushToast("error", "كلمة المرور غير صالحة لفك التشفير");
                  return;
                }
                if (hostConnected) {
                  await invokeHost("vault:decryptFile", { id, password });
                }
                setVaultItems((prev) =>
                  prev.map((v) => (v.id === id ? { ...v, locked: false } : v))
                );
                pushToast("success", "تم التحقق وفك تشفير الملف بأمان");
              }}
              onExecuteFlatten={async () => {
                if (flattenItems.length === 0) return;
                if (hostConnected) {
                  await invokeHost("flattener:execute", { rootPath: flattenRoot });
                }
                const count = flattenItems.length;
                const tx: UndoTransaction = {
                  id: `tx-${Date.now()}`,
                  timestamp: new Date().toISOString().slice(0, 19).replace("T", " "),
                  title: `تسطيح مجلد واستخراج (${count} ملفات)`,
                  actionType: "flatten",
                  itemsCount: count,
                  undone: false,
                  storageLocation: "%LOCALAPPDATA%\\ALG-FILE-PRO\\history.json",
                  entries: flattenItems.map((fi) => ({
                    id: `fl-${fi.id}`,
                    sourcePath: fi.nestedPath,
                    destinationPath: fi.targetRootPath,
                    originalName: fi.fileName,
                    newName: fi.fileName,
                    actionType: "flatten",
                  })),
                };
                setUndoHistory((prev) => [tx, ...prev]);
                setFlattenItems([]);
                pushToast(
                  "success",
                  `تم استخراج ${count} ملف للمجلد الرئيسي وحذف المجلدات الفارغة`
                );
              }}
              onRescanFlatten={() => {
                setFlattenItems(INITIAL_FLATTEN_ITEMS);
                pushToast("info", "تمت إعادة فحص المجلدات المتداخلة");
              }}
            />
          )}

          {activeTab === "history" && (
            <HistoryWindowsTab
              history={undoHistory}
              windowsConfig={windowsConfig}
              onUndoTransaction={handleUndoTransaction}
              onUpdateWindowsConfig={async (patch) => {
                const updated = { ...windowsConfig, ...patch };
                setWindowsConfig(updated);
                if (hostConnected) {
                  await invokeHost("windows:updateIntegration", updated);
                }
                pushToast("success", "تم تحديث إعدادات تكامل Windows بنجاح");
              }}
              onTriggerContextMenuDemo={() => {
                setActiveTab("smart-sort");
                pushToast(
                  "info",
                  "تشغيل الفرز من قائمة النقر بالزر الأيمن",
                  "تم فتح المجلد مباشرة داخل ALG-FILE-PRO."
                );
              }}
            />
          )}
        </section>
      </main>

      {/* Floating Drop Shelf (Ctrl + Space) */}
      <FloatingDropShelf
        open={dropShelfOpen}
        items={dropShelfItems}
        onClose={() => setDropShelfOpen(false)}
        onAddItems={(items) => setDropShelfItems((prev) => [...prev, ...items])}
        onRemoveItem={(id) =>
          setDropShelfItems((prev) => prev.filter((item) => item.id !== id))
        }
        onClearAll={() => setDropShelfItems([])}
        onMoveAll={async (destinationDir) => {
          const count = dropShelfItems.length;
          if (hostConnected) {
            await invokeHost("shelf:moveAll", { items: dropShelfItems, destinationDir });
          }
          setDropShelfItems([]);
          pushToast(
            "success",
            `تم نقل ${count} ملف من صندوق التجميع`,
            `الوجهة: ${destinationDir}`
          );
        }}
        onCompressZip={async (zipName, destinationDir) => {
          const count = dropShelfItems.length;
          if (hostConnected) {
            await invokeHost("shelf:compressZip", {
              items: dropShelfItems,
              zipName,
              destinationDir,
            });
          }
          setDropShelfItems([]);
          pushToast(
            "success",
            `تم ضغط ${count} ملف في أرشيف ${zipName}`,
            `حُفظ الأرشيف داخل: ${destinationDir}`
          );
        }}
      />

      {/* Arabic Toast Notifications */}
      <div className="fixed top-20 left-5 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start justify-between gap-2 rounded-2xl border p-3.5 text-xs shadow-lg backdrop-blur-md transition-all ${
              toast.type === "success"
                ? "border-emerald-200 bg-emerald-50/95 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-100"
                : toast.type === "error"
                ? "border-rose-200 bg-rose-50/95 text-rose-900 dark:border-rose-800 dark:bg-rose-950/90 dark:text-rose-100"
                : toast.type === "warning"
                ? "border-amber-200 bg-amber-50/95 text-amber-900 dark:border-amber-800 dark:bg-amber-950/90 dark:text-amber-100"
                : "border-blue-200 bg-blue-50/95 text-blue-900 dark:border-blue-800 dark:bg-blue-950/90 dark:text-blue-100"
            }`}
          >
            <div>
              <div className="font-bold">{toast.title}</div>
              {toast.description && (
                <div className="mt-0.5 text-[11px] opacity-85">{toast.description}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="rounded p-0.5 opacity-60 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Fixed Official Footer */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 px-4 py-2 text-center text-xs font-semibold text-slate-700 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95 dark:text-slate-300">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-2">
          <span>
            © 2026 ALG-FILE-PRO — المنظومة الذكية لتنظيم وإدارة ملفات Windows | الدعم
            الفني: م/ وائل الجمال | 01222355769
          </span>
          <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">•</span>
          <button
            type="button"
            onClick={() => setDropShelfOpen((v) => !v)}
            className="hidden items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 sm:inline-flex"
          >
            <HelpCircle className="h-3 w-3 text-blue-500" />
            Ctrl+Space لصندوق التجميع
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
