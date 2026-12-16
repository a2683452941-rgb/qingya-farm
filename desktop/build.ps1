param([string]$Bundler = "esbuild")
$ErrorActionPreference = "Stop"
Push-Location (Split-Path $PSScriptRoot)
try {
    & $Bundler src/main.js --bundle --minify --legal-comments=inline --loader:.css=text --outfile=desktop\game.bin
    if ($LASTEXITCODE) { throw "Unable to build game assets" }
    $compiler = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
    $cscArgs = @(
        "/nologo", "/target:winexe", "/platform:x64", "/optimize+", "/codepage:65001",
        "/win32icon:desktop\farm.ico", "/win32manifest:desktop\app.manifest",
        "/reference:System.Web.dll", "/resource:desktop\game.bin,game",
        "/resource:vendor\LICENSE,Three.LICENSE.txt", "/resource:desktop\sdk\LICENSE.txt,WebView2.LICENSE.txt",
        "/resource:desktop\sdk\WebView2Loader.dll,WebView2Loader.dll"
    )
    foreach ($dll in "Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll") {
        $cscArgs += "/reference:desktop\sdk\$dll"
        $cscArgs += "/resource:desktop\sdk\$dll,$dll"
    }
    & $compiler @cscArgs "/out:晴芽农场.exe" "desktop\Farm.cs"
    if ($LASTEXITCODE) { throw "Unable to compile desktop application" }
    Remove-Item -LiteralPath "desktop\game.bin"
} finally {
    Pop-Location
}

