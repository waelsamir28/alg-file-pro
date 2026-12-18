using System.IO;
using System.Security.Cryptography;
using AlgFilePro.Models;
using Microsoft.VisualBasic.FileIO;

namespace AlgFilePro.Services;

public sealed class DuplicateAndDiskService
{
    public List<object> GetDiskUsageSummary()
    {
        var list = new List<object>();
        foreach (var drive in DriveInfo.GetDrives())
        {
            if (!drive.IsReady || drive.DriveType != DriveType.Fixed)
                continue;

            double totalGb = Math.Round(drive.TotalSize / 1024d / 1024d / 1024d, 1);
            double freeGb = Math.Round(drive.AvailableFreeSpace / 1024d / 1024d / 1024d, 1);
            double usedGb = Math.Round(totalGb - freeGb, 1);

            list.Add(new
            {
                letter = drive.Name.TrimEnd('\\'),
                label = string.IsNullOrWhiteSpace(drive.VolumeLabel) ? "قرص محلي" : drive.VolumeLabel,
                totalGb,
                usedGb,
                freeGb
            });
        }
        return list;
    }

    public List<DuplicateGroupDto> FindDuplicates(IEnumerable<string> rootFolders)
    {
        var sizeBuckets = new Dictionary<long, List<FileInfo>>();

        foreach (var folder in rootFolders.Where(Directory.Exists))
        {
            try
            {
                foreach (var path in Directory.EnumerateFiles(folder, "*", System.IO.SearchOption.AllDirectories))
                {
                    try
                    {
                        var fi = new FileInfo(path);
                        if (fi.Length == 0) continue;
                        if (!sizeBuckets.TryGetValue(fi.Length, out var bucket))
                        {
                            bucket = new List<FileInfo>();
                            sizeBuckets[fi.Length] = bucket;
                        }
                        bucket.Add(fi);
                    }
                    catch
                    {
                        // ignore inaccessible file
                    }
                }
            }
            catch
            {
                // ignore inaccessible folder
            }
        }

        var hashGroups = new Dictionary<string, List<FileInfo>>(StringComparer.OrdinalIgnoreCase);

        foreach (var kv in sizeBuckets.Where(b => b.Value.Count > 1))
        {
            foreach (var fi in kv.Value)
            {
                try
                {
                    using var stream = new FileStream(fi.FullName, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
                    var hashBytes = SHA256.HashData(stream);
                    var hashHex = Convert.ToHexString(hashBytes).ToLowerInvariant();
                    if (!hashGroups.TryGetValue(hashHex, out var list))
                    {
                        list = new List<FileInfo>();
                        hashGroups[hashHex] = list;
                    }
                    list.Add(fi);
                }
                catch
                {
                    // skip locked file
                }
            }
        }

        var result = new List<DuplicateGroupDto>();
        foreach (var hg in hashGroups.Where(g => g.Value.Count > 1))
        {
            var ordered = hg.Value.OrderBy(f => f.CreationTimeUtc).ToList();
            result.Add(new DuplicateGroupDto
            {
                Id = $"dup-{hg.Key[..10]}",
                Sha256 = hg.Key,
                FileType = ordered[0].Extension.TrimStart('.').ToUpperInvariant(),
                SizeBytes = ordered[0].Length,
                Files = ordered.Select((f, idx) => new DuplicateFileDto
                {
                    Id = Guid.NewGuid().ToString("N")[..8],
                    FileName = f.Name,
                    FullPath = f.FullName,
                    SizeBytes = f.Length,
                    ModifiedAt = f.LastWriteTime.ToString("yyyy-MM-dd HH:mm"),
                    IsOriginal = idx == 0,
                    SelectedForRecycle = idx > 0
                }).ToList()
            });
        }

        return result;
    }

    public (int RecycledCount, List<string> Errors) SendDuplicatesToRecycleBin(IEnumerable<string> filePaths)
    {
        int recycled = 0;
        var errors = new List<string>();

        foreach (var path in filePaths)
        {
            try
            {
                if (File.Exists(path))
                {
                    FileSystem.DeleteFile(
                        path,
                        UIOption.OnlyErrorDialogs,
                        RecycleOption.SendToRecycleBin);
                    recycled++;
                }
            }
            catch (Exception ex)
            {
                errors.Add($"تعذر نقل الملف ({Path.GetFileName(path)}) لسلة المهملات: {ex.Message}");
            }
        }

        return (recycled, errors);
    }
}
