$targets = @(".\app\layout.tsx", ".\app\page.tsx", ".\app\globals.css")

foreach ($t in $targets) {
  $pattern = "$t.bak-*"
  $bak = Get-ChildItem $pattern -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if ($bak) {
    Copy-Item $bak.FullName $t -Force
    Write-Host "✅ Restaurado: $t  <=  $($bak.Name)" -ForegroundColor Green
  } else {
    Write-Host "ℹ️ Sem backup encontrado para: $t" -ForegroundColor DarkGray
  }
}

Remove-Item -Recurse -Force ".\.next" -ErrorAction SilentlyContinue
npm run dev
