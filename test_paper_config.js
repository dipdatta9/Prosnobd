"use strict";

const TEST_PAPER_QA_SECTIONS = [
  {
    "slug": "creative-questions",
    "name": "Creative Questions"
  },
  {
    "slug": "mcq",
    "name": "MCQ"
  },
  {
    "slug": "creative-questions-answer",
    "name": "Creative Questions(Answer)"
  },
  {
    "slug": "mcq-answer",
    "name": "MCQ(Answer)"
  }
];

const TEST_PAPER_LEVELS = {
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
          {
            "slug": "bangla-1st-paper",
            "name": "Bangla 1st Paper"
          },
          {
            "slug": "bangla-2nd-paper",
            "name": "Bangla 2nd Paper"
          },
          {
            "slug": "english-1st-paper",
            "name": "English 1st paper"
          },
          {
            "slug": "english-2nd-paper",
            "name": "English 2nd Paper"
          },
          {
            "slug": "general-math",
            "name": "General Math"
          },
          {
            "slug": "ict",
            "name": "ICT"
          },
          {
            "slug": "religion-islam",
            "name": "Religion(Islam)"
          },
          {
            "slug": "religion-hindu",
            "name": "Religion(Hindu)"
          },
          {
            "slug": "religion-buddhist",
            "name": "Religion(Buddhist)"
          },
          {
            "slug": "religion-christian",
            "name": "Religion(Christian)"
          },
          {
            "slug": "general-science",
            "name": "General Science"
          },
          {
            "slug": "agriculture-studies",
            "name": "Agriculture studies"
          },
          {
            "slug": "home-science",
            "name": "Home Science"
          }
        ]
      },
      "science": {
        "slug": "science",
        "name": "Science(T)",
        "bn": "বিজ্ঞান বিভাগ",
        "route": "/test-paper/ssc-test-paper/science",
        "subjects": [
          {
            "slug": "physics",
            "name": "Physics"
          },
          {
            "slug": "chemistry",
            "name": "Chemistry"
          },
          {
            "slug": "biology",
            "name": "Biology"
          },
          {
            "slug": "higher-math",
            "name": "Higher Math"
          },
          {
            "slug": "bgs",
            "name": "BGS"
          }
        ]
      },
      "commerce": {
        "slug": "commerce",
        "name": "Commarce(T)",
        "bn": "ব্যবসায় শিক্ষা বিভাগ",
        "route": "/test-paper/ssc-test-paper/commerce",
        "subjects": [
          {
            "slug": "accounting",
            "name": "Accounting"
          },
          {
            "slug": "finance",
            "name": "Finance"
          },
          {
            "slug": "business-entrepreneurship",
            "name": "Business Entrapreneurship"
          }
        ]
      },
      "arts": {
        "slug": "arts",
        "name": "Arts(T)",
        "bn": "মানবিক বিভাগ",
        "route": "/test-paper/ssc-test-paper/arts",
        "subjects": [
          {
            "slug": "history",
            "name": "History"
          },
          {
            "slug": "civics",
            "name": "Civics"
          },
          {
            "slug": "economics",
            "name": "Economics"
          },
          {
            "slug": "geography",
            "name": "Geography"
          }
        ]
      }
    }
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
          {
            "slug": "bangla-1st-paper",
            "name": "Bangla 1st Paper"
          },
          {
            "slug": "bangla-2nd-paper",
            "name": "Bangla 2nd Paper"
          },
          {
            "slug": "english-1st-paper",
            "name": "English 1st Paper"
          },
          {
            "slug": "english-2nd-paper",
            "name": "English 2nd Paper"
          },
          {
            "slug": "ict",
            "name": "ICT"
          }
        ]
      },
      "science": {
        "slug": "science",
        "name": "Science(T)",
        "bn": "বিজ্ঞান বিভাগ",
        "route": "/test-paper/hsc-test-paper/science",
        "subjects": [
          {
            "slug": "physics-1st-paper",
            "name": "Physics 1st Paper"
          },
          {
            "slug": "physics-2nd-paper",
            "name": "Physics 2nd Paper"
          },
          {
            "slug": "chemistry-1st-paper",
            "name": "Chemistry 1st Paper"
          },
          {
            "slug": "chemistry-2nd-paper",
            "name": "Chemistry 2nd Paper"
          },
          {
            "slug": "biology-1st-paper",
            "name": "Biology 1st Paper"
          },
          {
            "slug": "biology-2nd-paper",
            "name": "Biology 2nd Paper"
          },
          {
            "slug": "higher-math-1st-paper",
            "name": "Higher Math 1st Paper"
          },
          {
            "slug": "higher-math-2nd-paper",
            "name": "Higher Math 2nd Paper"
          }
        ]
      },
      "commerce": {
        "slug": "commerce",
        "name": "Commarce(T)",
        "bn": "ব্যবসায় শিক্ষা বিভাগ",
        "route": "/test-paper/hsc-test-paper/commerce",
        "subjects": [
          {
            "slug": "accounting-1st-paper",
            "name": "Accounting 1st Paper"
          },
          {
            "slug": "accounting-2nd-paper",
            "name": "Accounting 2nd Paper"
          },
          {
            "slug": "management-1st-paper",
            "name": "Management 1st Paper"
          },
          {
            "slug": "management-2nd-paper",
            "name": "Management 2nd Paper"
          },
          {
            "slug": "finance-1st-paper",
            "name": "Finance 1st Paper"
          },
          {
            "slug": "finance-2nd-paper",
            "name": "Finance 2nd Paper"
          },
          {
            "slug": "marketing-1st-paper",
            "name": "Marketing 1st Paper"
          },
          {
            "slug": "marketing-2nd-paper",
            "name": "Marketing 2nd Paper"
          }
        ]
      },
      "arts": {
        "slug": "arts",
        "name": "Arts(T)",
        "bn": "মানবিক বিভাগ",
        "route": "/test-paper/hsc-test-paper/arts",
        "subjects": [
          {
            "slug": "history-1st-paper",
            "name": "History 1st Paper"
          },
          {
            "slug": "history-2nd-paper",
            "name": "History 2nd Paper"
          },
          {
            "slug": "civics-1st-paper",
            "name": "Civics 1st Paper"
          },
          {
            "slug": "civics-2nd-paper",
            "name": "Civics 2nd Paper"
          },
          {
            "slug": "economics-1st-paper",
            "name": "Economics 1st Paper"
          },
          {
            "slug": "economics-2nd-paper",
            "name": "Economics 2nd Paper"
          },
          {
            "slug": "geography-1st-paper",
            "name": "Geography 1st Paper"
          },
          {
            "slug": "geography-2nd-paper",
            "name": "Geography 2nd Paper"
          },
          {
            "slug": "statistics-1st-paper",
            "name": "Statistics 1st Paper"
          },
          {
            "slug": "statistics-2nd-paper",
            "name": "Statistics 2nd Paper"
          },
          {
            "slug": "logic-1st-paper",
            "name": "Logic 1st Paper"
          },
          {
            "slug": "logic-2nd-paper",
            "name": "Logic 2nd Paper"
          },
          {
            "slug": "social-work-1st-paper",
            "name": "Social Work 1st Paper"
          },
          {
            "slug": "social-work-2nd-paper",
            "name": "Social Work 2nd Paper"
          },
          {
            "slug": "sociology-1st-paper",
            "name": "Sociology 1st Paper"
          },
          {
            "slug": "sociology-2nd-paper",
            "name": "Sociology 2nd Paper"
          },
          {
            "slug": "psychology-1st-paper",
            "name": "Psychology 1st Paper"
          },
          {
            "slug": "psychology-2nd-paper",
            "name": "Psychology 2nd Paper"
          },
          {
            "slug": "home-science-1st-paper",
            "name": "Home Science 1st Paper"
          },
          {
            "slug": "home-science-2nd-paper",
            "name": "Home Science 2nd Paper"
          }
        ]
      }
    }
  }
};

const TEST_PAPER_MENU_TREE = [
  {
    "slug": "ssc-test-paper",
    "label": "SSC Test Paper",
    "url": "/test-paper/ssc-test-paper",
    "children": [
      {
        "slug": "common-subjects",
        "label": "Common Subjects(T)",
        "url": "/test-paper/ssc-test-paper/common-subjects",
        "children": [
          {
            "slug": "bangla-1st-paper",
            "label": "Bangla 1st Paper",
            "url": "/test-paper/ssc-test-paper/common-subjects/bangla-1st-paper"
          },
          {
            "slug": "bangla-2nd-paper",
            "label": "Bangla 2nd Paper",
            "url": "/test-paper/ssc-test-paper/common-subjects/bangla-2nd-paper"
          },
          {
            "slug": "english-1st-paper",
            "label": "English 1st paper",
            "url": "/test-paper/ssc-test-paper/common-subjects/english-1st-paper"
          },
          {
            "slug": "english-2nd-paper",
            "label": "English 2nd Paper",
            "url": "/test-paper/ssc-test-paper/common-subjects/english-2nd-paper"
          },
          {
            "slug": "general-math",
            "label": "General Math",
            "url": "/test-paper/ssc-test-paper/common-subjects/general-math"
          },
          {
            "slug": "ict",
            "label": "ICT",
            "url": "/test-paper/ssc-test-paper/common-subjects/ict"
          },
          {
            "slug": "religion-islam",
            "label": "Religion(Islam)",
            "url": "/test-paper/ssc-test-paper/common-subjects/religion-islam"
          },
          {
            "slug": "religion-hindu",
            "label": "Religion(Hindu)",
            "url": "/test-paper/ssc-test-paper/common-subjects/religion-hindu"
          },
          {
            "slug": "religion-buddhist",
            "label": "Religion(Buddhist)",
            "url": "/test-paper/ssc-test-paper/common-subjects/religion-buddhist"
          },
          {
            "slug": "religion-christian",
            "label": "Religion(Christian)",
            "url": "/test-paper/ssc-test-paper/common-subjects/religion-christian"
          },
          {
            "slug": "general-science",
            "label": "General Science",
            "url": "/test-paper/ssc-test-paper/common-subjects/general-science"
          },
          {
            "slug": "agriculture-studies",
            "label": "Agriculture studies",
            "url": "/test-paper/ssc-test-paper/common-subjects/agriculture-studies"
          },
          {
            "slug": "home-science",
            "label": "Home Science",
            "url": "/test-paper/ssc-test-paper/common-subjects/home-science"
          }
        ]
      },
      {
        "slug": "science",
        "label": "Science(T)",
        "url": "/test-paper/ssc-test-paper/science",
        "children": [
          {
            "slug": "physics",
            "label": "Physics",
            "url": "/test-paper/ssc-test-paper/science/physics"
          },
          {
            "slug": "chemistry",
            "label": "Chemistry",
            "url": "/test-paper/ssc-test-paper/science/chemistry"
          },
          {
            "slug": "biology",
            "label": "Biology",
            "url": "/test-paper/ssc-test-paper/science/biology"
          },
          {
            "slug": "higher-math",
            "label": "Higher Math",
            "url": "/test-paper/ssc-test-paper/science/higher-math"
          },
          {
            "slug": "bgs",
            "label": "BGS",
            "url": "/test-paper/ssc-test-paper/science/bgs"
          }
        ]
      },
      {
        "slug": "commerce",
        "label": "Commarce(T)",
        "url": "/test-paper/ssc-test-paper/commerce",
        "children": [
          {
            "slug": "accounting",
            "label": "Accounting",
            "url": "/test-paper/ssc-test-paper/commerce/accounting"
          },
          {
            "slug": "finance",
            "label": "Finance",
            "url": "/test-paper/ssc-test-paper/commerce/finance"
          },
          {
            "slug": "business-entrepreneurship",
            "label": "Business Entrapreneurship",
            "url": "/test-paper/ssc-test-paper/commerce/business-entrepreneurship"
          }
        ]
      },
      {
        "slug": "arts",
        "label": "Arts(T)",
        "url": "/test-paper/ssc-test-paper/arts",
        "children": [
          {
            "slug": "history",
            "label": "History",
            "url": "/test-paper/ssc-test-paper/arts/history"
          },
          {
            "slug": "civics",
            "label": "Civics",
            "url": "/test-paper/ssc-test-paper/arts/civics"
          },
          {
            "slug": "economics",
            "label": "Economics",
            "url": "/test-paper/ssc-test-paper/arts/economics"
          },
          {
            "slug": "geography",
            "label": "Geography",
            "url": "/test-paper/ssc-test-paper/arts/geography"
          }
        ]
      }
    ]
  },
  {
    "slug": "hsc-test-paper",
    "label": "HSC Terst Paper",
    "url": "/test-paper/hsc-test-paper",
    "children": [
      {
        "slug": "common-subjects",
        "label": "Common Subjects(T)",
        "url": "/test-paper/hsc-test-paper/common-subjects",
        "children": [
          {
            "slug": "bangla-1st-paper",
            "label": "Bangla 1st Paper",
            "url": "/test-paper/hsc-test-paper/common-subjects/bangla-1st-paper"
          },
          {
            "slug": "bangla-2nd-paper",
            "label": "Bangla 2nd Paper",
            "url": "/test-paper/hsc-test-paper/common-subjects/bangla-2nd-paper"
          },
          {
            "slug": "english-1st-paper",
            "label": "English 1st Paper",
            "url": "/test-paper/hsc-test-paper/common-subjects/english-1st-paper"
          },
          {
            "slug": "english-2nd-paper",
            "label": "English 2nd Paper",
            "url": "/test-paper/hsc-test-paper/common-subjects/english-2nd-paper"
          },
          {
            "slug": "ict",
            "label": "ICT",
            "url": "/test-paper/hsc-test-paper/common-subjects/ict"
          }
        ]
      },
      {
        "slug": "science",
        "label": "Science(T)",
        "url": "/test-paper/hsc-test-paper/science",
        "children": [
          {
            "slug": "physics-1st-paper",
            "label": "Physics 1st Paper",
            "url": "/test-paper/hsc-test-paper/science/physics-1st-paper"
          },
          {
            "slug": "physics-2nd-paper",
            "label": "Physics 2nd Paper",
            "url": "/test-paper/hsc-test-paper/science/physics-2nd-paper"
          },
          {
            "slug": "chemistry-1st-paper",
            "label": "Chemistry 1st Paper",
            "url": "/test-paper/hsc-test-paper/science/chemistry-1st-paper"
          },
          {
            "slug": "chemistry-2nd-paper",
            "label": "Chemistry 2nd Paper",
            "url": "/test-paper/hsc-test-paper/science/chemistry-2nd-paper"
          },
          {
            "slug": "biology-1st-paper",
            "label": "Biology 1st Paper",
            "url": "/test-paper/hsc-test-paper/science/biology-1st-paper"
          },
          {
            "slug": "biology-2nd-paper",
            "label": "Biology 2nd Paper",
            "url": "/test-paper/hsc-test-paper/science/biology-2nd-paper"
          },
          {
            "slug": "higher-math-1st-paper",
            "label": "Higher Math 1st Paper",
            "url": "/test-paper/hsc-test-paper/science/higher-math-1st-paper"
          },
          {
            "slug": "higher-math-2nd-paper",
            "label": "Higher Math 2nd Paper",
            "url": "/test-paper/hsc-test-paper/science/higher-math-2nd-paper"
          }
        ]
      },
      {
        "slug": "commerce",
        "label": "Commarce(T)",
        "url": "/test-paper/hsc-test-paper/commerce",
        "children": [
          {
            "slug": "accounting-1st-paper",
            "label": "Accounting 1st Paper",
            "url": "/test-paper/hsc-test-paper/commerce/accounting-1st-paper"
          },
          {
            "slug": "accounting-2nd-paper",
            "label": "Accounting 2nd Paper",
            "url": "/test-paper/hsc-test-paper/commerce/accounting-2nd-paper"
          },
          {
            "slug": "management-1st-paper",
            "label": "Management 1st Paper",
            "url": "/test-paper/hsc-test-paper/commerce/management-1st-paper"
          },
          {
            "slug": "management-2nd-paper",
            "label": "Management 2nd Paper",
            "url": "/test-paper/hsc-test-paper/commerce/management-2nd-paper"
          },
          {
            "slug": "finance-1st-paper",
            "label": "Finance 1st Paper",
            "url": "/test-paper/hsc-test-paper/commerce/finance-1st-paper"
          },
          {
            "slug": "finance-2nd-paper",
            "label": "Finance 2nd Paper",
            "url": "/test-paper/hsc-test-paper/commerce/finance-2nd-paper"
          },
          {
            "slug": "marketing-1st-paper",
            "label": "Marketing 1st Paper",
            "url": "/test-paper/hsc-test-paper/commerce/marketing-1st-paper"
          },
          {
            "slug": "marketing-2nd-paper",
            "label": "Marketing 2nd Paper",
            "url": "/test-paper/hsc-test-paper/commerce/marketing-2nd-paper"
          }
        ]
      },
      {
        "slug": "arts",
        "label": "Arts(T)",
        "url": "/test-paper/hsc-test-paper/arts",
        "children": [
          {
            "slug": "history-1st-paper",
            "label": "History 1st Paper",
            "url": "/test-paper/hsc-test-paper/arts/history-1st-paper"
          },
          {
            "slug": "history-2nd-paper",
            "label": "History 2nd Paper",
            "url": "/test-paper/hsc-test-paper/arts/history-2nd-paper"
          },
          {
            "slug": "civics-1st-paper",
            "label": "Civics 1st Paper",
            "url": "/test-paper/hsc-test-paper/arts/civics-1st-paper"
          },
          {
            "slug": "civics-2nd-paper",
            "label": "Civics 2nd Paper",
            "url": "/test-paper/hsc-test-paper/arts/civics-2nd-paper"
          },
          {
            "slug": "economics-1st-paper",
            "label": "Economics 1st Paper",
            "url": "/test-paper/hsc-test-paper/arts/economics-1st-paper"
          },
          {
            "slug": "economics-2nd-paper",
            "label": "Economics 2nd Paper",
            "url": "/test-paper/hsc-test-paper/arts/economics-2nd-paper"
          },
          {
            "slug": "geography-1st-paper",
            "label": "Geography 1st Paper",
            "url": "/test-paper/hsc-test-paper/arts/geography-1st-paper"
          },
          {
            "slug": "geography-2nd-paper",
            "label": "Geography 2nd Paper",
            "url": "/test-paper/hsc-test-paper/arts/geography-2nd-paper"
          },
          {
            "slug": "statistics-1st-paper",
            "label": "Statistics 1st Paper",
            "url": "/test-paper/hsc-test-paper/arts/statistics-1st-paper"
          },
          {
            "slug": "statistics-2nd-paper",
            "label": "Statistics 2nd Paper",
            "url": "/test-paper/hsc-test-paper/arts/statistics-2nd-paper"
          },
          {
            "slug": "logic-1st-paper",
            "label": "Logic 1st Paper",
            "url": "/test-paper/hsc-test-paper/arts/logic-1st-paper"
          },
          {
            "slug": "logic-2nd-paper",
            "label": "Logic 2nd Paper",
            "url": "/test-paper/hsc-test-paper/arts/logic-2nd-paper"
          },
          {
            "slug": "social-work-1st-paper",
            "label": "Social Work 1st Paper",
            "url": "/test-paper/hsc-test-paper/arts/social-work-1st-paper"
          },
          {
            "slug": "social-work-2nd-paper",
            "label": "Social Work 2nd Paper",
            "url": "/test-paper/hsc-test-paper/arts/social-work-2nd-paper"
          },
          {
            "slug": "sociology-1st-paper",
            "label": "Sociology 1st Paper",
            "url": "/test-paper/hsc-test-paper/arts/sociology-1st-paper"
          },
          {
            "slug": "sociology-2nd-paper",
            "label": "Sociology 2nd Paper",
            "url": "/test-paper/hsc-test-paper/arts/sociology-2nd-paper"
          },
          {
            "slug": "psychology-1st-paper",
            "label": "Psychology 1st Paper",
            "url": "/test-paper/hsc-test-paper/arts/psychology-1st-paper"
          },
          {
            "slug": "psychology-2nd-paper",
            "label": "Psychology 2nd Paper",
            "url": "/test-paper/hsc-test-paper/arts/psychology-2nd-paper"
          },
          {
            "slug": "home-science-1st-paper",
            "label": "Home Science 1st Paper",
            "url": "/test-paper/hsc-test-paper/arts/home-science-1st-paper"
          },
          {
            "slug": "home-science-2nd-paper",
            "label": "Home Science 2nd Paper",
            "url": "/test-paper/hsc-test-paper/arts/home-science-2nd-paper"
          }
        ]
      }
    ]
  }
];

module.exports = { TEST_PAPER_QA_SECTIONS, TEST_PAPER_LEVELS, TEST_PAPER_MENU_TREE };
