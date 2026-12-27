@echo off
chcp 65001 >nul
cd /d "%~dp0"
title ROSE CALL - TEST
set N=
set /p N=যে নম্বরে কল দেবেন (কল ধরতে চাইলে শুধু ENTER): 
if "%N%"=="" (py -3.12 rose_call.py) else (py -3.12 rose_call.py "%N%")
pause
