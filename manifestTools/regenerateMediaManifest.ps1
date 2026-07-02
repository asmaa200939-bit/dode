# Regenerates a unified manifest for all media.
# Creates: ./assets/media-manifest.json
# Source folders: ./assets/images, ./assets/videos, ./assets/music (and optional ./assets/screenshots)
# Includes ALL media it finds (recursively) and stores paths relative to project root.

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Definition

$srcImages = Join-Path $root 'assets\images'
$srcVideos = Join-Path $root 'assets\videos'
$srcMusic  = Join-Path $root 'assets\music'

$assetsDir = Join-Path $root 'assets'
if(-not (Test-Path $assetsDir)){ New-Item -ItemType Directory -Path $assetsDir | Out-Null }

$outFile = Join-Path $assetsDir 'media-manifest.json'

function Get-Files($path, $exts){
  if(-not (Test-Path $path)){ return @() }
  $files = Get-ChildItem -Path $path -File -Recurse |
    Where-Object { $exts -contains $_.Extension.TrimStart('.').ToLower() }

  return $files | ForEach-Object {
    $full = $_.FullName
    # Convert to relative path from project root
    $rel = $full.Substring($root.Length).TrimStart('\\','/')
    $rel = $rel -replace '\\','/'
    $rel
  }
}

# Extensions
$imageExts = @('jpg','jpeg','png','webp','gif')
$videoExts = @('mp4','webm','mkv')
$audioExts = @('mp3','ogg','wav','m4a')

$images = Get-Files -path $srcImages -exts $imageExts
$videos = Get-Files -path $srcVideos -exts $videoExts
$audios = Get-Files -path $srcMusic  -exts $audioExts

# Screenshots (optional) can be inside images; detect by folder name
$screenshots = $images | Where-Object { $_ -match '/screenshots/' -or $_ -match '\\screenshots\\' }
$photos = $images | Where-Object { $_ -notmatch '/screenshots/' -and $_ -notmatch '\\screenshots\\' }

# Stable sorting
$photos = $photos | Sort-Object
$screenshots = $screenshots | Sort-Object
$videos = $videos | Sort-Object
$audios = $audios | Sort-Object

$manifest = [ordered]@{
  generatedAt = (Get-Date).ToString('o')
  photos = $photos
  screenshots = $screenshots
  videos = $videos
  music = $audios
  musicDefault = if($audios.Count -gt 0){ $audios[0] } else { $null }
  videoDefault = if($videos.Count -gt 0){ $videos[0] } else { $null }
}

$manifestJson = $manifest | ConvertTo-Json -Depth 6
Set-Content -Path $outFile -Value $manifestJson -Encoding UTF8

Write-Host "Wrote manifest: $outFile"
