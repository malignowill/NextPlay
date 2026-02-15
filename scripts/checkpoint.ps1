param(
  [string]$Message = "checkpoint: stable"
)

# backup leve do que costuma quebrar
$ts = Get-Date -Format "yyyyMMdd-HHmmss"
$files = @(".\app\layout.tsx", ".\app\page.tsx", ".\app\globals.css")
foreach ($f in $files) {
  if (Test-Path $f) { Copy-Item $f "$f.bak-$ts" -Force }
}

git add -A
git commit -m $Message 2>$null

Write-Host "✅ Checkpoint criado: $Message" -ForegroundColor Green
git --no-pager log -1 --oneline
