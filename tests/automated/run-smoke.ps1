param(
  [string]$BaseUrl = "http://localhost:8091",
  [switch]$UseExistingServer
)

$ErrorActionPreference = "Stop"

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$serverScript = Join-Path $projectRoot "serve.ps1"
$serverProcess = $null
$serverPort = ([System.Uri]$BaseUrl).Port

Write-Host "Smoke test is starting..."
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

function Assert-Contains {
  param(
    [string]$Content,
    [string]$Expected,
    [string]$Label
  )

  if ($Content -notmatch [regex]::Escape($Expected)) {
    throw "Smoke test failed: '$Label' does not contain '$Expected'."
  }
}

function Test-Page {
  param(
    [string]$Url,
    [string[]]$Expected
  )

  $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
  if ($response.StatusCode -ne 200) {
    throw "Smoke test failed: $Url returned $($response.StatusCode)."
  }

  foreach ($item in $Expected) {
    Assert-Contains -Content $response.Content -Expected $item -Label $Url
  }

  Write-Host "[OK] $Url"
}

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

  Test-Page -Url "$BaseUrl/" -Expected @("GeneaBlog", 'id="mainContent"')
  Test-Page -Url "$BaseUrl/articles.html" -Expected @('id="articlesContent"', 'id="articleModal"')
  Test-Page -Url "$BaseUrl/login.html" -Expected @('id="loginContent"', "GeneaBlog")
  Test-Page -Url "$BaseUrl/register.html" -Expected @('id="registerContent"', "GeneaBlog")
  Test-Page -Url "$BaseUrl/profile.html" -Expected @('id="profileContent"', "GeneaBlog")
  Test-Page -Url "$BaseUrl/create-article.html" -Expected @('id="createArticleContent"', "GeneaBlog")
  Test-Page -Url "$BaseUrl/admin.html" -Expected @('id="adminContent"', "GeneaBlog")
  Test-Page -Url "$BaseUrl/css/style.css" -Expected @(".header-wrapper")
  Test-Page -Url "$BaseUrl/dist/main.js" -Expected @("renderHomePage", "geneablog_users", "renderAdminPage")

  $articlesPayload = Invoke-RestMethod -Uri "$BaseUrl/data/articles.json" -Method Get -TimeoutSec 5
  if (-not $articlesPayload.articles) {
    throw "Smoke test failed: data/articles.json must contain an 'articles' array."
  }

  $articles = @($articlesPayload.articles)
  if ($articles.Count -lt 1) {
    throw "Smoke test failed: data/articles.json returned 0 articles."
  }

  $firstArticle = $articles[0]
  if (-not $firstArticle.id -or -not $firstArticle.title) {
    throw "Smoke test failed: the first article must contain at least id and title."
  }

  Write-Host "[OK] GET /data/articles.json returned $($articles.Count) articles"

  $mockDbPayload = Invoke-RestMethod -Uri "$BaseUrl/data/mock-db.json" -Method Get -TimeoutSec 5
  if (-not $mockDbPayload.users -or -not $mockDbPayload.userArticles) {
    throw "Smoke test failed: data/mock-db.json must contain 'users' and 'userArticles'."
  }

  $mockUsers = @($mockDbPayload.users)
  if (-not ($mockUsers | Where-Object { $_.email -eq 'admin@geneablog.ru' })) {
    throw "Smoke test failed: admin@geneablog.ru must exist in data/mock-db.json."
  }

  Write-Host "[OK] GET /data/mock-db.json returned $($mockUsers.Count) users"
  Write-Host ""
  Write-Host "Smoke tests passed successfully."
}
finally {
  if ($serverProcess) {
    Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
  }
}
