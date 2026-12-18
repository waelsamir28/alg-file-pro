using System.Collections.Concurrent;
using System.IO;
using System.IO.Compression;
using AlgFilePro.Models;

namespace AlgFilePro.Services;

public sealed class FolderWatcherService : IDisposable
{
    private readonly ConcurrentDictionary<string, FileSystemWatcher> _watchers = new();
    private readonly UndoHistoryService _historyService;

    public event Action<WatcherLogEntryDto>? FileEventLogged;

    public FolderWatcherService(UndoHistoryService historyService)
    {
        _historyService = historyService;
    }

    public void StartWatching(string id, string folderPath)
    {
        var expanded = Environment.ExpandEnvironmentVariables(folderPath);
        if (!Directory.Exists(expanded)) return;

        StopWatching(id);

        var watcher = new FileSystemWatcher(expanded)
        {
            IncludeSubdirectories = false,
            NotifyFilter = NotifyFilters.FileName | NotifyFilters.LastWrite | NotifyFilters.CreationTime,
            EnableRaisingEvents = true
        };

        watcher.Created += (_, e) => OnCreated(e.FullPath, e.Name ?? Path.GetFileName(e.FullPath), expanded);
        watcher.Renamed += (_, e) => OnRenamed(e.FullPath, e.Name ?? Path.GetFileName(e.FullPath), expanded);
        _watchers[id] = watcher;
    }

    public void StopWatching(string id)
    {
        if (_watchers.TryRemove(id, out var existing))
        {
            existing.EnableRaisingEvents = false;
            existing.Dispose();
        }
    }

    private void OnCreated(string fullPath, string fileName, string folderPath)
    {
        FileEventLogged?.Invoke(new WatcherLogEntryDto
        {
            Id = $"wl-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}",
            Timestamp = DateTime.Now.ToString("HH:mm:ss"),
            EventType = "Created",
            FileName = fileName,
            FolderPath = folderPath,
            Message = $"رصد المراقب ملفاً جديداً: {fileName}"
        });

        // Auto-extract ZIP rule demonstration
        if (Path.GetExtension(fileName).Equals(".zip", StringComparison.OrdinalIgnoreCase))
        {
            Task.Run(async () =>
            {
                await Task.Delay(750);
                try
                {
                    var extractDir = Path.Combine(folderPath, Path.GetFileNameWithoutExtension(fileName));
                    Directory.CreateDirectory(extractDir);
                    ZipFile.ExtractToDirectory(fullPath, extractDir, overwriteFiles: true);
                    FileEventLogged?.Invoke(new WatcherLogEntryDto
                    {
                        Id = $"wl-zip-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}",
                        Timestamp = DateTime.Now.ToString("HH:mm:ss"),
                        EventType = "RuleApplied",
                        FileName = fileName,
                        FolderPath = extractDir,
                        Message = $"تم فك ضغط الأرشيف تلقائياً إلى {extractDir}"
                    });
                }
                catch
                {
                    // File might still be downloading/locked
                }
            });
        }
    }

    private void OnRenamed(string fullPath, string fileName, string folderPath)
    {
        FileEventLogged?.Invoke(new WatcherLogEntryDto
        {
            Id = $"wl-ren-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}",
            Timestamp = DateTime.Now.ToString("HH:mm:ss"),
            EventType = "Renamed",
            FileName = fileName,
            FolderPath = folderPath,
            Message = $"رصد تحديث اسم الملف إلى: {fileName}"
        });
    }

    public int ArchiveInactiveFiles(string sourceFolder, string archiveFolder, int inactiveDays = 30)
    {
        if (!Directory.Exists(sourceFolder)) return 0;
        Directory.CreateDirectory(archiveFolder);

        var cutoff = DateTime.Now.AddDays(-inactiveDays);
        int archived = 0;
        var entries = new List<UndoOperationEntryDto>();

        foreach (var file in Directory.EnumerateFiles(sourceFolder))
        {
            try
            {
                var fi = new FileInfo(file);
                if (fi.LastAccessTime < cutoff)
                {
                    var dest = Path.Combine(archiveFolder, fi.Name);
                    File.Move(fi.FullName, dest, overwrite: false);
                    archived++;
                    entries.Add(new UndoOperationEntryDto
                    {
                        Id = Guid.NewGuid().ToString("N")[..8],
                        SourcePath = fi.FullName,
                        DestinationPath = dest,
                        OriginalName = fi.Name,
                        NewName = fi.Name,
                        ActionType = "move"
                    });
                }
            }
            catch
            {
                // skip locked or duplicate
            }
        }

        if (archived > 0)
        {
            _historyService.RecordTransaction(new UndoTransactionDto
            {
                Id = $"tx-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}",
                Timestamp = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"),
                Title = $"أرشفة تلقائية للملفات الخاملة ({archived} ملف)",
                ActionType = "rule",
                ItemsCount = archived,
                Entries = entries
            });
        }

        return archived;
    }

    public void Dispose()
    {
        foreach (var kv in _watchers)
        {
            kv.Value.Dispose();
        }
        _watchers.Clear();
    }
}
