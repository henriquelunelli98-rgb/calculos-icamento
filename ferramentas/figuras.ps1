# Exporta as figuras (imagens, grupos, diagramas) de uma aba para img/<Prefixo>-<n>.png (cópia oculta, somente leitura).
param([string]$Aba, [string]$Prefixo, [string]$Planilha = 'C:\Users\Henri\Desktop\DESENVOLVIMENTO - Eng. Henrique.xlsm')
$ErrorActionPreference = 'Stop'
. "$env:USERPROFILE\.claude\skills\planilha-desenvolvimento-excel\scripts\xlcom.ps1"
$dir = Join-Path (Split-Path $PSScriptRoot -Parent) 'img'
$wbk = Open-Hidden $Planilha
try {
  $ws = $wbk.Worksheets.Item($Aba)
  $ws.Activate()
  $i = 0
  foreach ($sh in @($ws.Shapes)) {
    if ($sh.Name -match 'Sumário|Botão|Logo' -or $sh.Type -eq 8 -or $sh.Type -eq 12) { continue }   # botões e controles
    if ($sh.Width -lt 40 -or $sh.Height -lt 30) { continue }
    $i++; $arq = "$dir\$Prefixo-$i.png"; $ok = $false
    foreach ($t in 1..3) {
      try {
        $sh.CopyPicture(1, 2)
        $co = $ws.ChartObjects().Add(0, 0, $sh.Width, $sh.Height); $co.Activate(); $co.Chart.Paste()
        $co.Chart.Export($arq) | Out-Null; $co.Delete() | Out-Null; $ok = $true; break
      } catch { try { foreach ($o in @($ws.ChartObjects())) { $o.Delete() | Out-Null } } catch {}; Start-Sleep -Seconds 2 }
    }
    "{0}-{1}.png <- {2} ({3}) {4}" -f $Prefixo, $i, $sh.Name, $sh.TopLeftCell.Address(0, 0), $(if ($ok) { 'ok' } else { 'FALHOU' })
  }
} finally { Close-Hidden }
