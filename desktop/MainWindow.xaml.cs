using System.ComponentModel;
using System.Drawing;
using System.IO;
using System.Windows;
using System.Windows.Forms;
using AlgFilePro.Bridge;
using AlgFilePro.Services;
using Microsoft.Web.WebView2.Core;

namespace AlgFilePro;

public partial class MainWindow : Window
{
    private readonly UndoHistoryService _historyService = new();
    private readonly SmartSortingService _sortingService;
    private readonly DuplicateAndDiskService _duplicateService = new();
    private readonly BatchRenamerService _renamerService;
    private readonly FolderWatcherService _watcherService;
    private readonly WorkspaceGeneratorService _workspaceService = new();
    private readonly VaultAndFlattenerService _vaultService;
    private readonly WindowsShellService _shellService;

    private WebViewBridge? _bridge;
    private NotifyIcon? _trayIcon;
    private bool _forceExit;
    private readonly string? _initialSortFolder;

    public MainWindow(string? initialSortFolder = null, bool startMinimized = false)
    {
        InitializeComponent();
        _initialSortFolder = initialSortFolder;

        _sortingService = new SmartSortingService(_historyService);
        _renamerService = new BatchRenamerService(_historyService);
        _watcherService = new FolderWatcherService(_historyService);
        _vaultService = new VaultAndFlattenerService(_historyService);
        _shellService = new WindowsShellService(_historyService);

        InitializeTrayIcon();
        Loaded += async (_, _) => await InitializeWebViewAsync();

        if (startMinimized)
        {
            WindowState = WindowState.Minimized;
            Hide();
        }
    }

    private void InitializeTrayIcon()
    {
        _trayIcon = new NotifyIcon
        {
            Icon = SystemIcons.Application,
            Text = "ALG-FILE-PRO — مراقب الملفات الذكي",
            Visible = true
        };

        var menu = new ContextMenuStrip();
        menu.Items.Add("فتح نافذة ALG-FILE-PRO", null, (_, _) => RestoreFromTray());
        menu.Items.Add("خروج نهائي", null, (_, _) =>
        {
            _forceExit = true;
            _trayIcon.Visible = false;
            System.Windows.Application.Current.Shutdown();
        });

        _trayIcon.ContextMenuStrip = menu;
        _trayIcon.DoubleClick += (_, _) => RestoreFromTray();
    }

    private void RestoreFromTray()
    {
        Show();
        WindowState = WindowState.Normal;
        Activate();
    }

    protected override void OnClosing(CancelEventArgs e)
    {
        if (!_forceExit && (_bridge?.CurrentWindowsConfig.MinimizeToTray ?? true))
        {
            e.Cancel = true;
            Hide();
            _trayIcon?.ShowBalloonTip(
                2500,
                "ALG-FILE-PRO",
                "يواصل البرنامج مراقبة المجلدات الحية بهدوء في شريط النظام.",
                ToolTipIcon.Info);
            return;
        }

        _watcherService.Dispose();
        _trayIcon?.Dispose();
        base.OnClosing(e);
    }

    private async Task InitializeWebViewAsync()
    {
        var userDataFolder = Path.Combine(_historyService.DataDirectory, "WebView2Data");
        Directory.CreateDirectory(userDataFolder);

        var env = await CoreWebView2Environment.CreateAsync(null, userDataFolder);
        await WebView.EnsureCoreWebView2Async(env);

        WebView.CoreWebView2.Settings.IsStatusBarEnabled = false;
        WebView.CoreWebView2.Settings.AreDefaultContextMenusEnabled = true;

        _bridge = new WebViewBridge(
            WebView,
            _historyService,
            _sortingService,
            _duplicateService,
            _renamerService,
            _watcherService,
            _workspaceService,
            _vaultService,
            _shellService);

        WebView.CoreWebView2.WebMessageReceived += async (_, args) =>
        {
            var rawJson = args.WebMessageAsJson;
            if (!string.IsNullOrWhiteSpace(rawJson) && _bridge is not null)
            {
                // WebMessageAsJson returns a JSON string if posted via JSON.stringify
                var unwrapped = rawJson.StartsWith("\"")
                    ? System.Text.Json.JsonSerializer.Deserialize<string>(rawJson) ?? rawJson
                    : rawJson;
                await _bridge.HandleMessageAsync(unwrapped);
            }
        };

        var wwwroot = Path.Combine(AppContext.BaseDirectory, "wwwroot");
        Directory.CreateDirectory(wwwroot);

        WebView.CoreWebView2.SetVirtualHostNameToFolderMapping(
            "algfilepro.local",
            wwwroot,
            CoreWebView2HostResourceAccessKind.Allow);

        WebView.CoreWebView2.NavigationCompleted += (_, _) =>
        {
            // Start default watched folders (Desktop & Downloads)
            _watcherService.StartWatching("wf-downloads", Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads"));
            _watcherService.StartWatching("wf-desktop",
                Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory));

            if (!string.IsNullOrWhiteSpace(_initialSortFolder))
            {
                _bridge.EmitEvent("contextMenu:sortFolder", new { folderPath = _initialSortFolder });
            }
        };

        WebView.CoreWebView2.Navigate("https://algfilepro.local/index.html");
    }
}
