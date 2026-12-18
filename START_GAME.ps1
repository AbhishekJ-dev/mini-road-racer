$ErrorActionPreference = 'Stop'
$folder = $PSScriptRoot
Set-Location -LiteralPath $folder

# Find a free local port.
$port = 8765
while ($port -le 8865) {
    $listener = $null
    try {
        $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)
        $listener.Start(); $listener.Stop(); break
    } catch {
        if ($null -ne $listener) { try { $listener.Stop() } catch {} }
        $port++
    }
}
if ($port -gt 8865) { throw 'No available local port was found.' }

$pythonCmd = Get-Command py -ErrorAction SilentlyContinue
if ($pythonCmd) {
    $python = $pythonCmd.Source
    $arguments = @('-3','-m','http.server',[string]$port,'--bind','127.0.0.1')
} else {
    $pythonCmd = Get-Command python -ErrorAction SilentlyContinue
    if (-not $pythonCmd) { throw 'Python 3 was not found. Install Python 3 and enable Add Python to PATH.' }
    $python = $pythonCmd.Source
    $arguments = @('-m','http.server',[string]$port,'--bind','127.0.0.1')
}

# Start without redirecting both streams to the same file (PowerShell rejects that).
$server = Start-Process -FilePath $python -ArgumentList $arguments -WorkingDirectory $folder -WindowStyle Hidden -PassThru
$url = "http://127.0.0.1:$port/index.html"
$ready = $false
for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 350
    try {
        $response = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2
        if ($response.StatusCode -eq 200) { $ready = $true; break }
    } catch {}
    if ($server.HasExited) { break }
}
if (-not $ready) {
    if (-not $server.HasExited) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue }
    throw 'The local server did not respond. Confirm Python 3 is installed and all ZIP files were extracted.'
}
Start-Process $url
Write-Host "Game opened: $url"
Write-Host 'Keep this folder in place while playing.'
Start-Sleep -Seconds 2
