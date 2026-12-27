@echo off
chcp 65001 >nul
cd /d "%~dp0"
title ROSE CALL - SETUP
echo ROSE CALL: প্রোগ্রামের ৪টা অংশ বসছে (pypi.org থেকে, ফ্রি)...
py -3.12 -m pip install --user -r requirements.txt
if errorlevel 1 echo সমস্যা হয়েছে। এই পর্দার ছবি তুলে দিন।
echo.
py -3.12 check.py
echo.
echo শেষ। এই জানালা বন্ধ করতে পারেন।
pause
