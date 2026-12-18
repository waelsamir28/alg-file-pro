using System.IO;
using AlgFilePro.Models;

namespace AlgFilePro.Services;

public sealed class SmartSortingService
{
    private readonly UndoHistoryService _historyService;

    private static readonly Dictionary<string, (string CategoryId, string CategoryLabel, string FolderName)> ExtensionMap =
        new(StringComparer.OrdinalIgnoreCase)
        {
            [".pdf"] = ("documents", "مستندات وPDF", "01_Documents_PDF"),
            [".doc"] = ("documents", "مستندات وPDF", "01_Documents_PDF"),
            [".docx"] = ("documents", "مستندات وPDF", "01_Documents_PDF"),
            [".xls"] = ("documents", "مستندات وPDF", "01_Documents_PDF"),
            [".xlsx"] = ("documents", "مستندات وPDF", "01_Documents_PDF"),
            [".ppt"] = ("documents", "مستندات وPDF", "01_Documents_PDF"),
            [".pptx"] = ("documents", "مستندات وPDF", "01_Documents_PDF"),
            [".txt"] = ("documents", "مستندات وPDF", "01_Documents_PDF"),

            [".png"] = ("images", "صور وتصميمات", "02_Images_Designs"),
            [".jpg"] = ("images", "صور وتصميمات", "02_Images_Designs"),
            [".jpeg"] = ("images", "صور وتصميمات", "02_Images_Designs"),
            [".webp"] = ("images", "صور وتصميمات", "02_Images_Designs"),
            [".svg"] = ("images", "صور وتصميمات", "02_Images_Designs"),
            [".psd"] = ("images", "صور وتصميمات", "02_Images_Designs"),
            [".ai"] = ("images", "صور وتصميمات", "02_Images_Designs"),

            [".dwg"] = ("cad3d", "مشاريع 3D وCAD", "03_3D_CAD_Projects"),
            [".dxf"] = ("cad3d", "مشاريع 3D وCAD", "03_3D_CAD_Projects"),
            [".obj"] = ("cad3d", "مشاريع 3D وCAD", "03_3D_CAD_Projects"),
            [".fbx"] = ("cad3d", "مشاريع 3D وCAD", "03_3D_CAD_Projects"),
            [".stl"] = ("cad3d", "مشاريع 3D وCAD", "03_3D_CAD_Projects"),
            [".blend"] = ("cad3d", "مشاريع 3D وCAD", "03_3D_CAD_Projects"),
            [".3dm"] = ("cad3d", "مشاريع 3D وCAD", "03_3D_CAD_Projects"),
            [".step"] = ("cad3d", "مشاريع 3D وCAD", "03_3D_CAD_Projects"),

            [".zip"] = ("archives", "مضغوطات وبرامج", "04_Archives_Software"),
            [".rar"] = ("archives", "مضغوطات وبرامج", "04_Archives_Software"),
            [".7z"] = ("archives", "مضغوطات وبرامج", "04_Archives_Software"),
            [".exe"] = ("archives", "مضغوطات وبرامج", "04_Archives_Software"),
            [".msi"] = ("archives", "مضغوطات وبرامج", "04_Archives_Software"),

            [".mp4"] = ("media", "وسائط", "05_Media_AV"),
            [".mkv"] = ("media", "وسائط", "05_Media_AV"),
            [".mov"] = ("media", "وسائط", "05_Media_AV"),
            [".mp3"] = ("media", "وسائط", "05_Media_AV"),
            [".wav"] = ("media", "وسائط", "05_Media_AV"),
        };

    public SmartSortingService(UndoHistoryService historyService)
    {
        _historyService = historyService;
    }

    public static (string CategoryId, string CategoryLabel, string FolderName) Classify(string extension)
    {
        return ExtensionMap.TryGetValue(extension, out var val)
            ? val
            : ("other", "ملفات أخرى", "06_Misc");
    }

    public List<SortItemDto> DryRunScan(IEnumerable<string> sourceFolders, string destinationRoot)
    {
        var results = new List<SortItemDto>();
        foreach (var rawFolder in sourceFolders)
        {
            var expanded = Environment.ExpandEnvironmentVariables(rawFolder);
            if (!Directory.Exists(expanded)) continue;

            try
            {
                foreach (var filePath in Directory.EnumerateFiles(expanded, "*", SearchOption.TopDirectoryOnly))
                {
                    var fi = new FileInfo(filePath);
                    if ((fi.Attributes & FileAttributes.Hidden) != 0 ||
                        (fi.Attributes & FileAttributes.System) != 0)
                        continue;

                    var cls = Classify(fi.Extension);
                    var proposed = Path.Combine(destinationRoot, cls.FolderName, fi.Name);

                    results.Add(new SortItemDto
                    {
                        Id = Guid.NewGuid().ToString("N")[..10],
                        FileName = fi.Name,
                        Extension = fi.Extension.TrimStart('.'),
                        CategoryId = cls.CategoryId,
                        CategoryLabel = cls.CategoryLabel,
                        CurrentPath = fi.FullName,
                        ProposedPath = proposed,
                        SizeBytes = fi.Length,
                        ModifiedAt = fi.LastWriteTime.ToString("yyyy-MM-dd HH:mm"),
                        Included = true,
                        Status = "pending"
                    });
                }
            }
            catch (UnauthorizedAccessException)
            {
                // Skip protected system folders safely
            }
        }
        return results;
    }

    public (int MovedCount, List<string> Errors, UndoTransactionDto Transaction) ApplySort(
        IEnumerable<SortItemDto> items,
        string destinationRoot)
    {
        var entries = new List<UndoOperationEntryDto>();
        var errors = new List<string>();
        int moved = 0;

        foreach (var item in items.Where(i => i.Included))
        {
            try
            {
                if (!File.Exists(item.CurrentPath))
                {
                    errors.Add($"الملف غير موجود: {item.FileName}");
                    continue;
                }

                var cls = Classify("." + item.Extension);
                var targetDir = Path.Combine(destinationRoot, cls.FolderName);
                Directory.CreateDirectory(targetDir);

                var destPath = Path.Combine(targetDir, item.FileName);
                if (File.Exists(destPath))
                {
                    var baseName = Path.GetFileNameWithoutExtension(item.FileName);
                    var ext = Path.GetExtension(item.FileName);
                    destPath = Path.Combine(targetDir, $"{baseName}_{DateTime.Now:yyyyMMdd_HHmmss}{ext}");
                }

                File.Move(item.CurrentPath, destPath);
                moved++;

                entries.Add(new UndoOperationEntryDto
                {
                    Id = Guid.NewGuid().ToString("N")[..8],
                    SourcePath = item.CurrentPath,
                    DestinationPath = destPath,
                    OriginalName = item.FileName,
                    NewName = Path.GetFileName(destPath),
                    ActionType = "move"
                });
            }
            catch (IOException ex)
            {
                errors.Add($"الملف ({item.FileName}) مفتوح أو قيد الاستخدام: {ex.Message}");
            }
            catch (UnauthorizedAccessException ex)
            {
                errors.Add($"نقص صلاحيات الوصول للملف ({item.FileName}): {ex.Message}");
            }
        }

        var tx = new UndoTransactionDto
        {
            Id = $"tx-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}",
            Timestamp = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"),
            Title = $"فرز وتنظيم تلقائي ({moved} ملفات)",
            ActionType = "sort",
            ItemsCount = moved,
            Entries = entries,
            Undone = false
        };

        if (moved > 0)
            _historyService.RecordTransaction(tx);

        return (moved, errors, tx);
    }
}
