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

SUMMARY = (
    "Data Analyst with nearly 2 years of experience in payments fraud analytics (NPCI) and SaaS operations (Lockated). "
    "Designed 30+ usage dashboards, delivered 9 operational dashboards and built 2 AI agents that read purchase orders and invoices. "
    "Works mainly with SQL, Python, BI tools and the Claude API."
)

EXPERIENCE = [
    {
        "title": "Data Management Executive",
        "dates": "Feb 2026 - Present",
        "org": "Lockated / GoPhygital Innovations, Mumbai | Analytics, BI and Automation",
        "bullets": [
            (None, "Designed 30+ usage dashboards across a 15-product SaaS suite, the first product-specific dashboards at the company: defined every metric and event (event taxonomy), and wrote the tracking logic and wireframes for the developers."),
            (None, "Delivered 9 operational dashboards, the most on a 5-analyst team, from development to testing (UAT) and production."),
            (None, "Created Looker Studio revenue dashboards that track active purchase orders, billing risk and expiry for 30+ clients."),
            (None, "Built 2 AI document agents that turn emailed PDFs (purchase orders, expense invoices) into checked records, with guardrails against duplicates and prompt injection."),
            (None, "Merged 3 production databases into one billing table refreshed every 15 minutes, and automated invoicing for 2 entities: duplicate removal, expired purchase order recovery, reminders and delay tracking."),
            (None, "Developed a production CRM in Google Apps Script with a REST API, proposals, PDF automation, a self-service report builder (charts, pivots, KPIs, plain-English questions) and a Claude API workflow that emails clients."),
            (None, "Ran a hands-on Claude AI workshop for colleagues and mentored teammates on dashboards and reporting."),
        ],
    },
    {
        "title": "Data Analyst, Fraud Detection and Payment Analytics",
        "dates": "Dec 2024 - Dec 2025",
        "org": "National Payments Corporation of India (NPCI), Mumbai | Paid Internship",
        "bullets": [
            (None, "Analysed 1.5-2 million UPI, RuPay and IMPS transactions a day to find fraud patterns, seasonal trends and anomalies."),
            (None, "Wrote complex SQL queries to detect fraud rings, mule accounts and high-velocity suspicious transactions."),
            (None, "Engineered account profiling features (velocity, recency, counterparty diversity, transaction flow) and graph features that link accounts in fraud clusters, to improve fraud detection models and reduce false positives."),
            (None, "Deployed 3 Apache Superset dashboards for leadership and fraud teams (RuPay and UPI 360, Fraud vs Non-Fraud, Model Performance), and added Population Stability Index (PSI) checks to model monitoring to flag data drift early."),
            (None, "Automated regular reporting and worked with data engineers on ETL pipelines and with the Fraud Risk and Investigation team."),
        ],
    },
]

PROJECT_NOTE = "Personal projects, built with AI coding tools. The code is public on GitHub."
PROJECTS = [
    ("Ask the Orders", "ask e-commerce data in plain English", "Python, DuckDB SQL, sqlglot, LLMs", "ask-the-orders.vercel.app",
     "Turns questions into checked SQL; written business definitions cut confident wrong answers from 20 of 160 to 3 of 160."),
    ("Spend Reconciliation", "checks bills", "Python, DuckDB SQL (CTEs, window functions), LLMs", "spend-reconciliation.streamlit.app",
     "Finds billing mistakes with 99.1% precision and 99.3% recall on test data; checks 1,010,000 lines in 13 seconds."),
    ("RAG from scratch", "answers with sources", "Python, BM25, embeddings, LLMs", "github.com/Lauv24/rag-from-scratch",
     "Combines keyword and vector search: +0.094 nDCG@10 over keyword search alone (p = 0.001), 82% of answers correct."),
    ("aireview", "AI code reviewer and GitHub Action", "Python, LLM APIs, SARIF", "github.com/Lauv24/aireview",
     "Checks code changes against team rules; caught 12 of 12 planted bugs and 5 of 5 cross-file bugs."),
    ("Mnemo", "memory layer for LLM apps", "Python, Qdrant, SQLite, MCP, Streamlit", "mnemo-memory.streamlit.app",
     "Recalls user facts across chats; passed 22 of 23 test scenarios (baseline 11 of 22) and runs as an MCP server."),
]

MORE = [
    ("LLM from scratch", "3.4M-parameter GPT, PyTorch", "github.com/Lauv24/llm-from-scratch"),
    ("Drone Security Agent", "LangChain, LangGraph, Gemini, YOLOv8", "github.com/Lauv24/drone-security-analyst-agent"),
]

SKILLS = [
    ("Data Analysis", "SQL, Python, Pandas, Excel, Google Sheets, Google Workspace, statistical analysis, exploratory data analysis (EDA), data cleaning, data validation, data quality, data mining, anomaly detection, feature engineering, machine learning"),
    ("Business Intelligence", "Power BI, Tableau, Looker Studio, Apache Superset, Chart.js, data visualization, dashboard design, KPIs"),
    ("Business Analysis", "requirements gathering, documentation, event taxonomy, wireframing, UAT, stakeholder management"),
    ("AI and Automation", "LLM agents, tool calling, Claude API, prompt engineering, RAG, vector search, LLM evaluation, guardrails, MCP, OCR, PyTorch, deep learning, n8n, Google Apps Script"),
    ("Data Engineering", "MySQL, SQL Server, Supabase, SQLite, data modelling, ETL, REST APIs, JavaScript, Git, GitHub Actions"),
    ("Soft Skills", "communication, teamwork, leadership, mentoring, problem solving, critical thinking, collaboration"),
]

EDUCATION = [
    ("Bachelor of Engineering, Computer Science (Honors: Cyber Security)", "A.P. Shah Institute of Technology, Mumbai University | CGPA 8.40", "Aug 2024"),
]
SCHOOL = "HSC, KJ Somaiya College of Science and Commerce (2020) | SSC, DAV Public School, Airoli (2018)"

CERTS = "Data Analysis and Visualization (Accenture) | Power BI Simulation (PwC) | AWS Data Analytics (AICTE) | Career Essentials in Generative AI (Microsoft) | Machine Learning and Deep Learning (Udemy)"
LEADERSHIP = "School and College Captain | Football Team Captain at school and college | Volunteer, Arham Yuva Seva Group (2 years)"

BLUE_HEX = "1F3F8F"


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
    bullet = ParagraphStyle("li", parent=body, leftIndent=11, bulletIndent=2, spaceBefore=0.6, bulletFontName="Symbol")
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
    s += section("Experience")
    for i, job in enumerate(EXPERIENCE):
        s += [row(esc(job["title"]), esc(job["dates"]), 0 if i == 0 else 4), Paragraph(esc(job["org"]), org)]
        for lead_in, text in job["bullets"]:
            s.append(Paragraph((f"<b>{esc(lead_in)}</b> " if lead_in else "") + esc(text), bullet, bulletText="•"))
    s += section("Projects") + [Paragraph(esc(PROJECT_NOTE), org)]
    for i, (name, what, stack, url, text) in enumerate(PROJECTS):
        if i:
            s.append(Spacer(1, 1))
        s.append(Paragraph(f"<b>{esc(name)}</b>: {esc(what)} | {esc(stack)} | {link(url, 'https://' + url)}", body))
        s.append(Paragraph(esc(text), bullet, bulletText="•"))
    s.append(Paragraph("<b>Also built:</b> " + " | ".join(f"{link(name, 'https://' + url)} ({esc(what)})" for name, what, url in MORE), body))
    s += section("Skills")
    s += [Paragraph(f"<b>{esc(k)}:</b> {esc(v)}", body) for k, v in SKILLS]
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
    sec.left_margin = sec.right_margin = Mm(12)
    sec.top_margin, sec.bottom_margin = Mm(9), Mm(8)
    usable = sec.page_width - sec.left_margin - sec.right_margin

    st = d.styles["Normal"]
    st.font.name, st.font.size = "Arial", Pt(9.5)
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
    heading("Experience")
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
        bullet(None, text)
    p = para(2)
    run(p, "Also built: ", bold=True)
    for i, (name, what, url) in enumerate(MORE):
        if i:
            run(p, " | ")
        hyperlink(p, name, "https://" + url)
        run(p, f" ({what})")
    heading("Skills")
    for k, v in SKILLS:
        p = para()
        run(p, k + ": ", bold=True)
        run(p, v)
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
    for size in (9.6, 9.5, 9.4, 9.3, 9.2, 9.1, 9.0):
        n = build_pdf(pdf, size)
        if n == 1:
            break
    print(f"PDF: {pdf.name} at {size}pt, {n} page(s)")
    build_docx(HERE / "Manav_Gandhi_Resume.docx")
    print("DOCX: Manav_Gandhi_Resume.docx")
