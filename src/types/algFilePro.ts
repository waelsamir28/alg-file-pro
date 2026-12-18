export type TabId =
  | "smart-sort"
  | "duplicates"
  | "batch-rename"
  | "watcher"
  | "templates"
  | "tags"
  | "vault"
  | "history";

export type FileCategoryId =
  | "documents"
  | "images"
  | "cad3d"
  | "archives"
  | "media"
  | "other";

export interface SortItem {
  id: string;
  fileName: string;
  extension: string;
  categoryId: FileCategoryId;
  categoryLabel: string;
  currentPath: string;
  proposedPath: string;
  sizeBytes: number;
  modifiedAt: string;
  included: boolean;
  status: "pending" | "moved" | "skipped" | "error";
  errorMessage?: string;
}

export interface TargetFolderConfig {
  id: string;
  label: string;
  path: string;
  enabled: boolean;
  fileCount: number;
}

export interface UndoOperationEntry {
  id: string;
  sourcePath: string;
  destinationPath: string;
  originalName: string;
  newName: string;
  actionType: "move" | "rename" | "extract" | "flatten";
}

export interface UndoTransaction {
  id: string;
  timestamp: string;
  title: string;
  actionType: "sort" | "rename" | "extract" | "flatten" | "rule";
  itemsCount: number;
  entries: UndoOperationEntry[];
  undone: boolean;
  storageLocation: string;
}

export interface DuplicateFile {
  id: string;
  fileName: string;
  fullPath: string;
  sizeBytes: number;
  modifiedAt: string;
  isOriginal: boolean;
  selectedForRecycle: boolean;
}

export interface DuplicateGroup {
  id: string;
  sha256: string;
  fileType: string;
  sizeBytes: number;
  files: DuplicateFile[];
}

export interface DiskSegment {
  label: string;
  color: string;
  sizeGb: number;
}

export interface DiskDriveInfo {
  letter: string;
  label: string;
  totalGb: number;
  usedGb: number;
  freeGb: number;
  segments: DiskSegment[];
}

export interface BatchRenameFile {
  id: string;
  originalName: string;
  extension: string;
  folderPath: string;
  sizeBytes: number;
  modifiedDate: string;
  exifCaptureDate?: string;
}

export interface BatchRenameConfig {
  prefix: string;
  suffix: string;
  useSequence: boolean;
  sequenceStart: number;
  sequencePadding: number;
  insertTodayDate: boolean;
  useExifDate: boolean;
  findText: string;
  replaceText: string;
  separator: string;
}

export interface WatchedFolder {
  id: string;
  name: string;
  path: string;
  active: boolean;
  eventsHandled: number;
  lastActivity: string;
}

export type RuleConditionType =
  | "name_contains"
  | "extension_is"
  | "inactive_days"
  | "is_archive";

export type RuleActionType =
  | "move_to_folder"
  | "archive_to_cold"
  | "auto_extract_zip"
  | "smart_categorize";

export interface AutomationRule {
  id: string;
  name: string;
  enabled: boolean;
  conditionType: RuleConditionType;
  conditionValue: string;
  actionType: RuleActionType;
  actionTarget: string;
  matchCount: number;
}

export interface WatcherLogEntry {
  id: string;
  timestamp: string;
  eventType: "Created" | "Renamed" | "RuleApplied" | "Error";
  fileName: string;
  folderPath: string;
  message: string;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  folders: string[];
  starterFiles: string[];
}

export interface VirtualTag {
  id: string;
  name: string;
  color: string;
}

export interface TaggedFile {
  id: string;
  fileName: string;
  fullPath: string;
  drive: string;
  sizeBytes: number;
  tagIds: string[];
  modifiedAt: string;
}

export interface VaultItem {
  id: string;
  originalName: string;
  originalPath: string;
  vaultPath: string;
  sizeBytes: number;
  encryptedAt: string;
  algorithm: "AES-256-GCM" | "AES-256-CBC";
  locked: boolean;
  cipherPreview?: string;
  saltHex?: string;
  ivHex?: string;
}

export interface FlattenPreviewItem {
  id: string;
  fileName: string;
  nestedPath: string;
  targetRootPath: string;
  sizeBytes: number;
  conflictRenamed: boolean;
}

export interface DropShelfItem {
  id: string;
  fileName: string;
  sourcePath: string;
  sizeBytes: number;
  extension: string;
}

export interface WindowsIntegrationConfig {
  contextMenuEnabled: boolean;
  minimizeToTray: boolean;
  startWithWindows: boolean;
  trayWatcherActive: boolean;
  dbPath: string;
}

export interface ToastMessage {
  id: string;
  type: "success" | "info" | "warning" | "error";
  title: string;
  description?: string;
}
