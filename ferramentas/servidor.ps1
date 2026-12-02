# Servidor local simples para testar o app no PC: http://localhost:8080
param([int]$Porta = 8080)
$raiz = Split-Path $PSScriptRoot -Parent
$tipos = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'; '.webmanifest' = 'application/manifest+json'; '.png' = 'image/png'; '.svg' = 'image/svg+xml' }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Porta/")
$l.Start()
"Servindo $raiz em http://localhost:$Porta/"
while ($l.IsListening) {
  $ctx = $l.GetContext()
  $p = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
  # gravação de imagem gerada no navegador (só PNG, só dentro de img/): POST /__salvar/img/nome.png  corpo = base64
  if ($ctx.Request.HttpMethod -eq 'POST' -and $p -match '^__salvar/(img/[A-Za-z0-9_\-]+\.png)$') {
    $rd = New-Object IO.StreamReader($ctx.Request.InputStream); $b64 = $rd.ReadToEnd()
    [IO.File]::WriteAllBytes((Join-Path $raiz $Matches[1]), [Convert]::FromBase64String($b64))
    $ctx.Response.StatusCode = 204; $ctx.Response.Close(); continue
  }
  if ($p -eq '') { $p = 'index.html' }
  $arq = Join-Path $raiz $p
  if ((Test-Path $arq -PathType Leaf) -and ([IO.Path]::GetFullPath($arq)).StartsWith($raiz)) {
    $b = [IO.File]::ReadAllBytes($arq)
    $ext = [IO.Path]::GetExtension($arq).ToLower()
    $ctx.Response.ContentType = $(if ($tipos[$ext]) { $tipos[$ext] } else { 'application/octet-stream' })
    $ctx.Response.Headers.Add('Cache-Control', 'no-store')
    $ctx.Response.OutputStream.Write($b, 0, $b.Length)
  } else { $ctx.Response.StatusCode = 404 }
  $ctx.Response.Close()
}
