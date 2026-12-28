"""
Canonical Multi-Level Govt. Job Architecture for prosnobd:
- Top-Level 10 Categories in exact sequence:
  BCS, Bank Job, Teacher, Judge, Engineer, BPSC, Police & NSI, NBR, Power Sector, ACC
- BCS: Preliminary (1 page) + Written (6 general + 49 Post Related Subjects across 6 disciplines = 56 pages)
- Bank Job: Bangladesh Bank (7 Preli + 7 Written) + Others Govt Bank (7 Preli + 7 Written) + Private Bank Job (Preli + Written) = 30 pages
- Teacher: Preliminary (Primary, NTRCA School, NTRCA College = 3) + Written (NTRCA School 24 + NTRCA College 31) = 58 pages
Total Dedicated Sub-Pages: 144 pages, every page with Admin-replaceable top banner + unified Questions & PDFs section.
"""

BCS_WRITTEN_GENERAL = [
    ("bangla", "Bangla"),
    ("english", "English"),
    ("bangladesh-affairs", "Bangladesh Affairs"),
    ("international-affairs", "International Affairs"),
    ("mathematical-reasoning-and-mental-ability", "Mathematical Resoning & Mental Ability"),
    ("general-science-and-technology", "General Science & Technology"),
]

BCS_POST_RELATED_DISCIPLINES = [
    ("health-medical", "Health & Medical", [
        ("mbbs", "MBBS"),
        ("dental", "Dental"),
    ]),
    ("engineering", "Engineering", [
        ("cse", "CSE"),
        ("civil", "Civil"),
        ("eee", "EEE"),
        ("mechanical", "Mechanical"),
        ("chemical", "Chemical"),
        ("metallurgical", "Mettalurgical"),
        ("architecture", "Architecture"),
        ("naval-architecture-and-marine-engineering", "Naval Architecture & Marine Engineering"),
        ("textile", "Textile"),
        ("leather", "Leather"),
        ("urban-development", "Urban Devolment"),
        ("water-resources", "Water Resources"),
        ("mining", "Mining"),
        ("electronic", "Electronic"),
        ("ict", "ICT"),
    ]),
    ("agriculture-environment", "Agriculture & Environment", [
        ("agriculture", "Agriculture"),
        ("agricultural-economics", "Agricultural Economics"),
        ("agricultural-engineering", "Agricultural Engineering"),
        ("animal-husbandry", "Animal Husbandry"),
        ("veterinary-science", "Veterinary Science"),
        ("fisheries", "Fisheries"),
        ("marine-science", "Marine Science"),
        ("forestry", "Forestry"),
    ]),
    ("pure-science", "Pure Science", [
        ("physics", "Physics"),
        ("chemistry", "Chemistry"),
        ("mathematics", "Mathematics"),
        ("statistics", "Statistics"),
        ("geology", "Geology"),
        ("botany", "Botany"),
        ("zoology", "Zoology"),
        ("biochemistry", "Biochemistry"),
        ("pharmacy", "Pharmacy"),
        ("environmental-science", "Environmental Science"),
    ]),
    ("business-studies", "Business Studies", [
        ("accounting", "Accounting"),
        ("finance", "Finance"),
        ("marketing", "Marketing"),
        ("management", "Management"),
        ("business-administration", "Business Administrative"),
    ]),
    ("humanities", "Humanities", [
        ("bangla", "Bangla"),
        ("english", "English"),
        ("arabic", "Arabic"),
        ("history", "History"),
        ("economics", "Economics"),
        ("political-science", "Political Science"),
        ("sociology", "Sociology"),
        ("public-administration", "Public Administrative"),
        ("anthropology", "Antropology"),
    ]),
]

BB_POSTS = [
    ("assistant-director-general", "Assistant Director(General)"),
    ("assistant-director-specialized", "Asiistant Director(Specialized)"),
    ("assistant-programmer", "Assistant Programmer"),
    ("medical-officer", "Medical Officer"),
    ("officer-general", "Officer(General)"),
    ("officer-cash", "Officer(Cash)"),
    ("data-entry", "Data Entry"),
]

OTHER_GOVT_BANK_POSTS = [
    ("senior-officer-general", "Senior Officer(General)"),
    ("senior-officer-it", "Senior Officer(IT)"),
    ("officer-general", "Officer(General)"),
    ("officer-cash", "Officer(Cash)"),
    ("officer-it", "Officer(IT)"),
    ("officer-rural-credit", "Officer(Rural Credit)"),
    ("data-entry", "Data Entry"),
]

TEACHER_PRIMARY_POSTS = [
    ("head-teacher", "Head Teacher"),
    ("assistant-teacher", "Assistant Teacher"),
]

JUDGE_WRITTEN_SUBJECTS = [
    ("bangla", "Bangla"),
    ("english", "English"),
    ("bangladesh-and-international-affairs", "Bangladesh & International Affairs"),
    ("math-and-science", "Math & Science"),
    ("constitutional-law", "Constitutional Law"),
    ("civil-law-1", "Civil Law 1"),
    ("civil-law-2", "Civil Law 2"),
    ("criminal-law-1", "Criminal Law 1"),
    ("criminal-law-2", "Criminal Law 2"),
    ("specialized-law", "Specialized Law"),
]

ENGINEER_DISCIPLINES = [
    ("civil-engineer", "Civil Engineer"),
    ("eee", "EEE"),
    ("mechanical-engineer", "Mechanical Engineer"),
    ("cse", "CSE"),
]

ENGINEER_POSTS = [
    ("assistant-engineer", "Assistant Engineer"),
    ("sub-assistant-engineer", "Sub-Assistant Engineer"),
]

BPSC_POSTS = [
    ("sub-registrar", "Sub Registrar"),
    ("drug-superintendent", "Drug Superintendent"),
    ("research-officer", "Research Officer"),
    ("upazilla-election-officer", "Upazilla Election Officer"),
    ("senior-stuff-nurse", "Senior Stuff Nurse"),
    ("food-inspector", "Food Inspector"),
    ("administrative-officer", "Administrative Officer"),
    ("personal-officer", "Personal Officer"),
    ("auditor", "Auditor"),
    ("junior-instructor-polytechnic", "Junior Instructor(Polytechnic)"),
    ("data-entry", "Data Entry"),
    ("computer-operator", "Computer Operator"),
    ("stenographer", "Stenographer"),
]

POLICE_POSTS = [
    ("sub-inspector", "Sub Inspector"),
    ("constable", "Constable"),
]

NSI_POSTS = [
    ("assistant-director", "Assistant Director"),
    ("assistant-programmer", "Assistant Programmer"),
    ("research-officer", "Research Officer"),
    ("field-officer", "Field Officer"),
    ("junior-field-officer", "Junior Field Officer"),
    ("constable", "Constable"),
]

NBR_PRELI_POSTS = [
    ("assistant-revenue-officer", "Assistant Revenue Officer"),
    ("tax-inspector", "Tax Inspector"),
    ("upper-division-assistant", "Upper Division Assitant"),
    ("computer-operator", "Computer Operator"),
    ("office-assistant", "Office Assistant"),
    ("sepoy", "Sepoy"),
]

NBR_WRITTEN_POSTS = [
    ("assistant-revenue-officer", "Assistant Revenue Officer"),
    ("tax-inspector", "Tax Inspector"),
]

POWER_SECTOR_POSTS = [
    ("assistant-engineer", "Assistant Engineer"),
    ("sub-assistant-engineer", "Sub-Assistant Engineer"),
    ("assistant-manager", "Assistant Manager"),
    ("junior-assistant-manager", "Junior Assistant Manager"),
    ("office-assistant", "Office Assistant"),
]

ACC_PRELI_POSTS = [
    ("assistant-director", "Assistant Director"),
    ("deputy-assistant-director", "Deputy Assistant Director"),
    ("inspector", "Inspector"),
    ("constable", "Constable"),
]

ACC_WRITTEN_POSTS = [
    ("assistant-director", "Assistant Director"),
    ("deputy-assistant-director", "Deputy Assistant Director"),
    ("inspector", "Inspector"),
]

NTRCA_SCHOOL_SUBJECTS = [
    ("bangla", "Bangla"),
    ("english", "English"),
    ("arabic", "Arabic"),
    ("history", "History"),
    ("civics", "Civics"),
    ("geography", "Geography"),
    ("economics", "Economics"),
    ("sociology", "Sociology"),
    ("physics", "Physics"),
    ("chemistry", "Chemistry"),
    ("biology", "Biology"),
    ("mathematics", "Mathematics"),
    ("ict", "ICT"),
    ("agriculture", "Agriculture"),
    ("accounting", "Accounting"),
    ("finance", "Finance"),
    ("business-entrepreneurship", "Business Entrepreneurship"),
    ("home-science", "Home Science"),
    ("physical-education", "Physical Education"),
    ("arts-and-crafts", "Arts & Crafts"),
    ("islam", "Islam"),
    ("hindu", "Hindu"),
    ("buddhist", "Buddhist"),
    ("christian", "Christian"),
]

NTRCA_COLLEGE_SUBJECTS = [
    ("bangla", "Bangla"),
    ("english", "English"),
    ("history", "History"),
    ("islamic-history", "Islamic History"),
    ("philosophy", "Philosophy"),
    ("sanskrit", "Sanskrit"),
    ("pali", "Pali"),
    ("economics", "Economics"),
    ("political-science", "Political Science"),
    ("sociology", "Sociology"),
    ("social-work", "Social work"),
    ("psychology", "Psychology"),
    ("geography", "Geography"),
    ("physics", "Physics"),
    ("chemistry", "Chemistry"),
    ("mathematics", "Mathematics"),
    ("statistics", "Statistics"),
    ("botany", "Botany"),
    ("zoology", "Zoology"),
    ("soil-science", "Soil Science"),
    ("biochemistry", "Biochemistry"),
    ("environmental-science", "Environmental Science"),
    ("ict", "ICT"),
    ("agriculture", "Agriculture"),
    ("accounting", "Accounting"),
    ("finance", "Finance"),
    ("banking", "Banking"),
    ("marketing", "Marketing"),
    ("management", "Management"),
    ("secretarial-science", "Secretarial Science"),
    ("entrepreneurship-development", "Entrepreneurship Development"),
]


def _build_govt_job_catalog():
    pages = {}  # route -> metadata dict
    upload_groups = {
        "bcs": [],
        "bank-job": [],
        "teacher": [],
        "judge": [],
        "engineer": [],
        "bpsc": [],
        "police-nsi": [],
        "nbr": [],
        "power-sector": [],
        "acc": [],
    }

    def reg(route, category_slug, sub_cat, subj, title, section_title, breadcrumbs, accent="#047857"):
        page_key = route[len("/govt-job/"):]
        pages[route] = {
            "route": route,
            "page_key": page_key,
            "category_slug": category_slug,
            "sub_category": sub_cat,
            "subject": subj,
            "title": title,
            "section_title": section_title,
            "breadcrumbs": breadcrumbs,
            "banner_key": f"govt-job/{page_key}",
            "banner_url": f"/api/govt-job-banner/{page_key}",
            "accent": accent,
        }

    # ==================== 1. BCS ====================
    reg(
        "/govt-job/bcs/preliminary", "bcs", "preliminary", "all",
        "BCS Preliminary", "BCS Preliminary Questions & PDFs",
        [{"label": "Govt. Job", "url": "/govt-job/bcs"}, {"label": "BCS", "url": "/govt-job/bcs"}, {"label": "Preliminary", "url": "/govt-job/bcs/preliminary"}],
    )
    upload_groups["bcs"].append({
        "slug": "preliminary",
        "name": "BCS — Preliminary",
        "subjects": [
            {"slug": "all", "name": "All Subjects / Full Question"},
            {"slug": "bangla", "name": "Bangla"},
            {"slug": "english", "name": "English"},
            {"slug": "bangladesh-affairs", "name": "Bangladesh Affairs"},
            {"slug": "international-affairs", "name": "International Affairs"},
            {"slug": "math", "name": "Math"},
            {"slug": "mental-ability", "name": "Mental Ability"},
            {"slug": "general-science", "name": "General Science"},
            {"slug": "ict", "name": "ICT"},
            {"slug": "geography-ethics", "name": "Geography & Ethics"},
        ],
    })

    bcs_written_children = []
    bcs_gen_upload_subjs = []
    for s_slug, s_name in BCS_WRITTEN_GENERAL:
        rt = f"/govt-job/bcs/written/{s_slug}"
        reg(
            rt, "bcs", "written", s_slug,
            f"BCS Written — {s_name}", "Written Questions & PDFs",
            [{"label": "Govt. Job", "url": "/govt-job/bcs"}, {"label": "BCS", "url": "/govt-job/bcs"}, {"label": "Written", "url": "/govt-job/bcs/written/bangla"}, {"label": s_name, "url": rt}],
        )
        bcs_written_children.append({"slug": s_slug, "label": s_name, "url": rt})
        bcs_gen_upload_subjs.append({"slug": s_slug, "name": s_name})
    upload_groups["bcs"].append({"slug": "written", "name": "BCS — Written (General 6 Subjects)", "subjects": bcs_gen_upload_subjs})

    post_rel_children = []
    for d_slug, d_name, d_subjs in BCS_POST_RELATED_DISCIPLINES:
        sub_nodes = []
        up_subjs = []
        sub_cat_key = f"written/post-related/{d_slug}"
        for s_slug, s_name in d_subjs:
            rt = f"/govt-job/bcs/written/post-related/{d_slug}/{s_slug}"
            reg(
                rt, "bcs", sub_cat_key, s_slug,
                f"BCS Written ({d_name}) — {s_name}", "Written Questions & PDFs",
                [
                    {"label": "Govt. Job", "url": "/govt-job/bcs"},
                    {"label": "BCS", "url": "/govt-job/bcs"},
                    {"label": "Written", "url": "/govt-job/bcs/written/bangla"},
                    {"label": "Post Related Subjects", "url": ""},
                    {"label": d_name, "url": ""},
                    {"label": s_name, "url": rt},
                ],
                accent="#0f766e",
            )
            sub_nodes.append({"slug": s_slug, "label": s_name, "url": rt})
            up_subjs.append({"slug": s_slug, "name": s_name})
        post_rel_children.append({"slug": d_slug, "label": d_name, "children": sub_nodes})
        upload_groups["bcs"].append({"slug": sub_cat_key, "name": f"BCS Written → Post Related → {d_name}", "subjects": up_subjs})

    bcs_written_children.append({
        "slug": "post-related",
        "label": "Post Related Subjects",
        "children": post_rel_children,
    })

    bcs_menu = {
        "slug": "bcs",
        "label": "BCS",
        "url": "/govt-job/bcs",
        "children": [
            {"slug": "preliminary", "label": "Preliminary", "url": "/govt-job/bcs/preliminary"},
            {"slug": "written", "label": "Written", "children": bcs_written_children},
        ],
    }

    # ==================== 2. BANK JOB ====================
    def build_bank_stage(bank_slug, bank_name, stage_slug, stage_name, posts_list):
        nodes = []
        up_subjs = []
        sub_cat_key = f"{bank_slug}/{stage_slug}"
        for p_slug, p_name in posts_list:
            rt = f"/govt-job/bank-job/{bank_slug}/{stage_slug}/{p_slug}"
            reg(
                rt, "bank-job", sub_cat_key, p_slug,
                f"{bank_name} ({stage_name}) — {p_name}", "Questions & PDFs",
                [
                    {"label": "Govt. Job", "url": "/govt-job/bank-job"},
                    {"label": "Bank Job", "url": "/govt-job/bank-job"},
                    {"label": bank_name, "url": ""},
                    {"label": stage_name, "url": ""},
                    {"label": p_name, "url": rt},
                ],
                accent="#1d4ed8",
            )
            nodes.append({"slug": p_slug, "label": p_name, "url": rt})
            up_subjs.append({"slug": p_slug, "name": p_name})
        upload_groups["bank-job"].append({"slug": sub_cat_key, "name": f"{bank_name} — {stage_name}", "subjects": up_subjs})
        return {"slug": stage_slug, "label": stage_name, "children": nodes}

    reg(
        "/govt-job/bank-job/private-bank-job/preliminary", "bank-job", "private-bank-job/preliminary", "all",
        "Private Bank Job — Preliminary", "Questions & PDFs",
        [{"label": "Govt. Job", "url": "/govt-job/bank-job"}, {"label": "Bank Job", "url": "/govt-job/bank-job"}, {"label": "Private Bank Job", "url": ""}, {"label": "Preliminary", "url": "/govt-job/bank-job/private-bank-job/preliminary"}],
        accent="#1d4ed8",
    )
    reg(
        "/govt-job/bank-job/private-bank-job/written", "bank-job", "private-bank-job/written", "all",
        "Private Bank Job — Written", "Questions & PDFs",
        [{"label": "Govt. Job", "url": "/govt-job/bank-job"}, {"label": "Bank Job", "url": "/govt-job/bank-job"}, {"label": "Private Bank Job", "url": ""}, {"label": "Written", "url": "/govt-job/bank-job/private-bank-job/written"}],
        accent="#1d4ed8",
    )
    upload_groups["bank-job"].append({"slug": "private-bank-job/preliminary", "name": "Private Bank Job — Preliminary", "subjects": [{"slug": "all", "name": "All Posts / General"}]})
    upload_groups["bank-job"].append({"slug": "private-bank-job/written", "name": "Private Bank Job — Written", "subjects": [{"slug": "all", "name": "All Posts / General"}]})

    bank_menu = {
        "slug": "bank-job",
        "label": "Bank Job",
        "url": "/govt-job/bank-job",
        "children": [
            {
                "slug": "bangladesh-bank",
                "label": "Bangladesh Bank",
                "children": [
                    build_bank_stage("bangladesh-bank", "Bangladesh Bank", "preliminary", "Preliminary", BB_POSTS),
                    build_bank_stage("bangladesh-bank", "Bangladesh Bank", "written", "Written", BB_POSTS),
                ],
            },
            {
                "slug": "others-govt-bank",
                "label": "Others Govt Bank",
                "children": [
                    build_bank_stage("others-govt-bank", "Others Govt Bank", "preliminary", "Preliminary", OTHER_GOVT_BANK_POSTS),
                    build_bank_stage("others-govt-bank", "Others Govt Bank", "written", "Written", OTHER_GOVT_BANK_POSTS),
                ],
            },
            {
                "slug": "private-bank-job",
                "label": "Private Bank Job",
                "children": [
                    {"slug": "preliminary", "label": "Preliminary", "url": "/govt-job/bank-job/private-bank-job/preliminary"},
                    {"slug": "written", "label": "Written", "url": "/govt-job/bank-job/private-bank-job/written"},
                ],
            },
        ],
    }

    # ==================== 3. TEACHER (59 DEDICATED PAGES) ====================
    primary_nodes = []
    primary_up = []
    for p_slug, p_name in TEACHER_PRIMARY_POSTS:
        rt = f"/govt-job/teacher/preliminary/primary/{p_slug}"
        reg(
            rt, "teacher", "preliminary/primary", p_slug,
            f"Teacher Preliminary (Primary) — {p_name}", "Questions & PDFs",
            [
                {"label": "Govt. Job", "url": "/govt-job/teacher"},
                {"label": "Teacher", "url": "/govt-job/teacher"},
                {"label": "Preliminary", "url": ""},
                {"label": "Primary", "url": ""},
                {"label": p_name, "url": rt},
            ],
            accent="#7c3aed",
        )
        primary_nodes.append({"slug": p_slug, "label": p_name, "url": rt})
        primary_up.append({"slug": p_slug, "name": p_name})
    upload_groups["teacher"].append({"slug": "preliminary/primary", "name": "Teacher Preliminary — Primary", "subjects": primary_up})

    t_preli_nodes = [
        {"slug": "primary", "label": "Primary", "children": primary_nodes},
    ]
    t_ntrca_preli_up = []
    for t_slug, t_name in [("ntrca-school", "NTRCA(School)"), ("ntrca-college", "NTRCA(College)")]:
        rt = f"/govt-job/teacher/preliminary/{t_slug}"
        reg(
            rt, "teacher", "preliminary", t_slug,
            f"Teacher Preliminary — {t_name}", "Questions & PDFs",
            [{"label": "Govt. Job", "url": "/govt-job/teacher"}, {"label": "Teacher", "url": "/govt-job/teacher"}, {"label": "Preliminary", "url": ""}, {"label": t_name, "url": rt}],
            accent="#7c3aed",
        )
        t_preli_nodes.append({"slug": t_slug, "label": t_name, "url": rt})
        t_ntrca_preli_up.append({"slug": t_slug, "name": t_name})
    upload_groups["teacher"].append({"slug": "preliminary", "name": "Teacher Preliminary — NTRCA", "subjects": t_ntrca_preli_up})

    def build_ntrca_written(track_slug, track_name, subj_list):
        nodes = []
        up_subjs = []
        sub_cat_key = f"written/{track_slug}"
        for s_slug, s_name in subj_list:
            rt = f"/govt-job/teacher/written/{track_slug}/{s_slug}"
            reg(
                rt, "teacher", sub_cat_key, s_slug,
                f"{track_name} Written — {s_name}", "Questions & PDFs",
                [
                    {"label": "Govt. Job", "url": "/govt-job/teacher"},
                    {"label": "Teacher", "url": "/govt-job/teacher"},
                    {"label": "Written", "url": ""},
                    {"label": track_name, "url": ""},
                    {"label": s_name, "url": rt},
                ],
                accent="#7c3aed",
            )
            nodes.append({"slug": s_slug, "label": s_name, "url": rt})
            up_subjs.append({"slug": s_slug, "name": s_name})
        upload_groups["teacher"].append({"slug": sub_cat_key, "name": f"Teacher Written — {track_name}", "subjects": up_subjs})
        return {"slug": track_slug, "label": track_name, "children": nodes}

    teacher_menu = {
        "slug": "teacher",
        "label": "Teacher",
        "url": "/govt-job/teacher",
        "children": [
            {"slug": "preliminary", "label": "Preliminary", "children": t_preli_nodes},
            {
                "slug": "written",
                "label": "Written",
                "children": [
                    build_ntrca_written("ntrca-school", "NTRCA(School)", NTRCA_SCHOOL_SUBJECTS),
                    build_ntrca_written("ntrca-college", "NTRCA(College)", NTRCA_COLLEGE_SUBJECTS),
                ],
            },
        ],
    }

    # ==================== 4. JUDGE (11 DEDICATED PAGES) ====================
    reg(
        "/govt-job/judge/preliminary", "judge", "preliminary", "all",
        "Judge (BJS) — Preliminary", "Questions & PDFs",
        [{"label": "Govt. Job", "url": "/govt-job/judge"}, {"label": "Judge", "url": "/govt-job/judge"}, {"label": "Preliminary", "url": "/govt-job/judge/preliminary"}],
        accent="#334155",
    )
    upload_groups["judge"].append({"slug": "preliminary", "name": "Judge — Preliminary", "subjects": [{"slug": "all", "name": "All Subjects / Full BJS Preli"}]})
    judge_w_nodes = []
    judge_w_up = []
    for s_slug, s_name in JUDGE_WRITTEN_SUBJECTS:
        rt = f"/govt-job/judge/written/{s_slug}"
        reg(
            rt, "judge", "written", s_slug,
            f"Judge Written — {s_name}", "Questions & PDFs",
            [{"label": "Govt. Job", "url": "/govt-job/judge"}, {"label": "Judge", "url": "/govt-job/judge"}, {"label": "Written", "url": ""}, {"label": s_name, "url": rt}],
            accent="#334155",
        )
        judge_w_nodes.append({"slug": s_slug, "label": s_name, "url": rt})
        judge_w_up.append({"slug": s_slug, "name": s_name})
    upload_groups["judge"].append({"slug": "written", "name": "Judge — Written (10 Subjects)", "subjects": judge_w_up})
    judge_menu = {
        "slug": "judge",
        "label": "Judge",
        "url": "/govt-job/judge",
        "children": [
            {"slug": "preliminary", "label": "Preliminary", "url": "/govt-job/judge/preliminary"},
            {"slug": "written", "label": "Written", "children": judge_w_nodes},
        ],
    }

    # ==================== 5. ENGINEER (16 DEDICATED PAGES) ====================
    def build_eng_stage(stage_slug, stage_name):
        disc_nodes = []
        for d_slug, d_name in ENGINEER_DISCIPLINES:
            post_nodes = []
            up_posts = []
            sub_key = f"{stage_slug}/{d_slug}"
            for p_slug, p_name in ENGINEER_POSTS:
                rt = f"/govt-job/engineer/{stage_slug}/{d_slug}/{p_slug}"
                reg(
                    rt, "engineer", sub_key, p_slug,
                    f"Engineer ({stage_name}) — {d_name} — {p_name}", "Questions & PDFs",
                    [
                        {"label": "Govt. Job", "url": "/govt-job/engineer"},
                        {"label": "Engineer", "url": "/govt-job/engineer"},
                        {"label": stage_name, "url": ""},
                        {"label": d_name, "url": ""},
                        {"label": p_name, "url": rt},
                    ],
                    accent="#b45309",
                )
                post_nodes.append({"slug": p_slug, "label": p_name, "url": rt})
                up_posts.append({"slug": p_slug, "name": p_name})
            disc_nodes.append({"slug": d_slug, "label": d_name, "children": post_nodes})
            upload_groups["engineer"].append({"slug": sub_key, "name": f"Engineer {stage_name} — {d_name}", "subjects": up_posts})
        return {"slug": stage_slug, "label": stage_name, "children": disc_nodes}

    engineer_menu = {
        "slug": "engineer",
        "label": "Engineer",
        "url": "/govt-job/engineer",
        "children": [
            build_eng_stage("preliminary", "Preliminary"),
            build_eng_stage("written", "Written"),
        ],
    }

    # ==================== 6. BPSC (26 DEDICATED PAGES) ====================
    def build_bpsc_stage(stage_slug, stage_name):
        nodes = []
        up_posts = []
        for p_slug, p_name in BPSC_POSTS:
            rt = f"/govt-job/bpsc/{stage_slug}/{p_slug}"
            reg(
                rt, "bpsc", stage_slug, p_slug,
                f"BPSC ({stage_name}) — {p_name}", "Questions & PDFs",
                [{"label": "Govt. Job", "url": "/govt-job/bpsc"}, {"label": "BPSC", "url": "/govt-job/bpsc"}, {"label": stage_name, "url": ""}, {"label": p_name, "url": rt}],
                accent="#0f766e",
            )
            nodes.append({"slug": p_slug, "label": p_name, "url": rt})
            up_posts.append({"slug": p_slug, "name": p_name})
        upload_groups["bpsc"].append({"slug": stage_slug, "name": f"BPSC — {stage_name}", "subjects": up_posts})
        return {"slug": stage_slug, "label": stage_name, "children": nodes}

    bpsc_menu = {
        "slug": "bpsc",
        "label": "BPSC",
        "url": "/govt-job/bpsc",
        "children": [
            build_bpsc_stage("preliminary", "Preliminary"),
            build_bpsc_stage("written", "Written"),
        ],
    }

    # ==================== 7. POLICE & NSI (14 DEDICATED PAGES) ====================
    police_nodes = []
    police_up = []
    for p_slug, p_name in POLICE_POSTS:
        rt = f"/govt-job/police-and-nsi/police/{p_slug}"
        reg(
            rt, "police-nsi", "police", p_slug,
            f"Police — {p_name}", "Questions & PDFs",
            [{"label": "Govt. Job", "url": "/govt-job/police-and-nsi"}, {"label": "Police & NSI", "url": "/govt-job/police-and-nsi"}, {"label": "Police", "url": "/govt-job/police-nsi/police"}, {"label": p_name, "url": rt}],
            accent="#1e3a8a",
        )
        police_nodes.append({"slug": p_slug, "label": p_name, "url": rt})
        police_up.append({"slug": p_slug, "name": p_name})
    upload_groups["police-nsi"].append({"slug": "police", "name": "Police", "subjects": police_up})

    def build_nsi_stage(stage_slug, stage_label):
        nodes = []
        up_posts = []
        sub_key = f"nsi/{stage_slug}"
        for p_slug, p_name in NSI_POSTS:
            rt = f"/govt-job/police-and-nsi/nsi/{stage_slug}/{p_slug}"
            reg(
                rt, "police-nsi", sub_key, p_slug,
                f"NSI ({stage_label}) — {p_name}", "Questions & PDFs",
                [
                    {"label": "Govt. Job", "url": "/govt-job/police-and-nsi"},
                    {"label": "Police & NSI", "url": "/govt-job/police-and-nsi"},
                    {"label": "NSI", "url": ""},
                    {"label": stage_label, "url": ""},
                    {"label": p_name, "url": rt},
                ],
                accent="#1e3a8a",
            )
            nodes.append({"slug": p_slug, "label": p_name, "url": rt})
            up_posts.append({"slug": p_slug, "name": p_name})
        upload_groups["police-nsi"].append({"slug": sub_key, "name": f"NSI — {stage_label}", "subjects": up_posts})
        return {"slug": stage_slug, "label": stage_label, "children": nodes}

    police_nsi_menu = {
        "slug": "police-and-nsi",
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi",
        "children": [
            {"slug": "police", "label": "Police", "url": "/govt-job/police-nsi/police", "children": police_nodes},
            {
                "slug": "nsi",
                "label": "NSI",
                "children": [
                    build_nsi_stage("preliminary", "Priliminary"),
                    build_nsi_stage("written", "Written"),
                ],
            },
        ],
    }

    # ==================== 8. NBR (8 DEDICATED PAGES: 6 PRELI + 2 WRITTEN) ====================
    def build_nbr_stage(stage_slug, stage_label, posts_list):
        nodes = []
        up_posts = []
        for p_slug, p_name in posts_list:
            rt = f"/govt-job/nbr/{stage_slug}/{p_slug}"
            reg(
                rt, "nbr", stage_slug, p_slug,
                f"NBR ({stage_label}) — {p_name}", "Questions & PDFs",
                [{"label": "Govt. Job", "url": "/govt-job/nbr"}, {"label": "NBR", "url": "/govt-job/nbr"}, {"label": stage_label, "url": ""}, {"label": p_name, "url": rt}],
                accent="#4338ca",
            )
            nodes.append({"slug": p_slug, "label": p_name, "url": rt})
            up_posts.append({"slug": p_slug, "name": p_name})
        upload_groups["nbr"].append({"slug": stage_slug, "name": f"NBR — {stage_label}", "subjects": up_posts})
        return {"slug": stage_slug, "label": stage_label, "children": nodes}

    nbr_menu = {
        "slug": "nbr",
        "label": "NBR",
        "url": "/govt-job/nbr",
        "children": [
            build_nbr_stage("preliminary", "Priliminary", NBR_PRELI_POSTS),
            build_nbr_stage("written", "Written", NBR_WRITTEN_POSTS),
        ],
    }

    # ==================== 9. POWER SECTOR (5 DEDICATED PAGES) ====================
    ps_nodes = []
    ps_up = []
    for p_slug, p_name in POWER_SECTOR_POSTS:
        rt = f"/govt-job/power-sector/{p_slug}"
        reg(
            rt, "power-sector", "post", p_slug,
            f"Power Sector — {p_name}", "Questions & PDFs",
            [{"label": "Govt. Job", "url": "/govt-job/power-sector"}, {"label": "Power Sector", "url": "/govt-job/power-sector"}, {"label": p_name, "url": rt}],
            accent="#d97706",
        )
        ps_nodes.append({"slug": p_slug, "label": p_name, "url": rt})
        ps_up.append({"slug": p_slug, "name": p_name})
    upload_groups["power-sector"].append({"slug": "post", "name": "Power Sector Posts", "subjects": ps_up})
    power_sector_menu = {
        "slug": "power-sector",
        "label": "Power Sector",
        "url": "/govt-job/power-sector",
        "children": ps_nodes,
    }

    # ==================== 10. ACC (7 DEDICATED PAGES: 4 PRELI + 3 WRITTEN) ====================
    def build_acc_stage(stage_slug, stage_label, posts_list):
        nodes = []
        up_posts = []
        for p_slug, p_name in posts_list:
            rt = f"/govt-job/acc/{stage_slug}/{p_slug}"
            reg(
                rt, "acc", stage_slug, p_slug,
                f"ACC ({stage_label}) — {p_name}", "Questions & PDFs",
                [{"label": "Govt. Job", "url": "/govt-job/acc"}, {"label": "ACC", "url": "/govt-job/acc"}, {"label": stage_label, "url": ""}, {"label": p_name, "url": rt}],
                accent="#be123c",
            )
            nodes.append({"slug": p_slug, "label": p_name, "url": rt})
            up_posts.append({"slug": p_slug, "name": p_name})
        upload_groups["acc"].append({"slug": stage_slug, "name": f"ACC — {stage_label}", "subjects": up_posts})
        return {"slug": stage_slug, "label": stage_label, "children": nodes}

    acc_menu = {
        "slug": "acc",
        "label": "ACC",
        "url": "/govt-job/acc",
        "children": [
            build_acc_stage("preliminary", "Priliminary", ACC_PRELI_POSTS),
            build_acc_stage("written", "Written", ACC_WRITTEN_POSTS),
        ],
    }

    # Exact 10-Option Govt. Job Top Dropdown Sequence
    menu_tree = [
        bcs_menu,
        bank_menu,
        teacher_menu,
        judge_menu,
        engineer_menu,
        bpsc_menu,
        police_nsi_menu,
        nbr_menu,
        power_sector_menu,
        acc_menu,
    ]

    return menu_tree, pages, upload_groups


GOVT_JOB_MENU_TREE, GOVT_JOB_PAGES, GOVT_JOB_UPLOAD_OPTIONS = _build_govt_job_catalog()
