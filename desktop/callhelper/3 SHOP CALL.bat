@echo off
chcp 65001 >nul
cd /d "%~dp0"
title ROSE CALL - SHOP OWNER
set N=
set S=
set /p N=দোকান মালিকের নম্বর: 
set /p S=দোকানের নাম (না জানলে শুধু ENTER): 
py -3.12 rose_call.py "%N%" --shop "%S%"
pause
