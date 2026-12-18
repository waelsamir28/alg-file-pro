using System.Text.Json;
using AlgFilePro.Models;
using AlgFilePro.Services;
using Microsoft.Web.WebView2.Wpf;

namespace AlgFilePro.Bridge;

public sealed class WebViewBridge
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    private readonly WebView2 _webView;
    private readonly UndoHistoryService _historyService;
    private readonly SmartSortingService _sortingService;
    private readonly DuplicateAndDiskService _duplicateService;
    private readonly BatchRenamerService _renamerService;
    private readonly FolderWatcherService _watcherService;
    private readonly WorkspaceGeneratorService _workspaceService;
    private readonly VaultAndFlattenerService _vaultService;
    private readonly WindowsShellService _shellService;

    public WindowsIntegrationConfigDto CurrentWindowsConfig { get; private set; }

    public WebViewBridge(
        WebView2 webView,
        UndoHistoryService historyService,
        SmartSortingService sortingService,
        DuplicateAndDiskService duplicateService,
        BatchRenamerService renamerService,
        FolderWatcherService watcherService,
        WorkspaceGeneratorService workspaceService,
        VaultAndFlattenerService vaultService,
        WindowsShellService shellService)
    {
        _webView = webView;
        _historyService = historyService;
        _sortingService = sortingService;
        _duplicateService = duplicateService;
        _renamerService = renamerService;
        _watcherService = watcherService;
        _workspaceService = workspaceService;
        _vaultService = vaultService;
        _shellService = shellService;

        CurrentWindowsConfig = _shellService.LoadConfig(_historyService.HistoryFilePath);

        _watcherService.FileEventLogged += log =>
        {
            EmitEvent("watcher:fileEvent", log);
        };
    }

    public async Task HandleMessageAsync(string rawJson)
    {
        string requestId = string.Empty;
        try
        {
            using var doc = JsonDocument.Parse(rawJson);
            var root = doc.RootElement;
            requestId = root.GetProperty("requestId").GetString() ?? string.Empty;
            var action = root.GetProperty("action").GetString() ?? string.Empty;
            root.TryGetProperty("payload", out var payload);

            object? data = action switch
            {
                "app:initialize" => new
                {
                    history = _historyService.LoadHistory(),
                    windowsConfig = CurrentWindowsConfig
                },
                "sort:dryRun" => HandleDryRun(payload),
                "sort:apply" => HandleApplySort(payload),
                "history:undo" => HandleUndo(payload),
                "duplicates:sendToRecycleBin" => HandleRecycleDuplicates(payload),
                "rename:applyBatch" => HandleBatchRename(payload),
                "templates:createWorkspace" => HandleCreateWorkspace(payload),
                "flattener:execute" => HandleFlatten(payload),
                "shelf:compressZip" => HandleShelfZip(payload),
                "windows:updateIntegration" => HandleUpdateWindowsConfig(payload),
                _ => new { message = $"تم استلام الأمر: {action}" }
            };

            await SendResponseAsync(requestId, ok: true, data: data, error: null);
        }
        catch (Exception ex)
        {
            await SendResponseAsync(requestId, ok: false, data: null, error: ex.Message);
        }
    }

    private object HandleDryRun(JsonElement payload)
    {
        var folders = payload.GetProperty("sourceFolders").Deserialize<List<string>>(JsonOptions) ?? new();
        var dest = payload.GetProperty("destinationRoot").GetString() ?? @"D:\ALG_Organized";
        return _sortingService.DryRunScan(folders, dest);
    }

    private object HandleApplySort(JsonElement payload)
    {
        var items = payload.GetProperty("items").Deserialize<List<SortItemDto>>(JsonOptions) ?? new();
        var dest = payload.GetProperty("destinationRoot").GetString() ?? @"D:\ALG_Organized";
        var (movedCount, errors, tx) = _sortingService.ApplySort(items, dest);
        return new { movedCount, errors, transaction = tx };
    }

    private object HandleUndo(JsonElement payload)
    {
        var txId = payload.GetProperty("txId").GetString() ?? string.Empty;
        var (restoredCount, errors) = _historyService.UndoTransaction(txId);
        return new { restoredCount, errors };
    }

    private object HandleRecycleDuplicates(JsonElement payload)
    {
        var paths = payload.GetProperty("paths").Deserialize<List<string>>(JsonOptions) ?? new();
        var (recycledCount, errors) = _duplicateService.SendDuplicatesToRecycleBin(paths);
        return new { recycledCount, errors };
    }

    private object HandleBatchRename(JsonElement payload)
    {
        var pairs = payload.GetProperty("pairs").Deserialize<List<BatchRenamePairDto>>(JsonOptions) ?? new();
        var (renamedCount, errors, tx) = _renamerService.ApplyBatchRename(pairs);
        return new { renamedCount, errors, transaction = tx };
    }

    private object HandleCreateWorkspace(JsonElement payload)
    {
        var projectName = payload.GetProperty("projectName").GetString() ?? "New_Project";
        var basePath = payload.GetProperty("basePath").GetString() ?? @"D:\Projects";
        var tpl = payload.GetProperty("template");
        var folders = tpl.GetProperty("folders").Deserialize<List<string>>(JsonOptions) ?? new();
        var starterFiles = tpl.GetProperty("starterFiles").Deserialize<List<string>>(JsonOptions) ?? new();
        var createdPath = _workspaceService.CreateProjectWorkspace(basePath, projectName, folders, starterFiles);
        return new { createdPath };
    }

    private object HandleFlatten(JsonElement payload)
    {
        var rootPath = payload.GetProperty("rootPath").GetString() ?? string.Empty;
        var (extractedCount, tx) = _vaultService.FlattenFolder(rootPath);
        return new { extractedCount, transaction = tx };
    }

    private object HandleShelfZip(JsonElement payload)
    {
        var items = payload.GetProperty("items").Deserialize<List<DropShelfItemDto>>(JsonOptions) ?? new();
        var zipName = payload.GetProperty("zipName").GetString() ?? "ALG_Package.zip";
        var destDir = payload.GetProperty("destinationDir").GetString() ?? @"D:\ALG_Collected_Batch";
        var zipPath = _vaultService.CreateZipFromDropShelf(items, destDir, zipName);
        return new { zipPath };
    }

    private object HandleUpdateWindowsConfig(JsonElement payload)
    {
        var cfg = payload.Deserialize<WindowsIntegrationConfigDto>(JsonOptions);
        if (cfg is not null)
        {
            CurrentWindowsConfig = cfg;
            _shellService.ApplyAndSaveConfig(cfg);
        }
        return CurrentWindowsConfig;
    }

    private async Task SendResponseAsync(string requestId, bool ok, object? data, string? error)
    {
        var json = JsonSerializer.Serialize(new { requestId, ok, data, error }, JsonOptions);
        await _webView.Dispatcher.InvokeAsync(() =>
        {
            _webView.CoreWebView2?.PostWebMessageAsJson(json);
        });
    }

    public void EmitEvent(string eventName, object payload)
    {
        var json = JsonSerializer.Serialize(new { @event = eventName, payload }, JsonOptions);
        _webView.Dispatcher.InvokeAsync(() =>
        {
            _webView.CoreWebView2?.PostWebMessageAsJson(json);
        });
    }
}
