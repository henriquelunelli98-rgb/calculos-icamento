# Reduz imagens grandes de img/consulta para no máximo 900 px de largura (mantém PNG e o nome do arquivo).
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$dir = Join-Path (Split-Path $PSScriptRoot -Parent) 'img\consulta'
$antes = 0; $depois = 0
foreach ($f in Get-ChildItem $dir -Filter *.png) {
  $antes += $f.Length
  $img = [System.Drawing.Image]::FromFile($f.FullName)
  if ($img.Width -gt 900) {
    $h = [int]($img.Height * 900 / $img.Width)
    $bmp = New-Object System.Drawing.Bitmap 900, $h
    $g = [System.Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'; $g.Clear([System.Drawing.Color]::White)
    $g.DrawImage($img, 0, 0, 900, $h); $g.Dispose(); $img.Dispose()
    $tmp = "$($f.FullName).tmp"; $bmp.Save($tmp, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
    Move-Item $tmp $f.FullName -Force
  } else { $img.Dispose() }
  $depois += (Get-Item $f.FullName).Length
}
"imagens: {0:N0} KB -> {1:N0} KB" -f ($antes / 1024), ($depois / 1024)
