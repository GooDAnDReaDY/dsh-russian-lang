# Устанавливает пользовательскую команду dsh с русской локализацией перед штатной в PATH.
# Для удаления из PATH повторно запустите сценарий с параметром -Uninstall.
param([switch]$Uninstall)
$ErrorActionPreference = 'Stop'

$localAppData = [Environment]::GetFolderPath('LocalApplicationData')
$destination = Join-Path $localAppData 'dsh-russian-lang\dsh-cli-ru'
$legacyDestination = Join-Path $localAppData 'DevOS\dsh-cli-ru'

# Сохраняем исходные ссылки %SystemRoot% и тип значения Path в реестре.
$key = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Environment', $true)
try {
    $rawPath = [string]$key.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
    $parts = @($rawPath -split ';' | Where-Object {
        $_ -and $_.TrimEnd('\') -ine $destination -and $_.TrimEnd('\') -ine $legacyDestination
    })
    if (!$Uninstall) {
        $desktop = Get-Command dsh.cmd -All -ErrorAction SilentlyContinue | Where-Object {
            $exeCandidate = Join-Path (Split-Path $_.Source) '..\..\..\..\DeepSeek Harness.exe'
            Test-Path -LiteralPath $exeCandidate
        } | Select-Object -First 1

        $defaultCmd = Join-Path $localAppData 'Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd'
        if ($desktop) {
            $dshCmdPath = $desktop.Source
        } elseif (Test-Path -LiteralPath $defaultCmd) {
            $dshCmdPath = $defaultCmd
        } else {
            throw 'Не найдена штатная команда dsh.cmd из DSH Desktop.'
        }

        $exe = (Resolve-Path (Join-Path (Split-Path $dshCmdPath) '..\..\..\..\DeepSeek Harness.exe')).Path
        [void][IO.Directory]::CreateDirectory($destination)
        foreach ($file in 'dsh-cli-ru.cjs', 'dsh-cli-ru.json') {
            Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination $destination -Force
        }

        # Вычисляем относительный путь для cmd при совпадении диска, чтобы имя профиля не попадало в скрипт.
        $baseUri = [Uri]($destination + '\')
        $relativeExe = [Uri]::UnescapeDataString($baseUri.MakeRelativeUri([Uri]$exe).ToString()).Replace('/', '\')
        if (![IO.Path]::IsPathRooted($relativeExe) -and $relativeExe -notmatch '[^\x20-\x7E]|%') {
            $exeArg = "%~dp0$relativeExe"
        } elseif ($exe -notmatch '[^\x20-\x7E]|%') {
            $exeArg = $exe
        } else {
            throw 'Не удалось построить ASCII-безопасный путь к DSH Desktop.'
        }

        $entryArg = Join-Path (Split-Path $exeArg) 'resources\app.asar\dsh\node_modules\@deepseek-ai\dsh-desktop-host\lib\cli.js'
        $script = "@echo off`r`nsetlocal DisableDelayedExpansion`r`nset `"ELECTRON_RUN_AS_NODE=1`"`r`n`"$exeArg`" --expose-internals --require `"%~dp0dsh-cli-ru.cjs`" `"$entryArg`" %*`r`nexit /b %errorlevel%`r`n"
        [IO.File]::WriteAllText((Join-Path $destination 'dsh.cmd'), $script, [Text.Encoding]::ASCII)
        $parts = @($destination) + $parts
    } else {
        foreach ($dir in @($destination, $legacyDestination)) {
            if (Test-Path -LiteralPath $dir) {
                Remove-Item -LiteralPath $dir -Recurse -Force -ErrorAction SilentlyContinue
            }
        }
    }
    $kind = if ($key.GetValueNames() -contains 'Path') { $key.GetValueKind('Path') } else { [Microsoft.Win32.RegistryValueKind]::ExpandString }
    $key.SetValue('Path', ($parts -join ';'), $kind)
} finally {
    $key.Close()
}

$rest = @($env:Path -split ';' | Where-Object {
    $_ -and $_.TrimEnd('\') -ine $destination -and $_.TrimEnd('\') -ine $legacyDestination
})
if ($Uninstall) {
    $env:Path = $rest -join ';'
} else {
    $env:Path = (@($destination) + $rest) -join ';'
}

# Сообщаем Проводнику об изменении PATH для новых терминалов.
if (-not ('DshRussianLang.CliEnvironment' -as [type])) {
    Add-Type -Namespace DshRussianLang -Name CliEnvironment -MemberDefinition @"
[System.Runtime.InteropServices.DllImport("user32.dll", CharSet=System.CharSet.Unicode)]
public static extern System.IntPtr SendMessageTimeout(System.IntPtr hwnd, uint message, System.UIntPtr wParam, string lParam, uint flags, uint timeout, out System.UIntPtr result);
"@
}
$result = [UIntPtr]::Zero
[void][DshRussianLang.CliEnvironment]::SendMessageTimeout([IntPtr]0xffff, 0x001a, [UIntPtr]::Zero, 'Environment', 2, 1000, [ref]$result)
