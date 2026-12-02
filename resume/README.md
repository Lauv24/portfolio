# Resume source

`resume.html` is the source for `public/Manav_Gandhi_Resume.pdf` (the file the site serves).

ATS rules kept on purpose: one column, real text (no images, icons or tables), standard section
names, dates on the role line, links written out in full. Keep it to one A4 page.

Rebuild (PowerShell):

    $edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
    Start-Process $edge -Wait -ArgumentList "--headless=new","--disable-gpu","--no-pdf-header-footer","--user-data-dir=$env:TEMP\resume-print","--print-to-pdf=$PWD\resume\Manav_Gandhi_Resume.pdf","file:///$($PWD -replace '\','/')/resume/resume.html"
    Copy-Item resume\Manav_Gandhi_Resume.pdf public\Manav_Gandhi_Resume.pdf
