@echo off
title NutriSmart - Starting...
color 0A
echo.
echo  ============================================
echo    NutriSmart AI Nutrition Platform
echo    Starting all services...
echo  ============================================
echo.

set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.19.10-hotspot

echo [1/2] Starting Spring Boot Backend on port 8080...
start "NutriSmart Backend" cmd /k "cd /d %~dp0nutrismart-backend && set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.19.10-hotspot && echo Starting NutriSmart Backend... && mvn spring-boot:run"

timeout /t 5 /nobreak > nul

echo [2/2] Starting React Web Frontend on port 3000...
start "NutriSmart Web" cmd /k "cd /d %~dp0nutrismart-web && echo Starting NutriSmart Web... && npm run dev"

echo.
echo  ============================================
echo    Services starting in separate windows!
echo.
echo    Backend:  http://localhost:8080
echo    Web App:  http://localhost:3000
echo.
echo    Wait 30 seconds then open:
echo    http://localhost:3000
echo  ============================================
echo.
timeout /t 3 /nobreak > nul
start http://localhost:3000
