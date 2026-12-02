# Copia os binários do pacote ArtCraft/*Craft para ./bin antes de gerar o executável do Pauta Bot.
$origem = Join-Path $HOME '.cargo\bin'
$destino = Join-Path (Split-Path $PSScriptRoot -Parent) 'bin'
New-Item -ItemType Directory -Force -Path $destino | Out-Null

$crafts = @('photocraft-cli.exe', 'figcraft-cli.exe', 'vectorcraft-cli.exe', 'effectcraft-cli.exe', 'filmcraft-cli.exe', 'pdfcraft-cli.exe', 'deckcraft-cli.exe')
$copiados = @()
$faltando = @()

foreach ($c in $crafts) {
  $src = Join-Path $origem $c
  if (Test-Path $src) {
    Copy-Item -Path $src -Destination (Join-Path $destino $c) -Force
    $copiados += $c
  } else {
    $faltando += $c
  }
}

Write-Output ("Empacotados em ./bin (" + $copiados.Count + "): " + ($copiados -join ', '))
if ($faltando.Count -gt 0) {
  Write-Output ("Ausentes (" + $faltando.Count + "): " + ($faltando -join ', '))
}
