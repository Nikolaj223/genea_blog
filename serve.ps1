param(
  [int]$Port = 8091,
  [string]$BindHost = "127.0.0.1"
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$ipAddress = [System.Net.Dns]::GetHostAddresses($BindHost) |
  Where-Object { $_.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork } |
  Select-Object -First 1

if (-not $ipAddress) {
  throw "Could not resolve IPv4 address for '$BindHost'."
}

$listener = [System.Net.Sockets.TcpListener]::new($ipAddress, $Port)
$prefix = "http://$BindHost`:$Port/"

function Get-ContentType {
  param([string]$Path)

  switch ([System.IO.Path]::GetExtension($Path).ToLowerInvariant()) {
    ".html" { "text/html; charset=utf-8" }
    ".css"  { "text/css; charset=utf-8" }
    ".js"   { "application/javascript; charset=utf-8" }
    ".json" { "application/json; charset=utf-8" }
    ".png"  { "image/png" }
    ".jpg"  { "image/jpeg" }
    ".jpeg" { "image/jpeg" }
    ".gif"  { "image/gif" }
    ".svg"  { "image/svg+xml" }
    ".webp" { "image/webp" }
    ".ico"  { "image/x-icon" }
    default { "application/octet-stream" }
  }
}

function Get-ReasonPhrase {
  param([int]$StatusCode)

  switch ($StatusCode) {
    200 { "OK" }
    403 { "Forbidden" }
    404 { "Not Found" }
    405 { "Method Not Allowed" }
    500 { "Internal Server Error" }
    default { "OK" }
  }
}

function Send-Response {
  param(
    [System.Net.Sockets.NetworkStream]$Stream,
    [int]$StatusCode,
    [byte[]]$BodyBytes,
    [string]$ContentType,
    [string]$Method = "GET"
  )

  if (-not $BodyBytes) {
    $BodyBytes = [byte[]]::new(0)
  }

  $writer = [System.IO.StreamWriter]::new($Stream, [System.Text.Encoding]::ASCII, 1024, $true)
  $writer.NewLine = "`r`n"
  $writer.WriteLine("HTTP/1.1 $StatusCode $(Get-ReasonPhrase -StatusCode $StatusCode)")
  $writer.WriteLine("Date: $(Get-Date -Format r)")
  $writer.WriteLine("Server: GeneaStaticServer")
  $writer.WriteLine("Connection: close")
  $writer.WriteLine("Content-Type: $ContentType")
  $writer.WriteLine("Content-Length: $($BodyBytes.Length)")
  $writer.WriteLine("")
  $writer.Flush()

  if ($Method -eq "GET" -and $BodyBytes.Length -gt 0) {
    $Stream.Write($BodyBytes, 0, $BodyBytes.Length)
    $Stream.Flush()
  }
}

function Send-TextResponse {
  param(
    [System.Net.Sockets.NetworkStream]$Stream,
    [int]$StatusCode,
    [string]$Message,
    [string]$Method = "GET"
  )

  $bytes = [System.Text.Encoding]::UTF8.GetBytes($Message)
  Send-Response -Stream $Stream -StatusCode $StatusCode -BodyBytes $bytes -ContentType "text/plain; charset=utf-8" -Method $Method
}

try {
  $listener.Start()
  Write-Host "Serving static files from $projectRoot"
  Write-Host "Open $prefix"
  Write-Host "Press Ctrl+C to stop the server."

  while ($true) {
    $client = $listener.AcceptTcpClient()

    try {
      $stream = $client.GetStream()
      $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $requestLine = $reader.ReadLine()

      if ([string]::IsNullOrWhiteSpace($requestLine)) {
        continue
      }

      while ($reader.ReadLine()) {
      }

      $parts = $requestLine.Split(" ")
      if ($parts.Count -lt 2) {
        Send-TextResponse -Stream $stream -StatusCode 500 -Message "Invalid request."
        continue
      }

      $method = $parts[0].ToUpperInvariant()
      $rawTarget = $parts[1]

      if ($method -notin @("GET", "HEAD")) {
        Send-TextResponse -Stream $stream -StatusCode 405 -Message "Method not allowed." -Method $method
        continue
      }

      $pathOnly = $rawTarget.Split("?")[0]
      $relativePath = [System.Uri]::UnescapeDataString($pathOnly.TrimStart("/"))

      if ([string]::IsNullOrWhiteSpace($relativePath)) {
        $relativePath = "index.html"
      }

      $safeRelativePath = $relativePath -replace "/", [System.IO.Path]::DirectorySeparatorChar
      $resolvedPath = [System.IO.Path]::GetFullPath((Join-Path $projectRoot $safeRelativePath))

      if (-not $resolvedPath.StartsWith($projectRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
        Send-TextResponse -Stream $stream -StatusCode 403 -Message "Forbidden." -Method $method
        continue
      }

      if (Test-Path -LiteralPath $resolvedPath -PathType Container) {
        $resolvedPath = Join-Path $resolvedPath "index.html"
      }

      if (-not (Test-Path -LiteralPath $resolvedPath -PathType Leaf)) {
        Send-TextResponse -Stream $stream -StatusCode 404 -Message "Not found." -Method $method
        continue
      }

      $fileBytes = [System.IO.File]::ReadAllBytes($resolvedPath)
      Send-Response -Stream $stream -StatusCode 200 -BodyBytes $fileBytes -ContentType (Get-ContentType -Path $resolvedPath) -Method $method
    }
    catch {
      if ($stream) {
        Send-TextResponse -Stream $stream -StatusCode 500 -Message "Internal server error."
      }

      Write-Warning $_
    }
    finally {
      if ($reader) {
        $reader.Dispose()
      }

      if ($stream) {
        $stream.Dispose()
      }

      $client.Dispose()
      $reader = $null
      $stream = $null
    }
  }
}
finally {
  $listener.Stop()
}
