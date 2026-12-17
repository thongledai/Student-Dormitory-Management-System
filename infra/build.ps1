
$ErrorActionPreference = "Stop"

# Xac dinh thu muc goc cua project
$ProjectRoot = Split-Path $PSScriptRoot -Parent

$SourceDir = Join-Path $PSScriptRoot ".sam-src"

# Xoa source build cu
if (Test-Path $SourceDir) {
    Remove-Item $SourceDir -Recurse -Force
}

# Tao thu muc dong goi
New-Item -ItemType Directory -Path $SourceDir |
    Out-Null

# Sao chep backend
Copy-Item `
    -Path "$ProjectRoot\backend" `
    -Destination $SourceDir `
    -Recurse

# Sao chep requirements.txt
Copy-Item `
    -Path "$ProjectRoot\backend\requirements.txt" `
    -Destination "$SourceDir\requirements.txt"

# Loai bo pytest khoi dependencies trien khai
Get-Content "$SourceDir\requirements.txt" |
    Where-Object {
        $_ -notmatch '^\s*pytest\b'
    } |
    Set-Content "$SourceDir\requirements.tmp" -Encoding ascii

Move-Item `
    "$SourceDir\requirements.tmp" `
    "$SourceDir\requirements.txt" `
    -Force

# Loai bo Python cache
Get-ChildItem $SourceDir `
    -Directory -Recurse -Force `
    -Filter "__pycache__" |
    Remove-Item -Recurse -Force

# Loai bo file moi truong neu co
Get-ChildItem $SourceDir `
    -File -Recurse -Force `
    -Filter ".env*" |
    Remove-Item -Force

Write-Host "Source preparation completed." `
    -ForegroundColor Green

# Build AWS SAM
Push-Location $ProjectRoot

try {
    sam build `
        --template-file infra/template.yaml `
        --build-dir .aws-sam/build `
        --use-container

    if ($LASTEXITCODE -ne 0) {
        throw "AWS SAM build failed."
    }
}
finally {
    Pop-Location
}
