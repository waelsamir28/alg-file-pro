import {
  AutomationRule,
  BatchRenameFile,
  DiskDriveInfo,
  DuplicateGroup,
  FileCategoryId,
  FlattenPreviewItem,
  ProjectTemplate,
  SortItem,
  TaggedFile,
  TargetFolderConfig,
  UndoTransaction,
  VaultItem,
  VirtualTag,
  WatchedFolder,
  WatcherLogEntry,
  WindowsIntegrationConfig,
} from "../types/algFilePro";

export const CATEGORY_DEFINITIONS: Record<
  FileCategoryId,
  { label: string; folderName: string; extensions: string[]; badgeClass: string }
> = {
  documents: {
    label: "مستندات وPDF",
    folderName: "01_Documents_PDF",
    extensions: ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "csv", "rtf"],
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70",
  },
  images: {
    label: "صور وتصميمات",
    folderName: "02_Images_Designs",
    extensions: ["png", "jpg", "jpeg", "webp", "svg", "psd", "ai", "fig", "tif", "bmp"],
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70",
  },
  cad3d: {
    label: "مشاريع 3D وCAD",
    folderName: "03_3D_CAD_Projects",
    extensions: ["dwg", "dxf", "obj", "fbx", "stl", "blend", "3dm", "step", "iges", "skp", "max"],
    badgeClass:
      "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/70",
  },
  archives: {
    label: "مضغوطات وبرامج",
    folderName: "04_Archives_Software",
    extensions: ["zip", "rar", "7z", "tar", "gz", "exe", "msi", "iso", "msix"],
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70",
  },
  media: {
    label: "وسائط",
    folderName: "05_Media_AV",
    extensions: ["mp4", "mkv", "mov", "avi", "mp3", "wav", "flac", "aac", "webm"],
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70",
  },
  other: {
    label: "ملفات أخرى",
    folderName: "06_Misc",
    extensions: [],
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
};

export function classifyExtension(extRaw: string): {
  categoryId: FileCategoryId;
  categoryLabel: string;
  folderName: string;
} {
  const ext = extRaw.replace(/^\./, "").toLowerCase();
  for (const [id, info] of Object.entries(CATEGORY_DEFINITIONS)) {
    if (info.extensions.includes(ext)) {
      return {
        categoryId: id as FileCategoryId,
        categoryLabel: info.label,
        folderName: info.folderName,
      };
    }
  }
  return {
    categoryId: "other",
    categoryLabel: CATEGORY_DEFINITIONS.other.label,
    folderName: CATEGORY_DEFINITIONS.other.folderName,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(2)} ${sizes[i]}`;
}

export const INITIAL_TARGET_FOLDERS: TargetFolderConfig[] = [
  {
    id: "tf-desktop",
    label: "سطح المكتب (Desktop)",
    path: "C:\\Users\\Wael\\Desktop",
    enabled: true,
    fileCount: 7,
  },
  {
    id: "tf-downloads",
    label: "التنزيلات (Downloads)",
    path: "C:\\Users\\Wael\\Downloads",
    enabled: true,
    fileCount: 8,
  },
  {
    id: "tf-whatsapp",
    label: "استقبال WhatsApp",
    path: "C:\\Users\\Wael\\Documents\\WhatsApp Files",
    enabled: false,
    fileCount: 4,
  },
];

export const INITIAL_SORT_ITEMS: SortItem[] = [
  {
    id: "s-1",
    fileName: "عقد_توريد_معدات_2026.pdf",
    extension: "pdf",
    categoryId: "documents",
    categoryLabel: "مستندات وPDF",
    currentPath: "C:\\Users\\Wael\\Downloads\\عقد_توريد_معدات_2026.pdf",
    proposedPath: "D:\\ALG_Organized\\01_Documents_PDF\\عقد_توريد_معدات_2026.pdf",
    sizeBytes: 3_420_180,
    modifiedAt: "2026-02-18 14:22",
    included: true,
    status: "pending",
  },
  {
    id: "s-2",
    fileName: "Villa_Facade_Section.dwg",
    extension: "dwg",
    categoryId: "cad3d",
    categoryLabel: "مشاريع 3D وCAD",
    currentPath: "C:\\Users\\Wael\\Desktop\\Villa_Facade_Section.dwg",
    proposedPath: "D:\\ALG_Organized\\03_3D_CAD_Projects\\Villa_Facade_Section.dwg",
    sizeBytes: 28_940_000,
    modifiedAt: "2026-02-19 09:10",
    included: true,
    status: "pending",
  },
  {
    id: "s-3",
    fileName: "Brand_Identity_Mockup.psd",
    extension: "psd",
    categoryId: "images",
    categoryLabel: "صور وتصميمات",
    currentPath: "C:\\Users\\Wael\\Downloads\\Brand_Identity_Mockup.psd",
    proposedPath: "D:\\ALG_Organized\\02_Images_Designs\\Brand_Identity_Mockup.psd",
    sizeBytes: 142_500_000,
    modifiedAt: "2026-02-17 20:45",
    included: true,
    status: "pending",
  },
  {
    id: "s-4",
    fileName: "Autodesk_Plugin_v4.2.zip",
    extension: "zip",
    categoryId: "archives",
    categoryLabel: "مضغوطات وبرامج",
    currentPath: "C:\\Users\\Wael\\Downloads\\Autodesk_Plugin_v4.2.zip",
    proposedPath: "D:\\ALG_Organized\\04_Archives_Software\\Autodesk_Plugin_v4.2.zip",
    sizeBytes: 86_120_400,
    modifiedAt: "2026-02-16 11:05",
    included: true,
    status: "pending",
  },
  {
    id: "s-5",
    fileName: "Site_Walkthrough_4K.mp4",
    extension: "mp4",
    categoryId: "media",
    categoryLabel: "وسائط",
    currentPath: "C:\\Users\\Wael\\Desktop\\Site_Walkthrough_4K.mp4",
    proposedPath: "D:\\ALG_Organized\\05_Media_AV\\Site_Walkthrough_4K.mp4",
    sizeBytes: 412_880_000,
    modifiedAt: "2026-02-20 16:30",
    included: true,
    status: "pending",
  },
  {
    id: "s-6",
    fileName: "Mechanical_Gear_Assembly.step",
    extension: "step",
    categoryId: "cad3d",
    categoryLabel: "مشاريع 3D وCAD",
    currentPath: "C:\\Users\\Wael\\Downloads\\Mechanical_Gear_Assembly.step",
    proposedPath: "D:\\ALG_Organized\\03_3D_CAD_Projects\\Mechanical_Gear_Assembly.step",
    sizeBytes: 19_650_000,
    modifiedAt: "2026-02-15 13:18",
    included: true,
    status: "pending",
  },
  {
    id: "s-7",
    fileName: "ميزانية_الربع_الأول_2026.xlsx",
    extension: "xlsx",
    categoryId: "documents",
    categoryLabel: "مستندات وPDF",
    currentPath: "C:\\Users\\Wael\\Desktop\\ميزانية_الربع_الأول_2026.xlsx",
    proposedPath: "D:\\ALG_Organized\\01_Documents_PDF\\ميزانية_الربع_الأول_2026.xlsx",
    sizeBytes: 1_840_220,
    modifiedAt: "2026-02-20 10:02",
    included: true,
    status: "pending",
  },
  {
    id: "s-8",
    fileName: "WebView2_Runtime_Setup.exe",
    extension: "exe",
    categoryId: "archives",
    categoryLabel: "مضغوطات وبرامج",
    currentPath: "C:\\Users\\Wael\\Downloads\\WebView2_Runtime_Setup.exe",
    proposedPath: "D:\\ALG_Organized\\04_Archives_Software\\WebView2_Runtime_Setup.exe",
    sizeBytes: 158_200_000,
    modifiedAt: "2026-02-14 08:50",
    included: false,
    status: "pending",
  },
  {
    id: "s-9",
    fileName: "Interior_Lighting_Render.png",
    extension: "png",
    categoryId: "images",
    categoryLabel: "صور وتصميمات",
    currentPath: "C:\\Users\\Wael\\Desktop\\Interior_Lighting_Render.png",
    proposedPath: "D:\\ALG_Organized\\02_Images_Designs\\Interior_Lighting_Render.png",
    sizeBytes: 14_310_000,
    modifiedAt: "2026-02-21 12:14",
    included: true,
    status: "pending",
  },
  {
    id: "s-10",
    fileName: "Podcast_Interview_Master.wav",
    extension: "wav",
    categoryId: "media",
    categoryLabel: "وسائط",
    currentPath: "C:\\Users\\Wael\\Downloads\\Podcast_Interview_Master.wav",
    proposedPath: "D:\\ALG_Organized\\05_Media_AV\\Podcast_Interview_Master.wav",
    sizeBytes: 64_900_000,
    modifiedAt: "2026-02-13 18:00",
    included: true,
    status: "pending",
  },
];

export const INITIAL_DRIVES: DiskDriveInfo[] = [
  {
    letter: "C:",
    label: "نظام التشغيل (NVMe SSD)",
    totalGb: 500,
    usedGb: 342,
    freeGb: 158,
    segments: [
      { label: "مستندات وPDF", color: "#3b82f6", sizeGb: 48 },
      { label: "صور وتصميمات", color: "#10b981", sizeGb: 64 },
      { label: "مشاريع 3D وCAD", color: "#8b5cf6", sizeGb: 72 },
      { label: "مضغوطات وبرامج", color: "#f59e0b", sizeGb: 96 },
      { label: "النظام وأخرى", color: "#64748b", sizeGb: 62 },
    ],
  },
  {
    letter: "D:",
    label: "مشاريع وأرشيف العمل",
    totalGb: 1000,
    usedGb: 615,
    freeGb: 385,
    segments: [
      { label: "مشاريع 3D وCAD", color: "#8b5cf6", sizeGb: 245 },
      { label: "وسائط وفيديو", color: "#f43f5e", sizeGb: 190 },
      { label: "صور وتصميمات", color: "#10b981", sizeGb: 95 },
      { label: "مستندات وأرشيف", color: "#3b82f6", sizeGb: 85 },
    ],
  },
];

export const INITIAL_DUPLICATE_GROUPS: DuplicateGroup[] = [
  {
    id: "dup-1",
    sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    fileType: "ملف أوتوكاد DWG",
    sizeBytes: 42_600_000,
    files: [
      {
        id: "df-1a",
        fileName: "Tower_Structural_Plan_Final.dwg",
        fullPath: "D:\\Projects\\Tower2026\\Tower_Structural_Plan_Final.dwg",
        sizeBytes: 42_600_000,
        modifiedAt: "2026-02-10 11:20",
        isOriginal: true,
        selectedForRecycle: false,
      },
      {
        id: "df-1b",
        fileName: "Copy of Plan (2).dwg",
        fullPath: "C:\\Users\\Wael\\Downloads\\Copy of Plan (2).dwg",
        sizeBytes: 42_600_000,
        modifiedAt: "2026-02-12 15:40",
        isOriginal: false,
        selectedForRecycle: true,
      },
      {
        id: "df-1c",
        fileName: "Tower_Backup_WhatsApp.dwg",
        fullPath: "C:\\Users\\Wael\\Documents\\WhatsApp Files\\Tower_Backup_WhatsApp.dwg",
        sizeBytes: 42_600_000,
        modifiedAt: "2026-02-14 09:05",
        isOriginal: false,
        selectedForRecycle: true,
      },
    ],
  },
  {
    id: "dup-2",
    sha256: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
    fileType: "حزمة تصميم PSD",
    sizeBytes: 184_320_000,
    files: [
      {
        id: "df-2a",
        fileName: "Catalog_2026_Print_Master.psd",
        fullPath: "D:\\Design\\Catalog\\Catalog_2026_Print_Master.psd",
        sizeBytes: 184_320_000,
        modifiedAt: "2026-01-28 19:15",
        isOriginal: true,
        selectedForRecycle: false,
      },
      {
        id: "df-2b",
        fileName: "Catalog_Final_FINAL_v3.psd",
        fullPath: "C:\\Users\\Wael\\Desktop\\Catalog_Final_FINAL_v3.psd",
        sizeBytes: 184_320_000,
        modifiedAt: "2026-02-01 10:12",
        isOriginal: false,
        selectedForRecycle: true,
      },
    ],
  },
  {
    id: "dup-3",
    sha256: "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
    fileType: "فيديو MP4",
    sizeBytes: 318_400_000,
    files: [
      {
        id: "df-3a",
        fileName: "Drone_Aerial_Site_01.mp4",
        fullPath: "D:\\Media\\Drone\\Drone_Aerial_Site_01.mp4",
        sizeBytes: 318_400_000,
        modifiedAt: "2026-02-04 17:00",
        isOriginal: true,
        selectedForRecycle: false,
      },
      {
        id: "df-3b",
        fileName: "VID-20260204-WA0019.mp4",
        fullPath: "C:\\Users\\Wael\\Downloads\\Telegram Desktop\\VID-20260204-WA0019.mp4",
        sizeBytes: 318_400_000,
        modifiedAt: "2026-02-05 08:44",
        isOriginal: false,
        selectedForRecycle: true,
      },
    ],
  },
];

export const INITIAL_BATCH_FILES: BatchRenameFile[] = [
  {
    id: "br-1",
    originalName: "IMG_8491",
    extension: "jpg",
    folderPath: "D:\\Projects\\Site_Inspection",
    sizeBytes: 4_820_000,
    modifiedDate: "2026-02-21",
    exifCaptureDate: "2026-02-14",
  },
  {
    id: "br-2",
    originalName: "IMG_8492",
    extension: "jpg",
    folderPath: "D:\\Projects\\Site_Inspection",
    sizeBytes: 5_110_000,
    modifiedDate: "2026-02-21",
    exifCaptureDate: "2026-02-14",
  },
  {
    id: "br-3",
    originalName: "IMG_8504 (Copy)",
    extension: "jpg",
    folderPath: "D:\\Projects\\Site_Inspection",
    sizeBytes: 4_950_000,
    modifiedDate: "2026-02-21",
    exifCaptureDate: "2026-02-15",
  },
  {
    id: "br-4",
    originalName: "DSC_0019_final",
    extension: "png",
    folderPath: "D:\\Projects\\Site_Inspection",
    sizeBytes: 7_240_000,
    modifiedDate: "2026-02-21",
    exifCaptureDate: "2026-02-16",
  },
  {
    id: "br-5",
    originalName: "scan_doc_temp",
    extension: "pdf",
    folderPath: "D:\\Projects\\Site_Inspection",
    sizeBytes: 2_310_000,
    modifiedDate: "2026-02-21",
  },
];

export const INITIAL_WATCHED_FOLDERS: WatchedFolder[] = [
  {
    id: "wf-1",
    name: "التنزيلات (Downloads)",
    path: "C:\\Users\\Wael\\Downloads",
    active: true,
    eventsHandled: 48,
    lastActivity: "منذ 3 دقائق",
  },
  {
    id: "wf-2",
    name: "سطح المكتب (Desktop)",
    path: "C:\\Users\\Wael\\Desktop",
    active: true,
    eventsHandled: 21,
    lastActivity: "منذ 18 دقيقة",
  },
  {
    id: "wf-3",
    name: "استقبال WhatsApp",
    path: "C:\\Users\\Wael\\Documents\\WhatsApp Files",
    active: true,
    eventsHandled: 63,
    lastActivity: "منذ 42 دقيقة",
  },
  {
    id: "wf-4",
    name: "تنزيلات Telegram",
    path: "C:\\Users\\Wael\\Downloads\\Telegram Desktop",
    active: false,
    eventsHandled: 12,
    lastActivity: "أمس",
  },
];

export const INITIAL_AUTOMATION_RULES: AutomationRule[] = [
  {
    id: "rule-1",
    name: "فرز الفواتير والمستندات الضريبية تلقائياً",
    enabled: true,
    conditionType: "name_contains",
    conditionValue: "فاتورة",
    actionType: "move_to_folder",
    actionTarget: "D:\\Accounting\\Invoices_2026",
    matchCount: 19,
  },
  {
    id: "rule-2",
    name: "فك ضغط ملفات ZIP فور وصولها إلى Downloads",
    enabled: true,
    conditionType: "is_archive",
    conditionValue: ".zip",
    actionType: "auto_extract_zip",
    actionTarget: "D:\\ALG_Organized\\04_Extracted",
    matchCount: 14,
  },
  {
    id: "rule-3",
    name: "أرشفة الملفات الخاملة التي لم تُفتح منذ 30 يوماً",
    enabled: true,
    conditionType: "inactive_days",
    conditionValue: "30",
    actionType: "archive_to_cold",
    actionTarget: "D:\\Cold_Archive\\2026",
    matchCount: 37,
  },
];

export const INITIAL_WATCHER_LOGS: WatcherLogEntry[] = [
  {
    id: "wl-1",
    timestamp: "14:32:08",
    eventType: "RuleApplied",
    fileName: "فاتورة_مبيعات_992.pdf",
    folderPath: "C:\\Users\\Wael\\Documents\\WhatsApp Files",
    message: "تم تطبيق قاعدة «فرز الفواتير» ونقل الملف إلى D:\\Accounting\\Invoices_2026",
  },
  {
    id: "wl-2",
    timestamp: "14:19:44",
    eventType: "Created",
    fileName: "Textures_Pack_4K.zip",
    folderPath: "C:\\Users\\Wael\\Downloads",
    message: "رصد FileSystemWatcher ملف مضغوط جديد وجارٍ فك الضغط تلقائياً",
  },
  {
    id: "wl-3",
    timestamp: "13:55:12",
    eventType: "Renamed",
    fileName: "Site_Drawing_Rev04.dwg",
    folderPath: "C:\\Users\\Wael\\Desktop",
    message: "تحديث مراقب النظام للملف وتصنيفه ضمن مشاريع CAD",
  },
];

export const INITIAL_PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "tpl-3d",
    name: "مشروع 3D وCAD هندسي",
    description: "هيكل متكامل لمشاريع العمارة والتصميم الثلاثي الأبعاد واللوحات التنفيذية.",
    category: "هندسة وتصميم 3D",
    folders: [
      "01_CAD_Drawings/DWG",
      "01_CAD_Drawings/PDF_Plots",
      "02_3D_Models/Rhino_Blender",
      "02_3D_Models/Textures_Materials",
      "03_Renders/Drafts",
      "03_Renders/Final_4K",
      "04_BOQ_And_Specs",
      "05_Client_Submittals",
    ],
    starterFiles: ["README_Project.md", "Project_Checklist.txt"],
  },
  {
    id: "tpl-dev",
    name: "مشروع برمجي (.NET / React)",
    description: "توزيع قياسي لملفات الشيفرة المصدرية، الاختبارات، التوثيق، ومخرجات البناء.",
    category: "تطوير البرمجيات",
    folders: [
      "src/core",
      "src/ui",
      "tests/unit",
      "docs/architecture",
      "assets/icons",
      "scripts",
      "artifacts/releases",
    ],
    starterFiles: ["README.md", ".gitignore", "CHANGELOG.md"],
  },
  {
    id: "tpl-docs",
    name: "ملف إداري ومناقصات",
    description: "تنظيم العقود، الفواتير، الخطابات الرسمية، والمستندات القانونية للشركات.",
    category: "إدارة ومستندات",
    folders: [
      "01_Contracts_Legal",
      "02_Invoices_Payments",
      "03_Technical_Proposals",
      "04_Official_Letters",
      "05_Signed_Archive",
    ],
    starterFiles: ["Index_Log.txt"],
  },
  {
    id: "tpl-media",
    name: "إنتاج مرئي ومونتاج",
    description: "فصل اللقطات الخام، الصوتيات، ملفات المشروع، والتصديرات النهائية.",
    category: "إنتاج إعلامي",
    folders: [
      "01_Raw_Footage/Camera_A",
      "01_Raw_Footage/Drone",
      "02_Audio_SFX_Music",
      "03_Graphics_PSD_AE",
      "04_Project_Files",
      "05_Final_Exports",
    ],
    starterFiles: ["ShotList.txt"],
  },
];

export const INITIAL_TAGS: VirtualTag[] = [
  { id: "tag-urgent", name: "عاجل للتنفيذ", color: "#ef4444" },
  { id: "tag-2026", name: "مشاريع 2026", color: "#3b82f6" },
  { id: "tag-tax", name: "فواتير ضريبية", color: "#10b981" },
  { id: "tag-review", name: "قيد المراجعة الهندسية", color: "#f59e0b" },
  { id: "tag-client", name: "تسليم العميل", color: "#8b5cf6" },
];

export const INITIAL_TAGGED_FILES: TaggedFile[] = [
  {
    id: "tf-1",
    fileName: "Tower_MEP_Coordination.dwg",
    fullPath: "D:\\Projects\\Tower2026\\Tower_MEP_Coordination.dwg",
    drive: "D:",
    sizeBytes: 38_400_000,
    tagIds: ["tag-urgent", "tag-2026", "tag-review"],
    modifiedAt: "2026-02-20",
  },
  {
    id: "tf-2",
    fileName: "Tax_Return_Q1_2026.pdf",
    fullPath: "C:\\Users\\Wael\\Documents\\Finance\\Tax_Return_Q1_2026.pdf",
    drive: "C:",
    sizeBytes: 2_140_000,
    tagIds: ["tag-tax", "tag-urgent"],
    modifiedAt: "2026-02-19",
  },
  {
    id: "tf-3",
    fileName: "Luxury_Villa_Master_Render.png",
    fullPath: "E:\\Client_Archive\\Renders\\Luxury_Villa_Master_Render.png",
    drive: "E:",
    sizeBytes: 18_900_000,
    tagIds: ["tag-client", "tag-2026"],
    modifiedAt: "2026-02-18",
  },
  {
    id: "tf-4",
    fileName: "BOQ_Steel_Structure_Rev2.xlsx",
    fullPath: "D:\\Engineering\\Specs\\BOQ_Steel_Structure_Rev2.xlsx",
    drive: "D:",
    sizeBytes: 1_520_000,
    tagIds: ["tag-review", "tag-client"],
    modifiedAt: "2026-02-17",
  },
];

export const INITIAL_VAULT_ITEMS: VaultItem[] = [
  {
    id: "v-1",
    originalName: "كشوف_حسابات_الشركة_2026.xlsx",
    originalPath: "D:\\Finance\\Confidential\\كشوف_حسابات_الشركة_2026.xlsx",
    vaultPath: "%LOCALAPPDATA%\\ALG-FILE-PRO\\Vault\\v-1.algvault",
    sizeBytes: 2_450_000,
    encryptedAt: "2026-02-15 16:40",
    algorithm: "AES-256-GCM",
    locked: true,
    cipherPreview: "9a7f31e2c80b4d11a5f9...7e20c4",
  },
  {
    id: "v-2",
    originalName: "API_Keys_And_Certificates.txt",
    originalPath: "C:\\Users\\Wael\\Documents\\API_Keys_And_Certificates.txt",
    vaultPath: "%LOCALAPPDATA%\\ALG-FILE-PRO\\Vault\\v-2.algvault",
    sizeBytes: 18_420,
    encryptedAt: "2026-02-18 11:05",
    algorithm: "AES-256-GCM",
    locked: true,
    cipherPreview: "4c10e9b27a1d88f30219...b811d2",
  },
];

export const INITIAL_FLATTEN_ITEMS: FlattenPreviewItem[] = [
  {
    id: "fl-1",
    fileName: "Logo_Vector.svg",
    nestedPath: "C:\\Messy_Export\\Assets\\Brand\\SVG\\Logo_Vector.svg",
    targetRootPath: "C:\\Messy_Export\\Logo_Vector.svg",
    sizeBytes: 124_000,
    conflictRenamed: false,
  },
  {
    id: "fl-2",
    fileName: "Spec_Sheet.pdf",
    nestedPath: "C:\\Messy_Export\\Docs\\2025\\Old\\Spec_Sheet.pdf",
    targetRootPath: "C:\\Messy_Export\\Spec_Sheet.pdf",
    sizeBytes: 1_940_000,
    conflictRenamed: false,
  },
  {
    id: "fl-3",
    fileName: "Spec_Sheet (1).pdf",
    nestedPath: "C:\\Messy_Export\\Docs\\2026\\New\\Spec_Sheet.pdf",
    targetRootPath: "C:\\Messy_Export\\Spec_Sheet (1).pdf",
    sizeBytes: 2_180_000,
    conflictRenamed: true,
  },
  {
    id: "fl-4",
    fileName: "Render_01.png",
    nestedPath: "C:\\Messy_Export\\Renders\\Drafts\\Camera_2\\Render_01.png",
    targetRootPath: "C:\\Messy_Export\\Render_01.png",
    sizeBytes: 8_400_000,
    conflictRenamed: false,
  },
];

export const INITIAL_UNDO_HISTORY: UndoTransaction[] = [
  {
    id: "tx-1001",
    timestamp: "2026-02-21 12:15:30",
    title: "فرز تلقائي لمجلد Downloads (4 ملفات)",
    actionType: "sort",
    itemsCount: 4,
    undone: false,
    storageLocation: "%LOCALAPPDATA%\\ALG-FILE-PRO\\history.json",
    entries: [
      {
        id: "e-1",
        sourcePath: "C:\\Users\\Wael\\Downloads\\Contract_Signed.pdf",
        destinationPath: "D:\\ALG_Organized\\01_Documents_PDF\\Contract_Signed.pdf",
        originalName: "Contract_Signed.pdf",
        newName: "Contract_Signed.pdf",
        actionType: "move",
      },
      {
        id: "e-2",
        sourcePath: "C:\\Users\\Wael\\Downloads\\Site_Model.obj",
        destinationPath: "D:\\ALG_Organized\\03_3D_CAD_Projects\\Site_Model.obj",
        originalName: "Site_Model.obj",
        newName: "Site_Model.obj",
        actionType: "move",
      },
    ],
  },
];

export const INITIAL_WINDOWS_CONFIG: WindowsIntegrationConfig = {
  contextMenuEnabled: true,
  minimizeToTray: true,
  startWithWindows: false,
  trayWatcherActive: true,
  dbPath: "%LOCALAPPDATA%\\ALG-FILE-PRO\\history.json",
};

export async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function encryptAes256Demo(
  plainBytes: Uint8Array,
  password: string
): Promise<{ cipherHex: string; saltHex: string; ivHex: string }> {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 100_000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"]
  );
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    plainBytes.buffer as ArrayBuffer
  );
  const toHex = (arr: Uint8Array) =>
    Array.from(arr)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  return {
    cipherHex: toHex(new Uint8Array(encrypted)),
    saltHex: toHex(salt),
    ivHex: toHex(iv),
  };
}
