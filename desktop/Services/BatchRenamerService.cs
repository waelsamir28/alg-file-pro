using System.Drawing;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;
using AlgFilePro.Models;

namespace AlgFilePro.Services;

public sealed class BatchRenamerService
{
    private readonly UndoHistoryService _historyService;

    public BatchRenamerService(UndoHistoryService historyService)
    {
        _historyService = historyService;
    }

    public static string? TryReadExifDateTaken(string filePath)
    {
        try
        {
            var ext = Path.GetExtension(filePath).ToLowerInvariant();
            if (ext is not (".jpg" or ".jpeg" or ".tif" or ".tiff"))
                return null;

            using var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
            using var img = Image.FromStream(fs, useEmbeddedColorManagement: false, validateImageData: false);
            const int exifDateTakenTag = 0x9003;
            if (!img.PropertyIdList.Contains(exifDateTakenTag))
                return null;

            var prop = img.GetPropertyItem(exifDateTakenTag);
            if (prop?.Value is null) return null;

            var raw = Encoding.ASCII.GetString(prop.Value).Trim('\0');
            var match = Regex.Match(raw, @"^(\d{4}):(\d{2}):(\d{2})");
            return match.Success ? $"{match.Groups[1].Value}-{match.Groups[2].Value}-{match.Groups[3].Value}" : null;
        }
        catch
        {
            return null;
        }
    }

    public (int RenamedCount, List<string> Errors, UndoTransactionDto Transaction) ApplyBatchRename(
        IEnumerable<BatchRenamePairDto> pairs)
    {
        var entries = new List<UndoOperationEntryDto>();
        var errors = new List<string>();
        int renamed = 0;

        foreach (var pair in pairs)
        {
            try
            {
                var oldPath = Path.Combine(pair.FolderPath, pair.OldFullName);
                var newPath = Path.Combine(pair.FolderPath, pair.NewFullName);

                if (!File.Exists(oldPath))
                {
                    errors.Add($"الملف غير موجود: {pair.OldFullName}");
                    continue;
                }
                if (File.Exists(newPath) && !string.Equals(oldPath, newPath, StringComparison.OrdinalIgnoreCase))
                {
                    errors.Add($"يوجد ملف بنفس الاسم المقترح مسبقاً: {pair.NewFullName}");
                    continue;
                }

                File.Move(oldPath, newPath);
                renamed++;

                entries.Add(new UndoOperationEntryDto
                {
                    Id = Guid.NewGuid().ToString("N")[..8],
                    SourcePath = oldPath,
                    DestinationPath = newPath,
                    OriginalName = pair.OldFullName,
                    NewName = pair.NewFullName,
                    ActionType = "rename"
                });
            }
            catch (IOException ex)
            {
                errors.Add($"تعذرت إعادة تسمية ({pair.OldFullName}) لأنه قيد الاستخدام: {ex.Message}");
            }
            catch (UnauthorizedAccessException ex)
            {
                errors.Add($"صلاحيات غير كافية لتسمية ({pair.OldFullName}): {ex.Message}");
            }
        }

        var tx = new UndoTransactionDto
        {
            Id = $"tx-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}",
            Timestamp = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"),
            Title = $"إعادة تسمية جماعية ({renamed} ملفات)",
            ActionType = "rename",
            ItemsCount = renamed,
            Entries = entries,
            Undone = false
        };

        if (renamed > 0)
            _historyService.RecordTransaction(tx);

        return (renamed, errors, tx);
    }
}
