namespace AlgFilePro.Models;

public sealed class SortItemDto
{
    public string Id { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string Extension { get; set; } = string.Empty;
    public string CategoryId { get; set; } = "other";
    public string CategoryLabel { get; set; } = string.Empty;
    public string CurrentPath { get; set; } = string.Empty;
    public string ProposedPath { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public string ModifiedAt { get; set; } = string.Empty;
    public bool Included { get; set; } = true;
    public string Status { get; set; } = "pending";
    public string? ErrorMessage { get; set; }
}

public sealed class UndoOperationEntryDto
{
    public string Id { get; set; } = string.Empty;
    public string SourcePath { get; set; } = string.Empty;
    public string DestinationPath { get; set; } = string.Empty;
    public string OriginalName { get; set; } = string.Empty;
    public string NewName { get; set; } = string.Empty;
    public string ActionType { get; set; } = "move";
}

public sealed class UndoTransactionDto
{
    public string Id { get; set; } = string.Empty;
    public string Timestamp { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string ActionType { get; set; } = "sort";
    public int ItemsCount { get; set; }
    public List<UndoOperationEntryDto> Entries { get; set; } = new();
    public bool Undone { get; set; }
    public string StorageLocation { get; set; } = string.Empty;
}

public sealed class WindowsIntegrationConfigDto
{
    public bool ContextMenuEnabled { get; set; } = true;
    public bool MinimizeToTray { get; set; } = true;
    public bool StartWithWindows { get; set; } = false;
    public bool TrayWatcherActive { get; set; } = true;
    public string DbPath { get; set; } = string.Empty;
}

public sealed class DuplicateFileDto
{
    public string Id { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string FullPath { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public string ModifiedAt { get; set; } = string.Empty;
    public bool IsOriginal { get; set; }
    public bool SelectedForRecycle { get; set; }
}

public sealed class DuplicateGroupDto
{
    public string Id { get; set; } = string.Empty;
    public string Sha256 { get; set; } = string.Empty;
    public string FileType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public List<DuplicateFileDto> Files { get; set; } = new();
}

public sealed class WatcherLogEntryDto
{
    public string Id { get; set; } = string.Empty;
    public string Timestamp { get; set; } = string.Empty;
    public string EventType { get; set; } = "Created";
    public string FileName { get; set; } = string.Empty;
    public string FolderPath { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public sealed class BatchRenamePairDto
{
    public string Id { get; set; } = string.Empty;
    public string OldFullName { get; set; } = string.Empty;
    public string NewFullName { get; set; } = string.Empty;
    public string FolderPath { get; set; } = string.Empty;
}

public sealed class DropShelfItemDto
{
    public string Id { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string SourcePath { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public string Extension { get; set; } = string.Empty;
}
