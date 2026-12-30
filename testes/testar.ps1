# Confere o painel em cinco tamanhos de tela. Trabalha em uma cópia temporária: o painel não é alterado.
$ErrorActionPreference = "Stop"
$painel = Join-Path (Split-Path $PSScriptRoot) "painel"
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { throw "Não encontrei o Microsoft Edge em $edge" }
if (-not (Test-Path "$painel\dados.js")) { throw "Ainda não há dados. Rode antes o Atualizar painel.bat" }

$copia = Join-Path ([IO.Path]::GetTempPath()) "indicadores-teste-$PID"
New-Item -ItemType Directory -Force $copia | Out-Null
try {
  Copy-Item "$painel\*" $copia -Recurse
  Copy-Item "$PSScriptRoot\teste_tela.js" $copia
  $tag = '<script src="painel.js"></script>'
  [IO.File]::WriteAllText("$copia\teste.html", [IO.File]::ReadAllText("$copia\index.html").Replace($tag, $tag + '<script src="teste_tela.js"></script>'))
  $url = ([uri]"$copia\teste.html").AbsoluteUri

  # Parte 1 = Sinistros; parte 0 = os outros departamentos
  $testes = foreach ($janela in "1382,750", "1539,815", "1285,785", "1936,1053", "516,937") { foreach ($parte in 0, 1) {
    Start-ThreadJob -ThrottleLimit 6 -ArgumentList $edge, $url, $janela, $parte, $copia {
      param($edge, $url, $janela, $parte, $copia)
      $perfil = "$copia\perfil-$parte-$($janela.Replace(',', 'x'))"
      $tela = & $edge --headless=new --disable-gpu --user-data-dir="$perfil" --window-size=$janela --virtual-time-budget=400000 --dump-dom "$($url)?pt=$parte" 2>$null | Out-String
      if ($tela -notmatch '(?s)<pre id="res">(.*?)</pre>') { "FALHA janela $janela parte ${parte}: sem resultado"; return }
      $linhas = $Matches[1] -split "`n"; $falhas = @($linhas -match '^FALHA')
      "janela $janela parte $parte  ok: $(@($linhas -match '^ok').Count)  falhas: $($falhas.Count)"
      $falhas
    }
  } }
  $saida = $testes | Receive-Job -Wait -AutoRemoveJob
  $saida
}
finally { Remove-Item $copia -Recurse -Force -ErrorAction SilentlyContinue }
if ($saida -match '^FALHA') { exit 1 }
