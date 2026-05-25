$root = $PSScriptRoot
$port = 3000

$mimeTypes = @{
    '.html' = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.gif'  = 'image/gif'
    '.svg'  = 'image/svg+xml'
    '.pdf'  = 'application/pdf'
    '.ico'  = 'image/x-icon'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "Serving at http://localhost:$port"

while ($listener.IsListening) {
    $ctx     = $listener.GetContext()
    $urlPath = $ctx.Request.Url.LocalPath
    if ($urlPath -eq '/') { $urlPath = '/index.html' }

    $filePath = Join-Path $root ($urlPath.TrimStart('/').Replace('/', '\'))
    $res      = $ctx.Response
    $res.Headers.Add('Cache-Control', 'no-cache')

    if (Test-Path $filePath -PathType Leaf) {
        $ext  = [System.IO.Path]::GetExtension($filePath).ToLower()
        $mime = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
        $res.StatusCode  = 200
        $res.ContentType = $mime

        $fileStream = [System.IO.File]::OpenRead($filePath)
        try {
            $fileStream.CopyTo($res.OutputStream)
        } finally {
            $fileStream.Close()
        }
    } else {
        $res.StatusCode = 404
        $body = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
        $res.OutputStream.Write($body, 0, $body.Length)
    }
    $res.OutputStream.Flush()
    $res.Close()
}
