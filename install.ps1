<#
.SYNOPSIS
  Universal installer for Code Video Studio on Windows (PowerShell).
.DESCRIPTION
  Installs the single plugin or its skills into Antigravity, Claude Code, Gemini CLI,
  Codex CLI, OpenCode, and/or universal ~/.agents/skills/.
.EXAMPLE
  .\install.ps1 -Targets antigravity,claude,codex,opencode,agents
  .\install.ps1 -All -Copy
  .\install.ps1 -Targets codex,opencode -RouterOnly
#>
[CmdletBinding()]
param(
  [ValidateSet('antigravity', 'claude', 'gemini', 'codex', 'opencode', 'agents')]
  [string[]]$Targets = @(),
  [switch]$All,
  [switch]$Copy,
  [switch]$RouterOnly,
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$RepoDir = Split-Path -Parent $MyInvocation.MyCommand.Path

if ($All) {
  $Targets = @('antigravity', 'claude', 'gemini', 'codex', 'opencode', 'agents')
}
if ($Targets.Count -eq 0) {
  Write-Host "Specify -Targets <list> or -All. Valid targets: antigravity, claude, gemini, codex, opencode, agents"
  exit 1
}

function Install-Entry([string]$Src, [string]$Dst) {
  $Parent = Split-Path -Parent $Dst
  if ($DryRun) {
    Write-Host "[dry-run] $(if ($Copy) { 'copy' } else { 'junction' }) $Dst -> $Src"
    return
  }
  if (-not (Test-Path $Parent)) { New-Item -ItemType Directory -Path $Parent -Force | Out-Null }
  if (Test-Path $Dst) {
    Write-Host "skip (already exists): $Dst"
    return
  }
  if ($Copy) {
    Copy-Item -Path $Src -Destination $Dst -Recurse
    $GitDir = Join-Path $Dst '.git'
    if (Test-Path $GitDir) { Remove-Item -Path $GitDir -Recurse -Force }
    Write-Host "copied: $Dst"
  } else {
    New-Item -ItemType Junction -Path $Dst -Target $Src | Out-Null
    Write-Host "linked (junction): $Dst -> $Src"
  }
}

function Install-Skills([string]$DestRoot) {
  if ($RouterOnly) {
    Install-Entry (Join-Path $RepoDir 'skills\code-video-studio') (Join-Path $DestRoot 'code-video-studio')
    Write-Host "Note: -RouterOnly exposes only the router. Sibling kit paths resolve inside $RepoDir\skills\."
    return
  }
  Get-ChildItem -Path (Join-Path $RepoDir 'skills') -Directory | ForEach-Object {
    if (Test-Path (Join-Path $_.FullName 'SKILL.md')) {
      Install-Entry $_.FullName (Join-Path $DestRoot $_.Name)
    }
  }
}

foreach ($t in $Targets) {
  Write-Host "=== Target: $t ==="
  switch ($t) {
    'antigravity' { Install-Entry $RepoDir (Join-Path $HOME '.gemini\config\plugins\code-video-studio') }
    'claude'      { Install-Entry $RepoDir (Join-Path $HOME '.claude\plugins\code-video-studio') }
    'gemini'      { Install-Entry $RepoDir (Join-Path $HOME '.gemini\extensions\code-video-studio') }
    'codex'       { Install-Skills (Join-Path $HOME '.codex\skills') }
    'opencode'    { Install-Skills (Join-Path $HOME '.config\opencode\skills') }
    'agents'      { Install-Skills (Join-Path $HOME '.agents\skills') }
  }
}

Write-Host "Done. Restart or refresh your agent if it caches skill directories."
