"""
Canonical 3-Level Test Paper Architecture for prosnobd:
- Level 1: Test Paper
- Level 2: SSC Test Paper (/test-paper/ssc-test-paper) & HSC Terst Paper (/test-paper/hsc-test-paper)
- Level 3 Groups: Common Subjects(T), Science(T), Commarce(T), Arts(T)
- Level 4 Dedicated Subject Pages: Each with Top Banner + Exact 4 Q&A Sections:
  1. Creative Questions
  2. MCQ
  3. Creative Questions(Answer)
  4. MCQ(Answer)
"""

TEST_PAPER_QA_SECTIONS = [
    {"slug": "creative-questions", "name": "Creative Questions"},
    {"slug": "mcq", "name": "MCQ"},
    {"slug": "creative-questions-answer", "name": "Creative Questions(Answer)"},
    {"slug": "mcq-answer", "name": "MCQ(Answer)"},
]

TEST_PAPER_LEVELS = {
    "ssc-test-paper": {
        "slug": "ssc-test-paper",
        "level_code": "SSC",
        "name": "SSC Test Paper",
        "bn": "এসএসসি টেস্ট পেপার",
        "institution_label": "School Name",
        "route": "/test-paper/ssc-test-paper",
        "category_slug": "ssc-test-paper",
        "groups": {
            "common-subjects": {
                "slug": "common-subjects",
                "name": "Common Subjects(T)",
                "bn": "সকল বিভাগের আবশ্যিক বিষয়",
                "route": "/test-paper/ssc-test-paper/common-subjects",
                "subjects": [
                    {"slug": "bangla-1st-paper", "name": "Bangla 1st Paper"},
                    {"slug": "bangla-2nd-paper", "name": "Bangla 2nd Paper"},
                    {"slug": "english-1st-paper", "name": "English 1st paper"},
                    {"slug": "english-2nd-paper", "name": "English 2nd Paper"},
                    {"slug": "general-math", "name": "General Math"},
                    {"slug": "ict", "name": "ICT"},
                    {"slug": "religion-islam", "name": "Religion(Islam)"},
                    {"slug": "religion-hindu", "name": "Religion(Hindu)"},
                    {"slug": "religion-buddhist", "name": "Religion(Buddhist)"},
                    {"slug": "religion-christian", "name": "Religion(Christian)"},
                    {"slug": "general-science", "name": "General Science"},
                    {"slug": "agriculture-studies", "name": "Agriculture studies"},
                    {"slug": "home-science", "name": "Home Science"},
                ],
            },
            "science": {
                "slug": "science",
                "name": "Science(T)",
                "bn": "বিজ্ঞান বিভাগ",
                "route": "/test-paper/ssc-test-paper/science",
                "subjects": [
                    {"slug": "physics", "name": "Physics"},
                    {"slug": "chemistry", "name": "Chemistry"},
                    {"slug": "biology", "name": "Biology"},
                    {"slug": "higher-math", "name": "Higher Math"},
                    {"slug": "bgs", "name": "BGS"},
                ],
            },
            "commerce": {
                "slug": "commerce",
                "name": "Commarce(T)",
                "bn": "ব্যবসায় শিক্ষা বিভাগ",
                "route": "/test-paper/ssc-test-paper/commerce",
                "subjects": [
                    {"slug": "accounting", "name": "Accounting"},
                    {"slug": "finance", "name": "Finance"},
                    {"slug": "business-entrepreneurship", "name": "Business Entrapreneurship"},
                ],
            },
            "arts": {
                "slug": "arts",
                "name": "Arts(T)",
                "bn": "মানবিক বিভাগ",
                "route": "/test-paper/ssc-test-paper/arts",
                "subjects": [
                    {"slug": "history", "name": "History"},
                    {"slug": "civics", "name": "Civics"},
                    {"slug": "economics", "name": "Economics"},
                    {"slug": "geography", "name": "Geography"},
                ],
            },
        },
    },
    "hsc-test-paper": {
        "slug": "hsc-test-paper",
        "level_code": "HSC",
        "name": "HSC Terst Paper",
        "bn": "এইচএসসি টেস্ট পেপার",
        "institution_label": "College Name",
        "route": "/test-paper/hsc-test-paper",
        "category_slug": "hsc-test-paper",
        "groups": {
            "common-subjects": {
                "slug": "common-subjects",
                "name": "Common Subjects(T)",
                "bn": "সকল বিভাগের আবশ্যিক বিষয়",
                "route": "/test-paper/hsc-test-paper/common-subjects",
                "subjects": [
                    {"slug": "bangla-1st-paper", "name": "Bangla 1st Paper"},
                    {"slug": "bangla-2nd-paper", "name": "Bangla 2nd Paper"},
                    {"slug": "english-1st-paper", "name": "English 1st Paper"},
                    {"slug": "english-2nd-paper", "name": "English 2nd Paper"},
                    {"slug": "ict", "name": "ICT"},
                ],
            },
            "science": {
                "slug": "science",
                "name": "Science(T)",
                "bn": "বিজ্ঞান বিভাগ",
                "route": "/test-paper/hsc-test-paper/science",
                "subjects": [
                    {"slug": "physics-1st-paper", "name": "Physics 1st Paper"},
                    {"slug": "physics-2nd-paper", "name": "Physics 2nd Paper"},
                    {"slug": "chemistry-1st-paper", "name": "Chemistry 1st Paper"},
                    {"slug": "chemistry-2nd-paper", "name": "Chemistry 2nd Paper"},
                    {"slug": "biology-1st-paper", "name": "Biology 1st Paper"},
                    {"slug": "biology-2nd-paper", "name": "Biology 2nd Paper"},
                    {"slug": "higher-math-1st-paper", "name": "Higher Math 1st Paper"},
                    {"slug": "higher-math-2nd-paper", "name": "Higher Math 2nd Paper"},
                ],
            },
            "commerce": {
                "slug": "commerce",
                "name": "Commarce(T)",
                "bn": "ব্যবসায় শিক্ষা বিভাগ",
                "route": "/test-paper/hsc-test-paper/commerce",
                "subjects": [
                    {"slug": "accounting-1st-paper", "name": "Accounting 1st Paper"},
                    {"slug": "accounting-2nd-paper", "name": "Accounting 2nd Paper"},
                    {"slug": "management-1st-paper", "name": "Management 1st Paper"},
                    {"slug": "management-2nd-paper", "name": "Management 2nd Paper"},
                    {"slug": "finance-1st-paper", "name": "Finance 1st Paper"},
                    {"slug": "finance-2nd-paper", "name": "Finance 2nd Paper"},
                    {"slug": "marketing-1st-paper", "name": "Marketing 1st Paper"},
                    {"slug": "marketing-2nd-paper", "name": "Marketing 2nd Paper"},
                ],
            },
            "arts": {
                "slug": "arts",
                "name": "Arts(T)",
                "bn": "মানবিক বিভাগ",
                "route": "/test-paper/hsc-test-paper/arts",
                "subjects": [
                    {"slug": "history-1st-paper", "name": "History 1st Paper"},
                    {"slug": "history-2nd-paper", "name": "History 2nd Paper"},
                    {"slug": "civics-1st-paper", "name": "Civics 1st Paper"},
                    {"slug": "civics-2nd-paper", "name": "Civics 2nd Paper"},
                    {"slug": "economics-1st-paper", "name": "Economics 1st Paper"},
                    {"slug": "economics-2nd-paper", "name": "Economics 2nd Paper"},
                    {"slug": "geography-1st-paper", "name": "Geography 1st Paper"},
                    {"slug": "geography-2nd-paper", "name": "Geography 2nd Paper"},
                    {"slug": "statistics-1st-paper", "name": "Statistics 1st Paper"},
                    {"slug": "statistics-2nd-paper", "name": "Statistics 2nd Paper"},
                    {"slug": "logic-1st-paper", "name": "Logic 1st Paper"},
                    {"slug": "logic-2nd-paper", "name": "Logic 2nd Paper"},
                    {"slug": "social-work-1st-paper", "name": "Social Work 1st Paper"},
                    {"slug": "social-work-2nd-paper", "name": "Social Work 2nd Paper"},
                    {"slug": "sociology-1st-paper", "name": "Sociology 1st Paper"},
                    {"slug": "sociology-2nd-paper", "name": "Sociology 2nd Paper"},
                    {"slug": "psychology-1st-paper", "name": "Psychology 1st Paper"},
                    {"slug": "psychology-2nd-paper", "name": "Psychology 2nd Paper"},
                    {"slug": "home-science-1st-paper", "name": "Home Science 1st Paper"},
                    {"slug": "home-science-2nd-paper", "name": "Home Science 2nd Paper"},
                ],
            },
        },
    },
}


def build_test_paper_menu_tree():
    """Builds the 3-level nested dropdown tree for Test Paper -> Level -> Group -> Subjects."""
    tree = []
    for lvl_slug, lvl in TEST_PAPER_LEVELS.items():
        grp_nodes = []
        for grp_slug, grp in lvl["groups"].items():
            subj_nodes = [
                {
                    "slug": s["slug"],
                    "label": s["name"],
                    "url": f"/test-paper/{lvl_slug}/{grp_slug}/{s['slug']}",
                }
                for s in grp["subjects"]
            ]
            grp_nodes.append({
                "slug": grp_slug,
                "label": grp["name"],
                "url": grp["route"],
                "children": subj_nodes,
            })
        tree.append({
            "slug": lvl_slug,
            "label": lvl["name"],
            "url": lvl["route"],
            "children": grp_nodes,
        })
    return tree


TEST_PAPER_MENU_TREE = build_test_paper_menu_tree()
