# Roda cenários numa CÓPIA OCULTA E SOMENTE LEITURA da planilha e grava os resultados (referência para validar o app).
# Uso: cenarios.ps1 -Aba 'Calc Torque' -Cenarios cen.json -Colunas C,D -De 4 -Ate 70 -Saida ref.json
# cen.json = [ { "C5": "A36", "C6": 1000, "C10": "" }, ... ]   ("" limpa a célula)
param([string]$Aba, [string]$Cenarios, [string[]]$Colunas = @('C', 'D'), [int]$De = 1, [int]$Ate = 150, [string]$Saida,
      [string]$Planilha = 'C:\Users\Henri\Desktop\DESENVOLVIMENTO - Eng. Henrique.xlsm')
$ErrorActionPreference = 'Stop'
. "$env:USERPROFILE\.claude\skills\planilha-desenvolvimento-excel\scripts\xlcom.ps1"
$lista = [IO.File]::ReadAllText($Cenarios) | ConvertFrom-Json
$wbk = Open-Hidden $Planilha
try {
  $ws = $wbk.Worksheets.Item($Aba)
  $res = @()
  foreach ($c in @($lista)) {
    foreach ($p in $c.PSObject.Properties) {
      $cel = $ws.Range($p.Name)
      if ($null -eq $p.Value -or [string]$p.Value -eq '') { $cel.ClearContents() | Out-Null }
      elseif ($p.Value -is [string]) { $cel.Value2 = $p.Value } else { $cel.Value2 = [double]$p.Value }
    }
    $wbk.Application.CalculateFull()
    $v = [ordered]@{}
    for ($r = $De; $r -le $Ate; $r++) {
      foreach ($col in $Colunas) {
        $cel = $ws.Range("$col$r")
        if (-not $cel.HasFormula) { continue }
        $x = $cel.Value2
        if ($x -is [int]) { $x = 'ERRO' }            # #DIV/0!, #N/D… chegam como inteiro
        if ($null -eq $x) { $x = '' }
        $v["$col$r"] = $x
      }
    }
    $res += [ordered]@{ ent = $c; v = $v }
  }
} finally { Close-Hidden }
[IO.File]::WriteAllText($Saida, ($res | ConvertTo-Json -Depth 6), (New-Object Text.UTF8Encoding $false))
"cenários: $($res.Count) | células por cenário: $($res[0].v.Count)"
