@echo off
rem Opens the three website designs for the owner meeting. Works without internet.
rem Keep this window open while presenting; close it when done.
cd /d "%~dp0.."
start "" "http://127.0.0.1:5178/concepts/"
python -m http.server 5178 --bind 127.0.0.1
