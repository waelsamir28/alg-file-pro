using System.IO;
using System.Text.Json;
using AlgFilePro.Models;

namespace AlgFilePro.Services;

public sealed class UndoHistoryService
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        WriteIndented = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    private readonly object _syncLock = new();
    public string DataDirectory { get; }
    public string HistoryFilePath { get; }

    public UndoHistoryService()
    {
        var localAppData = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        DataDirectory = Path.Combine(localAppData, "ALG-FILE-PRO");
        Directory.CreateDirectory(DataDirectory);
        HistoryFilePath = Path.Combine(DataDirectory, "history.json");
    }

    public List<UndoTransactionDto> LoadHistory()
    {
        lock (_syncLock)
        {
            if (!File.Exists(HistoryFilePath))
                return new List<UndoTransactionDto>();

            try
            {
                var json = File.ReadAllText(HistoryFilePath);
                return JsonSerializer.Deserialize<List<UndoTransactionDto>>(json, JsonOptions)
                       ?? new List<UndoTransactionDto>();
            }
            catch
            {
                return new List<UndoTransactionDto>();
            }
        }
    }

    public void SaveHistory(List<UndoTransactionDto> transactions)
    {
        lock (_syncLock)
        {
            Directory.CreateDirectory(DataDirectory);
            var tempPath = HistoryFilePath + ".tmp";
            var json = JsonSerializer.Serialize(transactions, JsonOptions);
            File.WriteAllText(tempPath, json);
            File.Move(tempPath, HistoryFilePath, overwrite: true);
        }
    }

    public void RecordTransaction(UndoTransactionDto transaction)
    {
        transaction.StorageLocation = HistoryFilePath;
        var list = LoadHistory();
        list.Insert(0, transaction);
        if (list.Count > 250)
            list = list.Take(250).ToList();
        SaveHistory(list);
    }

    public (int RestoredCount, List<string> Errors) UndoTransaction(string txId)
    {
        var list = LoadHistory();
        var tx = list.FirstOrDefault(t => t.Id == txId);
        if (tx is null)
            throw new InvalidOperationException("لم يتم العثور على العملية المطلوبة في السجل المحلي.");
        if (tx.Undone)
            throw new InvalidOperationException("تم تنفيذ التراجع عن هذه العملية مسبقاً.");

        int restored = 0;
        var errors = new List<string>();

        foreach (var entry in Enumerable.Reverse(tx.Entries))
        {
            try
            {
                if (File.Exists(entry.DestinationPath))
                {
                    var originalDir = Path.GetDirectoryName(entry.SourcePath);
                    if (!string.IsNullOrEmpty(originalDir))
                        Directory.CreateDirectory(originalDir);

                    var targetPath = entry.SourcePath;
                    if (File.Exists(targetPath))
                    {
                        var baseName = Path.GetFileNameWithoutExtension(targetPath);
                        var ext = Path.GetExtension(targetPath);
                        targetPath = Path.Combine(originalDir ?? string.Empty, $"{baseName}_restored_{DateTime.Now:HHmmss}{ext}");
                    }

                    File.Move(entry.DestinationPath, targetPath);
                    restored++;
                }
            }
            catch (IOException ex)
            {
                errors.Add($"تعذرت استعادة ({entry.NewName}) لأن الملف قيد الاستخدام: {ex.Message}");
            }
            catch (UnauthorizedAccessException ex)
            {
                errors.Add($"صلاحيات غير كافية لاستعادة ({entry.NewName}): {ex.Message}");
            }
        }

        tx.Undone = true;
        SaveHistory(list);
        return (restored, errors);
    }
}
