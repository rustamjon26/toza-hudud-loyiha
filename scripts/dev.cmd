@echo off
cd /d D:\ekonazorat
set NODE_OPTIONS=--max-old-space-size=1024
set NEXT_TELEMETRY_DISABLED=1
"C:\Program Files\nodejs\node.exe" node_modules\next\dist\bin\next dev -p 3000
