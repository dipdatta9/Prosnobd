"use strict";
/**
 * Pure Node.js generator for:
 * 1. Valid multi-page %PDF-1.4 binary files stored in data/protected_pdfs/ (never publicly accessible)
 * 2. Ensures required directories exist on startup (static/images/cards/*.png are shipped in repo)
 */
const fs = require("node:fs");
const path = require("node:path");
const {
  DATA_DIR, PROTECTED_PDF_DIR, PROTECTED_VIDEO_DIR, UPLOAD_DIR, BACKUP_DIR, IMAGES_DIR, CARDS_DIR,
} = require("./config");

function pdfEscape(s) {
  return String(s || "")
    .replace(/[^\x20-\x7e]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function generateValidPdf(filename, title, subtitle, category, questions) {
  const outPath = path.join(PROTECTED_PDF_DIR, filename);
  const chunkSize = 5;
  const pagesText = [];

  for (let idx = 0; idx < Math.max(1, questions.length); idx += chunkSize) {
    const chunk = questions.slice(idx, idx + chunkSize);
    const lines = [
      [18, 760, `PROSNOBD OFFICIAL QUESTION BANK - ${String(category || "").toUpperCase()}`],
      [14, 736, title],
      [10, 718, `${subtitle}  |  Page ${Math.floor(idx / chunkSize) + 1}  |  View-Only Protected Edition`],
      [10, 704, "--------------------------------------------------------------------------------------"],
    ];
    let y = 678;
    chunk.forEach((q, offset) => {
      lines.push([11, y, `Q${idx + offset + 1}. ${q.q}`]);
      y -= 18;
      const labels = ["(A)", "(B)", "(C)", "(D)"];
      (q.opts || []).forEach((opt, oi) => {
        lines.push([10, y, `    ${labels[oi] || ""} ${opt}`]);
        y -= 15;
      });
      lines.push([10, y, `    >> Correct Answer: ${q.ans}  |  Note: ${q.exp}`]);
      y -= 26;
    });
    lines.push([9, 42, "COPYRIGHT PROSNOBD (WWW.PROSNOBD.COM) - STRICTLY VIEW-ONLY. DOWNLOAD/PRINT PROHIBITED."]);
    pagesText.push(lines);
  }

  const pageObjNums = [];
  const dynamicObjs = [];
  let curNum = 4;

  for (const pLines of pagesText) {
    const cmds = ["BT"];
    for (const [size, y, text] of pLines) {
      cmds.push(`/F1 ${size} Tf`);
      cmds.push(`1 0 0 1 48 ${y} Tm`);
      cmds.push(`(${pdfEscape(text)}) Tj`);
    }
    cmds.push("ET");
    const streamStr = cmds.join("\n");
    const streamLen = Buffer.byteLength(streamStr, "latin1");
    const contentNum = curNum;
    const pageNum = curNum + 1;
    curNum += 2;
    pageObjNums.push(pageNum);

    dynamicObjs.push(`${contentNum} 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamStr}\nendstream\nendobj\n`);
    dynamicObjs.push(
      `${pageNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentNum} 0 R >>\nendobj\n`
    );
  }

  const kids = pageObjNums.map((n) => `${n} 0 R`).join(" ");
  const allObjs = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    `2 0 obj\n<< /Type /Pages /Kids [${kids}] /Count ${pageObjNums.length} >>\nendobj\n`,
    "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    ...dynamicObjs,
  ];

  const header = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]);
  const parts = [header];
  let byteLen = header.length;
  const offsets = [0];

  for (const obj of allObjs) {
    offsets.push(byteLen);
    const b = Buffer.from(obj, "latin1");
    parts.push(b);
    byteLen += b.length;
  }

  const xrefPos = byteLen;
  let xref = `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  parts.push(Buffer.from(xref, "latin1"));

  fs.writeFileSync(outPath, Buffer.concat(parts));
  return outPath;
}

const SAMPLE_QS_GENERAL = [
  {
    q: "Which Article of the Constitution of Bangladesh guarantees equality before law?",
    opts: ["Article 26", "Article 27", "Article 28", "Article 31"],
    ans: "(B) Article 27",
    exp: "Article 27 states all citizens are equal before law and entitled to equal protection.",
  },
  {
    q: "The Padma Multipurpose Bridge connects Mawa (Munshiganj) with which point?",
    opts: ["Paturia", "Jajira (Shariatpur)", "Aricha", "Bhanga"],
    ans: "(B) Jajira (Shariatpur)",
    exp: "Main bridge length is 6.15 km connecting Mawa and Jajira.",
  },
  {
    q: "If x + 1/x = 4, what is the value of x^2 + 1/x^2?",
    opts: ["12", "14", "16", "18"],
    ans: "(B) 14",
    exp: "(x + 1/x)^2 - 2 = 16 - 2 = 14.",
  },
  {
    q: "Which river enters Bangladesh from India under the name Jamuna?",
    opts: ["Ganges", "Brahmaputra", "Barak", "Teesta"],
    ans: "(B) Brahmaputra",
    exp: "The main distributary of the Brahmaputra is known as Jamuna in Bangladesh.",
  },
  {
    q: "Who composed the national anthem of Bangladesh 'Amar Shonar Bangla'?",
    opts: ["Kazi Nazrul Islam", "Rabindranath Tagore", "Jibanananda Das", "Lalon Shah"],
    ans: "(B) Rabindranath Tagore",
    exp: "Written in 1905 during the first partition of Bengal.",
  },
  {
    q: "What is the SI unit of electrical resistance?",
    opts: ["Volt", "Ampere", "Ohm", "Watt"],
    ans: "(C) Ohm",
    exp: "By Ohm's Law, R = V / I measured in Ohms.",
  },
  {
    q: "Choose the correct synonym of 'Ephemeral':",
    opts: ["Eternal", "Short-lived", "Robust", "Ancient"],
    ans: "(B) Short-lived",
    exp: "Ephemeral means lasting for a very short time.",
  },
  {
    q: "In which year was the Historic Six-Point Demand declared?",
    opts: ["1952", "1962", "1966", "1969"],
    ans: "(C) 1966",
    exp: "Declared in February 1966 in Lahore.",
  },
];

const SAMPLE_PDFS = [
  ["bcs-46-preli.pdf", "46th BCS Preliminary Question Bank (2024-2026)", "Complete 200 MCQ Solved Edition", "BCS"],
  ["bcs-45-digest.pdf", "45th BCS Bangla & English Master Digest", "Grammar, Literature & Vocabulary", "BCS"],
  ["bcs-math-gk.pdf", "BCS Mental Ability & Mathematics Shortcut PDF", "10th to 46th BCS Compilation", "BCS"],
  ["bank-bb-ad.pdf", "Bangladesh Bank Assistant Director Solved Paper", "Analytical, Math & General Knowledge", "Bank Job"],
  ["bank-combined-9.pdf", "Combined 9 Bank Senior Officer Question Bank", "Full MCQ & Written Solution", "Bank Job"],
  ["bank-sonali-rupali.pdf", "Sonali & Rupali Bank Officer Cash Solved Set", "Recent Recruitment Exam Papers", "Bank Job"],
  ["teacher-primary.pdf", "Primary Assistant Teacher Complete Solution (2015-2026)", "1st, 2nd & 3rd Phase Solved", "Teacher"],
  ["teacher-ntrca-18.pdf", "18th NTRCA School & College Preliminary Bank", "Full Subject-wise Explanation", "Teacher"],
  ["police-si-bank.pdf", "Bangladesh Police Sub-Inspector (SI) Solved Paper", "English, Bangla, Math & GK", "Police & NSI"],
  ["police-sergeant.pdf", "Police Sergeant & NSI Recruitment Master Guide", "Analytical & Aptitude Solution", "Police & NSI"],
  ["scholarship-class8.pdf", "Junior Scholarship Class 8 Model Question Bank", "Bangla, English, Math & Science", "Scholarship"],
  ["ssc-science-2026.pdf", "SSC 2026 Science All Board Test Paper Solution", "Physics, Chemistry, Higher Math, Biology", "SSC Test Paper"],
  ["hsc-science-2026.pdf", "HSC 2026 Science All Board Test Paper Solution", "Higher Math, Physics & Chemistry", "HSC Test Paper"],
  ["uni-du-ka.pdf", "Dhaka University Ka-Unit Admission Bank (15 Years)", "Verified MCQ & Written Solutions", "University Admission"],
  ["uni-medical.pdf", "Medical MBBS Admission Question Bank (DGHS)", "Biology, Chemistry, Physics, English", "University Admission"],
  ["job-judge-bjs.pdf", "17th BJS Assistant Judge Preliminary Bank", "Penal Code, CPC, CrPC & Constitution", "Judge"],
  ["job-engineer-eee.pdf", "LGED, BPDB & DESCO Assistant Engineer Bank", "EEE & Civil Core Question Solution", "Engineer"],
  ["job-bpsc-noncadre.pdf", "BPSC 9th-12th Grade Non-Cadre Question Bank", "All Ministry Recruitment Solved", "BPSC"],
  ["job-nbr-vat.pdf", "NBR Assistant Revenue Officer Question Bank", "VAT, Income Tax & Customs", "NBR"],
  ["job-power-pgcb.pdf", "PGCB, DPDC & NESCO Power Sector Question Bank", "Power Systems & General Section", "Power Sector"],
  ["job-acc-ad.pdf", "ACC (Dudok) Assistant Director & DAD Bank", "Anti-Corruption Act & General Prep", "ACC"],
  ["course-web-ai-notes.pdf", "Web Development with AI - Complete Handbook", "HTML/CSS, JS, APIs & AI Agents Notes", "Courses"],
  ["course-cyber-notes.pdf", "Cyber Security & Ethical Hacking Lab Manual", "Networking, OWASP Top 10 & Defense", "Courses"],
  ["course-python-notes.pdf", "Python Mastery & Automation Workbook", "Core Python, Pandas, APIs & Scripting", "Courses"],
  ["course-office-notes.pdf", "Microsoft Office Pro Shortcuts & Formulas Guide", "Excel XLOOKUP, Pivot, Word & PPT", "Courses"],
];

function ensureAllAssets() {
  for (const dir of [DATA_DIR, PROTECTED_PDF_DIR, PROTECTED_VIDEO_DIR, UPLOAD_DIR, BACKUP_DIR, IMAGES_DIR, CARDS_DIR]) {
    fs.mkdirSync(dir, { recursive: true });
  }
  for (const [fn, title, sub, cat] of SAMPLE_PDFS) {
    const fullP = path.join(PROTECTED_PDF_DIR, fn);
    if (!fs.existsSync(fullP)) {
      generateValidPdf(fn, title, sub, cat, SAMPLE_QS_GENERAL);
    }
  }
}

module.exports = { ensureAllAssets, generateValidPdf };
