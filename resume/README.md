# Resume source

`build_resume.py` is the single source for both files:

- `Manav_Gandhi_Resume.pdf` (also copied to `public/`, which the site serves)
- `Manav_Gandhi_Resume.docx` (Word version, for job portals that prefer .docx)

ATS rules kept on purpose: one column, standard fonts (PDF uses base-14 Helvetica, so no
embedded subset fonts that some ATS reject), no images, icons or text boxes, standard section
names, dates on the role line, links written out in full. One A4 page.

Rebuild:

    pip install reportlab python-docx
    python resume/build_resume.py
    copy resume\Manav_Gandhi_Resume.pdf public\Manav_Gandhi_Resume.pdf
