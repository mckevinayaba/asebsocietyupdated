"""Writes public/downloads/aseb-society-ecosystem-mapping-template.xlsx.

The ASEB Society Ecosystem Mapping Template: a free working tool for mapping the participants in an
entrepreneurial ecosystem, the relationships between them and the places where support breaks down.
Roles come from src/content/field.ts, so run this again after the roles change:

    python3 scripts/generate-mapping-template.py

Requires openpyxl. The workbook asks for organisations and public roles only, never personal
contact details.
"""
import re
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/downloads/aseb-society-ecosystem-mapping-template.xlsx"
ROLES = re.findall(r'\{ slug: "[a-z0-9-]+", role: "([^"]+)"', (ROOT / "src/content/field.ts").read_text())

# Brand colours, matching the tokens in src/styles.css (ink, paper, signal, stone).
INK, PAPER, SIGNAL, STONE = "14110F", "F3F6F5", "E87216", "6A645C"
header_font = Font(name="Calibri", bold=True, color="FFFFFF")
header_fill = PatternFill("solid", fgColor=INK)
example_font = Font(name="Calibri", italic=True, color=STONE)
wrap = Alignment(wrap_text=True, vertical="top")
rule = Border(bottom=Side(style="thin", color="D9D3C7"))

TYPES = ["Support organisation", "Investor or financier", "University or research body", "Government or public agency",
         "Corporate", "Community or informal group", "Founders and enterprises", "Media or events", "Other"]
RELATIONSHIPS = ["Referral", "Funding", "Mentoring or advice", "Training", "Customer or procurement", "Partnership",
                 "Shared space or services", "Knowledge or data sharing", "Policy engagement", "Other"]
DIRECTION = ["One way", "Both ways"]
FREQUENCY = ["Rarely", "Sometimes", "Regularly"]
STRENGTH = ["Weak", "Working", "Strong"]
PRIORITY = ["Low", "Medium", "High"]

wb = Workbook()

# Start here
start = wb.active
start.title = "Start here"
start.sheet_view.showGridLines = False
start.column_dimensions["A"].width = 4
start.column_dimensions["B"].width = 96
lines = [
    ("ASEB Society Ecosystem Mapping Template", Font(name="Calibri", size=18, bold=True, color=INK)),
    ("A directory tells you who is there. A map tells you how they work together.", Font(name="Calibri", size=12, italic=True, color=SIGNAL)),
    ("", None),
    ("Use this workbook to map the people and institutions in your ecosystem, the relationships between them, and the places where support breaks down. It works for a city, a region, a sector or a single programme.", None),
    ("", None),
    ("How to use it", Font(name="Calibri", size=13, bold=True, color=INK)),
    ("1. Participants. List the organisations and groups in your ecosystem, with what they offer and who they serve. Give each one a short ID, such as P01.", None),
    ("2. Relationships. Record how participants actually work together: who refers founders to whom, who funds, mentors, buys from or partners with whom. Use the IDs from the Participants sheet.", None),
    ("3. Gaps. Note where founders fall between the cracks, which connection is missing, and who could help close it.", None),
    ("4. Check the map with the people on it. A map is only useful once the people in it recognise it. Share it, ask what is missing and correct it.", None),
    ("5. Keep it current. Relationships change. Review the map at least every six months and record when each relationship was last checked.", None),
    ("", None),
    ("Good practice", Font(name="Calibri", size=13, bold=True, color=INK)),
    ("Record organisations, groups and public roles. Ask before recording an individual, and never record personal contact details in this workbook.", None),
    ("Describe what you have seen, not what you assume. If a relationship exists only on paper, say so.", None),
    ("Most people and institutions play more than one role. Record the role that matters for each relationship.", None),
    ("The grey rows are examples. Replace or delete them.", None),
    ("", None),
    ("Version 1.0. A working tool from ASEB Society, free to use and adapt. It is not a standard or an assessment. It Takes a Village.", Font(name="Calibri", size=10, color=STONE)),
    ("asebsociety.org/registry", Font(name="Calibri", size=10, color=STONE)),
]
for i, (text, font) in enumerate(lines, start=2):
    cell = start.cell(row=i, column=2, value=text or None)
    cell.alignment = Alignment(wrap_text=True, vertical="top")
    if font:
        cell.font = font


def table(title, headers, widths, example):
    ws = wb.create_sheet(title)
    ws.freeze_panes = "A2"
    for col, (header, width) in enumerate(zip(headers, widths), start=1):
        cell = ws.cell(row=1, column=col, value=header)
        cell.font, cell.fill, cell.alignment = header_font, header_fill, wrap
        ws.column_dimensions[cell.column_letter].width = width
    ws.row_dimensions[1].height = 32
    for col, value in enumerate(example, start=1):
        cell = ws.cell(row=2, column=col, value=value)
        cell.font, cell.alignment, cell.border = example_font, wrap, rule
    for row in range(3, 203):
        for col in range(1, len(headers) + 1):
            ws.cell(row=row, column=col).alignment = wrap
    return ws


# Validation lists live on a hidden sheet so long lists work in every spreadsheet program.
lists = wb.create_sheet("Lists")
for col, values in enumerate([TYPES, ROLES, RELATIONSHIPS, DIRECTION, FREQUENCY, STRENGTH, PRIORITY], start=1):
    for row, value in enumerate(values, start=1):
        lists.cell(row=row, column=col, value=value)
lists.sheet_state = "hidden"


def choose(ws, column, list_col, count, rows="2:202"):
    first, last = rows.split(":")
    dv = DataValidation(type="list", formula1=f"=Lists!${list_col}$1:${list_col}${count}", allow_blank=True)
    dv.error, dv.errorTitle = "Choose a value from the list.", "Not on the list"
    ws.add_data_validation(dv)
    dv.add(f"{column}{first}:{column}{last}")


participants = table(
    "Participants",
    ["ID", "Organisation or group", "Type", "Role in the field", "Where they work", "What they offer", "Who they serve", "Notes"],
    [8, 34, 26, 30, 22, 40, 32, 36],
    ["P01", "Example: a city innovation hub", "Support organisation", "Innovation Hub", "City centre", "Workspace, events, a pre-incubation programme", "Early stage founders", "Replace this example"],
)
choose(participants, "C", "A", len(TYPES))
choose(participants, "D", "B", len(ROLES))

relationships = table(
    "Relationships",
    ["From (ID)", "To (ID)", "Type of relationship", "Direction", "How often", "Strength", "What you have seen", "Last checked"],
    [11, 11, 28, 13, 13, 12, 50, 14],
    ["P01", "P02", "Referral", "One way", "Sometimes", "Working", "Example: the hub refers founders who are ready to raise to a local angel network", "2026-12"],
)
choose(relationships, "C", "C", len(RELATIONSHIPS))
choose(relationships, "D", "D", len(DIRECTION))
choose(relationships, "E", "E", len(FREQUENCY))
choose(relationships, "F", "F", len(STRENGTH))

gaps = table(
    "Gaps",
    ["Where support breaks down", "Who is affected", "Which connection is missing", "Who could help close it (IDs)", "Priority", "Next step"],
    [40, 30, 36, 24, 11, 40],
    ["Example: founders outside the city cannot reach investor meetings", "Rural and township enterprises", "No link between rural support programmes and investors", "P01, P02", "High", "Hold one investor session outside the city"],
)
choose(gaps, "E", "G", len(PRIORITY))

for ws in (participants, relationships, gaps):
    ws.sheet_properties.tabColor = SIGNAL
start.sheet_properties.tabColor = INK
wb.move_sheet("Lists", offset=len(wb.sheetnames) - 1 - wb.sheetnames.index("Lists"))
wb.properties.title = "ASEB Society Ecosystem Mapping Template"
wb.properties.creator = "ASEB Society"

OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(f"{OUT.relative_to(ROOT)}: {len(ROLES)} roles")
