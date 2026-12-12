@echo off
chcp 65001 >nul
echo กำลังสร้างโฟลเดอร์เก็บงาน KPI 2569 (ม.ค. - ธ.ค.)...

set BASE=KPI_2569_Monthly_Archive
mkdir "%BASE%" 2>nul

for %%M in (01_Jan 02_Feb 03_Mar 04_Apr 05_May 06_Jun 07_Jul 08_Aug 09_Sep 10_Oct 11_Nov 12_Dec) do (
    mkdir "%BASE%\%%M\01_Excel_Source" 2>nul
    mkdir "%BASE%\%%M\02_Survey_Forms" 2>nul
    mkdir "%BASE%\%%M\03_Dashboard_Export" 2>nul
    mkdir "%BASE%\%%M\04_CAPA_Evidence" 2>nul
)

echo สร้างโฟลเดอร์เก็บงานเรียบร้อยแล้วที่: %CD%\%BASE%
pause