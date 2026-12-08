# Extrai abas de consulta (tabelas + figuras) para dados/consulta/<id>.json e img/consulta/<id>-n.png
# Cópia oculta e somente leitura da planilha.
param([string[]]$Abas, [string]$Planilha = 'C:\Users\Henri\Desktop\DESENVOLVIMENTO - Eng. Henrique.xlsm')
$ErrorActionPreference = 'Stop'
. "$env:USERPROFILE\.claude\skills\planilha-desenvolvimento-excel\scripts\xlcom.ps1"
$raiz = Split-Path $PSScriptRoot -Parent
$dirJ = Join-Path $raiz 'dados\consulta'; $dirI = Join-Path $raiz 'img\consulta'
New-Item -ItemType Directory -Force $dirJ, $dirI | Out-Null
function Hex($bgr) { $b = ($bgr -shr 16) -band 255; $g = ($bgr -shr 8) -band 255; $r = $bgr -band 255; '#{0:x2}{1:x2}{2:x2}' -f $r, $g, $b }
function Id($n) { $s = $n.Trim().ToLower().Normalize([Text.NormalizationForm]::FormD); $s = -join ($s.ToCharArray() | Where-Object { [Globalization.CharUnicodeInfo]::GetUnicodeCategory($_) -ne 'NonSpacingMark' }); ($s -replace '[^a-z0-9]+', '-').Trim('-') }
$wbk = Open-Hidden $Planilha
$wbk.Application.ScreenUpdating = $false
try {
  foreach ($nome in $Abas) {
    $ws = $wbk.Worksheets.Item($nome); $id = Id $nome
    $ws.Activate()
    $ur = $ws.UsedRange; $r0 = $ur.Row; $c0 = $ur.Column; $nr = $ur.Rows.Count; $nc = $ur.Columns.Count
    # leitura da grade
    $cel = @{}; $ocup = New-Object 'bool[,]' ($nr + 1), ($nc + 1)
    for ($i = 1; $i -le $nr; $i++) {
      $row = $ws.Rows($r0 + $i - 1); if ($row.Hidden) { continue }
      for ($j = 1; $j -le $nc; $j++) {
        $c = $ws.Cells.Item($r0 + $i - 1, $c0 + $j - 1)
        if ($ws.Columns($c0 + $j - 1).Hidden) { continue }
        $ma = $c.MergeArea; $topo = ($ma.Row -eq $c.Row -and $ma.Column -eq $c.Column)
        if (-not $topo) { continue }
        $t = ([string]$c.Text).Trim()
        $fill = if ($c.Interior.ColorIndex -ne -4142 -and $c.Interior.Color -ne 16777215) { Hex([int]$c.Interior.Color) } else { '' }
        if ($t -eq '') { continue }   # células só com cor de fundo não entram
        if ($i -eq 1 -and $j -eq 1 -and $ma.Columns.Count -gt 3) { continue }   # título da aba (já aparece no topo do app)
        $o = [ordered]@{ t = $t }
        if ($ma.Rows.Count -gt 1) { $o.rs = $ma.Rows.Count }; if ($ma.Columns.Count -gt 1) { $o.cs = $ma.Columns.Count }
        if ($c.Font.Bold -eq $true) { $o.b = 1 }
        if ($fill) { $o.bg = $fill }
        $fc = [int]$c.Font.Color; if ($fc -ne 0 -and $fc -ne 1) { $o.fc = Hex $fc }
        $al = $c.HorizontalAlignment; if ($al -eq -4108 -or $al -eq 7) { $o.al = 'c' } elseif ($al -eq -4152) { $o.al = 'd' }
        $cel["$i,$j"] = $o
        if ($t -ne '') { for ($a = 0; $a -lt $ma.Rows.Count; $a++) { for ($b = 0; $b -lt $ma.Columns.Count; $b++) { if ($i + $a -le $nr -and $j + $b -le $nc) { $ocup[($i + $a), ($j + $b)] = $true } } } }
      }
    }
    # blocos: grupos de colunas separados por coluna vazia; dentro, grupos de linhas separados por 2+ linhas vazias
    $colTem = @(0) + (1..$nc | ForEach-Object { $j = $_; $x = $false; for ($i = 1; $i -le $nr; $i++) { if ($ocup[$i, $j]) { $x = $true; break } }; $x })
    $grupos = @(); $ini = 0
    for ($j = 1; $j -le $nc + 1; $j++) { $tem = ($j -le $nc) -and $colTem[$j]; if ($tem -and -not $ini) { $ini = $j }; if (-not $tem -and $ini) { $grupos += , @($ini, ($j - 1)); $ini = 0 } }
    $blocos = @()
    foreach ($g in $grupos) {
      $linTem = @(0) + (1..$nr | ForEach-Object { $i = $_; $x = $false; for ($j = $g[0]; $j -le $g[1]; $j++) { if ($ocup[$i, $j]) { $x = $true; break } }; $x })
      $ri = 0; $vaz = 0
      for ($i = 1; $i -le $nr + 2; $i++) {
        $tem = ($i -le $nr) -and $linTem[$i]
        if ($tem) { if (-not $ri) { $ri = $i }; $rf = $i; $vaz = 0 } else { $vaz++ }
        if ($ri -and ($vaz -ge 2 -or $i -gt $nr)) {
          $linhas = @()
          for ($a = $ri; $a -le $rf; $a++) { $L = @(); for ($b = $g[0]; $b -le $g[1]; $b++) { $k = "$a,$b"; if ($cel.ContainsKey($k)) { $x = $cel[$k]; $x.c = $b - $g[0]; $L += $x } }; $linhas += , $L }
          $topPt = $ws.Cells.Item($r0 + $ri - 1, 1).Top; $leftPt = $ws.Cells.Item(1, $c0 + $g[0] - 1).Left
          $blocos += [ordered]@{ ncol = $g[1] - $g[0] + 1; top = [int]$topPt; left = [int]$leftPt; linhas = $linhas }
          $ri = 0
        }
      }
    }
    # figuras: imagens/grupos inteiros; formas pequenas próximas viram uma figura só (recorte da área)
    $figs = @(); $k = 0
    $formas = @($ws.Shapes | Where-Object { $_.Name -notmatch 'Logo HL|Botão|Button|CommandButton|shape_0|ComboBox' -and $_.Visible -and $_.Width -gt 0 })
    $grandes = @($formas | Where-Object { ($_.Type -in 13, 6, 11) -and $_.Width -ge 40 -and $_.Height -ge 30 })
    $pequenas = @($formas | Where-Object { $grandes -notcontains $_ })
    $caixas = @()
    foreach ($s in $pequenas) {
      $bx = @($s.Left, $s.Top, ($s.Left + $s.Width), ($s.Top + $s.Height)); $junta = $false
      for ($q = 0; $q -lt $caixas.Count; $q++) { $c = $caixas[$q]; if ($bx[0] -le $c[2] + 25 -and $bx[2] -ge $c[0] - 25 -and $bx[1] -le $c[3] + 25 -and $bx[3] -ge $c[1] - 25) { $caixas[$q] = @([math]::Min($c[0], $bx[0]), [math]::Min($c[1], $bx[1]), [math]::Max($c[2], $bx[2]), [math]::Max($c[3], $bx[3])); $junta = $true; break } }
      if (-not $junta) { $caixas += , $bx }
    }
    $saida = @()
    foreach ($s in $grandes) { $saida += , @('forma', $s, $s.Left, $s.Top, $s.Width, $s.Height) }
    foreach ($c in $caixas) { if (($c[2] - $c[0]) -ge 30 -and ($c[3] - $c[1]) -ge 20) { $saida += , @('area', $null, $c[0], $c[1], ($c[2] - $c[0]), ($c[3] - $c[1])) } }
    foreach ($f in $saida) {
      $k++; $arq = "$dirI\$id-$k.png"; $ok = $false
      foreach ($t in 1..3) {
        try {
          if ($f[0] -eq 'forma') { $f[1].CopyPicture(1, 2) }
          else {
            # área de células que cobre a caixa das formas pequenas (a cópia da área leva as formas junto)
            $x0 = $f[2] - 4; $y0 = $f[3] - 4; $x1 = $f[2] + $f[4] + 4; $y1 = $f[3] + $f[5] + 4
            $ca = 1; while ($ws.Columns($ca + 1).Left -le $x0) { $ca++ }; $cb = $ca; while ($ws.Columns($cb + 1).Left -lt $x1) { $cb++ }
            $ra = 1; while ($ws.Rows($ra + 1).Top -le $y0) { $ra++ }; $rb = $ra; while ($ws.Rows($rb + 1).Top -lt $y1) { $rb++ }
            $ws.Range($ws.Cells.Item($ra, $ca), $ws.Cells.Item($rb, $cb)).CopyPicture(1, 2)
          }
          $co = $ws.ChartObjects().Add(0, 0, [double]$f[4] + 8, [double]$f[5] + 8); $co.Activate(); $co.Chart.Paste()
          $co.Chart.Export($arq) | Out-Null; $co.Delete() | Out-Null; $ok = $true; break
        } catch { try { foreach ($o in @($ws.ChartObjects())) { $o.Delete() | Out-Null } } catch {}; Start-Sleep -Seconds 1 }
      }
      if ($ok) { $figs += [ordered]@{ src = "img/consulta/$id-$k.png"; top = [int]$f[3]; left = [int]$f[2]; w = [int]$f[4]; h = [int]$f[5] } }
    }
    $titulo = ([string]$ws.Range('A1').MergeArea.Cells.Item(1).Text).Trim(); if (-not $titulo) { $titulo = $nome.Trim() }
    $dados = [ordered]@{ id = $id; aba = $nome.Trim(); titulo = $titulo; blocos = $blocos; figuras = $figs }
    [IO.File]::WriteAllText("$dirJ\$id.json", ($dados | ConvertTo-Json -Depth 8 -Compress), (New-Object Text.UTF8Encoding $false))
    "{0}: {1} blocos, {2} figuras, {3} células" -f $nome.Trim(), $blocos.Count, $figs.Count, $cel.Count
  }
} finally { Close-Hidden }
