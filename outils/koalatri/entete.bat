@echo off
chcp 65001 >nul
title Koalatri
set "KT_FICHIER=%~f0"
set "KT_SOURCE=%~1"
set "KT_DEST=%~2"
powershell -NoProfile -ExecutionPolicy Bypass -STA -Command "$t=[IO.File]::ReadAllText($env:KT_FICHIER,[Text.Encoding]::UTF8); $p=[regex]::Split($t,'(?m)^#=[A-Z]+=#\r?\n'); & ([scriptblock]::Create($p[1])) $p[2] $p[3]"
if "%~2"=="" pause
exit /b
