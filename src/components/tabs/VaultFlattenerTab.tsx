import React, { useState } from "react";
import {
  FolderKanban,
  KeyRound,
  Lock,
  ShieldAlert,
  Sparkles,
  Unlock,
} from "lucide-react";
import { FlattenPreviewItem, VaultItem } from "../../types/algFilePro";
import { encryptAes256Demo, formatBytes } from "../../data/mockWorkspace";

interface VaultFlattenerTabProps {
  vaultItems: VaultItem[];
  flattenItems: FlattenPreviewItem[];
  flattenRoot: string;
  onFlattenRootChange: (path: string) => void;
  onLockFile: (item: VaultItem) => void;
  onUnlockFile: (id: string, password: string) => void;
  onExecuteFlatten: () => void;
  onRescanFlatten: () => void;
}

export const VaultFlattenerTab: React.FC<VaultFlattenerTabProps> = ({
  vaultItems,
  flattenItems,
  flattenRoot,
  onFlattenRootChange,
  onLockFile,
  onUnlockFile,
  onExecuteFlatten,
  onRescanFlatten,
}) => {
  const [vaultPassword, setVaultPassword] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [customFilePath, setCustomFilePath] = useState("D:\\Secret\\Private_Contract.pdf");
  const [unlockPasswords, setUnlockPasswords] = useState<Record<string, string>>({});
  const [encrypting, setEncrypting] = useState(false);

  const handleEncrypt = async () => {
    if (!vaultPassword || vaultPassword.length < 4) return;
    setEncrypting(true);
    try {
      const fileName = selectedFile?.name || customFilePath.split(/[\\/]/).pop() || "Secret.dat";
      const rawBytes = selectedFile
        ? new Uint8Array(await selectedFile.arrayBuffer())
        : new TextEncoder().encode(`ALG-FILE-PRO AES-256 Protected: ${fileName}`);

      const res = await encryptAes256Demo(rawBytes, vaultPassword);
      const id = `v-${Date.now()}`;
      onLockFile({
        id,
        originalName: fileName,
        originalPath: selectedFile ? `C:\\Users\\Wael\\Desktop\\${fileName}` : customFilePath,
        vaultPath: `%LOCALAPPDATA%\\ALG-FILE-PRO\\Vault\\${id}.algvault`,
        sizeBytes: rawBytes.byteLength,
        encryptedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
        algorithm: "AES-256-GCM",
        locked: true,
        cipherPreview: `${res.cipherHex.slice(0, 20)}...${res.cipherHex.slice(-6)}`,
        saltHex: res.saltHex,
        ivHex: res.ivHex,
      });
      setVaultPassword("");
      setSelectedFile(null);
    } finally {
      setEncrypting(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Left: AES-256 Safe Vault */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              الخزنة المشفرة محلياً (AES-256)
            </h3>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            PBKDF2 + AES-256
          </span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2.5 dark:border-slate-800 dark:bg-slate-950/30">
          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {selectedFile ? `تم اختيار: ${selectedFile.name}` : "اختيار ملف للتشفير..."}
              <input
                type="file"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              />
            </label>
            {!selectedFile && (
              <input
                type="text"
                value={customFilePath}
                onChange={(e) => setCustomFilePath(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono-tech text-[11px] dark:border-slate-700 dark:bg-slate-800"
              />
            )}
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <KeyRound className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={vaultPassword}
                onChange={(e) => setVaultPassword(e.target.value)}
                placeholder="أدخل كلمة مرور التشفير (4 أحرف على الأقل)"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-3 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <button
              type="button"
              disabled={encrypting || vaultPassword.length < 4}
              onClick={handleEncrypt}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-45"
            >
              <Lock className="h-3.5 w-3.5" />
              {encrypting ? "جارٍ التشفير..." : "قفل وتشفير"}
            </button>
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
            يتم اشتقاق مفتاح 256-بت محلياً ولا تُخزن كلمة المرور في أي مكان.
          </p>
        </div>

        {/* Locked Vault List */}
        <div className="space-y-2.5">
          {vaultItems.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/30"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        item.locked
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {item.locked ? (
                        <>
                          <Lock className="h-3 w-3" /> مشفر ومقفل
                        </>
                      ) : (
                        <>
                          <Unlock className="h-3 w-3" /> تم فك التشفير
                        </>
                      )}
                    </span>
                    <span className="truncate font-bold text-slate-900 dark:text-white">
                      {item.originalName}
                    </span>
                  </div>
                  <div className="mt-1 truncate font-mono-tech text-[10px] text-slate-400">
                    {item.vaultPath} • {formatBytes(item.sizeBytes)}
                  </div>
                  {item.cipherPreview && (
                    <div className="mt-1 font-mono-tech text-[10px] text-emerald-600/80 dark:text-emerald-400/80">
                      AES Cipher: {item.cipherPreview}
                    </div>
                  )}
                </div>
              </div>

              {item.locked && (
                <div className="mt-2.5 flex gap-2">
                  <input
                    type="password"
                    value={unlockPasswords[item.id] ?? ""}
                    onChange={(e) =>
                      setUnlockPasswords((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder="كلمة المرور لفك القفل..."
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => onUnlockFile(item.id, unlockPasswords[item.id] ?? "")}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-700"
                  >
                    <Unlock className="h-3 w-3" />
                    فك التشفير
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Right: Folder Flattener */}
      <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                أداة تفكيك الفوضى وتسطيح المجلدات (Folder Flattener)
              </h3>
            </div>
            <button
              type="button"
              onClick={onRescanFlatten}
              className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              إعادة المسح
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              المجلد المزدحم بالمجلدات الفرعية المتداخلة
            </label>
            <input
              type="text"
              value={flattenRoot}
              onChange={(e) => onFlattenRootChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tech text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-600 dark:bg-slate-950/40 dark:text-slate-300">
              معاينة الملفات المستخرجة إلى الجذر ({flattenItems.length} ملف)
            </div>
            {flattenItems.length === 0 ? (
              <div className="p-6 text-center text-xs text-emerald-600 dark:text-emerald-400">
                المجلد مسطّح ونظيف بالفعل — تم حذف كافة المجلدات الفرعية الفارغة.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {flattenItems.map((fi) => (
                  <div key={fi.id} className="px-3 py-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {fi.fileName}
                      </span>
                      {fi.conflictRenamed && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          إعادة تسمية تلقائية لتجنب التعارض
                        </span>
                      )}
                    </div>
                    <div className="mt-1 truncate font-mono-tech text-[10px] text-slate-400">
                      من: {fi.nestedPath}
                    </div>
                    <div className="truncate font-mono-tech text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                      إلى: {fi.targetRootPath}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={flattenItems.length === 0}
          onClick={onExecuteFlatten}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-45"
        >
          <Sparkles className="h-4 w-4" />
          استخراج كافة الملفات للجذر وحذف المجلدات الفارغة تلقائياً
        </button>
      </div>
    </div>
  );
};
