"""
Pure-Python generator for:
1. High-resolution prosnobd Brand Ad Banner PNG (static/images/prosnobd-ad-banner.png)
2. Crisp Photocard PNGs for every category, daily Govt. Job rotation card, and course (static/images/cards/*.png)
3. Real, valid multi-page binary PDF files stored in data/protected_pdfs/ (never publicly accessible)
"""
import os
import struct
import zlib
import math
from config import IMAGES_DIR, CARDS_DIR, PROTECTED_PDF_DIR

# Crisp 5x7 uppercase/lowercase/digit bitmap font for pure-Python PNG text rendering
FONT_5X7 = {
    'A': ["01110","10001","10001","11111","10001","10001","10001"],
    'B': ["11110","10001","10001","11110","10001","10001","11110"],
    'C': ["01110","10001","10000","10000","10000","10001","01110"],
    'D': ["11100","10010","10001","10001","10001","10010","11100"],
    'E': ["11111","10000","10000","11110","10000","10000","11111"],
    'F': ["11111","10000","10000","11110","10000","10000","10000"],
    'G': ["01110","10001","10000","10111","10001","10001","01110"],
    'H': ["10001","10001","10001","11111","10001","10001","10001"],
    'I': ["01110","00100","00100","00100","00100","00100","01110"],
    'J': ["00111","00010","00010","00010","10010","10010","01100"],
    'K': ["10001","10010","10100","11000","10100","10010","10001"],
    'L': ["10000","10000","10000","10000","10000","10000","11111"],
    'M': ["10001","11011","10101","10101","10001","10001","10001"],
    'N': ["10001","11001","10101","10011","10001","10001","10001"],
    'O': ["01110","10001","10001","10001","10001","10001","01110"],
    'P': ["11110","10001","10001","11110","10000","10000","10000"],
    'Q': ["01110","10001","10001","10001","10101","10010","01101"],
    'R': ["11110","10001","10001","11110","10100","10010","10001"],
    'S': ["01111","10000","10000","01110","00001","00001","11110"],
    'T': ["11111","00100","00100","00100","00100","00100","00100"],
    'U': ["10001","10001","10001","10001","10001","10001","01110"],
    'V': ["10001","10001","10001","10001","10001","01010","00100"],
    'W': ["10001","10001","10001","10101","10101","11011","10001"],
    'X': ["10001","10001","01010","00100","01010","10001","10001"],
    'Y': ["10001","10001","01010","00100","00100","00100","00100"],
    'Z': ["11111","00001","00010","00100","01000","10000","11111"],
    '0': ["01110","10011","10101","10101","11001","10001","01110"],
    '1': ["00100","01100","00100","00100","00100","00100","01110"],
    '2': ["01110","10001","00001","00110","01000","10000","11111"],
    '3': ["11110","00001","00001","01110","00001","00001","11110"],
    '4': ["00010","00110","01010","10010","11111","00010","00010"],
    '5': ["11111","10000","11110","00001","00001","10001","01110"],
    '6': ["01110","10000","11110","10001","10001","10001","01110"],
    '7': ["11111","00001","00010","00100","01000","01000","01000"],
    '8': ["01110","10001","10001","01110","10001","10001","01110"],
    '9': ["01110","10001","10001","01111","00001","00001","01110"],
    ' ': ["00000","00000","00000","00000","00000","00000","00000"],
    '-': ["00000","00000","00000","11111","00000","00000","00000"],
    '.': ["00000","00000","00000","00000","00000","01100","01100"],
    '&': ["01100","10010","10100","01000","10101","10010","01101"],
    '+': ["00000","00100","00100","11111","00100","00100","00000"],
    '/': ["00001","00010","00010","00100","01000","01000","10000"],
    '!': ["00100","00100","00100","00100","00100","00000","00100"],
    ':': ["00000","01100","01100","00000","01100","01100","00000"],
    '(': ["00010","00100","01000","01000","01000","00100","00010"],
    ')': ["01000","00100","00010","00010","00010","00100","01000"],
}


def _png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    chunk = chunk_type + data
    return struct.pack(">I", len(data)) + chunk + struct.pack(">I", zlib.crc32(chunk) & 0xFFFFFFFF)


def write_png(filepath: str, width: int, height: int, rgb_bytes: bytearray) -> None:
    raw = bytearray()
    stride = width * 3
    for y in range(height):
        raw.append(0)  # Filter type 0 (None)
        start = y * stride
        raw.extend(rgb_bytes[start:start + stride])
    compressed = zlib.compress(bytes(raw), level=6)
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + _png_chunk(b"IHDR", ihdr) + _png_chunk(b"IDAT", compressed) + _png_chunk(b"IEND", b"")
    with open(filepath, "wb") as f:
        f.write(png)


class CanvasRGB:
    def __init__(self, w: int, h: int):
        self.w = w
        self.h = h
        self.buf = bytearray(w * h * 3)

    def fill_gradient(self, c1, c2, c3=None):
        w, h, buf = self.w, self.h, self.buf
        for y in range(h):
            ty = y / max(1, h - 1)
            row_off = y * w * 3
            for x in range(w):
                tx = x / max(1, w - 1)
                t = tx * 0.65 + ty * 0.35
                if c3 is not None and t > 0.55:
                    u = (t - 0.55) / 0.45
                    r = int(c2[0] * (1 - u) + c3[0] * u)
                    g = int(c2[1] * (1 - u) + c3[1] * u)
                    b = int(c2[2] * (1 - u) + c3[2] * u)
                else:
                    u = t / 0.55 if c3 is not None else t
                    r = int(c1[0] * (1 - u) + c2[0] * u)
                    g = int(c1[1] * (1 - u) + c2[1] * u)
                    b = int(c1[2] * (1 - u) + c2[2] * u)
                idx = row_off + x * 3
                buf[idx] = r
                buf[idx + 1] = g
                buf[idx + 2] = b

    def blend_pixel(self, x: int, y: int, color, alpha: float):
        if 0 <= x < self.w and 0 <= y < self.h:
            idx = (y * self.w + x) * 3
            inv = 1.0 - alpha
            self.buf[idx] = int(self.buf[idx] * inv + color[0] * alpha)
            self.buf[idx + 1] = int(self.buf[idx + 1] * inv + color[1] * alpha)
            self.buf[idx + 2] = int(self.buf[idx + 2] * inv + color[2] * alpha)

    def draw_circle(self, cx: int, cy: int, rad: int, color, alpha: float = 0.15):
        r2 = rad * rad
        y0, y1 = max(0, cy - rad), min(self.h, cy + rad + 1)
        x0, x1 = max(0, cx - rad), min(self.w, cx + rad + 1)
        for y in range(y0, y1):
            dy2 = (y - cy) ** 2
            for x in range(x0, x1):
                d2 = (x - cx) ** 2 + dy2
                if d2 <= r2:
                    soft = alpha * (1.0 - (d2 / r2) * 0.4)
                    self.blend_pixel(x, y, color, soft)

    def draw_rounded_rect(self, x: int, y: int, rw: int, rh: int, radius: int, color, alpha: float = 1.0):
        for py in range(max(0, y), min(self.h, y + rh)):
            for px in range(max(0, x), min(self.w, x + rw)):
                dx = 0
                if px < x + radius:
                    dx = (x + radius) - px
                elif px >= x + rw - radius:
                    dx = px - (x + rw - radius - 1)
                dy = 0
                if py < y + radius:
                    dy = (y + radius) - py
                elif py >= y + rh - radius:
                    dy = py - (y + rh - radius - 1)
                if dx * dx + dy * dy <= radius * radius:
                    self.blend_pixel(px, py, color, alpha)

    def draw_ring(self, cx: int, cy: int, r_outer: int, thickness: int, color, alpha: float = 0.25):
        ro2 = r_outer * r_outer
        ri2 = (r_outer - thickness) ** 2
        for y in range(max(0, cy - r_outer), min(self.h, cy + r_outer + 1)):
            dy2 = (y - cy) ** 2
            for x in range(max(0, cx - r_outer), min(self.w, cx + r_outer + 1)):
                d2 = (x - cx) ** 2 + dy2
                if ri2 <= d2 <= ro2:
                    self.blend_pixel(x, y, color, alpha)

    def draw_text(self, text: str, x: int, y: int, scale: int, color, spacing: int = 1, shadow=True):
        text = text.upper()
        cx = x
        for ch in text:
            glyph = FONT_5X7.get(ch, FONT_5X7[' '])
            for row_i, row in enumerate(glyph):
                for col_i, bit in enumerate(row):
                    if bit == '1':
                        px0 = cx + col_i * scale
                        py0 = y + row_i * scale
                        for sy in range(scale):
                            for sx in range(scale):
                                if shadow:
                                    self.blend_pixel(px0 + sx + 2, py0 + sy + 2, (0, 0, 0), 0.28)
                                self.blend_pixel(px0 + sx, py0 + sy, color, 1.0)
            cx += (5 + spacing) * scale

    def text_width(self, text: str, scale: int, spacing: int = 1) -> int:
        if not text:
            return 0
        return len(text) * (5 + spacing) * scale - spacing * scale

    def draw_text_centered(self, text: str, y: int, scale: int, color, spacing: int = 1):
        tw = self.text_width(text, scale, spacing)
        self.draw_text(text, (self.w - tw) // 2, y, scale, color, spacing)

    def draw_diagonal_stripes(self, color, alpha=0.06, step=24, width=6):
        for y in range(0, self.h, 2):
            for x in range(0, self.w, 2):
                if ((x + y) % step) < width:
                    self.blend_pixel(x, y, color, alpha)
                    self.blend_pixel(x + 1, y, color, alpha)
                    self.blend_pixel(x, y + 1, color, alpha)
                    self.blend_pixel(x + 1, y + 1, color, alpha)


def generate_brand_ad_banner():
    path = os.path.join(IMAGES_DIR, "prosnobd-ad-banner.png")
    c = CanvasRGB(960, 200)
    c.fill_gradient((6, 78, 59), (15, 118, 110), (30, 58, 138))
    c.draw_diagonal_stripes((255, 255, 255), alpha=0.05, step=32, width=8)
    c.draw_circle(110, 100, 140, (16, 185, 129), 0.24)
    c.draw_circle(850, 95, 165, (245, 158, 11), 0.22)
    c.draw_circle(480, 210, 190, (56, 189, 248), 0.16)
    c.draw_ring(125, 100, 62, 6, (253, 224, 71), 0.55)
    c.draw_ring(845, 100, 54, 5, (52, 211, 153), 0.45)

    # Left badge icon
    c.draw_rounded_rect(72, 46, 106, 108, 22, (255, 255, 255), 0.16)
    c.draw_rounded_rect(86, 62, 78, 76, 14, (250, 204, 21), 0.95)
    c.draw_text("PB", 96, 80, 5, (6, 78, 59), spacing=1, shadow=False)

    # Center brand & tagline
    c.draw_text("PROSNOBD", 215, 42, 7, (255, 255, 255), spacing=2)
    c.draw_rounded_rect(215, 108, 430, 4, 2, (250, 204, 21), 0.95)
    c.draw_text("SMART EXAM & CAREER PORTAL BANGLADESH", 215, 126, 2, (224, 242, 254), spacing=1, shadow=False)
    c.draw_text("WWW.PROSNOBD.COM  |  LIVE MOCK TEST & PDF BANK", 215, 154, 2, (167, 243, 208), spacing=1, shadow=False)

    # Right CTA Pill
    c.draw_rounded_rect(720, 66, 200, 68, 34, (245, 158, 11), 0.96)
    c.draw_text("START NOW", 748, 89, 3, (15, 23, 42), spacing=1, shadow=False)

    write_png(path, c.w, c.h, c.buf)
    return path


def generate_photocard(filename: str, badge: str, title_line1: str, title_line2: str, palette):
    path = os.path.join(CARDS_DIR, filename)
    c = CanvasRGB(640, 360)
    c.fill_gradient(palette[0], palette[1], palette[2])
    c.draw_diagonal_stripes((255, 255, 255), alpha=0.05, step=28, width=6)
    c.draw_circle(540, 75, 150, palette[3], 0.25)
    c.draw_circle(95, 310, 130, (255, 255, 255), 0.12)
    c.draw_ring(540, 75, 82, 5, (255, 255, 255), 0.28)
    c.draw_ring(540, 75, 112, 3, palette[3], 0.35)

    # Top badge pill
    bw = min(380, max(150, c.text_width(badge, 2) + 40))
    c.draw_rounded_rect(36, 32, bw, 38, 19, (255, 255, 255), 0.20)
    c.draw_text(badge, 56, 44, 2, (255, 255, 255), spacing=1, shadow=False)

    # Top right brand mark
    c.draw_rounded_rect(476, 32, 128, 34, 17, (15, 23, 42), 0.42)
    c.draw_text("PROSNOBD", 494, 42, 2, (250, 204, 21), spacing=1, shadow=False)

    # Center card title
    c.draw_text(title_line1[:20], 36, 126, 4, (255, 255, 255), spacing=1)
    if title_line2:
        c.draw_text(title_line2[:24], 36, 174, 3, (241, 245, 249), spacing=1)

    # Accent bar
    c.draw_rounded_rect(36, 224, 120, 6, 3, palette[3], 0.95)

    # Footer strip
    c.draw_rounded_rect(36, 272, 568, 56, 16, (15, 23, 42), 0.36)
    c.draw_text("VIEW-ONLY PDF BANK  |  MCQ & MOCK TEST", 56, 293, 2, (226, 232, 240), spacing=1, shadow=False)

    write_png(path, c.w, c.h, c.buf)
    return path


def _pdf_escape(s: str) -> str:
    return s.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def generate_valid_pdf(filename: str, title: str, subtitle: str, category: str, questions: list):
    """Generates a genuine multi-page valid PDF 1.4 binary file stored in data/protected_pdfs/."""
    path = os.path.join(PROTECTED_PDF_DIR, filename)

    pages_text = []
    # Split questions into pages (5 questions per page)
    chunk_size = 5
    for idx in range(0, max(1, len(questions)), chunk_size):
        chunk = questions[idx:idx + chunk_size]
        lines = []
        lines.append((18, 760, f"PROSNOBD OFFICIAL QUESTION BANK - {category.upper()}"))
        lines.append((14, 736, title))
        lines.append((10, 718, f"{subtitle}  |  Page {idx // chunk_size + 1}  |  View-Only Protected Edition"))
        lines.append((10, 704, "--------------------------------------------------------------------------------------"))
        y = 678
        for q_i, q in enumerate(chunk, start=idx + 1):
            lines.append((11, y, f"Q{q_i}. {q['q']}"))
            y -= 18
            for opt_label, opt_text in zip(["(A)", "(B)", "(C)", "(D)"], q["opts"]):
                lines.append((10, y, f"    {opt_label} {opt_text}"))
                y -= 15
            lines.append((10, y, f"    >> Correct Answer: {q['ans']}  |  Note: {q['exp']}"))
            y -= 26
        lines.append((9, 42, "COPYRIGHT PROSNOBD (WWW.PROSNOBD.COM) - STRICTLY VIEW-ONLY. DOWNLOAD/PRINT PROHIBITED."))
        pages_text.append(lines)

    objects = []
    # Object 1: Catalog
    objects.append("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
    # Placeholder for Object 2: Pages
    page_obj_nums = []
    content_start_num = 4
    # Object 3: Font
    font_obj = "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"

    dynamic_objs = []
    cur_num = content_start_num
    for p_lines in pages_text:
        stream_cmds = ["BT"]
        for size, y, text in p_lines:
            safe = _pdf_escape(text.encode("ascii", "replace").decode("ascii"))
            stream_cmds.append(f"/F1 {size} Tf")
            stream_cmds.append(f"1 0 0 1 48 {y} Tm")
            stream_cmds.append(f"({safe}) Tj")
        stream_cmds.append("ET")
        stream_str = "\n".join(stream_cmds)
        stream_bytes = stream_str.encode("latin-1")

        content_num = cur_num
        page_num = cur_num + 1
        cur_num += 2
        page_obj_nums.append(page_num)

        dynamic_objs.append(
            f"{content_num} 0 obj\n<< /Length {len(stream_bytes)} >>\nstream\n{stream_str}\nendstream\nendobj\n"
        )
        dynamic_objs.append(
            f"{page_num} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
            f"/Resources << /Font << /F1 3 0 R >> >> /Contents {content_num} 0 R >>\nendobj\n"
        )

    kids = " ".join(f"{n} 0 R" for n in page_obj_nums)
    pages_obj = f"2 0 obj\n<< /Type /Pages /Kids [{kids}] /Count {len(page_obj_nums)} >>\nendobj\n"

    all_objs = [objects[0], pages_obj, font_obj] + dynamic_objs

    pdf_out = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets = [0]
    for obj in all_objs:
        offsets.append(len(pdf_out))
        pdf_out.extend(obj.encode("latin-1"))

    xref_pos = len(pdf_out)
    pdf_out.extend(f"xref\n0 {len(offsets)}\n".encode("latin-1"))
    pdf_out.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        pdf_out.extend(f"{off:010d} 00000 n \n".encode("latin-1"))
    pdf_out.extend(
        f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("latin-1")
    )

    with open(path, "wb") as f:
        f.write(pdf_out)
    return path


def ensure_all_assets():
    # 1. Brand Ad Banner
    banner_path = os.path.join(IMAGES_DIR, "prosnobd-ad-banner.png")
    if not os.path.exists(banner_path):
        generate_brand_ad_banner()

    # 2. Photocard PNGs
    PALETTES = {
        "emerald": ((6, 78, 59), (16, 185, 129), (4, 120, 87), (250, 204, 21)),
        "royal": ((30, 58, 138), (37, 99, 235), (67, 56, 202), (56, 189, 248)),
        "crimson": ((136, 19, 55), (225, 29, 72), (159, 18, 57), (253, 186, 116)),
        "amber": ((120, 53, 15), (217, 119, 6), (180, 83, 9), (254, 240, 138)),
        "violet": ((76, 29, 149), (124, 58, 237), (91, 33, 182), (244, 114, 182)),
        "teal": ((19, 78, 74), (13, 148, 136), (15, 118, 110), (94, 234, 212)),
        "slate": ((15, 23, 42), (51, 65, 85), (30, 41, 59), (56, 189, 248)),
        "indigo": ((49, 46, 129), (79, 70, 229), (55, 48, 163), (167, 243, 208)),
    }

    card_specs = [
        # Scholarship 2x2
        ("sch-class5.png", "SCHOLARSHIP", "PRIMARY BRITT", "CLASS 5 MODEL SETS", PALETTES["emerald"]),
        ("sch-class8.png", "SCHOLARSHIP", "JUNIOR SCHOLARSHIP", "CLASS 8 FULL BANK", PALETTES["teal"]),
        ("sch-cadet.png", "CADET ADMISSION", "CADET COLLEGE", "PAST 15 YEARS PDF", PALETTES["royal"]),
        ("sch-olympiad.png", "OLYMPIAD", "MATH & SCIENCE", "BD OLYMPIAD PREP", PALETTES["amber"]),
        # Test Papers & Dedicated SSC/HSC 2x2
        ("tp-ssc-sci.png", "SSC SCIENCE", "SSC SCIENCE 2026", "PHYSICS CHEM MATH", PALETTES["royal"]),
        ("tp-ssc-bus.png", "SSC COMMERCE", "SSC COMMERCE 2026", "ACCOUNTING FINANCE", PALETTES["emerald"]),
        ("ssc-hum.png", "SSC HUMANITIES", "SSC HUMANITIES", "HISTORY CIVICS GEO", PALETTES["amber"]),
        ("ssc-common.png", "SSC COMMON", "BANGLA ENG & ICT", "ALL BOARD 2026", PALETTES["teal"]),
        ("tp-hsc-sci.png", "HSC SCIENCE", "HSC SCIENCE 2026", "PHYSICS CHEM MATH", PALETTES["violet"]),
        ("tp-hsc-hum.png", "HSC HUMANITIES", "HSC HUMANITIES", "ECON CIVICS LOGIC", PALETTES["crimson"]),
        ("hsc-bus.png", "HSC COMMERCE", "HSC BUSINESS 2026", "ACCOUNTING & BOM", PALETTES["indigo"]),
        ("hsc-common.png", "HSC COMMON", "HSC BANGLA & ICT", "FULL BOARD SOLVED", PALETTES["emerald"]),
        # University Admission 2x2
        ("uni-du.png", "UNIVERSITY", "DHAKA UNIVERSITY", "KA KHA GA UNIT BANK", PALETTES["crimson"]),
        ("uni-buet.png", "ENGINEERING", "BUET & CKRUET", "ENGINEERING PREP", PALETTES["slate"]),
        ("uni-medical.png", "MEDICAL MBBS", "MEDICAL ADMISSION", "DGHS 20 YEARS SOLVED", PALETTES["emerald"]),
        ("uni-gst.png", "GST CLUSTER", "GST & RU CU JU", "CLUSTER ADMISSION", PALETTES["indigo"]),
        # Govt Job Daily Rotation Cards (BCS x3, Bank x3, Teacher x3, Police x3)
        ("bcs-46.png", "BCS CADRE", "46TH BCS PRELI", "FULL SOLVED PAPER", PALETTES["emerald"]),
        ("bcs-45.png", "BCS CADRE", "45TH BCS DIGEST", "BANGLA & ENGLISH", PALETTES["teal"]),
        ("bcs-math.png", "BCS SPECIAL", "BCS MATH & GK", "MENTAL ABILITY BANK", PALETTES["indigo"]),
        ("bank-bb.png", "BANK JOB", "BANGLADESH BANK", "AD & OFFICER SOLVED", PALETTES["royal"]),
        ("bank-combined.png", "BANK JOB", "COMBINED 9 BANK", "SENIOR OFFICER PREP", PALETTES["slate"]),
        ("bank-sonali.png", "BANK JOB", "SONALI & RUPALI", "MATH & ENGLISH MCQ", PALETTES["amber"]),
        ("teacher-primary.png", "TEACHER JOB", "PRIMARY ASSISTANT", "TEACHER 2015-2026", PALETTES["violet"]),
        ("teacher-ntrca.png", "TEACHER JOB", "18TH NTRCA PRELI", "SCHOOL & COLLEGE", PALETTES["crimson"]),
        ("teacher-bcs-edu.png", "TEACHER JOB", "GOVT HIGH SCHOOL", "SUBJECTWISE BANK", PALETTES["emerald"]),
        ("police-si.png", "POLICE & NSI", "POLICE SI EXAM", "SUB-INSPECTOR SOLVED", PALETTES["slate"]),
        ("police-sergeant.png", "POLICE & NSI", "POLICE SERGEANT", "WRITTEN & MCQ BANK", PALETTES["royal"]),
        ("police-constable.png", "POLICE & NSI", "BD POLICE & NSI", "RECRUITMENT GUIDE", PALETTES["crimson"]),
        # Other Govt Jobs
        ("job-judge.png", "JUDICIARY", "BJS ASSISTANT", "JUDGE PRELI & LAW", PALETTES["slate"]),
        ("job-engineer.png", "ENGINEER JOB", "LGED BPDB DESCO", "EEE & CIVIL BANK", PALETTES["amber"]),
        ("job-bpsc.png", "BPSC NON-CADRE", "BPSC 9TH-12TH", "GRADE SOLVED SETS", PALETTES["teal"]),
        ("job-nbr.png", "NBR REVENUE", "NBR TAX & VAT", "INSPECTOR SOLVED", PALETTES["indigo"]),
        ("job-power.png", "POWER SECTOR", "PGCB & DPDC", "TECHNICAL QUESTION", PALETTES["amber"]),
        ("job-acc.png", "ACC DUDOC", "ACC ASSISTANT", "DIRECTOR PREP BANK", PALETTES["crimson"]),
        # Courses 2x2
        ("course-web-ai.png", "CAREER COURSE", "WEB DEV WITH AI", "FULL-STACK + AI APPS", PALETTES["royal"]),
        ("course-cyber.png", "CAREER COURSE", "CYBER SECURITY", "ETHICAL HACKING PRO", PALETTES["slate"]),
        ("course-python.png", "CAREER COURSE", "PYTHON MASTERY", "AUTOMATION & DATA", PALETTES["emerald"]),
        ("course-office.png", "CAREER COURSE", "MICROSOFT OFFICE", "WORD EXCEL PPT PRO", PALETTES["amber"]),
    ]

    for fn, badge, l1, l2, pal in card_specs:
        full_p = os.path.join(CARDS_DIR, fn)
        if not os.path.exists(full_p):
            generate_photocard(fn, badge, l1, l2, pal)

    # 3. Real Protected PDFs (sample bank across categories)
    sample_qs_general = [
        {"q": "Which Article of the Constitution of Bangladesh guarantees equality before law?",
         "opts": ["Article 26", "Article 27", "Article 28", "Article 31"], "ans": "(B) Article 27",
         "exp": "Article 27 states all citizens are equal before law and entitled to equal protection."},
        {"q": "The Padma Multipurpose Bridge connects Mawa (Munshiganj) with which point?",
         "opts": ["Paturia", "Jajira (Shariatpur)", "Aricha", "Bhanga"], "ans": "(B) Jajira (Shariatpur)",
         "exp": "Main bridge length is 6.15 km connecting Mawa and Jajira."},
        {"q": "If x + 1/x = 4, what is the value of x^2 + 1/x^2?",
         "opts": ["12", "14", "16", "18"], "ans": "(B) 14",
         "exp": "(x + 1/x)^2 - 2 = 16 - 2 = 14."},
        {"q": "Which river enters Bangladesh from India under the name Jamuna?",
         "opts": ["Ganges", "Brahmaputra", "Barak", "Teesta"], "ans": "(B) Brahmaputra",
         "exp": "The main distributary of the Brahmaputra is known as Jamuna in Bangladesh."},
        {"q": "Who composed the national anthem of Bangladesh 'Amar Shonar Bangla'?",
         "opts": ["Kazi Nazrul Islam", "Rabindranath Tagore", "Jibanananda Das", "Lalon Shah"], "ans": "(B) Rabindranath Tagore",
         "exp": "Written in 1905 during the first partition of Bengal."},
        {"q": "What is the SI unit of electrical resistance?",
         "opts": ["Volt", "Ampere", "Ohm", "Watt"], "ans": "(C) Ohm",
         "exp": "By Ohm's Law, R = V / I measured in Ohms."},
        {"q": "Choose the correct synonym of 'Ephemeral':",
         "opts": ["Eternal", "Short-lived", "Robust", "Ancient"], "ans": "(B) Short-lived",
         "exp": "Ephemeral means lasting for a very short time."},
        {"q": "In which year was the Historic Six-Point Demand declared?",
         "opts": ["1952", "1962", "1966", "1969"], "ans": "(C) 1966",
         "exp": "Declared in February 1966 in Lahore."},
    ]

    sample_pdfs = [
        ("bcs-46-preli.pdf", "46th BCS Preliminary Question Bank (2024-2026)", "Complete 200 MCQ Solved Edition", "BCS"),
        ("bcs-45-digest.pdf", "45th BCS Bangla & English Master Digest", "Grammar, Literature & Vocabulary", "BCS"),
        ("bcs-math-gk.pdf", "BCS Mental Ability & Mathematics Shortcut PDF", "10th to 46th BCS Compilation", "BCS"),
        ("bank-bb-ad.pdf", "Bangladesh Bank Assistant Director Solved Paper", "Analytical, Math & General Knowledge", "Bank Job"),
        ("bank-combined-9.pdf", "Combined 9 Bank Senior Officer Question Bank", "Full MCQ & Written Solution", "Bank Job"),
        ("bank-sonali-rupali.pdf", "Sonali & Rupali Bank Officer Cash Solved Set", "Recent Recruitment Exam Papers", "Bank Job"),
        ("teacher-primary.pdf", "Primary Assistant Teacher Complete Solution (2015-2026)", "1st, 2nd & 3rd Phase Solved", "Teacher"),
        ("teacher-ntrca-18.pdf", "18th NTRCA School & College Preliminary Bank", "Full Subject-wise Explanation", "Teacher"),
        ("police-si-bank.pdf", "Bangladesh Police Sub-Inspector (SI) Solved Paper", "English, Bangla, Math & GK", "Police & NSI"),
        ("police-sergeant.pdf", "Police Sergeant & NSI Recruitment Master Guide", "Analytical & Aptitude Solution", "Police & NSI"),
        ("scholarship-class8.pdf", "Junior Scholarship Class 8 Model Question Bank", "Bangla, English, Math & Science", "Scholarship"),
        ("ssc-science-2026.pdf", "SSC 2026 Science All Board Test Paper Solution", "Physics, Chemistry, Higher Math, Biology", "SSC Test Paper"),
        ("hsc-science-2026.pdf", "HSC 2026 Science All Board Test Paper Solution", "Higher Math, Physics & Chemistry", "HSC Test Paper"),
        ("uni-du-ka.pdf", "Dhaka University Ka-Unit Admission Bank (15 Years)", "Verified MCQ & Written Solutions", "University Admission"),
        ("uni-medical.pdf", "Medical MBBS Admission Question Bank (DGHS)", "Biology, Chemistry, Physics, English", "University Admission"),
        ("job-judge-bjs.pdf", "17th BJS Assistant Judge Preliminary Bank", "Penal Code, CPC, CrPC & Constitution", "Judge"),
        ("job-engineer-eee.pdf", "LGED, BPDB & DESCO Assistant Engineer Bank", "EEE & Civil Core Question Solution", "Engineer"),
        ("job-bpsc-noncadre.pdf", "BPSC 9th-12th Grade Non-Cadre Question Bank", "All Ministry Recruitment Solved", "BPSC"),
        ("job-nbr-vat.pdf", "NBR Assistant Revenue Officer Question Bank", "VAT, Income Tax & Customs", "NBR"),
        ("job-power-pgcb.pdf", "PGCB, DPDC & NESCO Power Sector Question Bank", "Power Systems & General Section", "Power Sector"),
        ("job-acc-ad.pdf", "ACC (Dudok) Assistant Director & DAD Bank", "Anti-Corruption Act & General Prep", "ACC"),
        ("course-web-ai-notes.pdf", "Web Development with AI - Complete Handbook", "HTML/CSS, JS, APIs & AI Agents Notes", "Courses"),
        ("course-cyber-notes.pdf", "Cyber Security & Ethical Hacking Lab Manual", "Networking, OWASP Top 10 & Defense", "Courses"),
        ("course-python-notes.pdf", "Python Mastery & Automation Workbook", "Core Python, Pandas, APIs & Scripting", "Courses"),
        ("course-office-notes.pdf", "Microsoft Office Pro Shortcuts & Formulas Guide", "Excel XLOOKUP, Pivot, Word & PPT", "Courses"),
    ]

    for fn, title, sub, cat in sample_pdfs:
        full_p = os.path.join(PROTECTED_PDF_DIR, fn)
        if not os.path.exists(full_p):
            generate_valid_pdf(fn, title, sub, cat, sample_qs_general)


if __name__ == "__main__":
    ensure_all_assets()
    print("Generated all prosnobd PNGs and protected PDFs successfully.")
