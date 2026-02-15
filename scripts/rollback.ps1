Write-Host "↩️ Voltando para o último commit (HARD RESET)..." -ForegroundColor Yellow
git reset --hard HEAD

Remove-Item -Recurse -Force ".\.next" -ErrorAction SilentlyContinue

Write-Host "✅ Rollback concluído. Subindo dev server..." -ForegroundColor Green
npm run dev
