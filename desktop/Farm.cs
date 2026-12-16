using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Web;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("晴芽农场")]
[assembly: AssemblyProduct("晴芽农场")]
[assembly: AssemblyVersion("2.0.0.0")]

static class Program
{
    public static byte[] Resource(string name)
    {
        using (var input = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        using (var buffer = new MemoryStream())
        {
            input.CopyTo(buffer);
            return buffer.ToArray();
        }
    }

    static Assembly Resolve(object sender, ResolveEventArgs args)
    {
        string name = new AssemblyName(args.Name).Name;
        if (name == "Microsoft.Web.WebView2.Core" || name == "Microsoft.Web.WebView2.WinForms")
            return Assembly.Load(Resource(name + ".dll"));
        return null;
    }

    [STAThread]
    public static void Main()
    {
        AppDomain.CurrentDomain.AssemblyResolve += Resolve;
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        bool first;
        using (var instance = new Mutex(true, @"Local\QingyaFarm-7BB71139", out first))
        {
            if (!first)
            {
                MessageBox.Show("晴芽农场已经在运行了。", "晴芽农场");
                return;
            }
            Application.Run(new FarmWindow());
        }
    }
}

sealed class FarmWindow : Form
{
    readonly string root = AppDomain.CurrentDomain.BaseDirectory;
    readonly WebView2 view = new WebView2();
    string saveFile;

    public FarmWindow()
    {
        Text = "晴芽农场 · 风铃岛";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        Rectangle area = Screen.PrimaryScreen.WorkingArea;
        ClientSize = new Size(Math.Min(1440, area.Width - 72), Math.Min(900, area.Height - 100));
        MinimumSize = new Size(800, 520);
        BackColor = Color.FromArgb(255, 249, 230);
        view.DefaultBackgroundColor = BackColor;
        view.Dock = DockStyle.Fill;
        Controls.Add(view);
        Shown += StartGame;
    }

    async void StartGame(object sender, EventArgs e)
    {
        try
        {
            string data = Directory.CreateDirectory(Path.Combine(root, "运行数据")).FullName;
            string saves = Directory.CreateDirectory(Path.Combine(root, "存档")).FullName;
            saveFile = Path.Combine(saves, "晴芽农场.json");
            string loader = Path.Combine(data, "WebView2Loader.dll");
            byte[] bytes = Program.Resource("WebView2Loader.dll");
            if (!File.Exists(loader) || !File.ReadAllBytes(loader).SequenceEqual(bytes))
                File.WriteAllBytes(loader, bytes);

            CoreWebView2Environment.SetLoaderDllFolderPath(data);
            var environment = await CoreWebView2Environment.CreateAsync(null, Path.Combine(data, "WebView2"));
            if (IsDisposed) return;
            await view.EnsureCoreWebView2Async(environment);
            var core = view.CoreWebView2;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.IsPinchZoomEnabled = false;
            core.Settings.IsSwipeNavigationEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.NavigationStarting += (o, args) => args.Cancel = args.Uri != "about:blank";
            core.NewWindowRequested += (o, args) => args.Handled = true;
            core.WebMessageReceived += SaveGame;
            core.NavigationCompleted += LoadGame;
            core.Navigate("about:blank");
        }
        catch (WebView2RuntimeNotFoundException)
        {
            Fail("请安装 Microsoft Edge WebView2 运行时，安装完成后再启动游戏。");
        }
        catch (Exception ex) { Fail(ex.Message); }
    }

    async void LoadGame(object sender, CoreWebView2NavigationCompletedEventArgs args)
    {
        try
        {
            var core = view.CoreWebView2;
            core.NavigationCompleted -= LoadGame;
            if (!args.IsSuccess) throw new Exception(args.WebErrorStatus.ToString());
            string data = File.Exists(saveFile) ? File.ReadAllText(saveFile) : "null";
            string init = "window.farmSave = JSON.parse(" + HttpUtility.JavaScriptStringEncode(data, true) + ");";
            string game = Encoding.UTF8.GetString(Program.Resource("game"));
            string result = await core.ExecuteScriptAsync("try {" + init + game +
                "\ntrue } catch(e) { String(e.message || e) }");
            if (result != "true") { Fail("无法载入游戏或存档。\n" + result); return; }
            view.Focus();
        }
        catch (Exception ex) { Fail(ex.Message); }
    }

    void SaveGame(object sender, CoreWebView2WebMessageReceivedEventArgs args)
    {
        try
        {
            string next = saveFile + ".tmp";
            File.WriteAllText(next, args.WebMessageAsJson, new UTF8Encoding(false));
            if (File.Exists(saveFile)) File.Replace(next, saveFile, null);
            else File.Move(next, saveFile);
        }
        catch (IOException) { view.CoreWebView2.PostWebMessageAsString("save-error"); }
        catch (UnauthorizedAccessException) { view.CoreWebView2.PostWebMessageAsString("save-error"); }
    }

    void Fail(string message)
    {
        if (IsDisposed) return;
        MessageBox.Show(this, message, "晴芽农场 · 启动失败", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        Close();
    }
}
