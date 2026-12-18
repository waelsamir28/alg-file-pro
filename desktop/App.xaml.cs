using System.Windows;

namespace AlgFilePro;

public partial class App : System.Windows.Application
{
    protected override void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);

        string? sortFolder = null;
        bool startMinimized = false;

        for (int i = 0; i < e.Args.Length; i++)
        {
            if (e.Args[i] == "--sort-folder" && i + 1 < e.Args.Length)
            {
                sortFolder = e.Args[i + 1];
                i++;
            }
            else if (e.Args[i] == "--minimized")
            {
                startMinimized = true;
            }
        }

        var mainWindow = new MainWindow(sortFolder, startMinimized);
        if (!startMinimized)
        {
            mainWindow.Show();
        }
    }
}
