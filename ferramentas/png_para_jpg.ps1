# Converte PNGs grandes (> 120 KB) de img/consulta em JPEG (qualidade 82, fundo branco) e atualiza as referências nos JSON e JS.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$raiz = Split-Path $PSScriptRoot -Parent
$dir = Join-Path $raiz 'img\consulta'
$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$par = New-Object System.Drawing.Imaging.EncoderParameters 1
$par.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 82L
$trocas = @{}
foreach ($f in Get-ChildItem $dir -Filter *.png | Where-Object { $_.Length -gt 120KB }) {
  $img = [System.Drawing.Image]::FromFile($f.FullName)
  $bmp = New-Object System.Drawing.Bitmap $img.Width, $img.Height
  $g = [System.Drawing.Graphics]::FromImage($bmp); $g.Clear([System.Drawing.Color]::White); $g.DrawImage($img, 0, 0, $img.Width, $img.Height); $g.Dispose(); $img.Dispose()
  $novo = [IO.Path]::ChangeExtension($f.FullName, '.jpg'); $bmp.Save($novo, $enc, $par); $bmp.Dispose()
  "{0}: {1:N0} KB -> {2:N0} KB" -f $f.Name, ($f.Length / 1024), ((Get-Item $novo).Length / 1024)
  Remove-Item $f.FullName
  $trocas["img/consulta/$($f.Name)"] = "img/consulta/$([IO.Path]::GetFileName($novo))"
}
$arqs = @(Get-ChildItem (Join-Path $raiz 'dados\consulta') -Filter *.json) + @(Get-Item (Join-Path $raiz 'js\calc-extras.js'))
foreach ($a in $arqs) {
  $t = [IO.File]::ReadAllText($a.FullName); $o = $t
  foreach ($k in $trocas.Keys) { $t = $t.Replace($k, $trocas[$k]) }
  if ($t -ne $o) { [IO.File]::WriteAllText($a.FullName, $t, (New-Object Text.UTF8Encoding $false)); "referências atualizadas: $($a.Name)" }
}
"total img/consulta: {0:N0} KB" -f ((Get-ChildItem $dir | Measure-Object Length -Sum).Sum / 1024)
