<#
.SYNOPSIS
  Cria um PSD base de campanha no PhotoCraft com a árvore de pastas padrão da skill designer-photocraft.
.EXAMPLE
  .\novo-template.ps1 -Formato 4x5 -Nome gaya_bf25
  .\novo-template.ps1 -Formato 9x16 -Nome netpack_bf25 -Lut warm
#>
param(
  [ValidateSet('4x5','9x16','1x1','16x9')] [string]$Formato = '4x5',
  [string]$Nome = 'campanha',
  [ValidateSet('none','warm','cool','tealOrange','bleachBypass','fadedFilm','monoContrast')] [string]$Lut = 'none',
  [string]$Pasta = 'C:\Users\vinni\creative-studio-hub\workspace'
)

$cli = 'C:\Users\vinni\creative-studio-hub\tools\photocraft\target\release\photocraft-cli.exe'
if (-not (Test-Path $cli)) { Write-Error "photocraft-cli não encontrado em $cli"; exit 1 }

$tam = @{ '4x5' = @(1080,1350); '9x16' = @(1080,1920); '1x1' = @(1080,1080); '16x9' = @(1920,1080) }[$Formato]
$out = Join-Path $Pasta "$($Nome)_$($Formato).psd"

function J($o) { ($o | ConvertTo-Json -Compress) -replace '"', '\"' }

$cmdArgs = @(
  'run', '--new', (J @{ width = $tam[0]; height = $tam[1]; background = 'white'; name = "$Nome-$Formato" }),
  '--cmd', 'layer.new.group', '--params', (J @{ name = '06_FUNDO_CENARIO' }),
  '--cmd', 'layer.new.group', '--params', (J @{ name = '05_HERO_PRODUTO' }),
  '--cmd', 'layer.new.group', '--params', (J @{ name = '04_PROVA_ELEMENTOS' }),
  '--cmd', 'layer.newAdjustmentLayer.colorLookup', '--params', (J @{ lut = $Lut }),
  '--cmd', 'layer.new.layer', '--params', (J @{ name = '03_GRAO_UNIFICADOR'; mode = 'Overlay'; fillNeutral = $true }),
  '--cmd', 'filter.noise.addNoise', '--params', (J @{ amount = 1.5; distribution = 'gaussian'; monochromatic = $true }),
  '--cmd', 'layer.new.group', '--params', (J @{ name = '02_TEXTO_CTA' }),
  '--cmd', 'layer.new.group', '--params', (J @{ name = '01_SAFE_ZONES' }),
  '--out', $out
)

& $cli @cmdArgs | Out-Null
if ($LASTEXITCODE -ne 0) { Write-Error 'Falha ao criar o template.'; exit $LASTEXITCODE }
Write-Output "Template criado: $out ($($tam[0])x$($tam[1]), LUT=$Lut)"
