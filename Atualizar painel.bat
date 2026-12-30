@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Atualizando o painel de indicadores. Leva cerca de 1 minuto.
echo.
python gerar_dados.py
if errorlevel 1 (
  echo.
  echo O painel NAO foi atualizado. Veja a mensagem acima.
  pause
  exit /b 1
)
echo.
start "" "painel\index.html"
pause
