using System.Diagnostics;
using System.IO;
using System.Text.Json;
using AlgFilePro.Models;
using Microsoft.Win32;

namespace AlgFilePro.Services;

public sealed class WindowsShellService
{
    private const string ContextMenuKeyDir = @"Software\Classes\Directory\shell\AlgFilePro";
    private const string ContextMenuKeyBg = @"Software\Classes\Directory\Background\shell\AlgFilePro";
    private const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
    private const string AppName = "ALG-FILE-PRO";

    private readonly string _settingsPath;

    public WindowsShellService(UndoHistoryService historyService)
    {
        _settingsPath = Path.Combine(historyService.DataDirectory, "settings.json");
    }

    public WindowsIntegrationConfigDto LoadConfig(string dbPath)
    {
        if (File.Exists(_settingsPath))
        {
            try
            {
                var json = File.ReadAllText(_settingsPath);
                var cfg = JsonSerializer.Deserialize<WindowsIntegrationConfigDto>(json);
                if (cfg is not null)
                {
                    cfg.DbPath = dbPath;
                    return cfg;
                }
            }
            catch
            {
                // fallback
            }
        }

        return new WindowsIntegrationConfigDto
        {
            ContextMenuEnabled = true,
            MinimizeToTray = true,
            StartWithWindows = false,
            TrayWatcherActive = true,
            DbPath = dbPath
        };
    }

    public void ApplyAndSaveConfig(WindowsIntegrationConfigDto config)
    {
        var json = JsonSerializer.Serialize(config, new JsonSerializerOptions { WriteIndented = true });
        File.WriteAllText(_settingsPath, json);

        SetContextMenuEnabled(config.ContextMenuEnabled);
        SetStartWithWindows(config.StartWithWindows);
    }

    private static void SetContextMenuEnabled(bool enabled)
    {
        try
        {
            var exePath = Process.GetCurrentProcess().MainModule?.FileName ?? string.Empty;
            if (enabled && !string.IsNullOrEmpty(exePath))
            {
                using (var key = Registry.CurrentUser.CreateSubKey(ContextMenuKeyDir))
                {
                    key.SetValue(string.Empty, "تنظيم بواسطة ALG-FILE-PRO");
                    key.SetValue("Icon", $"\"{exePath}\",0");
                    using var cmd = key.CreateSubKey("command");
                    cmd.SetValue(string.Empty, $"\"{exePath}\" --sort-folder \"%1\"");
                }

                using (var keyBg = Registry.CurrentUser.CreateSubKey(ContextMenuKeyBg))
                {
                    keyBg.SetValue(string.Empty, "تنظيم بواسطة ALG-FILE-PRO");
                    keyBg.SetValue("Icon", $"\"{exePath}\",0");
                    using var cmdBg = keyBg.CreateSubKey("command");
                    cmdBg.SetValue(string.Empty, $"\"{exePath}\" --sort-folder \"%V\"");
                }
            }
            else
            {
                Registry.CurrentUser.DeleteSubKeyTree(ContextMenuKeyDir, throwOnMissingSubKey: false);
                Registry.CurrentUser.DeleteSubKeyTree(ContextMenuKeyBg, throwOnMissingSubKey: false);
            }
        }
        catch
        {
            // Ignore registry permission issues in restricted sandboxes
        }
    }

    private static void SetStartWithWindows(bool enabled)
    {
        try
        {
            var exePath = Process.GetCurrentProcess().MainModule?.FileName ?? string.Empty;
            using var runKey = Registry.CurrentUser.OpenSubKey(RunKey, writable: true);
            if (runKey is null) return;

            if (enabled && !string.IsNullOrEmpty(exePath))
                runKey.SetValue(AppName, $"\"{exePath}\" --minimized");
            else
                runKey.DeleteValue(AppName, throwOnMissingValue: false);
        }
        catch
        {
            // ignore
        }
    }
}
