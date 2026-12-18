using System.IO;
using System.IO.Compression;
using System.Security.Cryptography;
using AlgFilePro.Models;

namespace AlgFilePro.Services;

public sealed class VaultAndFlattenerService
{
    private readonly UndoHistoryService _historyService;
    public string VaultDirectory { get; }

    public VaultAndFlattenerService(UndoHistoryService historyService)
    {
        _historyService = historyService;
        VaultDirectory = Path.Combine(_historyService.DataDirectory, "Vault");
        Directory.CreateDirectory(VaultDirectory);
    }

    public string EncryptFileAes256(string sourcePath, string password)
    {
        if (!File.Exists(sourcePath))
            throw new FileNotFoundException("الملف المطلوب تشفيره غير موجود.", sourcePath);

        byte[] salt = RandomNumberGenerator.GetBytes(16);
        byte[] nonce = RandomNumberGenerator.GetBytes(12);
        byte[] key = Rfc2898DeriveBytes.Pbkdf2(password, salt, 100_000, HashAlgorithmName.SHA256, 32);

        byte[] plainBytes = File.ReadAllBytes(sourcePath);
        byte[] cipherBytes = new byte[plainBytes.Length];
        byte[] tag = new byte[16];

        using (var aesGcm = new AesGcm(key, 16))
        {
            aesGcm.Encrypt(nonce, plainBytes, cipherBytes, tag);
        }

        var vaultFileName = $"{Path.GetFileName(sourcePath)}_{DateTime.Now:yyyyMMddHHmmss}.algvault";
        var vaultPath = Path.Combine(VaultDirectory, vaultFileName);

        using (var fs = new FileStream(vaultPath, FileMode.Create, FileAccess.Write))
        using (var bw = new BinaryWriter(fs))
        {
            bw.Write(salt);
            bw.Write(nonce);
            bw.Write(tag);
            bw.Write(cipherBytes.Length);
            bw.Write(cipherBytes);
        }

        return vaultPath;
    }

    public void DecryptFileAes256(string vaultPath, string outputPath, string password)
    {
        if (!File.Exists(vaultPath))
            throw new FileNotFoundException("ملف الخزنة غير موجود.", vaultPath);

        using var fs = new FileStream(vaultPath, FileMode.Open, FileAccess.Read);
        using var br = new BinaryReader(fs);

        byte[] salt = br.ReadBytes(16);
        byte[] nonce = br.ReadBytes(12);
        byte[] tag = br.ReadBytes(16);
        int length = br.ReadInt32();
        byte[] cipherBytes = br.ReadBytes(length);

        byte[] key = Rfc2898DeriveBytes.Pbkdf2(password, salt, 100_000, HashAlgorithmName.SHA256, 32);
        byte[] plainBytes = new byte[length];

        using (var aesGcm = new AesGcm(key, 16))
        {
            aesGcm.Decrypt(nonce, cipherBytes, tag, plainBytes);
        }

        var outDir = Path.GetDirectoryName(outputPath);
        if (!string.IsNullOrEmpty(outDir))
            Directory.CreateDirectory(outDir);

        File.WriteAllBytes(outputPath, plainBytes);
    }

    public (int ExtractedCount, UndoTransactionDto Transaction) FlattenFolder(string rootFolder)
    {
        if (!Directory.Exists(rootFolder))
            throw new DirectoryNotFoundException($"المجلد غير موجود: {rootFolder}");

        var entries = new List<UndoOperationEntryDto>();
        int extracted = 0;

        foreach (var subDir in Directory.GetDirectories(rootFolder))
        {
            foreach (var file in Directory.EnumerateFiles(subDir, "*", SearchOption.AllDirectories))
            {
                var fileName = Path.GetFileName(file);
                var target = Path.Combine(rootFolder, fileName);
                int counter = 1;
                while (File.Exists(target))
                {
                    var nameOnly = Path.GetFileNameWithoutExtension(fileName);
                    var ext = Path.GetExtension(fileName);
                    target = Path.Combine(rootFolder, $"{nameOnly} ({counter++}){ext}");
                }

                File.Move(file, target);
                extracted++;
                entries.Add(new UndoOperationEntryDto
                {
                    Id = Guid.NewGuid().ToString("N")[..8],
                    SourcePath = file,
                    DestinationPath = target,
                    OriginalName = fileName,
                    NewName = Path.GetFileName(target),
                    ActionType = "flatten"
                });
            }
        }

        DeleteEmptySubdirectories(rootFolder);

        var tx = new UndoTransactionDto
        {
            Id = $"tx-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}",
            Timestamp = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"),
            Title = $"تسطيح المجلد واستخراج ({extracted} ملف)",
            ActionType = "flatten",
            ItemsCount = extracted,
            Entries = entries
        };

        if (extracted > 0)
            _historyService.RecordTransaction(tx);

        return (extracted, tx);
    }

    private static void DeleteEmptySubdirectories(string rootFolder)
    {
        foreach (var dir in Directory.GetDirectories(rootFolder))
        {
            DeleteEmptySubdirectories(dir);
            if (!Directory.EnumerateFileSystemEntries(dir).Any())
            {
                Directory.Delete(dir, recursive: false);
            }
        }
    }

    public string CreateZipFromDropShelf(IEnumerable<DropShelfItemDto> items, string destinationDir, string zipName)
    {
        Directory.CreateDirectory(destinationDir);
        var safeZipName = zipName.EndsWith(".zip", StringComparison.OrdinalIgnoreCase)
            ? zipName
            : $"{zipName}.zip";
        var zipPath = Path.Combine(destinationDir, safeZipName);

        using var archive = ZipFile.Open(zipPath, ZipArchiveMode.Create);
        foreach (var item in items)
        {
            if (File.Exists(item.SourcePath))
            {
                archive.CreateEntryFromFile(item.SourcePath, Path.GetFileName(item.SourcePath), CompressionLevel.Optimal);
            }
        }
        return zipPath;
    }
}
