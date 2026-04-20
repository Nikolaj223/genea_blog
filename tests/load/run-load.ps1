param(
  [string]$BaseUrl = "http://localhost:8091",
  [string[]]$Paths = @("/", "/articles.html", "/data/articles.json", "/dist/main.js"),
  [int]$Requests = 200,
  [int]$Workers = 10,
  [switch]$UseExistingServer
)

$ErrorActionPreference = "Stop"

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$serverScript = Join-Path $projectRoot "serve.ps1"
$serverProcess = $null
$serverPort = ([System.Uri]$BaseUrl).Port

Write-Host "Load test is starting..."
Write-Host "This test can run for 20-90 seconds depending on Requests and Workers."
if ($UseExistingServer) {
  Write-Host "Using existing server at $BaseUrl"
  Write-Host "Make sure serve.ps1 is already running in another PowerShell window."
}
else {
  Write-Host "Temporary local server will be started automatically."
}

function Wait-ServerReady {
  param(
    [string]$Url,
    [int]$Attempts = 30,
    [int]$DelayMs = 500
  )

  for ($attempt = 1; $attempt -le $Attempts; $attempt++) {
    try {
      $null = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 3
      return
    }
    catch {
      Start-Sleep -Milliseconds $DelayMs
    }
  }

  throw "Server did not start in time: $Url"
}

if ($Workers -lt 1) {
  throw "Workers must be >= 1."
}

if ($Requests -lt 1) {
  throw "Requests must be >= 1."
}

$normalizedBaseUrl = $BaseUrl.TrimEnd("/")
$targetUris = foreach ($path in $Paths) {
  if ([string]::IsNullOrWhiteSpace($path)) {
    continue
  }

  if ($path.StartsWith("/")) {
    "$normalizedBaseUrl$path"
  }
  else {
    "$normalizedBaseUrl/$path"
  }
}

if (-not $targetUris -or $targetUris.Count -eq 0) {
  throw "Provide at least one path to test."
}

$serializedTargetUris = $targetUris -join "`n"

if (-not $UseExistingServer) {
  $serverProcess = Start-Process `
    -FilePath "C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe" `
    -ArgumentList "-ExecutionPolicy Bypass -File `"$serverScript`" -Port $serverPort" `
    -PassThru `
    -WindowStyle Hidden
}

try {
  Write-Host "Waiting for server readiness..."
  Wait-ServerReady -Url "$BaseUrl/"
  Write-Host "Server is ready. Launching parallel requests..."

  $jobs = @()
  $baseCount = [math]::Floor($Requests / $Workers)
  $remainder = $Requests % $Workers
  $totalStopwatch = [System.Diagnostics.Stopwatch]::StartNew()

  for ($workerIndex = 0; $workerIndex -lt $Workers; $workerIndex++) {
    $workerRequests = $baseCount
    if ($workerIndex -lt $remainder) {
      $workerRequests += 1
    }

    if ($workerRequests -le 0) {
      continue
    }

    $jobs += Start-Job -ArgumentList $serializedTargetUris, $workerRequests, ($workerIndex + 1) -ScriptBlock {
      param([string]$SerializedUris, [int]$Count, [int]$WorkerId)

      $Uris = $SerializedUris -split "`n" | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }

      $durations = New-Object System.Collections.Generic.List[double]
      $errors = 0

      for ($requestIndex = 0; $requestIndex -lt $Count; $requestIndex++) {
        $uri = $Uris[$requestIndex % $Uris.Count]
        $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()

        try {
          $response = Invoke-WebRequest -Uri $uri -UseBasicParsing -TimeoutSec 10
          if ($response.StatusCode -lt 200 -or $response.StatusCode -ge 300) {
            $errors += 1
          }
        }
        catch {
          $errors += 1
        }
        finally {
          $stopwatch.Stop()
          $durations.Add($stopwatch.Elapsed.TotalMilliseconds)
        }
      }

      $measure = $durations | Measure-Object -Average -Maximum -Minimum -Sum

      [pscustomobject]@{
        WorkerId  = $WorkerId
        Requests  = $Count
        Errors    = $errors
        AverageMs = [math]::Round($measure.Average, 2)
        MinMs     = [math]::Round($measure.Minimum, 2)
        MaxMs     = [math]::Round($measure.Maximum, 2)
        SumMs     = [math]::Round($measure.Sum, 2)
      }
    }
  }

  $results = $jobs | Wait-Job | Receive-Job
  $jobs | Remove-Job -Force | Out-Null
  $totalStopwatch.Stop()

  $totalRequests = ($results | Measure-Object -Property Requests -Sum).Sum
  $totalErrors = ($results | Measure-Object -Property Errors -Sum).Sum
  $totalDurationMs = ($results | Measure-Object -Property SumMs -Sum).Sum
  $averageMs = if ($totalRequests) { [math]::Round($totalDurationMs / $totalRequests, 2) } else { 0 }
  $throughput = if ($totalStopwatch.Elapsed.TotalSeconds -gt 0) {
    [math]::Round($totalRequests / $totalStopwatch.Elapsed.TotalSeconds, 2)
  }
  else {
    0
  }

  Write-Host "Load test completed"
  Write-Host "Base URL:    $BaseUrl"
  Write-Host "Requests:    $totalRequests"
  Write-Host "Workers:     $Workers"
  Write-Host "Errors:      $totalErrors"
  Write-Host "Avg time:    $averageMs ms"
  Write-Host "Throughput:  $throughput req/sec"
  Write-Host "Paths:"
  foreach ($uri in $targetUris) {
    Write-Host "  - $uri"
  }

  Write-Host ""
  Write-Host "Per worker:"
  $results | Sort-Object WorkerId | Format-Table WorkerId, Requests, Errors, AverageMs, MinMs, MaxMs -AutoSize

  if ($totalErrors -gt 0) {
    throw "Load test failed: $totalErrors requests ended with errors."
  }

  if ($averageMs -gt 500) {
    Write-Warning "Average response time is above 500 ms. The site works, but performance should be checked."
  }

  Write-Host ""
  Write-Host "Load test passed: 0 request errors."
}
finally {
  if ($serverProcess) {
    Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
  }
}
