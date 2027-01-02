"""Build Manav_Gandhi_Resume.pdf and .docx from one source.

Why not print HTML from a browser: browsers embed fonts as Type0/CID subsets, and some ATS
parsers (ResumeGo, older Taleo-style systems) reject those as "non-standard fonts". This script
writes the PDF with the standard Helvetica font (base-14, WinAnsi text) so every parser can read it,
and a .docx with plain paragraphs (no tables, text boxes, headers or images).

Run:  python build_resume.py      (needs: pip install reportlab python-docx)
"""

from pathlib import Path

HERE = Path(__file__).parent

NAME = "Manav Gandhi"
HEADLINE = "Data Analyst | Business Analyst | BI Developer | AI Engineer"
CONTACT = [
    ("Mumbai, India (IST)", None),
    ("+91-8850297701", None),
    ("manavhdgandhi@gmail.com", "mailto:manavhdgandhi@gmail.com"),
    ("linkedin.com/in/manav-gandhi-083a96284", "https://www.linkedin.com/in/manav-gandhi-083a96284"),
    ("github.com/Lauv24", "https://github.com/Lauv24"),
    ("manavhdgandhi.vercel.app", "https://manavhdgandhi.vercel.app"),
]

EXPERIENCE_HEADING = "Professional Experience"
SKILLS_FIRST = True  # True puts skills right after the summary
DOCX_SIDE, DOCX_TOP, DOCX_BOTTOM, DOCX_SIZE = 12.7, 12.7, 12.7, 10.1  # Word file: margins in mm, text size
SUMMARY = (
    "Data Analyst with nearly 2 years of experience in payments fraud (NPCI) and SaaS operations (Lockated). "
    "At NPCI, analysed up to 2 million payments a day in SQL to find fraud rings. "
    "At Lockated, designed 30+ usage dashboards, took 9 operational dashboards live and built 2 AI agents that read purchase orders and invoices. "
    "In a personal Databricks project, used 89 million trade records to show who runs short when a country stops selling a product."
)

EXPERIENCE = [
    {"title": "Data Management Executive", "dates": "Feb 2026 - Present",
     "org": "Lockated / GoPhygital Innovations, Mumbai | Data, BI and Automation",
     "bullets": [
         (None, "Designed 30+ usage dashboards across 15 products, from requirements to metric and event definitions."),
         (None, "Took 9 operational dashboards from testing (UAT) to live, and built internal revenue dashboards."),
         (None, "Merged 3 production databases into one billing table that refreshes every 15 minutes."),
         (None, "Built an internal CRM, and 2 AI agents that turn emailed purchase orders and invoices into checked records."),
     ]},
    {"title": "Data Analyst, Fraud Detection and Payment Analytics", "dates": "Dec 2024 - Dec 2025",
     "org": "National Payments Corporation of India (NPCI), Mumbai | Paid Internship",
     "bullets": [
         (None, "Analysed 1.5-2 million UPI, RuPay and IMPS payments a day in SQL to find fraud rings and mule accounts."),
         (None, "Deployed 3 Apache Superset dashboards that show fraud patterns and model results to leadership."),
         (None, "Engineered features for fraud detection models: velocity, recency, transaction flow and account links."),
         (None, "Added data drift checks (PSI) to model monitoring, to spot data problems early."),
     ]},
]

PROJECT_NOTE = "Personal projects, built with AI coding tools. The code is public on GitHub."
PROJECTS = [
    ("Supply Shock Radar", "supply chain risk", "PySpark, Databricks", "github.com/Lauv24/supply-shock-radar",
     ["Runs what-if scenarios on 89 million trade records: if a country stops selling a product, who runs short?",
      "In unseen 2024 data, buyers with 75%+ from one seller ran short 48% of the time after a shock (21% normally)."]),
    ("Spend Reconciliation", "checks invoices", "Python, SQL", "github.com/Lauv24/SpreadSheet-Automation",
     "Checks 1,010,000 Excel or CSV lines in 13 seconds, with 99.1% precision and 99.3% recall on planted errors."),
    ("Ask the Orders", "ask order data in plain English", "Python, SQL, LLMs", "ask-the-orders.vercel.app",
     "Turns a question into checked SQL; written definitions cut wrong answers from 20 of 160 to 3 of 160."),
    ("aireview", "AI code reviewer", "Python, LLM APIs", "github.com/Lauv24/aireview",
     "Checks code changes against team rules; caught 12 of 12 planted bugs."),
]

MORE = [("RAG from scratch", "answers with sources", "github.com/Lauv24/rag-from-scratch"), ("Mnemo", "memory for AI apps", "mnemo-memory.streamlit.app"), ("LLM from scratch", "PyTorch", "github.com/Lauv24/llm-from-scratch")]

SKILLS = [
    ("Data Analysis", "SQL (CTEs, window functions), Python, Pandas, Excel (macros, VBA, pivot tables, XLOOKUP, HLOOKUP, INDEX-MATCH, Power Query, conditional formatting), Google Sheets, Google Forms, statistical analysis, exploratory data analysis (EDA), data cleaning, data validation, data quality, anomaly detection"),
    ("Business Intelligence", "Power BI, Tableau, Looker Studio, Apache Superset, dashboard design, KPIs, metrics, reporting, data visualization"),
    ("Data Engineering", "PySpark, Databricks, Delta Lake, ETL, data pipelines, data modelling, feature engineering, MySQL, SQL Server, REST APIs, webhooks, Git, CI/CD"),
    ("AI and Automation", "agentic AI, LLM agents, Claude API, Gemini API, LangChain, LangGraph, tool calling, structured output, prompt engineering, RAG, embeddings, vector search, AI evaluation, prompt injection checks, MCP, machine learning, PyTorch, Google Apps Script, debugging scripts, n8n, Claude Code, ChatGPT"),
    ("Working with People", "leadership, teamwork, collaboration, clear communication, problem-solving, mentoring, process improvement, requirements gathering, stakeholder management, wireframes, documentation, UAT"),
]

EDUCATION = [("Bachelor's degree (B.E.), Computer Science (Honors: Cyber Security)", "A.P. Shah Institute of Technology, Mumbai University | Aug 2024 | CGPA 8.40", "")]
SCHOOL = "HSC, KJ Somaiya College of Science and Commerce (2020) | SSC, DAV Public School, Airoli (2018)"

CERTS = "Data Analysis and Visualization (Accenture) | Power BI Simulation (PwC) | AWS Data Analytics (AICTE) | Career Essentials in Generative AI (Microsoft) | Machine Learning and Deep Learning (Udemy)"
LEADERSHIP = "School and College Captain | Football Team Captain | Volunteer, Arham Yuva Seva Group (2 years)"

BLUE_HEX = "1F3F8F"  # blue headings and links, as in his old resume


# ---------------------------------------------------------------- PDF
def build_pdf(path: Path, size: float) -> int:
    from reportlab.lib.colors import HexColor
    from reportlab.lib.enums import TA_RIGHT
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

    blue = HexColor("#" + BLUE_HEX)
    lead = size * 1.24
    body = ParagraphStyle("b", fontName="Helvetica", fontSize=size, leading=lead)
    bullet = ParagraphStyle("li", parent=body, leftIndent=11, bulletIndent=2, spaceBefore=0.6, bulletFontName="Helvetica")
    h1 = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=21, leading=23)
    head = ParagraphStyle("hl", fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=blue)
    contact = ParagraphStyle("c", parent=body, fontSize=size - 0.6, leading=lead)
    h2 = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=10.3, leading=12, textColor=blue, spaceBefore=4)
    role = ParagraphStyle("r", parent=body, fontName="Helvetica-Bold", fontSize=size + 0.5, leading=lead + 0.5)
    right = ParagraphStyle("rr", parent=role, alignment=TA_RIGHT)
    org = ParagraphStyle("o", parent=body, fontName="Helvetica-Oblique")

    esc = lambda s: s.replace("&", "&amp;").replace("<", "&lt;")
    link = lambda t, u: f'<a href="{u}" color="#{BLUE_HEX}">{esc(t)}</a>'

    doc = SimpleDocTemplate(str(path), pagesize=A4, leftMargin=12 * mm, rightMargin=12 * mm, topMargin=9 * mm, bottomMargin=8 * mm,
                            title=f"{NAME} - Resume", author=NAME, subject=HEADLINE)
    W = A4[0] - 24 * mm - 12  # the page frame keeps 6pt free on each side

    def section(t):
        return [Paragraph(t.upper(), h2), HRFlowable(width="100%", thickness=0.8, color=HexColor("#9AA6C4"), spaceBefore=1, spaceAfter=2)]

    def row(left, right_text, top=3):
        t = Table([[Paragraph(left, role), Paragraph(right_text, right)]], colWidths=[W * 0.74, W * 0.26], hAlign="LEFT")
        t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                               ("TOPPADDING", (0, 0), (-1, -1), top), ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
        return t

    s = [Paragraph(NAME, h1), Spacer(1, 5), Paragraph(HEADLINE, head),
         Paragraph(" | ".join(link(t, u) if u else esc(t) for t, u in CONTACT[:3]), contact),
         Paragraph(" | ".join(link(t, u) for t, u in CONTACT[3:]), contact)]
    s += section("Summary") + [Paragraph(esc(SUMMARY), body)]
    skills = section("Skills") + [Paragraph(f"<b>{esc(k)}:</b> {esc(v)}", body) for k, v in SKILLS]
    if SKILLS_FIRST:
        s += skills
    s += section(EXPERIENCE_HEADING)
    for i, job in enumerate(EXPERIENCE):
        s += [row(esc(job["title"]), esc(job["dates"]), 0 if i == 0 else 4), Paragraph(esc(job["org"]), org)]
        for lead_in, text in job["bullets"]:
            s.append(Paragraph((f"<b>{esc(lead_in)}</b> " if lead_in else "") + esc(text), bullet, bulletText="•"))
    s += section("Projects") + [Paragraph(esc(PROJECT_NOTE), org)]
    for i, (name, what, stack, url, text) in enumerate(PROJECTS):
        if i:
            s.append(Spacer(1, 1))
        s.append(Paragraph(f"<b>{esc(name)}</b>: {esc(what)} | {esc(stack)} | {link(url, 'https://' + url)}", body))
        for line in ([text] if isinstance(text, str) else text):
            s.append(Paragraph(esc(line), bullet, bulletText="•"))
    if MORE:
        s.append(Paragraph("<b>Also built:</b> " + " | ".join(f"{link(name, 'https://' + url)} ({esc(what)})" for name, what, url in MORE), body))
    if not SKILLS_FIRST:
        s += skills
    s += section("Education")
    for deg, school, yr in EDUCATION:
        s += [row(esc(deg), yr, 0), Paragraph(esc(school), body)]
    s += section("Certifications") + [Paragraph(esc(CERTS), body)]
    s += section("Leadership") + [Paragraph(esc(LEADERSHIP), body)]

    pages = []
    doc.build(s, onLaterPages=lambda c, d: pages.append(1))
    return 1 + len(pages)


# ---------------------------------------------------------------- DOCX
def build_docx(path: Path) -> None:
    from docx import Document
    from docx.enum.text import WD_TAB_ALIGNMENT
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn
    from docx.shared import Mm, Pt, RGBColor

    blue = RGBColor.from_string(BLUE_HEX)
    d = Document()
    sec = d.sections[0]
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    sec.left_margin = sec.right_margin = Mm(DOCX_SIDE)
    sec.top_margin, sec.bottom_margin = Mm(DOCX_TOP), Mm(DOCX_BOTTOM)
    usable = sec.page_width - sec.left_margin - sec.right_margin

    st = d.styles["Normal"]
    st.font.name, st.font.size = "Arial", Pt(DOCX_SIZE)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), "Arial")
    st.paragraph_format.space_after = Pt(0)
    st.paragraph_format.space_before = Pt(0)
    st.paragraph_format.line_spacing = 1.0

    def para(space_before=0):
        p = d.add_paragraph()
        p.paragraph_format.space_before = Pt(space_before)
        return p

    def run(p, text, bold=False, italic=False, color=None, size=None):
        r = p.add_run(text)
        r.bold, r.italic = bold, italic
        if color is not None:
            r.font.color.rgb = color
        if size:
            r.font.size = Pt(size)
        return r

    def hyperlink(p, text, url):
        rid = p.part.relate_to(url, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink", is_external=True)
        h = OxmlElement("w:hyperlink")
        h.set(qn("r:id"), rid)
        r = OxmlElement("w:r")
        rpr = OxmlElement("w:rPr")
        c = OxmlElement("w:color")
        c.set(qn("w:val"), BLUE_HEX)
        rpr.append(c)
        r.append(rpr)
        t = OxmlElement("w:t")
        t.text = text
        r.append(t)
        h.append(r)
        p._p.append(h)

    def heading(text):
        p = para(6)
        run(p, text.upper(), bold=True, color=blue, size=10.5)
        pbdr = OxmlElement("w:pBdr")
        b = OxmlElement("w:bottom")
        for k, v in (("w:val", "single"), ("w:sz", "6"), ("w:space", "1"), ("w:color", "9AA6C4")):
            b.set(qn(k), v)
        pbdr.append(b)
        p._p.get_or_add_pPr().append(pbdr)
        p.paragraph_format.space_after = Pt(2)

    def bullet(lead_in, text):
        p = d.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.left_indent = Mm(4)
        if lead_in:
            run(p, lead_in + " ", bold=True)
        run(p, text)

    def right_row(left, right_text, bold_left=True, space_before=3):
        p = para(space_before)
        p.paragraph_format.tab_stops.add_tab_stop(usable, WD_TAB_ALIGNMENT.RIGHT)
        run(p, left, bold=bold_left)
        run(p, "\t" + right_text, bold=True)
        return p

    p = para()
    run(p, NAME, bold=True, size=20)
    p = para()
    run(p, HEADLINE, bold=True, color=blue, size=10.5)
    for group in (CONTACT[:3], CONTACT[3:]):
        p = para()
        for i, (t, u) in enumerate(group):
            if i:
                run(p, " | ")
            hyperlink(p, t, u) if u else run(p, t)

    heading("Summary")
    run(para(), SUMMARY)

    def skills():
        heading("Skills")
        for k, v in SKILLS:
            p = para()
            run(p, k + ": ", bold=True)
            run(p, v)

    if SKILLS_FIRST:
        skills()
    heading(EXPERIENCE_HEADING)
    for i, job in enumerate(EXPERIENCE):
        right_row(job["title"], job["dates"], space_before=0 if i == 0 else 4)
        run(para(), job["org"], italic=True)
        for lead_in, text in job["bullets"]:
            bullet(lead_in, text)
    heading("Projects")
    run(para(), PROJECT_NOTE, italic=True)
    for i, (name, what, stack, url, text) in enumerate(PROJECTS):
        p = para(2)
        run(p, name, bold=True)
        run(p, f": {what} | {stack} | ")
        hyperlink(p, url, "https://" + url)
        for line in ([text] if isinstance(text, str) else text):
            bullet(None, line)
    if MORE:
        p = para(2)
        run(p, "Also built: ", bold=True)
    for i, (name, what, url) in enumerate(MORE):
        if i:
            run(p, " | ")
        hyperlink(p, name, "https://" + url)
        run(p, f" ({what})")
    if not SKILLS_FIRST:
        skills()
    heading("Education")
    for deg, school, yr in EDUCATION:
        p = para()
        p.paragraph_format.tab_stops.add_tab_stop(usable, WD_TAB_ALIGNMENT.RIGHT)
        run(p, deg, bold=True)
        run(p, f", {school}")
        run(p, "\t" + yr, bold=True)
    heading("Certifications")
    run(para(), CERTS)
    heading("Leadership")
    run(para(), LEADERSHIP)

    d.core_properties.title = f"{NAME} - Resume"
    d.core_properties.author = NAME
    d.save(str(path))


if __name__ == "__main__":
    pdf = HERE / "Manav_Gandhi_Resume.pdf"
    for size in (10.4, 10.3, 10.2, 10.1, 10.0, 9.9, 9.8, 9.7, 9.6, 9.5):
        n = build_pdf(pdf, size)
        if n == 1:
            break
    print(f"PDF: {pdf.name} at {size}pt, {n} page(s)")
    build_docx(HERE / "Manav_Gandhi_Resume.docx")
    print("DOCX: Manav_Gandhi_Resume.docx")
