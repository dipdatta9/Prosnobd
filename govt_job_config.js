"use strict";

const GOVT_JOB_MENU_TREE = [
  {
    "slug": "bcs",
    "label": "BCS",
    "url": "/govt-job/bcs",
    "children": [
      {
        "slug": "preliminary",
        "label": "Preliminary",
        "url": "/govt-job/bcs/preliminary"
      },
      {
        "slug": "written",
        "label": "Written",
        "children": [
          {
            "slug": "bangla",
            "label": "Bangla",
            "url": "/govt-job/bcs/written/bangla"
          },
          {
            "slug": "english",
            "label": "English",
            "url": "/govt-job/bcs/written/english"
          },
          {
            "slug": "bangladesh-affairs",
            "label": "Bangladesh Affairs",
            "url": "/govt-job/bcs/written/bangladesh-affairs"
          },
          {
            "slug": "international-affairs",
            "label": "International Affairs",
            "url": "/govt-job/bcs/written/international-affairs"
          },
          {
            "slug": "mathematical-reasoning-and-mental-ability",
            "label": "Mathematical Resoning & Mental Ability",
            "url": "/govt-job/bcs/written/mathematical-reasoning-and-mental-ability"
          },
          {
            "slug": "general-science-and-technology",
            "label": "General Science & Technology",
            "url": "/govt-job/bcs/written/general-science-and-technology"
          },
          {
            "slug": "post-related",
            "label": "Post Related Subjects",
            "children": [
              {
                "slug": "health-medical",
                "label": "Health & Medical",
                "children": [
                  {
                    "slug": "mbbs",
                    "label": "MBBS",
                    "url": "/govt-job/bcs/written/post-related/health-medical/mbbs"
                  },
                  {
                    "slug": "dental",
                    "label": "Dental",
                    "url": "/govt-job/bcs/written/post-related/health-medical/dental"
                  }
                ]
              },
              {
                "slug": "engineering",
                "label": "Engineering",
                "children": [
                  {
                    "slug": "cse",
                    "label": "CSE",
                    "url": "/govt-job/bcs/written/post-related/engineering/cse"
                  },
                  {
                    "slug": "civil",
                    "label": "Civil",
                    "url": "/govt-job/bcs/written/post-related/engineering/civil"
                  },
                  {
                    "slug": "eee",
                    "label": "EEE",
                    "url": "/govt-job/bcs/written/post-related/engineering/eee"
                  },
                  {
                    "slug": "mechanical",
                    "label": "Mechanical",
                    "url": "/govt-job/bcs/written/post-related/engineering/mechanical"
                  },
                  {
                    "slug": "chemical",
                    "label": "Chemical",
                    "url": "/govt-job/bcs/written/post-related/engineering/chemical"
                  },
                  {
                    "slug": "metallurgical",
                    "label": "Mettalurgical",
                    "url": "/govt-job/bcs/written/post-related/engineering/metallurgical"
                  },
                  {
                    "slug": "architecture",
                    "label": "Architecture",
                    "url": "/govt-job/bcs/written/post-related/engineering/architecture"
                  },
                  {
                    "slug": "naval-architecture-and-marine-engineering",
                    "label": "Naval Architecture & Marine Engineering",
                    "url": "/govt-job/bcs/written/post-related/engineering/naval-architecture-and-marine-engineering"
                  },
                  {
                    "slug": "textile",
                    "label": "Textile",
                    "url": "/govt-job/bcs/written/post-related/engineering/textile"
                  },
                  {
                    "slug": "leather",
                    "label": "Leather",
                    "url": "/govt-job/bcs/written/post-related/engineering/leather"
                  },
                  {
                    "slug": "urban-development",
                    "label": "Urban Devolment",
                    "url": "/govt-job/bcs/written/post-related/engineering/urban-development"
                  },
                  {
                    "slug": "water-resources",
                    "label": "Water Resources",
                    "url": "/govt-job/bcs/written/post-related/engineering/water-resources"
                  },
                  {
                    "slug": "mining",
                    "label": "Mining",
                    "url": "/govt-job/bcs/written/post-related/engineering/mining"
                  },
                  {
                    "slug": "electronic",
                    "label": "Electronic",
                    "url": "/govt-job/bcs/written/post-related/engineering/electronic"
                  },
                  {
                    "slug": "ict",
                    "label": "ICT",
                    "url": "/govt-job/bcs/written/post-related/engineering/ict"
                  }
                ]
              },
              {
                "slug": "agriculture-environment",
                "label": "Agriculture & Environment",
                "children": [
                  {
                    "slug": "agriculture",
                    "label": "Agriculture",
                    "url": "/govt-job/bcs/written/post-related/agriculture-environment/agriculture"
                  },
                  {
                    "slug": "agricultural-economics",
                    "label": "Agricultural Economics",
                    "url": "/govt-job/bcs/written/post-related/agriculture-environment/agricultural-economics"
                  },
                  {
                    "slug": "agricultural-engineering",
                    "label": "Agricultural Engineering",
                    "url": "/govt-job/bcs/written/post-related/agriculture-environment/agricultural-engineering"
                  },
                  {
                    "slug": "animal-husbandry",
                    "label": "Animal Husbandry",
                    "url": "/govt-job/bcs/written/post-related/agriculture-environment/animal-husbandry"
                  },
                  {
                    "slug": "veterinary-science",
                    "label": "Veterinary Science",
                    "url": "/govt-job/bcs/written/post-related/agriculture-environment/veterinary-science"
                  },
                  {
                    "slug": "fisheries",
                    "label": "Fisheries",
                    "url": "/govt-job/bcs/written/post-related/agriculture-environment/fisheries"
                  },
                  {
                    "slug": "marine-science",
                    "label": "Marine Science",
                    "url": "/govt-job/bcs/written/post-related/agriculture-environment/marine-science"
                  },
                  {
                    "slug": "forestry",
                    "label": "Forestry",
                    "url": "/govt-job/bcs/written/post-related/agriculture-environment/forestry"
                  }
                ]
              },
              {
                "slug": "pure-science",
                "label": "Pure Science",
                "children": [
                  {
                    "slug": "physics",
                    "label": "Physics",
                    "url": "/govt-job/bcs/written/post-related/pure-science/physics"
                  },
                  {
                    "slug": "chemistry",
                    "label": "Chemistry",
                    "url": "/govt-job/bcs/written/post-related/pure-science/chemistry"
                  },
                  {
                    "slug": "mathematics",
                    "label": "Mathematics",
                    "url": "/govt-job/bcs/written/post-related/pure-science/mathematics"
                  },
                  {
                    "slug": "statistics",
                    "label": "Statistics",
                    "url": "/govt-job/bcs/written/post-related/pure-science/statistics"
                  },
                  {
                    "slug": "geology",
                    "label": "Geology",
                    "url": "/govt-job/bcs/written/post-related/pure-science/geology"
                  },
                  {
                    "slug": "botany",
                    "label": "Botany",
                    "url": "/govt-job/bcs/written/post-related/pure-science/botany"
                  },
                  {
                    "slug": "zoology",
                    "label": "Zoology",
                    "url": "/govt-job/bcs/written/post-related/pure-science/zoology"
                  },
                  {
                    "slug": "biochemistry",
                    "label": "Biochemistry",
                    "url": "/govt-job/bcs/written/post-related/pure-science/biochemistry"
                  },
                  {
                    "slug": "pharmacy",
                    "label": "Pharmacy",
                    "url": "/govt-job/bcs/written/post-related/pure-science/pharmacy"
                  },
                  {
                    "slug": "environmental-science",
                    "label": "Environmental Science",
                    "url": "/govt-job/bcs/written/post-related/pure-science/environmental-science"
                  }
                ]
              },
              {
                "slug": "business-studies",
                "label": "Business Studies",
                "children": [
                  {
                    "slug": "accounting",
                    "label": "Accounting",
                    "url": "/govt-job/bcs/written/post-related/business-studies/accounting"
                  },
                  {
                    "slug": "finance",
                    "label": "Finance",
                    "url": "/govt-job/bcs/written/post-related/business-studies/finance"
                  },
                  {
                    "slug": "marketing",
                    "label": "Marketing",
                    "url": "/govt-job/bcs/written/post-related/business-studies/marketing"
                  },
                  {
                    "slug": "management",
                    "label": "Management",
                    "url": "/govt-job/bcs/written/post-related/business-studies/management"
                  },
                  {
                    "slug": "business-administration",
                    "label": "Business Administrative",
                    "url": "/govt-job/bcs/written/post-related/business-studies/business-administration"
                  }
                ]
              },
              {
                "slug": "humanities",
                "label": "Humanities",
                "children": [
                  {
                    "slug": "bangla",
                    "label": "Bangla",
                    "url": "/govt-job/bcs/written/post-related/humanities/bangla"
                  },
                  {
                    "slug": "english",
                    "label": "English",
                    "url": "/govt-job/bcs/written/post-related/humanities/english"
                  },
                  {
                    "slug": "arabic",
                    "label": "Arabic",
                    "url": "/govt-job/bcs/written/post-related/humanities/arabic"
                  },
                  {
                    "slug": "history",
                    "label": "History",
                    "url": "/govt-job/bcs/written/post-related/humanities/history"
                  },
                  {
                    "slug": "economics",
                    "label": "Economics",
                    "url": "/govt-job/bcs/written/post-related/humanities/economics"
                  },
                  {
                    "slug": "political-science",
                    "label": "Political Science",
                    "url": "/govt-job/bcs/written/post-related/humanities/political-science"
                  },
                  {
                    "slug": "sociology",
                    "label": "Sociology",
                    "url": "/govt-job/bcs/written/post-related/humanities/sociology"
                  },
                  {
                    "slug": "public-administration",
                    "label": "Public Administrative",
                    "url": "/govt-job/bcs/written/post-related/humanities/public-administration"
                  },
                  {
                    "slug": "anthropology",
                    "label": "Antropology",
                    "url": "/govt-job/bcs/written/post-related/humanities/anthropology"
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "bank-job",
    "label": "Bank Job",
    "url": "/govt-job/bank-job",
    "children": [
      {
        "slug": "bangladesh-bank",
        "label": "Bangladesh Bank",
        "children": [
          {
            "slug": "preliminary",
            "label": "Preliminary",
            "children": [
              {
                "slug": "assistant-director-general",
                "label": "Assistant Director(General)",
                "url": "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-director-general"
              },
              {
                "slug": "assistant-director-specialized",
                "label": "Asiistant Director(Specialized)",
                "url": "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-director-specialized"
              },
              {
                "slug": "assistant-programmer",
                "label": "Assistant Programmer",
                "url": "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-programmer"
              },
              {
                "slug": "medical-officer",
                "label": "Medical Officer",
                "url": "/govt-job/bank-job/bangladesh-bank/preliminary/medical-officer"
              },
              {
                "slug": "officer-general",
                "label": "Officer(General)",
                "url": "/govt-job/bank-job/bangladesh-bank/preliminary/officer-general"
              },
              {
                "slug": "officer-cash",
                "label": "Officer(Cash)",
                "url": "/govt-job/bank-job/bangladesh-bank/preliminary/officer-cash"
              },
              {
                "slug": "data-entry",
                "label": "Data Entry",
                "url": "/govt-job/bank-job/bangladesh-bank/preliminary/data-entry"
              }
            ]
          },
          {
            "slug": "written",
            "label": "Written",
            "children": [
              {
                "slug": "assistant-director-general",
                "label": "Assistant Director(General)",
                "url": "/govt-job/bank-job/bangladesh-bank/written/assistant-director-general"
              },
              {
                "slug": "assistant-director-specialized",
                "label": "Asiistant Director(Specialized)",
                "url": "/govt-job/bank-job/bangladesh-bank/written/assistant-director-specialized"
              },
              {
                "slug": "assistant-programmer",
                "label": "Assistant Programmer",
                "url": "/govt-job/bank-job/bangladesh-bank/written/assistant-programmer"
              },
              {
                "slug": "medical-officer",
                "label": "Medical Officer",
                "url": "/govt-job/bank-job/bangladesh-bank/written/medical-officer"
              },
              {
                "slug": "officer-general",
                "label": "Officer(General)",
                "url": "/govt-job/bank-job/bangladesh-bank/written/officer-general"
              },
              {
                "slug": "officer-cash",
                "label": "Officer(Cash)",
                "url": "/govt-job/bank-job/bangladesh-bank/written/officer-cash"
              },
              {
                "slug": "data-entry",
                "label": "Data Entry",
                "url": "/govt-job/bank-job/bangladesh-bank/written/data-entry"
              }
            ]
          }
        ]
      },
      {
        "slug": "others-govt-bank",
        "label": "Others Govt Bank",
        "children": [
          {
            "slug": "preliminary",
            "label": "Preliminary",
            "children": [
              {
                "slug": "senior-officer-general",
                "label": "Senior Officer(General)",
                "url": "/govt-job/bank-job/others-govt-bank/preliminary/senior-officer-general"
              },
              {
                "slug": "senior-officer-it",
                "label": "Senior Officer(IT)",
                "url": "/govt-job/bank-job/others-govt-bank/preliminary/senior-officer-it"
              },
              {
                "slug": "officer-general",
                "label": "Officer(General)",
                "url": "/govt-job/bank-job/others-govt-bank/preliminary/officer-general"
              },
              {
                "slug": "officer-cash",
                "label": "Officer(Cash)",
                "url": "/govt-job/bank-job/others-govt-bank/preliminary/officer-cash"
              },
              {
                "slug": "officer-it",
                "label": "Officer(IT)",
                "url": "/govt-job/bank-job/others-govt-bank/preliminary/officer-it"
              },
              {
                "slug": "officer-rural-credit",
                "label": "Officer(Rural Credit)",
                "url": "/govt-job/bank-job/others-govt-bank/preliminary/officer-rural-credit"
              },
              {
                "slug": "data-entry",
                "label": "Data Entry",
                "url": "/govt-job/bank-job/others-govt-bank/preliminary/data-entry"
              }
            ]
          },
          {
            "slug": "written",
            "label": "Written",
            "children": [
              {
                "slug": "senior-officer-general",
                "label": "Senior Officer(General)",
                "url": "/govt-job/bank-job/others-govt-bank/written/senior-officer-general"
              },
              {
                "slug": "senior-officer-it",
                "label": "Senior Officer(IT)",
                "url": "/govt-job/bank-job/others-govt-bank/written/senior-officer-it"
              },
              {
                "slug": "officer-general",
                "label": "Officer(General)",
                "url": "/govt-job/bank-job/others-govt-bank/written/officer-general"
              },
              {
                "slug": "officer-cash",
                "label": "Officer(Cash)",
                "url": "/govt-job/bank-job/others-govt-bank/written/officer-cash"
              },
              {
                "slug": "officer-it",
                "label": "Officer(IT)",
                "url": "/govt-job/bank-job/others-govt-bank/written/officer-it"
              },
              {
                "slug": "officer-rural-credit",
                "label": "Officer(Rural Credit)",
                "url": "/govt-job/bank-job/others-govt-bank/written/officer-rural-credit"
              },
              {
                "slug": "data-entry",
                "label": "Data Entry",
                "url": "/govt-job/bank-job/others-govt-bank/written/data-entry"
              }
            ]
          }
        ]
      },
      {
        "slug": "private-bank-job",
        "label": "Private Bank Job",
        "children": [
          {
            "slug": "preliminary",
            "label": "Preliminary",
            "url": "/govt-job/bank-job/private-bank-job/preliminary"
          },
          {
            "slug": "written",
            "label": "Written",
            "url": "/govt-job/bank-job/private-bank-job/written"
          }
        ]
      }
    ]
  },
  {
    "slug": "teacher",
    "label": "Teacher",
    "url": "/govt-job/teacher",
    "children": [
      {
        "slug": "preliminary",
        "label": "Preliminary",
        "children": [
          {
            "slug": "primary",
            "label": "Primary",
            "children": [
              {
                "slug": "head-teacher",
                "label": "Head Teacher",
                "url": "/govt-job/teacher/preliminary/primary/head-teacher"
              },
              {
                "slug": "assistant-teacher",
                "label": "Assistant Teacher",
                "url": "/govt-job/teacher/preliminary/primary/assistant-teacher"
              }
            ]
          },
          {
            "slug": "ntrca-school",
            "label": "NTRCA(School)",
            "url": "/govt-job/teacher/preliminary/ntrca-school"
          },
          {
            "slug": "ntrca-college",
            "label": "NTRCA(College)",
            "url": "/govt-job/teacher/preliminary/ntrca-college"
          }
        ]
      },
      {
        "slug": "written",
        "label": "Written",
        "children": [
          {
            "slug": "ntrca-school",
            "label": "NTRCA(School)",
            "children": [
              {
                "slug": "bangla",
                "label": "Bangla",
                "url": "/govt-job/teacher/written/ntrca-school/bangla"
              },
              {
                "slug": "english",
                "label": "English",
                "url": "/govt-job/teacher/written/ntrca-school/english"
              },
              {
                "slug": "arabic",
                "label": "Arabic",
                "url": "/govt-job/teacher/written/ntrca-school/arabic"
              },
              {
                "slug": "history",
                "label": "History",
                "url": "/govt-job/teacher/written/ntrca-school/history"
              },
              {
                "slug": "civics",
                "label": "Civics",
                "url": "/govt-job/teacher/written/ntrca-school/civics"
              },
              {
                "slug": "geography",
                "label": "Geography",
                "url": "/govt-job/teacher/written/ntrca-school/geography"
              },
              {
                "slug": "economics",
                "label": "Economics",
                "url": "/govt-job/teacher/written/ntrca-school/economics"
              },
              {
                "slug": "sociology",
                "label": "Sociology",
                "url": "/govt-job/teacher/written/ntrca-school/sociology"
              },
              {
                "slug": "physics",
                "label": "Physics",
                "url": "/govt-job/teacher/written/ntrca-school/physics"
              },
              {
                "slug": "chemistry",
                "label": "Chemistry",
                "url": "/govt-job/teacher/written/ntrca-school/chemistry"
              },
              {
                "slug": "biology",
                "label": "Biology",
                "url": "/govt-job/teacher/written/ntrca-school/biology"
              },
              {
                "slug": "mathematics",
                "label": "Mathematics",
                "url": "/govt-job/teacher/written/ntrca-school/mathematics"
              },
              {
                "slug": "ict",
                "label": "ICT",
                "url": "/govt-job/teacher/written/ntrca-school/ict"
              },
              {
                "slug": "agriculture",
                "label": "Agriculture",
                "url": "/govt-job/teacher/written/ntrca-school/agriculture"
              },
              {
                "slug": "accounting",
                "label": "Accounting",
                "url": "/govt-job/teacher/written/ntrca-school/accounting"
              },
              {
                "slug": "finance",
                "label": "Finance",
                "url": "/govt-job/teacher/written/ntrca-school/finance"
              },
              {
                "slug": "business-entrepreneurship",
                "label": "Business Entrepreneurship",
                "url": "/govt-job/teacher/written/ntrca-school/business-entrepreneurship"
              },
              {
                "slug": "home-science",
                "label": "Home Science",
                "url": "/govt-job/teacher/written/ntrca-school/home-science"
              },
              {
                "slug": "physical-education",
                "label": "Physical Education",
                "url": "/govt-job/teacher/written/ntrca-school/physical-education"
              },
              {
                "slug": "arts-and-crafts",
                "label": "Arts & Crafts",
                "url": "/govt-job/teacher/written/ntrca-school/arts-and-crafts"
              },
              {
                "slug": "islam",
                "label": "Islam",
                "url": "/govt-job/teacher/written/ntrca-school/islam"
              },
              {
                "slug": "hindu",
                "label": "Hindu",
                "url": "/govt-job/teacher/written/ntrca-school/hindu"
              },
              {
                "slug": "buddhist",
                "label": "Buddhist",
                "url": "/govt-job/teacher/written/ntrca-school/buddhist"
              },
              {
                "slug": "christian",
                "label": "Christian",
                "url": "/govt-job/teacher/written/ntrca-school/christian"
              }
            ]
          },
          {
            "slug": "ntrca-college",
            "label": "NTRCA(College)",
            "children": [
              {
                "slug": "bangla",
                "label": "Bangla",
                "url": "/govt-job/teacher/written/ntrca-college/bangla"
              },
              {
                "slug": "english",
                "label": "English",
                "url": "/govt-job/teacher/written/ntrca-college/english"
              },
              {
                "slug": "history",
                "label": "History",
                "url": "/govt-job/teacher/written/ntrca-college/history"
              },
              {
                "slug": "islamic-history",
                "label": "Islamic History",
                "url": "/govt-job/teacher/written/ntrca-college/islamic-history"
              },
              {
                "slug": "philosophy",
                "label": "Philosophy",
                "url": "/govt-job/teacher/written/ntrca-college/philosophy"
              },
              {
                "slug": "sanskrit",
                "label": "Sanskrit",
                "url": "/govt-job/teacher/written/ntrca-college/sanskrit"
              },
              {
                "slug": "pali",
                "label": "Pali",
                "url": "/govt-job/teacher/written/ntrca-college/pali"
              },
              {
                "slug": "economics",
                "label": "Economics",
                "url": "/govt-job/teacher/written/ntrca-college/economics"
              },
              {
                "slug": "political-science",
                "label": "Political Science",
                "url": "/govt-job/teacher/written/ntrca-college/political-science"
              },
              {
                "slug": "sociology",
                "label": "Sociology",
                "url": "/govt-job/teacher/written/ntrca-college/sociology"
              },
              {
                "slug": "social-work",
                "label": "Social work",
                "url": "/govt-job/teacher/written/ntrca-college/social-work"
              },
              {
                "slug": "psychology",
                "label": "Psychology",
                "url": "/govt-job/teacher/written/ntrca-college/psychology"
              },
              {
                "slug": "geography",
                "label": "Geography",
                "url": "/govt-job/teacher/written/ntrca-college/geography"
              },
              {
                "slug": "physics",
                "label": "Physics",
                "url": "/govt-job/teacher/written/ntrca-college/physics"
              },
              {
                "slug": "chemistry",
                "label": "Chemistry",
                "url": "/govt-job/teacher/written/ntrca-college/chemistry"
              },
              {
                "slug": "mathematics",
                "label": "Mathematics",
                "url": "/govt-job/teacher/written/ntrca-college/mathematics"
              },
              {
                "slug": "statistics",
                "label": "Statistics",
                "url": "/govt-job/teacher/written/ntrca-college/statistics"
              },
              {
                "slug": "botany",
                "label": "Botany",
                "url": "/govt-job/teacher/written/ntrca-college/botany"
              },
              {
                "slug": "zoology",
                "label": "Zoology",
                "url": "/govt-job/teacher/written/ntrca-college/zoology"
              },
              {
                "slug": "soil-science",
                "label": "Soil Science",
                "url": "/govt-job/teacher/written/ntrca-college/soil-science"
              },
              {
                "slug": "biochemistry",
                "label": "Biochemistry",
                "url": "/govt-job/teacher/written/ntrca-college/biochemistry"
              },
              {
                "slug": "environmental-science",
                "label": "Environmental Science",
                "url": "/govt-job/teacher/written/ntrca-college/environmental-science"
              },
              {
                "slug": "ict",
                "label": "ICT",
                "url": "/govt-job/teacher/written/ntrca-college/ict"
              },
              {
                "slug": "agriculture",
                "label": "Agriculture",
                "url": "/govt-job/teacher/written/ntrca-college/agriculture"
              },
              {
                "slug": "accounting",
                "label": "Accounting",
                "url": "/govt-job/teacher/written/ntrca-college/accounting"
              },
              {
                "slug": "finance",
                "label": "Finance",
                "url": "/govt-job/teacher/written/ntrca-college/finance"
              },
              {
                "slug": "banking",
                "label": "Banking",
                "url": "/govt-job/teacher/written/ntrca-college/banking"
              },
              {
                "slug": "marketing",
                "label": "Marketing",
                "url": "/govt-job/teacher/written/ntrca-college/marketing"
              },
              {
                "slug": "management",
                "label": "Management",
                "url": "/govt-job/teacher/written/ntrca-college/management"
              },
              {
                "slug": "secretarial-science",
                "label": "Secretarial Science",
                "url": "/govt-job/teacher/written/ntrca-college/secretarial-science"
              },
              {
                "slug": "entrepreneurship-development",
                "label": "Entrepreneurship Development",
                "url": "/govt-job/teacher/written/ntrca-college/entrepreneurship-development"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "judge",
    "label": "Judge",
    "url": "/govt-job/judge",
    "children": [
      {
        "slug": "preliminary",
        "label": "Preliminary",
        "url": "/govt-job/judge/preliminary"
      },
      {
        "slug": "written",
        "label": "Written",
        "children": [
          {
            "slug": "bangla",
            "label": "Bangla",
            "url": "/govt-job/judge/written/bangla"
          },
          {
            "slug": "english",
            "label": "English",
            "url": "/govt-job/judge/written/english"
          },
          {
            "slug": "bangladesh-and-international-affairs",
            "label": "Bangladesh & International Affairs",
            "url": "/govt-job/judge/written/bangladesh-and-international-affairs"
          },
          {
            "slug": "math-and-science",
            "label": "Math & Science",
            "url": "/govt-job/judge/written/math-and-science"
          },
          {
            "slug": "constitutional-law",
            "label": "Constitutional Law",
            "url": "/govt-job/judge/written/constitutional-law"
          },
          {
            "slug": "civil-law-1",
            "label": "Civil Law 1",
            "url": "/govt-job/judge/written/civil-law-1"
          },
          {
            "slug": "civil-law-2",
            "label": "Civil Law 2",
            "url": "/govt-job/judge/written/civil-law-2"
          },
          {
            "slug": "criminal-law-1",
            "label": "Criminal Law 1",
            "url": "/govt-job/judge/written/criminal-law-1"
          },
          {
            "slug": "criminal-law-2",
            "label": "Criminal Law 2",
            "url": "/govt-job/judge/written/criminal-law-2"
          },
          {
            "slug": "specialized-law",
            "label": "Specialized Law",
            "url": "/govt-job/judge/written/specialized-law"
          }
        ]
      }
    ]
  },
  {
    "slug": "engineer",
    "label": "Engineer",
    "url": "/govt-job/engineer",
    "children": [
      {
        "slug": "preliminary",
        "label": "Preliminary",
        "children": [
          {
            "slug": "civil-engineer",
            "label": "Civil Engineer",
            "children": [
              {
                "slug": "assistant-engineer",
                "label": "Assistant Engineer",
                "url": "/govt-job/engineer/preliminary/civil-engineer/assistant-engineer"
              },
              {
                "slug": "sub-assistant-engineer",
                "label": "Sub-Assistant Engineer",
                "url": "/govt-job/engineer/preliminary/civil-engineer/sub-assistant-engineer"
              }
            ]
          },
          {
            "slug": "eee",
            "label": "EEE",
            "children": [
              {
                "slug": "assistant-engineer",
                "label": "Assistant Engineer",
                "url": "/govt-job/engineer/preliminary/eee/assistant-engineer"
              },
              {
                "slug": "sub-assistant-engineer",
                "label": "Sub-Assistant Engineer",
                "url": "/govt-job/engineer/preliminary/eee/sub-assistant-engineer"
              }
            ]
          },
          {
            "slug": "mechanical-engineer",
            "label": "Mechanical Engineer",
            "children": [
              {
                "slug": "assistant-engineer",
                "label": "Assistant Engineer",
                "url": "/govt-job/engineer/preliminary/mechanical-engineer/assistant-engineer"
              },
              {
                "slug": "sub-assistant-engineer",
                "label": "Sub-Assistant Engineer",
                "url": "/govt-job/engineer/preliminary/mechanical-engineer/sub-assistant-engineer"
              }
            ]
          },
          {
            "slug": "cse",
            "label": "CSE",
            "children": [
              {
                "slug": "assistant-engineer",
                "label": "Assistant Engineer",
                "url": "/govt-job/engineer/preliminary/cse/assistant-engineer"
              },
              {
                "slug": "sub-assistant-engineer",
                "label": "Sub-Assistant Engineer",
                "url": "/govt-job/engineer/preliminary/cse/sub-assistant-engineer"
              }
            ]
          }
        ]
      },
      {
        "slug": "written",
        "label": "Written",
        "children": [
          {
            "slug": "civil-engineer",
            "label": "Civil Engineer",
            "children": [
              {
                "slug": "assistant-engineer",
                "label": "Assistant Engineer",
                "url": "/govt-job/engineer/written/civil-engineer/assistant-engineer"
              },
              {
                "slug": "sub-assistant-engineer",
                "label": "Sub-Assistant Engineer",
                "url": "/govt-job/engineer/written/civil-engineer/sub-assistant-engineer"
              }
            ]
          },
          {
            "slug": "eee",
            "label": "EEE",
            "children": [
              {
                "slug": "assistant-engineer",
                "label": "Assistant Engineer",
                "url": "/govt-job/engineer/written/eee/assistant-engineer"
              },
              {
                "slug": "sub-assistant-engineer",
                "label": "Sub-Assistant Engineer",
                "url": "/govt-job/engineer/written/eee/sub-assistant-engineer"
              }
            ]
          },
          {
            "slug": "mechanical-engineer",
            "label": "Mechanical Engineer",
            "children": [
              {
                "slug": "assistant-engineer",
                "label": "Assistant Engineer",
                "url": "/govt-job/engineer/written/mechanical-engineer/assistant-engineer"
              },
              {
                "slug": "sub-assistant-engineer",
                "label": "Sub-Assistant Engineer",
                "url": "/govt-job/engineer/written/mechanical-engineer/sub-assistant-engineer"
              }
            ]
          },
          {
            "slug": "cse",
            "label": "CSE",
            "children": [
              {
                "slug": "assistant-engineer",
                "label": "Assistant Engineer",
                "url": "/govt-job/engineer/written/cse/assistant-engineer"
              },
              {
                "slug": "sub-assistant-engineer",
                "label": "Sub-Assistant Engineer",
                "url": "/govt-job/engineer/written/cse/sub-assistant-engineer"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "bpsc",
    "label": "BPSC",
    "url": "/govt-job/bpsc",
    "children": [
      {
        "slug": "preliminary",
        "label": "Preliminary",
        "children": [
          {
            "slug": "sub-registrar",
            "label": "Sub Registrar",
            "url": "/govt-job/bpsc/preliminary/sub-registrar"
          },
          {
            "slug": "drug-superintendent",
            "label": "Drug Superintendent",
            "url": "/govt-job/bpsc/preliminary/drug-superintendent"
          },
          {
            "slug": "research-officer",
            "label": "Research Officer",
            "url": "/govt-job/bpsc/preliminary/research-officer"
          },
          {
            "slug": "upazilla-election-officer",
            "label": "Upazilla Election Officer",
            "url": "/govt-job/bpsc/preliminary/upazilla-election-officer"
          },
          {
            "slug": "senior-stuff-nurse",
            "label": "Senior Stuff Nurse",
            "url": "/govt-job/bpsc/preliminary/senior-stuff-nurse"
          },
          {
            "slug": "food-inspector",
            "label": "Food Inspector",
            "url": "/govt-job/bpsc/preliminary/food-inspector"
          },
          {
            "slug": "administrative-officer",
            "label": "Administrative Officer",
            "url": "/govt-job/bpsc/preliminary/administrative-officer"
          },
          {
            "slug": "personal-officer",
            "label": "Personal Officer",
            "url": "/govt-job/bpsc/preliminary/personal-officer"
          },
          {
            "slug": "auditor",
            "label": "Auditor",
            "url": "/govt-job/bpsc/preliminary/auditor"
          },
          {
            "slug": "junior-instructor-polytechnic",
            "label": "Junior Instructor(Polytechnic)",
            "url": "/govt-job/bpsc/preliminary/junior-instructor-polytechnic"
          },
          {
            "slug": "data-entry",
            "label": "Data Entry",
            "url": "/govt-job/bpsc/preliminary/data-entry"
          },
          {
            "slug": "computer-operator",
            "label": "Computer Operator",
            "url": "/govt-job/bpsc/preliminary/computer-operator"
          },
          {
            "slug": "stenographer",
            "label": "Stenographer",
            "url": "/govt-job/bpsc/preliminary/stenographer"
          }
        ]
      },
      {
        "slug": "written",
        "label": "Written",
        "children": [
          {
            "slug": "sub-registrar",
            "label": "Sub Registrar",
            "url": "/govt-job/bpsc/written/sub-registrar"
          },
          {
            "slug": "drug-superintendent",
            "label": "Drug Superintendent",
            "url": "/govt-job/bpsc/written/drug-superintendent"
          },
          {
            "slug": "research-officer",
            "label": "Research Officer",
            "url": "/govt-job/bpsc/written/research-officer"
          },
          {
            "slug": "upazilla-election-officer",
            "label": "Upazilla Election Officer",
            "url": "/govt-job/bpsc/written/upazilla-election-officer"
          },
          {
            "slug": "senior-stuff-nurse",
            "label": "Senior Stuff Nurse",
            "url": "/govt-job/bpsc/written/senior-stuff-nurse"
          },
          {
            "slug": "food-inspector",
            "label": "Food Inspector",
            "url": "/govt-job/bpsc/written/food-inspector"
          },
          {
            "slug": "administrative-officer",
            "label": "Administrative Officer",
            "url": "/govt-job/bpsc/written/administrative-officer"
          },
          {
            "slug": "personal-officer",
            "label": "Personal Officer",
            "url": "/govt-job/bpsc/written/personal-officer"
          },
          {
            "slug": "auditor",
            "label": "Auditor",
            "url": "/govt-job/bpsc/written/auditor"
          },
          {
            "slug": "junior-instructor-polytechnic",
            "label": "Junior Instructor(Polytechnic)",
            "url": "/govt-job/bpsc/written/junior-instructor-polytechnic"
          },
          {
            "slug": "data-entry",
            "label": "Data Entry",
            "url": "/govt-job/bpsc/written/data-entry"
          },
          {
            "slug": "computer-operator",
            "label": "Computer Operator",
            "url": "/govt-job/bpsc/written/computer-operator"
          },
          {
            "slug": "stenographer",
            "label": "Stenographer",
            "url": "/govt-job/bpsc/written/stenographer"
          }
        ]
      }
    ]
  },
  {
    "slug": "police-and-nsi",
    "label": "Police & NSI",
    "url": "/govt-job/police-and-nsi",
    "children": [
      {
        "slug": "police",
        "label": "Police",
        "url": "/govt-job/police-nsi/police",
        "children": [
          {
            "slug": "sub-inspector",
            "label": "Sub Inspector",
            "url": "/govt-job/police-and-nsi/police/sub-inspector"
          },
          {
            "slug": "constable",
            "label": "Constable",
            "url": "/govt-job/police-and-nsi/police/constable"
          }
        ]
      },
      {
        "slug": "nsi",
        "label": "NSI",
        "children": [
          {
            "slug": "preliminary",
            "label": "Priliminary",
            "children": [
              {
                "slug": "assistant-director",
                "label": "Assistant Director",
                "url": "/govt-job/police-and-nsi/nsi/preliminary/assistant-director"
              },
              {
                "slug": "assistant-programmer",
                "label": "Assistant Programmer",
                "url": "/govt-job/police-and-nsi/nsi/preliminary/assistant-programmer"
              },
              {
                "slug": "research-officer",
                "label": "Research Officer",
                "url": "/govt-job/police-and-nsi/nsi/preliminary/research-officer"
              },
              {
                "slug": "field-officer",
                "label": "Field Officer",
                "url": "/govt-job/police-and-nsi/nsi/preliminary/field-officer"
              },
              {
                "slug": "junior-field-officer",
                "label": "Junior Field Officer",
                "url": "/govt-job/police-and-nsi/nsi/preliminary/junior-field-officer"
              },
              {
                "slug": "constable",
                "label": "Constable",
                "url": "/govt-job/police-and-nsi/nsi/preliminary/constable"
              }
            ]
          },
          {
            "slug": "written",
            "label": "Written",
            "children": [
              {
                "slug": "assistant-director",
                "label": "Assistant Director",
                "url": "/govt-job/police-and-nsi/nsi/written/assistant-director"
              },
              {
                "slug": "assistant-programmer",
                "label": "Assistant Programmer",
                "url": "/govt-job/police-and-nsi/nsi/written/assistant-programmer"
              },
              {
                "slug": "research-officer",
                "label": "Research Officer",
                "url": "/govt-job/police-and-nsi/nsi/written/research-officer"
              },
              {
                "slug": "field-officer",
                "label": "Field Officer",
                "url": "/govt-job/police-and-nsi/nsi/written/field-officer"
              },
              {
                "slug": "junior-field-officer",
                "label": "Junior Field Officer",
                "url": "/govt-job/police-and-nsi/nsi/written/junior-field-officer"
              },
              {
                "slug": "constable",
                "label": "Constable",
                "url": "/govt-job/police-and-nsi/nsi/written/constable"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "nbr",
    "label": "NBR",
    "url": "/govt-job/nbr",
    "children": [
      {
        "slug": "preliminary",
        "label": "Priliminary",
        "children": [
          {
            "slug": "assistant-revenue-officer",
            "label": "Assistant Revenue Officer",
            "url": "/govt-job/nbr/preliminary/assistant-revenue-officer"
          },
          {
            "slug": "tax-inspector",
            "label": "Tax Inspector",
            "url": "/govt-job/nbr/preliminary/tax-inspector"
          },
          {
            "slug": "upper-division-assistant",
            "label": "Upper Division Assitant",
            "url": "/govt-job/nbr/preliminary/upper-division-assistant"
          },
          {
            "slug": "computer-operator",
            "label": "Computer Operator",
            "url": "/govt-job/nbr/preliminary/computer-operator"
          },
          {
            "slug": "office-assistant",
            "label": "Office Assistant",
            "url": "/govt-job/nbr/preliminary/office-assistant"
          },
          {
            "slug": "sepoy",
            "label": "Sepoy",
            "url": "/govt-job/nbr/preliminary/sepoy"
          }
        ]
      },
      {
        "slug": "written",
        "label": "Written",
        "children": [
          {
            "slug": "assistant-revenue-officer",
            "label": "Assistant Revenue Officer",
            "url": "/govt-job/nbr/written/assistant-revenue-officer"
          },
          {
            "slug": "tax-inspector",
            "label": "Tax Inspector",
            "url": "/govt-job/nbr/written/tax-inspector"
          }
        ]
      }
    ]
  },
  {
    "slug": "power-sector",
    "label": "Power Sector",
    "url": "/govt-job/power-sector",
    "children": [
      {
        "slug": "assistant-engineer",
        "label": "Assistant Engineer",
        "url": "/govt-job/power-sector/assistant-engineer"
      },
      {
        "slug": "sub-assistant-engineer",
        "label": "Sub-Assistant Engineer",
        "url": "/govt-job/power-sector/sub-assistant-engineer"
      },
      {
        "slug": "assistant-manager",
        "label": "Assistant Manager",
        "url": "/govt-job/power-sector/assistant-manager"
      },
      {
        "slug": "junior-assistant-manager",
        "label": "Junior Assistant Manager",
        "url": "/govt-job/power-sector/junior-assistant-manager"
      },
      {
        "slug": "office-assistant",
        "label": "Office Assistant",
        "url": "/govt-job/power-sector/office-assistant"
      }
    ]
  },
  {
    "slug": "acc",
    "label": "ACC",
    "url": "/govt-job/acc",
    "children": [
      {
        "slug": "preliminary",
        "label": "Priliminary",
        "children": [
          {
            "slug": "assistant-director",
            "label": "Assistant Director",
            "url": "/govt-job/acc/preliminary/assistant-director"
          },
          {
            "slug": "deputy-assistant-director",
            "label": "Deputy Assistant Director",
            "url": "/govt-job/acc/preliminary/deputy-assistant-director"
          },
          {
            "slug": "inspector",
            "label": "Inspector",
            "url": "/govt-job/acc/preliminary/inspector"
          },
          {
            "slug": "constable",
            "label": "Constable",
            "url": "/govt-job/acc/preliminary/constable"
          }
        ]
      },
      {
        "slug": "written",
        "label": "Written",
        "children": [
          {
            "slug": "assistant-director",
            "label": "Assistant Director",
            "url": "/govt-job/acc/written/assistant-director"
          },
          {
            "slug": "deputy-assistant-director",
            "label": "Deputy Assistant Director",
            "url": "/govt-job/acc/written/deputy-assistant-director"
          },
          {
            "slug": "inspector",
            "label": "Inspector",
            "url": "/govt-job/acc/written/inspector"
          }
        ]
      }
    ]
  }
];

const GOVT_JOB_PAGES = {
  "/govt-job/bcs/preliminary": {
    "route": "/govt-job/bcs/preliminary",
    "page_key": "bcs/preliminary",
    "category_slug": "bcs",
    "sub_category": "preliminary",
    "subject": "all",
    "title": "BCS Preliminary",
    "section_title": "BCS Preliminary Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Preliminary",
        "url": "/govt-job/bcs/preliminary"
      }
    ],
    "banner_key": "govt-job/bcs/preliminary",
    "banner_url": "/api/govt-job-banner/bcs/preliminary",
    "accent": "#047857"
  },
  "/govt-job/bcs/written/bangla": {
    "route": "/govt-job/bcs/written/bangla",
    "page_key": "bcs/written/bangla",
    "category_slug": "bcs",
    "sub_category": "written",
    "subject": "bangla",
    "title": "BCS Written — Bangla",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Bangla",
        "url": "/govt-job/bcs/written/bangla"
      }
    ],
    "banner_key": "govt-job/bcs/written/bangla",
    "banner_url": "/api/govt-job-banner/bcs/written/bangla",
    "accent": "#047857"
  },
  "/govt-job/bcs/written/english": {
    "route": "/govt-job/bcs/written/english",
    "page_key": "bcs/written/english",
    "category_slug": "bcs",
    "sub_category": "written",
    "subject": "english",
    "title": "BCS Written — English",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "English",
        "url": "/govt-job/bcs/written/english"
      }
    ],
    "banner_key": "govt-job/bcs/written/english",
    "banner_url": "/api/govt-job-banner/bcs/written/english",
    "accent": "#047857"
  },
  "/govt-job/bcs/written/bangladesh-affairs": {
    "route": "/govt-job/bcs/written/bangladesh-affairs",
    "page_key": "bcs/written/bangladesh-affairs",
    "category_slug": "bcs",
    "sub_category": "written",
    "subject": "bangladesh-affairs",
    "title": "BCS Written — Bangladesh Affairs",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Bangladesh Affairs",
        "url": "/govt-job/bcs/written/bangladesh-affairs"
      }
    ],
    "banner_key": "govt-job/bcs/written/bangladesh-affairs",
    "banner_url": "/api/govt-job-banner/bcs/written/bangladesh-affairs",
    "accent": "#047857"
  },
  "/govt-job/bcs/written/international-affairs": {
    "route": "/govt-job/bcs/written/international-affairs",
    "page_key": "bcs/written/international-affairs",
    "category_slug": "bcs",
    "sub_category": "written",
    "subject": "international-affairs",
    "title": "BCS Written — International Affairs",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "International Affairs",
        "url": "/govt-job/bcs/written/international-affairs"
      }
    ],
    "banner_key": "govt-job/bcs/written/international-affairs",
    "banner_url": "/api/govt-job-banner/bcs/written/international-affairs",
    "accent": "#047857"
  },
  "/govt-job/bcs/written/mathematical-reasoning-and-mental-ability": {
    "route": "/govt-job/bcs/written/mathematical-reasoning-and-mental-ability",
    "page_key": "bcs/written/mathematical-reasoning-and-mental-ability",
    "category_slug": "bcs",
    "sub_category": "written",
    "subject": "mathematical-reasoning-and-mental-ability",
    "title": "BCS Written — Mathematical Resoning & Mental Ability",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Mathematical Resoning & Mental Ability",
        "url": "/govt-job/bcs/written/mathematical-reasoning-and-mental-ability"
      }
    ],
    "banner_key": "govt-job/bcs/written/mathematical-reasoning-and-mental-ability",
    "banner_url": "/api/govt-job-banner/bcs/written/mathematical-reasoning-and-mental-ability",
    "accent": "#047857"
  },
  "/govt-job/bcs/written/general-science-and-technology": {
    "route": "/govt-job/bcs/written/general-science-and-technology",
    "page_key": "bcs/written/general-science-and-technology",
    "category_slug": "bcs",
    "sub_category": "written",
    "subject": "general-science-and-technology",
    "title": "BCS Written — General Science & Technology",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "General Science & Technology",
        "url": "/govt-job/bcs/written/general-science-and-technology"
      }
    ],
    "banner_key": "govt-job/bcs/written/general-science-and-technology",
    "banner_url": "/api/govt-job-banner/bcs/written/general-science-and-technology",
    "accent": "#047857"
  },
  "/govt-job/bcs/written/post-related/health-medical/mbbs": {
    "route": "/govt-job/bcs/written/post-related/health-medical/mbbs",
    "page_key": "bcs/written/post-related/health-medical/mbbs",
    "category_slug": "bcs",
    "sub_category": "written/post-related/health-medical",
    "subject": "mbbs",
    "title": "BCS Written (Health & Medical) — MBBS",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Health & Medical",
        "url": ""
      },
      {
        "label": "MBBS",
        "url": "/govt-job/bcs/written/post-related/health-medical/mbbs"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/health-medical/mbbs",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/health-medical/mbbs",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/health-medical/dental": {
    "route": "/govt-job/bcs/written/post-related/health-medical/dental",
    "page_key": "bcs/written/post-related/health-medical/dental",
    "category_slug": "bcs",
    "sub_category": "written/post-related/health-medical",
    "subject": "dental",
    "title": "BCS Written (Health & Medical) — Dental",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Health & Medical",
        "url": ""
      },
      {
        "label": "Dental",
        "url": "/govt-job/bcs/written/post-related/health-medical/dental"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/health-medical/dental",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/health-medical/dental",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/cse": {
    "route": "/govt-job/bcs/written/post-related/engineering/cse",
    "page_key": "bcs/written/post-related/engineering/cse",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "cse",
    "title": "BCS Written (Engineering) — CSE",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "CSE",
        "url": "/govt-job/bcs/written/post-related/engineering/cse"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/cse",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/cse",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/civil": {
    "route": "/govt-job/bcs/written/post-related/engineering/civil",
    "page_key": "bcs/written/post-related/engineering/civil",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "civil",
    "title": "BCS Written (Engineering) — Civil",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Civil",
        "url": "/govt-job/bcs/written/post-related/engineering/civil"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/civil",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/civil",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/eee": {
    "route": "/govt-job/bcs/written/post-related/engineering/eee",
    "page_key": "bcs/written/post-related/engineering/eee",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "eee",
    "title": "BCS Written (Engineering) — EEE",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "EEE",
        "url": "/govt-job/bcs/written/post-related/engineering/eee"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/eee",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/eee",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/mechanical": {
    "route": "/govt-job/bcs/written/post-related/engineering/mechanical",
    "page_key": "bcs/written/post-related/engineering/mechanical",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "mechanical",
    "title": "BCS Written (Engineering) — Mechanical",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Mechanical",
        "url": "/govt-job/bcs/written/post-related/engineering/mechanical"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/mechanical",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/mechanical",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/chemical": {
    "route": "/govt-job/bcs/written/post-related/engineering/chemical",
    "page_key": "bcs/written/post-related/engineering/chemical",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "chemical",
    "title": "BCS Written (Engineering) — Chemical",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Chemical",
        "url": "/govt-job/bcs/written/post-related/engineering/chemical"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/chemical",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/chemical",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/metallurgical": {
    "route": "/govt-job/bcs/written/post-related/engineering/metallurgical",
    "page_key": "bcs/written/post-related/engineering/metallurgical",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "metallurgical",
    "title": "BCS Written (Engineering) — Mettalurgical",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Mettalurgical",
        "url": "/govt-job/bcs/written/post-related/engineering/metallurgical"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/metallurgical",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/metallurgical",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/architecture": {
    "route": "/govt-job/bcs/written/post-related/engineering/architecture",
    "page_key": "bcs/written/post-related/engineering/architecture",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "architecture",
    "title": "BCS Written (Engineering) — Architecture",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Architecture",
        "url": "/govt-job/bcs/written/post-related/engineering/architecture"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/architecture",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/architecture",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/naval-architecture-and-marine-engineering": {
    "route": "/govt-job/bcs/written/post-related/engineering/naval-architecture-and-marine-engineering",
    "page_key": "bcs/written/post-related/engineering/naval-architecture-and-marine-engineering",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "naval-architecture-and-marine-engineering",
    "title": "BCS Written (Engineering) — Naval Architecture & Marine Engineering",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Naval Architecture & Marine Engineering",
        "url": "/govt-job/bcs/written/post-related/engineering/naval-architecture-and-marine-engineering"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/naval-architecture-and-marine-engineering",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/naval-architecture-and-marine-engineering",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/textile": {
    "route": "/govt-job/bcs/written/post-related/engineering/textile",
    "page_key": "bcs/written/post-related/engineering/textile",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "textile",
    "title": "BCS Written (Engineering) — Textile",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Textile",
        "url": "/govt-job/bcs/written/post-related/engineering/textile"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/textile",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/textile",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/leather": {
    "route": "/govt-job/bcs/written/post-related/engineering/leather",
    "page_key": "bcs/written/post-related/engineering/leather",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "leather",
    "title": "BCS Written (Engineering) — Leather",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Leather",
        "url": "/govt-job/bcs/written/post-related/engineering/leather"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/leather",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/leather",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/urban-development": {
    "route": "/govt-job/bcs/written/post-related/engineering/urban-development",
    "page_key": "bcs/written/post-related/engineering/urban-development",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "urban-development",
    "title": "BCS Written (Engineering) — Urban Devolment",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Urban Devolment",
        "url": "/govt-job/bcs/written/post-related/engineering/urban-development"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/urban-development",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/urban-development",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/water-resources": {
    "route": "/govt-job/bcs/written/post-related/engineering/water-resources",
    "page_key": "bcs/written/post-related/engineering/water-resources",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "water-resources",
    "title": "BCS Written (Engineering) — Water Resources",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Water Resources",
        "url": "/govt-job/bcs/written/post-related/engineering/water-resources"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/water-resources",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/water-resources",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/mining": {
    "route": "/govt-job/bcs/written/post-related/engineering/mining",
    "page_key": "bcs/written/post-related/engineering/mining",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "mining",
    "title": "BCS Written (Engineering) — Mining",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Mining",
        "url": "/govt-job/bcs/written/post-related/engineering/mining"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/mining",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/mining",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/electronic": {
    "route": "/govt-job/bcs/written/post-related/engineering/electronic",
    "page_key": "bcs/written/post-related/engineering/electronic",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "electronic",
    "title": "BCS Written (Engineering) — Electronic",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "Electronic",
        "url": "/govt-job/bcs/written/post-related/engineering/electronic"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/electronic",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/electronic",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/engineering/ict": {
    "route": "/govt-job/bcs/written/post-related/engineering/ict",
    "page_key": "bcs/written/post-related/engineering/ict",
    "category_slug": "bcs",
    "sub_category": "written/post-related/engineering",
    "subject": "ict",
    "title": "BCS Written (Engineering) — ICT",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Engineering",
        "url": ""
      },
      {
        "label": "ICT",
        "url": "/govt-job/bcs/written/post-related/engineering/ict"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/engineering/ict",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/engineering/ict",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/agriculture-environment/agriculture": {
    "route": "/govt-job/bcs/written/post-related/agriculture-environment/agriculture",
    "page_key": "bcs/written/post-related/agriculture-environment/agriculture",
    "category_slug": "bcs",
    "sub_category": "written/post-related/agriculture-environment",
    "subject": "agriculture",
    "title": "BCS Written (Agriculture & Environment) — Agriculture",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Agriculture & Environment",
        "url": ""
      },
      {
        "label": "Agriculture",
        "url": "/govt-job/bcs/written/post-related/agriculture-environment/agriculture"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/agriculture-environment/agriculture",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/agriculture-environment/agriculture",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/agriculture-environment/agricultural-economics": {
    "route": "/govt-job/bcs/written/post-related/agriculture-environment/agricultural-economics",
    "page_key": "bcs/written/post-related/agriculture-environment/agricultural-economics",
    "category_slug": "bcs",
    "sub_category": "written/post-related/agriculture-environment",
    "subject": "agricultural-economics",
    "title": "BCS Written (Agriculture & Environment) — Agricultural Economics",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Agriculture & Environment",
        "url": ""
      },
      {
        "label": "Agricultural Economics",
        "url": "/govt-job/bcs/written/post-related/agriculture-environment/agricultural-economics"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/agriculture-environment/agricultural-economics",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/agriculture-environment/agricultural-economics",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/agriculture-environment/agricultural-engineering": {
    "route": "/govt-job/bcs/written/post-related/agriculture-environment/agricultural-engineering",
    "page_key": "bcs/written/post-related/agriculture-environment/agricultural-engineering",
    "category_slug": "bcs",
    "sub_category": "written/post-related/agriculture-environment",
    "subject": "agricultural-engineering",
    "title": "BCS Written (Agriculture & Environment) — Agricultural Engineering",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Agriculture & Environment",
        "url": ""
      },
      {
        "label": "Agricultural Engineering",
        "url": "/govt-job/bcs/written/post-related/agriculture-environment/agricultural-engineering"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/agriculture-environment/agricultural-engineering",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/agriculture-environment/agricultural-engineering",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/agriculture-environment/animal-husbandry": {
    "route": "/govt-job/bcs/written/post-related/agriculture-environment/animal-husbandry",
    "page_key": "bcs/written/post-related/agriculture-environment/animal-husbandry",
    "category_slug": "bcs",
    "sub_category": "written/post-related/agriculture-environment",
    "subject": "animal-husbandry",
    "title": "BCS Written (Agriculture & Environment) — Animal Husbandry",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Agriculture & Environment",
        "url": ""
      },
      {
        "label": "Animal Husbandry",
        "url": "/govt-job/bcs/written/post-related/agriculture-environment/animal-husbandry"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/agriculture-environment/animal-husbandry",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/agriculture-environment/animal-husbandry",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/agriculture-environment/veterinary-science": {
    "route": "/govt-job/bcs/written/post-related/agriculture-environment/veterinary-science",
    "page_key": "bcs/written/post-related/agriculture-environment/veterinary-science",
    "category_slug": "bcs",
    "sub_category": "written/post-related/agriculture-environment",
    "subject": "veterinary-science",
    "title": "BCS Written (Agriculture & Environment) — Veterinary Science",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Agriculture & Environment",
        "url": ""
      },
      {
        "label": "Veterinary Science",
        "url": "/govt-job/bcs/written/post-related/agriculture-environment/veterinary-science"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/agriculture-environment/veterinary-science",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/agriculture-environment/veterinary-science",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/agriculture-environment/fisheries": {
    "route": "/govt-job/bcs/written/post-related/agriculture-environment/fisheries",
    "page_key": "bcs/written/post-related/agriculture-environment/fisheries",
    "category_slug": "bcs",
    "sub_category": "written/post-related/agriculture-environment",
    "subject": "fisheries",
    "title": "BCS Written (Agriculture & Environment) — Fisheries",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Agriculture & Environment",
        "url": ""
      },
      {
        "label": "Fisheries",
        "url": "/govt-job/bcs/written/post-related/agriculture-environment/fisheries"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/agriculture-environment/fisheries",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/agriculture-environment/fisheries",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/agriculture-environment/marine-science": {
    "route": "/govt-job/bcs/written/post-related/agriculture-environment/marine-science",
    "page_key": "bcs/written/post-related/agriculture-environment/marine-science",
    "category_slug": "bcs",
    "sub_category": "written/post-related/agriculture-environment",
    "subject": "marine-science",
    "title": "BCS Written (Agriculture & Environment) — Marine Science",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Agriculture & Environment",
        "url": ""
      },
      {
        "label": "Marine Science",
        "url": "/govt-job/bcs/written/post-related/agriculture-environment/marine-science"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/agriculture-environment/marine-science",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/agriculture-environment/marine-science",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/agriculture-environment/forestry": {
    "route": "/govt-job/bcs/written/post-related/agriculture-environment/forestry",
    "page_key": "bcs/written/post-related/agriculture-environment/forestry",
    "category_slug": "bcs",
    "sub_category": "written/post-related/agriculture-environment",
    "subject": "forestry",
    "title": "BCS Written (Agriculture & Environment) — Forestry",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Agriculture & Environment",
        "url": ""
      },
      {
        "label": "Forestry",
        "url": "/govt-job/bcs/written/post-related/agriculture-environment/forestry"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/agriculture-environment/forestry",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/agriculture-environment/forestry",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/pure-science/physics": {
    "route": "/govt-job/bcs/written/post-related/pure-science/physics",
    "page_key": "bcs/written/post-related/pure-science/physics",
    "category_slug": "bcs",
    "sub_category": "written/post-related/pure-science",
    "subject": "physics",
    "title": "BCS Written (Pure Science) — Physics",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Pure Science",
        "url": ""
      },
      {
        "label": "Physics",
        "url": "/govt-job/bcs/written/post-related/pure-science/physics"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/pure-science/physics",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/pure-science/physics",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/pure-science/chemistry": {
    "route": "/govt-job/bcs/written/post-related/pure-science/chemistry",
    "page_key": "bcs/written/post-related/pure-science/chemistry",
    "category_slug": "bcs",
    "sub_category": "written/post-related/pure-science",
    "subject": "chemistry",
    "title": "BCS Written (Pure Science) — Chemistry",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Pure Science",
        "url": ""
      },
      {
        "label": "Chemistry",
        "url": "/govt-job/bcs/written/post-related/pure-science/chemistry"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/pure-science/chemistry",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/pure-science/chemistry",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/pure-science/mathematics": {
    "route": "/govt-job/bcs/written/post-related/pure-science/mathematics",
    "page_key": "bcs/written/post-related/pure-science/mathematics",
    "category_slug": "bcs",
    "sub_category": "written/post-related/pure-science",
    "subject": "mathematics",
    "title": "BCS Written (Pure Science) — Mathematics",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Pure Science",
        "url": ""
      },
      {
        "label": "Mathematics",
        "url": "/govt-job/bcs/written/post-related/pure-science/mathematics"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/pure-science/mathematics",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/pure-science/mathematics",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/pure-science/statistics": {
    "route": "/govt-job/bcs/written/post-related/pure-science/statistics",
    "page_key": "bcs/written/post-related/pure-science/statistics",
    "category_slug": "bcs",
    "sub_category": "written/post-related/pure-science",
    "subject": "statistics",
    "title": "BCS Written (Pure Science) — Statistics",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Pure Science",
        "url": ""
      },
      {
        "label": "Statistics",
        "url": "/govt-job/bcs/written/post-related/pure-science/statistics"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/pure-science/statistics",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/pure-science/statistics",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/pure-science/geology": {
    "route": "/govt-job/bcs/written/post-related/pure-science/geology",
    "page_key": "bcs/written/post-related/pure-science/geology",
    "category_slug": "bcs",
    "sub_category": "written/post-related/pure-science",
    "subject": "geology",
    "title": "BCS Written (Pure Science) — Geology",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Pure Science",
        "url": ""
      },
      {
        "label": "Geology",
        "url": "/govt-job/bcs/written/post-related/pure-science/geology"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/pure-science/geology",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/pure-science/geology",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/pure-science/botany": {
    "route": "/govt-job/bcs/written/post-related/pure-science/botany",
    "page_key": "bcs/written/post-related/pure-science/botany",
    "category_slug": "bcs",
    "sub_category": "written/post-related/pure-science",
    "subject": "botany",
    "title": "BCS Written (Pure Science) — Botany",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Pure Science",
        "url": ""
      },
      {
        "label": "Botany",
        "url": "/govt-job/bcs/written/post-related/pure-science/botany"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/pure-science/botany",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/pure-science/botany",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/pure-science/zoology": {
    "route": "/govt-job/bcs/written/post-related/pure-science/zoology",
    "page_key": "bcs/written/post-related/pure-science/zoology",
    "category_slug": "bcs",
    "sub_category": "written/post-related/pure-science",
    "subject": "zoology",
    "title": "BCS Written (Pure Science) — Zoology",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Pure Science",
        "url": ""
      },
      {
        "label": "Zoology",
        "url": "/govt-job/bcs/written/post-related/pure-science/zoology"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/pure-science/zoology",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/pure-science/zoology",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/pure-science/biochemistry": {
    "route": "/govt-job/bcs/written/post-related/pure-science/biochemistry",
    "page_key": "bcs/written/post-related/pure-science/biochemistry",
    "category_slug": "bcs",
    "sub_category": "written/post-related/pure-science",
    "subject": "biochemistry",
    "title": "BCS Written (Pure Science) — Biochemistry",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Pure Science",
        "url": ""
      },
      {
        "label": "Biochemistry",
        "url": "/govt-job/bcs/written/post-related/pure-science/biochemistry"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/pure-science/biochemistry",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/pure-science/biochemistry",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/pure-science/pharmacy": {
    "route": "/govt-job/bcs/written/post-related/pure-science/pharmacy",
    "page_key": "bcs/written/post-related/pure-science/pharmacy",
    "category_slug": "bcs",
    "sub_category": "written/post-related/pure-science",
    "subject": "pharmacy",
    "title": "BCS Written (Pure Science) — Pharmacy",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Pure Science",
        "url": ""
      },
      {
        "label": "Pharmacy",
        "url": "/govt-job/bcs/written/post-related/pure-science/pharmacy"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/pure-science/pharmacy",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/pure-science/pharmacy",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/pure-science/environmental-science": {
    "route": "/govt-job/bcs/written/post-related/pure-science/environmental-science",
    "page_key": "bcs/written/post-related/pure-science/environmental-science",
    "category_slug": "bcs",
    "sub_category": "written/post-related/pure-science",
    "subject": "environmental-science",
    "title": "BCS Written (Pure Science) — Environmental Science",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Pure Science",
        "url": ""
      },
      {
        "label": "Environmental Science",
        "url": "/govt-job/bcs/written/post-related/pure-science/environmental-science"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/pure-science/environmental-science",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/pure-science/environmental-science",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/business-studies/accounting": {
    "route": "/govt-job/bcs/written/post-related/business-studies/accounting",
    "page_key": "bcs/written/post-related/business-studies/accounting",
    "category_slug": "bcs",
    "sub_category": "written/post-related/business-studies",
    "subject": "accounting",
    "title": "BCS Written (Business Studies) — Accounting",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Business Studies",
        "url": ""
      },
      {
        "label": "Accounting",
        "url": "/govt-job/bcs/written/post-related/business-studies/accounting"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/business-studies/accounting",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/business-studies/accounting",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/business-studies/finance": {
    "route": "/govt-job/bcs/written/post-related/business-studies/finance",
    "page_key": "bcs/written/post-related/business-studies/finance",
    "category_slug": "bcs",
    "sub_category": "written/post-related/business-studies",
    "subject": "finance",
    "title": "BCS Written (Business Studies) — Finance",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Business Studies",
        "url": ""
      },
      {
        "label": "Finance",
        "url": "/govt-job/bcs/written/post-related/business-studies/finance"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/business-studies/finance",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/business-studies/finance",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/business-studies/marketing": {
    "route": "/govt-job/bcs/written/post-related/business-studies/marketing",
    "page_key": "bcs/written/post-related/business-studies/marketing",
    "category_slug": "bcs",
    "sub_category": "written/post-related/business-studies",
    "subject": "marketing",
    "title": "BCS Written (Business Studies) — Marketing",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Business Studies",
        "url": ""
      },
      {
        "label": "Marketing",
        "url": "/govt-job/bcs/written/post-related/business-studies/marketing"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/business-studies/marketing",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/business-studies/marketing",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/business-studies/management": {
    "route": "/govt-job/bcs/written/post-related/business-studies/management",
    "page_key": "bcs/written/post-related/business-studies/management",
    "category_slug": "bcs",
    "sub_category": "written/post-related/business-studies",
    "subject": "management",
    "title": "BCS Written (Business Studies) — Management",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Business Studies",
        "url": ""
      },
      {
        "label": "Management",
        "url": "/govt-job/bcs/written/post-related/business-studies/management"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/business-studies/management",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/business-studies/management",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/business-studies/business-administration": {
    "route": "/govt-job/bcs/written/post-related/business-studies/business-administration",
    "page_key": "bcs/written/post-related/business-studies/business-administration",
    "category_slug": "bcs",
    "sub_category": "written/post-related/business-studies",
    "subject": "business-administration",
    "title": "BCS Written (Business Studies) — Business Administrative",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Business Studies",
        "url": ""
      },
      {
        "label": "Business Administrative",
        "url": "/govt-job/bcs/written/post-related/business-studies/business-administration"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/business-studies/business-administration",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/business-studies/business-administration",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/humanities/bangla": {
    "route": "/govt-job/bcs/written/post-related/humanities/bangla",
    "page_key": "bcs/written/post-related/humanities/bangla",
    "category_slug": "bcs",
    "sub_category": "written/post-related/humanities",
    "subject": "bangla",
    "title": "BCS Written (Humanities) — Bangla",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Humanities",
        "url": ""
      },
      {
        "label": "Bangla",
        "url": "/govt-job/bcs/written/post-related/humanities/bangla"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/humanities/bangla",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/humanities/bangla",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/humanities/english": {
    "route": "/govt-job/bcs/written/post-related/humanities/english",
    "page_key": "bcs/written/post-related/humanities/english",
    "category_slug": "bcs",
    "sub_category": "written/post-related/humanities",
    "subject": "english",
    "title": "BCS Written (Humanities) — English",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Humanities",
        "url": ""
      },
      {
        "label": "English",
        "url": "/govt-job/bcs/written/post-related/humanities/english"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/humanities/english",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/humanities/english",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/humanities/arabic": {
    "route": "/govt-job/bcs/written/post-related/humanities/arabic",
    "page_key": "bcs/written/post-related/humanities/arabic",
    "category_slug": "bcs",
    "sub_category": "written/post-related/humanities",
    "subject": "arabic",
    "title": "BCS Written (Humanities) — Arabic",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Humanities",
        "url": ""
      },
      {
        "label": "Arabic",
        "url": "/govt-job/bcs/written/post-related/humanities/arabic"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/humanities/arabic",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/humanities/arabic",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/humanities/history": {
    "route": "/govt-job/bcs/written/post-related/humanities/history",
    "page_key": "bcs/written/post-related/humanities/history",
    "category_slug": "bcs",
    "sub_category": "written/post-related/humanities",
    "subject": "history",
    "title": "BCS Written (Humanities) — History",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Humanities",
        "url": ""
      },
      {
        "label": "History",
        "url": "/govt-job/bcs/written/post-related/humanities/history"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/humanities/history",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/humanities/history",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/humanities/economics": {
    "route": "/govt-job/bcs/written/post-related/humanities/economics",
    "page_key": "bcs/written/post-related/humanities/economics",
    "category_slug": "bcs",
    "sub_category": "written/post-related/humanities",
    "subject": "economics",
    "title": "BCS Written (Humanities) — Economics",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Humanities",
        "url": ""
      },
      {
        "label": "Economics",
        "url": "/govt-job/bcs/written/post-related/humanities/economics"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/humanities/economics",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/humanities/economics",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/humanities/political-science": {
    "route": "/govt-job/bcs/written/post-related/humanities/political-science",
    "page_key": "bcs/written/post-related/humanities/political-science",
    "category_slug": "bcs",
    "sub_category": "written/post-related/humanities",
    "subject": "political-science",
    "title": "BCS Written (Humanities) — Political Science",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Humanities",
        "url": ""
      },
      {
        "label": "Political Science",
        "url": "/govt-job/bcs/written/post-related/humanities/political-science"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/humanities/political-science",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/humanities/political-science",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/humanities/sociology": {
    "route": "/govt-job/bcs/written/post-related/humanities/sociology",
    "page_key": "bcs/written/post-related/humanities/sociology",
    "category_slug": "bcs",
    "sub_category": "written/post-related/humanities",
    "subject": "sociology",
    "title": "BCS Written (Humanities) — Sociology",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Humanities",
        "url": ""
      },
      {
        "label": "Sociology",
        "url": "/govt-job/bcs/written/post-related/humanities/sociology"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/humanities/sociology",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/humanities/sociology",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/humanities/public-administration": {
    "route": "/govt-job/bcs/written/post-related/humanities/public-administration",
    "page_key": "bcs/written/post-related/humanities/public-administration",
    "category_slug": "bcs",
    "sub_category": "written/post-related/humanities",
    "subject": "public-administration",
    "title": "BCS Written (Humanities) — Public Administrative",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Humanities",
        "url": ""
      },
      {
        "label": "Public Administrative",
        "url": "/govt-job/bcs/written/post-related/humanities/public-administration"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/humanities/public-administration",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/humanities/public-administration",
    "accent": "#0f766e"
  },
  "/govt-job/bcs/written/post-related/humanities/anthropology": {
    "route": "/govt-job/bcs/written/post-related/humanities/anthropology",
    "page_key": "bcs/written/post-related/humanities/anthropology",
    "category_slug": "bcs",
    "sub_category": "written/post-related/humanities",
    "subject": "anthropology",
    "title": "BCS Written (Humanities) — Antropology",
    "section_title": "Written Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bcs"
      },
      {
        "label": "BCS",
        "url": "/govt-job/bcs"
      },
      {
        "label": "Written",
        "url": "/govt-job/bcs/written/bangla"
      },
      {
        "label": "Post Related Subjects",
        "url": ""
      },
      {
        "label": "Humanities",
        "url": ""
      },
      {
        "label": "Antropology",
        "url": "/govt-job/bcs/written/post-related/humanities/anthropology"
      }
    ],
    "banner_key": "govt-job/bcs/written/post-related/humanities/anthropology",
    "banner_url": "/api/govt-job-banner/bcs/written/post-related/humanities/anthropology",
    "accent": "#0f766e"
  },
  "/govt-job/bank-job/private-bank-job/preliminary": {
    "route": "/govt-job/bank-job/private-bank-job/preliminary",
    "page_key": "bank-job/private-bank-job/preliminary",
    "category_slug": "bank-job",
    "sub_category": "private-bank-job/preliminary",
    "subject": "all",
    "title": "Private Bank Job — Preliminary",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Private Bank Job",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": "/govt-job/bank-job/private-bank-job/preliminary"
      }
    ],
    "banner_key": "govt-job/bank-job/private-bank-job/preliminary",
    "banner_url": "/api/govt-job-banner/bank-job/private-bank-job/preliminary",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/private-bank-job/written": {
    "route": "/govt-job/bank-job/private-bank-job/written",
    "page_key": "bank-job/private-bank-job/written",
    "category_slug": "bank-job",
    "sub_category": "private-bank-job/written",
    "subject": "all",
    "title": "Private Bank Job — Written",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Private Bank Job",
        "url": ""
      },
      {
        "label": "Written",
        "url": "/govt-job/bank-job/private-bank-job/written"
      }
    ],
    "banner_key": "govt-job/bank-job/private-bank-job/written",
    "banner_url": "/api/govt-job-banner/bank-job/private-bank-job/written",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-director-general": {
    "route": "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-director-general",
    "page_key": "bank-job/bangladesh-bank/preliminary/assistant-director-general",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/preliminary",
    "subject": "assistant-director-general",
    "title": "Bangladesh Bank (Preliminary) — Assistant Director(General)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Assistant Director(General)",
        "url": "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-director-general"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/preliminary/assistant-director-general",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/preliminary/assistant-director-general",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-director-specialized": {
    "route": "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-director-specialized",
    "page_key": "bank-job/bangladesh-bank/preliminary/assistant-director-specialized",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/preliminary",
    "subject": "assistant-director-specialized",
    "title": "Bangladesh Bank (Preliminary) — Asiistant Director(Specialized)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Asiistant Director(Specialized)",
        "url": "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-director-specialized"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/preliminary/assistant-director-specialized",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/preliminary/assistant-director-specialized",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-programmer": {
    "route": "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-programmer",
    "page_key": "bank-job/bangladesh-bank/preliminary/assistant-programmer",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/preliminary",
    "subject": "assistant-programmer",
    "title": "Bangladesh Bank (Preliminary) — Assistant Programmer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Assistant Programmer",
        "url": "/govt-job/bank-job/bangladesh-bank/preliminary/assistant-programmer"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/preliminary/assistant-programmer",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/preliminary/assistant-programmer",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/preliminary/medical-officer": {
    "route": "/govt-job/bank-job/bangladesh-bank/preliminary/medical-officer",
    "page_key": "bank-job/bangladesh-bank/preliminary/medical-officer",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/preliminary",
    "subject": "medical-officer",
    "title": "Bangladesh Bank (Preliminary) — Medical Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Medical Officer",
        "url": "/govt-job/bank-job/bangladesh-bank/preliminary/medical-officer"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/preliminary/medical-officer",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/preliminary/medical-officer",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/preliminary/officer-general": {
    "route": "/govt-job/bank-job/bangladesh-bank/preliminary/officer-general",
    "page_key": "bank-job/bangladesh-bank/preliminary/officer-general",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/preliminary",
    "subject": "officer-general",
    "title": "Bangladesh Bank (Preliminary) — Officer(General)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Officer(General)",
        "url": "/govt-job/bank-job/bangladesh-bank/preliminary/officer-general"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/preliminary/officer-general",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/preliminary/officer-general",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/preliminary/officer-cash": {
    "route": "/govt-job/bank-job/bangladesh-bank/preliminary/officer-cash",
    "page_key": "bank-job/bangladesh-bank/preliminary/officer-cash",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/preliminary",
    "subject": "officer-cash",
    "title": "Bangladesh Bank (Preliminary) — Officer(Cash)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Officer(Cash)",
        "url": "/govt-job/bank-job/bangladesh-bank/preliminary/officer-cash"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/preliminary/officer-cash",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/preliminary/officer-cash",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/preliminary/data-entry": {
    "route": "/govt-job/bank-job/bangladesh-bank/preliminary/data-entry",
    "page_key": "bank-job/bangladesh-bank/preliminary/data-entry",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/preliminary",
    "subject": "data-entry",
    "title": "Bangladesh Bank (Preliminary) — Data Entry",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Data Entry",
        "url": "/govt-job/bank-job/bangladesh-bank/preliminary/data-entry"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/preliminary/data-entry",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/preliminary/data-entry",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/written/assistant-director-general": {
    "route": "/govt-job/bank-job/bangladesh-bank/written/assistant-director-general",
    "page_key": "bank-job/bangladesh-bank/written/assistant-director-general",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/written",
    "subject": "assistant-director-general",
    "title": "Bangladesh Bank (Written) — Assistant Director(General)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Assistant Director(General)",
        "url": "/govt-job/bank-job/bangladesh-bank/written/assistant-director-general"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/written/assistant-director-general",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/written/assistant-director-general",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/written/assistant-director-specialized": {
    "route": "/govt-job/bank-job/bangladesh-bank/written/assistant-director-specialized",
    "page_key": "bank-job/bangladesh-bank/written/assistant-director-specialized",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/written",
    "subject": "assistant-director-specialized",
    "title": "Bangladesh Bank (Written) — Asiistant Director(Specialized)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Asiistant Director(Specialized)",
        "url": "/govt-job/bank-job/bangladesh-bank/written/assistant-director-specialized"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/written/assistant-director-specialized",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/written/assistant-director-specialized",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/written/assistant-programmer": {
    "route": "/govt-job/bank-job/bangladesh-bank/written/assistant-programmer",
    "page_key": "bank-job/bangladesh-bank/written/assistant-programmer",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/written",
    "subject": "assistant-programmer",
    "title": "Bangladesh Bank (Written) — Assistant Programmer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Assistant Programmer",
        "url": "/govt-job/bank-job/bangladesh-bank/written/assistant-programmer"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/written/assistant-programmer",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/written/assistant-programmer",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/written/medical-officer": {
    "route": "/govt-job/bank-job/bangladesh-bank/written/medical-officer",
    "page_key": "bank-job/bangladesh-bank/written/medical-officer",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/written",
    "subject": "medical-officer",
    "title": "Bangladesh Bank (Written) — Medical Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Medical Officer",
        "url": "/govt-job/bank-job/bangladesh-bank/written/medical-officer"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/written/medical-officer",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/written/medical-officer",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/written/officer-general": {
    "route": "/govt-job/bank-job/bangladesh-bank/written/officer-general",
    "page_key": "bank-job/bangladesh-bank/written/officer-general",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/written",
    "subject": "officer-general",
    "title": "Bangladesh Bank (Written) — Officer(General)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Officer(General)",
        "url": "/govt-job/bank-job/bangladesh-bank/written/officer-general"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/written/officer-general",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/written/officer-general",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/written/officer-cash": {
    "route": "/govt-job/bank-job/bangladesh-bank/written/officer-cash",
    "page_key": "bank-job/bangladesh-bank/written/officer-cash",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/written",
    "subject": "officer-cash",
    "title": "Bangladesh Bank (Written) — Officer(Cash)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Officer(Cash)",
        "url": "/govt-job/bank-job/bangladesh-bank/written/officer-cash"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/written/officer-cash",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/written/officer-cash",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/bangladesh-bank/written/data-entry": {
    "route": "/govt-job/bank-job/bangladesh-bank/written/data-entry",
    "page_key": "bank-job/bangladesh-bank/written/data-entry",
    "category_slug": "bank-job",
    "sub_category": "bangladesh-bank/written",
    "subject": "data-entry",
    "title": "Bangladesh Bank (Written) — Data Entry",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bangladesh Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Data Entry",
        "url": "/govt-job/bank-job/bangladesh-bank/written/data-entry"
      }
    ],
    "banner_key": "govt-job/bank-job/bangladesh-bank/written/data-entry",
    "banner_url": "/api/govt-job-banner/bank-job/bangladesh-bank/written/data-entry",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/preliminary/senior-officer-general": {
    "route": "/govt-job/bank-job/others-govt-bank/preliminary/senior-officer-general",
    "page_key": "bank-job/others-govt-bank/preliminary/senior-officer-general",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/preliminary",
    "subject": "senior-officer-general",
    "title": "Others Govt Bank (Preliminary) — Senior Officer(General)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Senior Officer(General)",
        "url": "/govt-job/bank-job/others-govt-bank/preliminary/senior-officer-general"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/preliminary/senior-officer-general",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/preliminary/senior-officer-general",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/preliminary/senior-officer-it": {
    "route": "/govt-job/bank-job/others-govt-bank/preliminary/senior-officer-it",
    "page_key": "bank-job/others-govt-bank/preliminary/senior-officer-it",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/preliminary",
    "subject": "senior-officer-it",
    "title": "Others Govt Bank (Preliminary) — Senior Officer(IT)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Senior Officer(IT)",
        "url": "/govt-job/bank-job/others-govt-bank/preliminary/senior-officer-it"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/preliminary/senior-officer-it",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/preliminary/senior-officer-it",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/preliminary/officer-general": {
    "route": "/govt-job/bank-job/others-govt-bank/preliminary/officer-general",
    "page_key": "bank-job/others-govt-bank/preliminary/officer-general",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/preliminary",
    "subject": "officer-general",
    "title": "Others Govt Bank (Preliminary) — Officer(General)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Officer(General)",
        "url": "/govt-job/bank-job/others-govt-bank/preliminary/officer-general"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/preliminary/officer-general",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/preliminary/officer-general",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/preliminary/officer-cash": {
    "route": "/govt-job/bank-job/others-govt-bank/preliminary/officer-cash",
    "page_key": "bank-job/others-govt-bank/preliminary/officer-cash",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/preliminary",
    "subject": "officer-cash",
    "title": "Others Govt Bank (Preliminary) — Officer(Cash)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Officer(Cash)",
        "url": "/govt-job/bank-job/others-govt-bank/preliminary/officer-cash"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/preliminary/officer-cash",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/preliminary/officer-cash",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/preliminary/officer-it": {
    "route": "/govt-job/bank-job/others-govt-bank/preliminary/officer-it",
    "page_key": "bank-job/others-govt-bank/preliminary/officer-it",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/preliminary",
    "subject": "officer-it",
    "title": "Others Govt Bank (Preliminary) — Officer(IT)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Officer(IT)",
        "url": "/govt-job/bank-job/others-govt-bank/preliminary/officer-it"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/preliminary/officer-it",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/preliminary/officer-it",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/preliminary/officer-rural-credit": {
    "route": "/govt-job/bank-job/others-govt-bank/preliminary/officer-rural-credit",
    "page_key": "bank-job/others-govt-bank/preliminary/officer-rural-credit",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/preliminary",
    "subject": "officer-rural-credit",
    "title": "Others Govt Bank (Preliminary) — Officer(Rural Credit)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Officer(Rural Credit)",
        "url": "/govt-job/bank-job/others-govt-bank/preliminary/officer-rural-credit"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/preliminary/officer-rural-credit",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/preliminary/officer-rural-credit",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/preliminary/data-entry": {
    "route": "/govt-job/bank-job/others-govt-bank/preliminary/data-entry",
    "page_key": "bank-job/others-govt-bank/preliminary/data-entry",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/preliminary",
    "subject": "data-entry",
    "title": "Others Govt Bank (Preliminary) — Data Entry",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Data Entry",
        "url": "/govt-job/bank-job/others-govt-bank/preliminary/data-entry"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/preliminary/data-entry",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/preliminary/data-entry",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/written/senior-officer-general": {
    "route": "/govt-job/bank-job/others-govt-bank/written/senior-officer-general",
    "page_key": "bank-job/others-govt-bank/written/senior-officer-general",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/written",
    "subject": "senior-officer-general",
    "title": "Others Govt Bank (Written) — Senior Officer(General)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Senior Officer(General)",
        "url": "/govt-job/bank-job/others-govt-bank/written/senior-officer-general"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/written/senior-officer-general",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/written/senior-officer-general",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/written/senior-officer-it": {
    "route": "/govt-job/bank-job/others-govt-bank/written/senior-officer-it",
    "page_key": "bank-job/others-govt-bank/written/senior-officer-it",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/written",
    "subject": "senior-officer-it",
    "title": "Others Govt Bank (Written) — Senior Officer(IT)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Senior Officer(IT)",
        "url": "/govt-job/bank-job/others-govt-bank/written/senior-officer-it"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/written/senior-officer-it",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/written/senior-officer-it",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/written/officer-general": {
    "route": "/govt-job/bank-job/others-govt-bank/written/officer-general",
    "page_key": "bank-job/others-govt-bank/written/officer-general",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/written",
    "subject": "officer-general",
    "title": "Others Govt Bank (Written) — Officer(General)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Officer(General)",
        "url": "/govt-job/bank-job/others-govt-bank/written/officer-general"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/written/officer-general",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/written/officer-general",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/written/officer-cash": {
    "route": "/govt-job/bank-job/others-govt-bank/written/officer-cash",
    "page_key": "bank-job/others-govt-bank/written/officer-cash",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/written",
    "subject": "officer-cash",
    "title": "Others Govt Bank (Written) — Officer(Cash)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Officer(Cash)",
        "url": "/govt-job/bank-job/others-govt-bank/written/officer-cash"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/written/officer-cash",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/written/officer-cash",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/written/officer-it": {
    "route": "/govt-job/bank-job/others-govt-bank/written/officer-it",
    "page_key": "bank-job/others-govt-bank/written/officer-it",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/written",
    "subject": "officer-it",
    "title": "Others Govt Bank (Written) — Officer(IT)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Officer(IT)",
        "url": "/govt-job/bank-job/others-govt-bank/written/officer-it"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/written/officer-it",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/written/officer-it",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/written/officer-rural-credit": {
    "route": "/govt-job/bank-job/others-govt-bank/written/officer-rural-credit",
    "page_key": "bank-job/others-govt-bank/written/officer-rural-credit",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/written",
    "subject": "officer-rural-credit",
    "title": "Others Govt Bank (Written) — Officer(Rural Credit)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Officer(Rural Credit)",
        "url": "/govt-job/bank-job/others-govt-bank/written/officer-rural-credit"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/written/officer-rural-credit",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/written/officer-rural-credit",
    "accent": "#1d4ed8"
  },
  "/govt-job/bank-job/others-govt-bank/written/data-entry": {
    "route": "/govt-job/bank-job/others-govt-bank/written/data-entry",
    "page_key": "bank-job/others-govt-bank/written/data-entry",
    "category_slug": "bank-job",
    "sub_category": "others-govt-bank/written",
    "subject": "data-entry",
    "title": "Others Govt Bank (Written) — Data Entry",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Bank Job",
        "url": "/govt-job/bank-job"
      },
      {
        "label": "Others Govt Bank",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Data Entry",
        "url": "/govt-job/bank-job/others-govt-bank/written/data-entry"
      }
    ],
    "banner_key": "govt-job/bank-job/others-govt-bank/written/data-entry",
    "banner_url": "/api/govt-job-banner/bank-job/others-govt-bank/written/data-entry",
    "accent": "#1d4ed8"
  },
  "/govt-job/teacher/preliminary/primary/head-teacher": {
    "route": "/govt-job/teacher/preliminary/primary/head-teacher",
    "page_key": "teacher/preliminary/primary/head-teacher",
    "category_slug": "teacher",
    "sub_category": "preliminary/primary",
    "subject": "head-teacher",
    "title": "Teacher Preliminary (Primary) — Head Teacher",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Primary",
        "url": ""
      },
      {
        "label": "Head Teacher",
        "url": "/govt-job/teacher/preliminary/primary/head-teacher"
      }
    ],
    "banner_key": "govt-job/teacher/preliminary/primary/head-teacher",
    "banner_url": "/api/govt-job-banner/teacher/preliminary/primary/head-teacher",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/preliminary/primary/assistant-teacher": {
    "route": "/govt-job/teacher/preliminary/primary/assistant-teacher",
    "page_key": "teacher/preliminary/primary/assistant-teacher",
    "category_slug": "teacher",
    "sub_category": "preliminary/primary",
    "subject": "assistant-teacher",
    "title": "Teacher Preliminary (Primary) — Assistant Teacher",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Primary",
        "url": ""
      },
      {
        "label": "Assistant Teacher",
        "url": "/govt-job/teacher/preliminary/primary/assistant-teacher"
      }
    ],
    "banner_key": "govt-job/teacher/preliminary/primary/assistant-teacher",
    "banner_url": "/api/govt-job-banner/teacher/preliminary/primary/assistant-teacher",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/preliminary/ntrca-school": {
    "route": "/govt-job/teacher/preliminary/ntrca-school",
    "page_key": "teacher/preliminary/ntrca-school",
    "category_slug": "teacher",
    "sub_category": "preliminary",
    "subject": "ntrca-school",
    "title": "Teacher Preliminary — NTRCA(School)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": "/govt-job/teacher/preliminary/ntrca-school"
      }
    ],
    "banner_key": "govt-job/teacher/preliminary/ntrca-school",
    "banner_url": "/api/govt-job-banner/teacher/preliminary/ntrca-school",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/preliminary/ntrca-college": {
    "route": "/govt-job/teacher/preliminary/ntrca-college",
    "page_key": "teacher/preliminary/ntrca-college",
    "category_slug": "teacher",
    "sub_category": "preliminary",
    "subject": "ntrca-college",
    "title": "Teacher Preliminary — NTRCA(College)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": "/govt-job/teacher/preliminary/ntrca-college"
      }
    ],
    "banner_key": "govt-job/teacher/preliminary/ntrca-college",
    "banner_url": "/api/govt-job-banner/teacher/preliminary/ntrca-college",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/bangla": {
    "route": "/govt-job/teacher/written/ntrca-school/bangla",
    "page_key": "teacher/written/ntrca-school/bangla",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "bangla",
    "title": "NTRCA(School) Written — Bangla",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Bangla",
        "url": "/govt-job/teacher/written/ntrca-school/bangla"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/bangla",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/bangla",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/english": {
    "route": "/govt-job/teacher/written/ntrca-school/english",
    "page_key": "teacher/written/ntrca-school/english",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "english",
    "title": "NTRCA(School) Written — English",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "English",
        "url": "/govt-job/teacher/written/ntrca-school/english"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/english",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/english",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/arabic": {
    "route": "/govt-job/teacher/written/ntrca-school/arabic",
    "page_key": "teacher/written/ntrca-school/arabic",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "arabic",
    "title": "NTRCA(School) Written — Arabic",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Arabic",
        "url": "/govt-job/teacher/written/ntrca-school/arabic"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/arabic",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/arabic",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/history": {
    "route": "/govt-job/teacher/written/ntrca-school/history",
    "page_key": "teacher/written/ntrca-school/history",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "history",
    "title": "NTRCA(School) Written — History",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "History",
        "url": "/govt-job/teacher/written/ntrca-school/history"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/history",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/history",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/civics": {
    "route": "/govt-job/teacher/written/ntrca-school/civics",
    "page_key": "teacher/written/ntrca-school/civics",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "civics",
    "title": "NTRCA(School) Written — Civics",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Civics",
        "url": "/govt-job/teacher/written/ntrca-school/civics"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/civics",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/civics",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/geography": {
    "route": "/govt-job/teacher/written/ntrca-school/geography",
    "page_key": "teacher/written/ntrca-school/geography",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "geography",
    "title": "NTRCA(School) Written — Geography",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Geography",
        "url": "/govt-job/teacher/written/ntrca-school/geography"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/geography",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/geography",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/economics": {
    "route": "/govt-job/teacher/written/ntrca-school/economics",
    "page_key": "teacher/written/ntrca-school/economics",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "economics",
    "title": "NTRCA(School) Written — Economics",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Economics",
        "url": "/govt-job/teacher/written/ntrca-school/economics"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/economics",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/economics",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/sociology": {
    "route": "/govt-job/teacher/written/ntrca-school/sociology",
    "page_key": "teacher/written/ntrca-school/sociology",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "sociology",
    "title": "NTRCA(School) Written — Sociology",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Sociology",
        "url": "/govt-job/teacher/written/ntrca-school/sociology"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/sociology",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/sociology",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/physics": {
    "route": "/govt-job/teacher/written/ntrca-school/physics",
    "page_key": "teacher/written/ntrca-school/physics",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "physics",
    "title": "NTRCA(School) Written — Physics",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Physics",
        "url": "/govt-job/teacher/written/ntrca-school/physics"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/physics",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/physics",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/chemistry": {
    "route": "/govt-job/teacher/written/ntrca-school/chemistry",
    "page_key": "teacher/written/ntrca-school/chemistry",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "chemistry",
    "title": "NTRCA(School) Written — Chemistry",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Chemistry",
        "url": "/govt-job/teacher/written/ntrca-school/chemistry"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/chemistry",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/chemistry",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/biology": {
    "route": "/govt-job/teacher/written/ntrca-school/biology",
    "page_key": "teacher/written/ntrca-school/biology",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "biology",
    "title": "NTRCA(School) Written — Biology",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Biology",
        "url": "/govt-job/teacher/written/ntrca-school/biology"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/biology",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/biology",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/mathematics": {
    "route": "/govt-job/teacher/written/ntrca-school/mathematics",
    "page_key": "teacher/written/ntrca-school/mathematics",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "mathematics",
    "title": "NTRCA(School) Written — Mathematics",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Mathematics",
        "url": "/govt-job/teacher/written/ntrca-school/mathematics"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/mathematics",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/mathematics",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/ict": {
    "route": "/govt-job/teacher/written/ntrca-school/ict",
    "page_key": "teacher/written/ntrca-school/ict",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "ict",
    "title": "NTRCA(School) Written — ICT",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "ICT",
        "url": "/govt-job/teacher/written/ntrca-school/ict"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/ict",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/ict",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/agriculture": {
    "route": "/govt-job/teacher/written/ntrca-school/agriculture",
    "page_key": "teacher/written/ntrca-school/agriculture",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "agriculture",
    "title": "NTRCA(School) Written — Agriculture",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Agriculture",
        "url": "/govt-job/teacher/written/ntrca-school/agriculture"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/agriculture",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/agriculture",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/accounting": {
    "route": "/govt-job/teacher/written/ntrca-school/accounting",
    "page_key": "teacher/written/ntrca-school/accounting",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "accounting",
    "title": "NTRCA(School) Written — Accounting",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Accounting",
        "url": "/govt-job/teacher/written/ntrca-school/accounting"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/accounting",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/accounting",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/finance": {
    "route": "/govt-job/teacher/written/ntrca-school/finance",
    "page_key": "teacher/written/ntrca-school/finance",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "finance",
    "title": "NTRCA(School) Written — Finance",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Finance",
        "url": "/govt-job/teacher/written/ntrca-school/finance"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/finance",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/finance",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/business-entrepreneurship": {
    "route": "/govt-job/teacher/written/ntrca-school/business-entrepreneurship",
    "page_key": "teacher/written/ntrca-school/business-entrepreneurship",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "business-entrepreneurship",
    "title": "NTRCA(School) Written — Business Entrepreneurship",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Business Entrepreneurship",
        "url": "/govt-job/teacher/written/ntrca-school/business-entrepreneurship"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/business-entrepreneurship",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/business-entrepreneurship",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/home-science": {
    "route": "/govt-job/teacher/written/ntrca-school/home-science",
    "page_key": "teacher/written/ntrca-school/home-science",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "home-science",
    "title": "NTRCA(School) Written — Home Science",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Home Science",
        "url": "/govt-job/teacher/written/ntrca-school/home-science"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/home-science",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/home-science",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/physical-education": {
    "route": "/govt-job/teacher/written/ntrca-school/physical-education",
    "page_key": "teacher/written/ntrca-school/physical-education",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "physical-education",
    "title": "NTRCA(School) Written — Physical Education",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Physical Education",
        "url": "/govt-job/teacher/written/ntrca-school/physical-education"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/physical-education",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/physical-education",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/arts-and-crafts": {
    "route": "/govt-job/teacher/written/ntrca-school/arts-and-crafts",
    "page_key": "teacher/written/ntrca-school/arts-and-crafts",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "arts-and-crafts",
    "title": "NTRCA(School) Written — Arts & Crafts",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Arts & Crafts",
        "url": "/govt-job/teacher/written/ntrca-school/arts-and-crafts"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/arts-and-crafts",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/arts-and-crafts",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/islam": {
    "route": "/govt-job/teacher/written/ntrca-school/islam",
    "page_key": "teacher/written/ntrca-school/islam",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "islam",
    "title": "NTRCA(School) Written — Islam",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Islam",
        "url": "/govt-job/teacher/written/ntrca-school/islam"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/islam",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/islam",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/hindu": {
    "route": "/govt-job/teacher/written/ntrca-school/hindu",
    "page_key": "teacher/written/ntrca-school/hindu",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "hindu",
    "title": "NTRCA(School) Written — Hindu",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Hindu",
        "url": "/govt-job/teacher/written/ntrca-school/hindu"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/hindu",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/hindu",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/buddhist": {
    "route": "/govt-job/teacher/written/ntrca-school/buddhist",
    "page_key": "teacher/written/ntrca-school/buddhist",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "buddhist",
    "title": "NTRCA(School) Written — Buddhist",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Buddhist",
        "url": "/govt-job/teacher/written/ntrca-school/buddhist"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/buddhist",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/buddhist",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-school/christian": {
    "route": "/govt-job/teacher/written/ntrca-school/christian",
    "page_key": "teacher/written/ntrca-school/christian",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-school",
    "subject": "christian",
    "title": "NTRCA(School) Written — Christian",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(School)",
        "url": ""
      },
      {
        "label": "Christian",
        "url": "/govt-job/teacher/written/ntrca-school/christian"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-school/christian",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-school/christian",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/bangla": {
    "route": "/govt-job/teacher/written/ntrca-college/bangla",
    "page_key": "teacher/written/ntrca-college/bangla",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "bangla",
    "title": "NTRCA(College) Written — Bangla",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Bangla",
        "url": "/govt-job/teacher/written/ntrca-college/bangla"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/bangla",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/bangla",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/english": {
    "route": "/govt-job/teacher/written/ntrca-college/english",
    "page_key": "teacher/written/ntrca-college/english",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "english",
    "title": "NTRCA(College) Written — English",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "English",
        "url": "/govt-job/teacher/written/ntrca-college/english"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/english",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/english",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/history": {
    "route": "/govt-job/teacher/written/ntrca-college/history",
    "page_key": "teacher/written/ntrca-college/history",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "history",
    "title": "NTRCA(College) Written — History",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "History",
        "url": "/govt-job/teacher/written/ntrca-college/history"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/history",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/history",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/islamic-history": {
    "route": "/govt-job/teacher/written/ntrca-college/islamic-history",
    "page_key": "teacher/written/ntrca-college/islamic-history",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "islamic-history",
    "title": "NTRCA(College) Written — Islamic History",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Islamic History",
        "url": "/govt-job/teacher/written/ntrca-college/islamic-history"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/islamic-history",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/islamic-history",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/philosophy": {
    "route": "/govt-job/teacher/written/ntrca-college/philosophy",
    "page_key": "teacher/written/ntrca-college/philosophy",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "philosophy",
    "title": "NTRCA(College) Written — Philosophy",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Philosophy",
        "url": "/govt-job/teacher/written/ntrca-college/philosophy"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/philosophy",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/philosophy",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/sanskrit": {
    "route": "/govt-job/teacher/written/ntrca-college/sanskrit",
    "page_key": "teacher/written/ntrca-college/sanskrit",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "sanskrit",
    "title": "NTRCA(College) Written — Sanskrit",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Sanskrit",
        "url": "/govt-job/teacher/written/ntrca-college/sanskrit"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/sanskrit",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/sanskrit",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/pali": {
    "route": "/govt-job/teacher/written/ntrca-college/pali",
    "page_key": "teacher/written/ntrca-college/pali",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "pali",
    "title": "NTRCA(College) Written — Pali",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Pali",
        "url": "/govt-job/teacher/written/ntrca-college/pali"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/pali",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/pali",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/economics": {
    "route": "/govt-job/teacher/written/ntrca-college/economics",
    "page_key": "teacher/written/ntrca-college/economics",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "economics",
    "title": "NTRCA(College) Written — Economics",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Economics",
        "url": "/govt-job/teacher/written/ntrca-college/economics"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/economics",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/economics",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/political-science": {
    "route": "/govt-job/teacher/written/ntrca-college/political-science",
    "page_key": "teacher/written/ntrca-college/political-science",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "political-science",
    "title": "NTRCA(College) Written — Political Science",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Political Science",
        "url": "/govt-job/teacher/written/ntrca-college/political-science"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/political-science",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/political-science",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/sociology": {
    "route": "/govt-job/teacher/written/ntrca-college/sociology",
    "page_key": "teacher/written/ntrca-college/sociology",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "sociology",
    "title": "NTRCA(College) Written — Sociology",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Sociology",
        "url": "/govt-job/teacher/written/ntrca-college/sociology"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/sociology",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/sociology",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/social-work": {
    "route": "/govt-job/teacher/written/ntrca-college/social-work",
    "page_key": "teacher/written/ntrca-college/social-work",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "social-work",
    "title": "NTRCA(College) Written — Social work",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Social work",
        "url": "/govt-job/teacher/written/ntrca-college/social-work"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/social-work",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/social-work",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/psychology": {
    "route": "/govt-job/teacher/written/ntrca-college/psychology",
    "page_key": "teacher/written/ntrca-college/psychology",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "psychology",
    "title": "NTRCA(College) Written — Psychology",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Psychology",
        "url": "/govt-job/teacher/written/ntrca-college/psychology"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/psychology",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/psychology",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/geography": {
    "route": "/govt-job/teacher/written/ntrca-college/geography",
    "page_key": "teacher/written/ntrca-college/geography",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "geography",
    "title": "NTRCA(College) Written — Geography",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Geography",
        "url": "/govt-job/teacher/written/ntrca-college/geography"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/geography",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/geography",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/physics": {
    "route": "/govt-job/teacher/written/ntrca-college/physics",
    "page_key": "teacher/written/ntrca-college/physics",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "physics",
    "title": "NTRCA(College) Written — Physics",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Physics",
        "url": "/govt-job/teacher/written/ntrca-college/physics"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/physics",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/physics",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/chemistry": {
    "route": "/govt-job/teacher/written/ntrca-college/chemistry",
    "page_key": "teacher/written/ntrca-college/chemistry",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "chemistry",
    "title": "NTRCA(College) Written — Chemistry",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Chemistry",
        "url": "/govt-job/teacher/written/ntrca-college/chemistry"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/chemistry",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/chemistry",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/mathematics": {
    "route": "/govt-job/teacher/written/ntrca-college/mathematics",
    "page_key": "teacher/written/ntrca-college/mathematics",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "mathematics",
    "title": "NTRCA(College) Written — Mathematics",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Mathematics",
        "url": "/govt-job/teacher/written/ntrca-college/mathematics"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/mathematics",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/mathematics",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/statistics": {
    "route": "/govt-job/teacher/written/ntrca-college/statistics",
    "page_key": "teacher/written/ntrca-college/statistics",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "statistics",
    "title": "NTRCA(College) Written — Statistics",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Statistics",
        "url": "/govt-job/teacher/written/ntrca-college/statistics"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/statistics",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/statistics",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/botany": {
    "route": "/govt-job/teacher/written/ntrca-college/botany",
    "page_key": "teacher/written/ntrca-college/botany",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "botany",
    "title": "NTRCA(College) Written — Botany",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Botany",
        "url": "/govt-job/teacher/written/ntrca-college/botany"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/botany",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/botany",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/zoology": {
    "route": "/govt-job/teacher/written/ntrca-college/zoology",
    "page_key": "teacher/written/ntrca-college/zoology",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "zoology",
    "title": "NTRCA(College) Written — Zoology",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Zoology",
        "url": "/govt-job/teacher/written/ntrca-college/zoology"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/zoology",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/zoology",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/soil-science": {
    "route": "/govt-job/teacher/written/ntrca-college/soil-science",
    "page_key": "teacher/written/ntrca-college/soil-science",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "soil-science",
    "title": "NTRCA(College) Written — Soil Science",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Soil Science",
        "url": "/govt-job/teacher/written/ntrca-college/soil-science"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/soil-science",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/soil-science",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/biochemistry": {
    "route": "/govt-job/teacher/written/ntrca-college/biochemistry",
    "page_key": "teacher/written/ntrca-college/biochemistry",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "biochemistry",
    "title": "NTRCA(College) Written — Biochemistry",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Biochemistry",
        "url": "/govt-job/teacher/written/ntrca-college/biochemistry"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/biochemistry",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/biochemistry",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/environmental-science": {
    "route": "/govt-job/teacher/written/ntrca-college/environmental-science",
    "page_key": "teacher/written/ntrca-college/environmental-science",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "environmental-science",
    "title": "NTRCA(College) Written — Environmental Science",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Environmental Science",
        "url": "/govt-job/teacher/written/ntrca-college/environmental-science"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/environmental-science",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/environmental-science",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/ict": {
    "route": "/govt-job/teacher/written/ntrca-college/ict",
    "page_key": "teacher/written/ntrca-college/ict",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "ict",
    "title": "NTRCA(College) Written — ICT",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "ICT",
        "url": "/govt-job/teacher/written/ntrca-college/ict"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/ict",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/ict",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/agriculture": {
    "route": "/govt-job/teacher/written/ntrca-college/agriculture",
    "page_key": "teacher/written/ntrca-college/agriculture",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "agriculture",
    "title": "NTRCA(College) Written — Agriculture",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Agriculture",
        "url": "/govt-job/teacher/written/ntrca-college/agriculture"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/agriculture",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/agriculture",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/accounting": {
    "route": "/govt-job/teacher/written/ntrca-college/accounting",
    "page_key": "teacher/written/ntrca-college/accounting",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "accounting",
    "title": "NTRCA(College) Written — Accounting",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Accounting",
        "url": "/govt-job/teacher/written/ntrca-college/accounting"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/accounting",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/accounting",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/finance": {
    "route": "/govt-job/teacher/written/ntrca-college/finance",
    "page_key": "teacher/written/ntrca-college/finance",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "finance",
    "title": "NTRCA(College) Written — Finance",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Finance",
        "url": "/govt-job/teacher/written/ntrca-college/finance"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/finance",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/finance",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/banking": {
    "route": "/govt-job/teacher/written/ntrca-college/banking",
    "page_key": "teacher/written/ntrca-college/banking",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "banking",
    "title": "NTRCA(College) Written — Banking",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Banking",
        "url": "/govt-job/teacher/written/ntrca-college/banking"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/banking",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/banking",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/marketing": {
    "route": "/govt-job/teacher/written/ntrca-college/marketing",
    "page_key": "teacher/written/ntrca-college/marketing",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "marketing",
    "title": "NTRCA(College) Written — Marketing",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Marketing",
        "url": "/govt-job/teacher/written/ntrca-college/marketing"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/marketing",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/marketing",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/management": {
    "route": "/govt-job/teacher/written/ntrca-college/management",
    "page_key": "teacher/written/ntrca-college/management",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "management",
    "title": "NTRCA(College) Written — Management",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Management",
        "url": "/govt-job/teacher/written/ntrca-college/management"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/management",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/management",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/secretarial-science": {
    "route": "/govt-job/teacher/written/ntrca-college/secretarial-science",
    "page_key": "teacher/written/ntrca-college/secretarial-science",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "secretarial-science",
    "title": "NTRCA(College) Written — Secretarial Science",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Secretarial Science",
        "url": "/govt-job/teacher/written/ntrca-college/secretarial-science"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/secretarial-science",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/secretarial-science",
    "accent": "#7c3aed"
  },
  "/govt-job/teacher/written/ntrca-college/entrepreneurship-development": {
    "route": "/govt-job/teacher/written/ntrca-college/entrepreneurship-development",
    "page_key": "teacher/written/ntrca-college/entrepreneurship-development",
    "category_slug": "teacher",
    "sub_category": "written/ntrca-college",
    "subject": "entrepreneurship-development",
    "title": "NTRCA(College) Written — Entrepreneurship Development",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Teacher",
        "url": "/govt-job/teacher"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "NTRCA(College)",
        "url": ""
      },
      {
        "label": "Entrepreneurship Development",
        "url": "/govt-job/teacher/written/ntrca-college/entrepreneurship-development"
      }
    ],
    "banner_key": "govt-job/teacher/written/ntrca-college/entrepreneurship-development",
    "banner_url": "/api/govt-job-banner/teacher/written/ntrca-college/entrepreneurship-development",
    "accent": "#7c3aed"
  },
  "/govt-job/judge/preliminary": {
    "route": "/govt-job/judge/preliminary",
    "page_key": "judge/preliminary",
    "category_slug": "judge",
    "sub_category": "preliminary",
    "subject": "all",
    "title": "Judge (BJS) — Preliminary",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Preliminary",
        "url": "/govt-job/judge/preliminary"
      }
    ],
    "banner_key": "govt-job/judge/preliminary",
    "banner_url": "/api/govt-job-banner/judge/preliminary",
    "accent": "#334155"
  },
  "/govt-job/judge/written/bangla": {
    "route": "/govt-job/judge/written/bangla",
    "page_key": "judge/written/bangla",
    "category_slug": "judge",
    "sub_category": "written",
    "subject": "bangla",
    "title": "Judge Written — Bangla",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Bangla",
        "url": "/govt-job/judge/written/bangla"
      }
    ],
    "banner_key": "govt-job/judge/written/bangla",
    "banner_url": "/api/govt-job-banner/judge/written/bangla",
    "accent": "#334155"
  },
  "/govt-job/judge/written/english": {
    "route": "/govt-job/judge/written/english",
    "page_key": "judge/written/english",
    "category_slug": "judge",
    "sub_category": "written",
    "subject": "english",
    "title": "Judge Written — English",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "English",
        "url": "/govt-job/judge/written/english"
      }
    ],
    "banner_key": "govt-job/judge/written/english",
    "banner_url": "/api/govt-job-banner/judge/written/english",
    "accent": "#334155"
  },
  "/govt-job/judge/written/bangladesh-and-international-affairs": {
    "route": "/govt-job/judge/written/bangladesh-and-international-affairs",
    "page_key": "judge/written/bangladesh-and-international-affairs",
    "category_slug": "judge",
    "sub_category": "written",
    "subject": "bangladesh-and-international-affairs",
    "title": "Judge Written — Bangladesh & International Affairs",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Bangladesh & International Affairs",
        "url": "/govt-job/judge/written/bangladesh-and-international-affairs"
      }
    ],
    "banner_key": "govt-job/judge/written/bangladesh-and-international-affairs",
    "banner_url": "/api/govt-job-banner/judge/written/bangladesh-and-international-affairs",
    "accent": "#334155"
  },
  "/govt-job/judge/written/math-and-science": {
    "route": "/govt-job/judge/written/math-and-science",
    "page_key": "judge/written/math-and-science",
    "category_slug": "judge",
    "sub_category": "written",
    "subject": "math-and-science",
    "title": "Judge Written — Math & Science",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Math & Science",
        "url": "/govt-job/judge/written/math-and-science"
      }
    ],
    "banner_key": "govt-job/judge/written/math-and-science",
    "banner_url": "/api/govt-job-banner/judge/written/math-and-science",
    "accent": "#334155"
  },
  "/govt-job/judge/written/constitutional-law": {
    "route": "/govt-job/judge/written/constitutional-law",
    "page_key": "judge/written/constitutional-law",
    "category_slug": "judge",
    "sub_category": "written",
    "subject": "constitutional-law",
    "title": "Judge Written — Constitutional Law",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Constitutional Law",
        "url": "/govt-job/judge/written/constitutional-law"
      }
    ],
    "banner_key": "govt-job/judge/written/constitutional-law",
    "banner_url": "/api/govt-job-banner/judge/written/constitutional-law",
    "accent": "#334155"
  },
  "/govt-job/judge/written/civil-law-1": {
    "route": "/govt-job/judge/written/civil-law-1",
    "page_key": "judge/written/civil-law-1",
    "category_slug": "judge",
    "sub_category": "written",
    "subject": "civil-law-1",
    "title": "Judge Written — Civil Law 1",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Civil Law 1",
        "url": "/govt-job/judge/written/civil-law-1"
      }
    ],
    "banner_key": "govt-job/judge/written/civil-law-1",
    "banner_url": "/api/govt-job-banner/judge/written/civil-law-1",
    "accent": "#334155"
  },
  "/govt-job/judge/written/civil-law-2": {
    "route": "/govt-job/judge/written/civil-law-2",
    "page_key": "judge/written/civil-law-2",
    "category_slug": "judge",
    "sub_category": "written",
    "subject": "civil-law-2",
    "title": "Judge Written — Civil Law 2",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Civil Law 2",
        "url": "/govt-job/judge/written/civil-law-2"
      }
    ],
    "banner_key": "govt-job/judge/written/civil-law-2",
    "banner_url": "/api/govt-job-banner/judge/written/civil-law-2",
    "accent": "#334155"
  },
  "/govt-job/judge/written/criminal-law-1": {
    "route": "/govt-job/judge/written/criminal-law-1",
    "page_key": "judge/written/criminal-law-1",
    "category_slug": "judge",
    "sub_category": "written",
    "subject": "criminal-law-1",
    "title": "Judge Written — Criminal Law 1",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Criminal Law 1",
        "url": "/govt-job/judge/written/criminal-law-1"
      }
    ],
    "banner_key": "govt-job/judge/written/criminal-law-1",
    "banner_url": "/api/govt-job-banner/judge/written/criminal-law-1",
    "accent": "#334155"
  },
  "/govt-job/judge/written/criminal-law-2": {
    "route": "/govt-job/judge/written/criminal-law-2",
    "page_key": "judge/written/criminal-law-2",
    "category_slug": "judge",
    "sub_category": "written",
    "subject": "criminal-law-2",
    "title": "Judge Written — Criminal Law 2",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Criminal Law 2",
        "url": "/govt-job/judge/written/criminal-law-2"
      }
    ],
    "banner_key": "govt-job/judge/written/criminal-law-2",
    "banner_url": "/api/govt-job-banner/judge/written/criminal-law-2",
    "accent": "#334155"
  },
  "/govt-job/judge/written/specialized-law": {
    "route": "/govt-job/judge/written/specialized-law",
    "page_key": "judge/written/specialized-law",
    "category_slug": "judge",
    "sub_category": "written",
    "subject": "specialized-law",
    "title": "Judge Written — Specialized Law",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/judge"
      },
      {
        "label": "Judge",
        "url": "/govt-job/judge"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Specialized Law",
        "url": "/govt-job/judge/written/specialized-law"
      }
    ],
    "banner_key": "govt-job/judge/written/specialized-law",
    "banner_url": "/api/govt-job-banner/judge/written/specialized-law",
    "accent": "#334155"
  },
  "/govt-job/engineer/preliminary/civil-engineer/assistant-engineer": {
    "route": "/govt-job/engineer/preliminary/civil-engineer/assistant-engineer",
    "page_key": "engineer/preliminary/civil-engineer/assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "preliminary/civil-engineer",
    "subject": "assistant-engineer",
    "title": "Engineer (Preliminary) — Civil Engineer — Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Civil Engineer",
        "url": ""
      },
      {
        "label": "Assistant Engineer",
        "url": "/govt-job/engineer/preliminary/civil-engineer/assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/preliminary/civil-engineer/assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/preliminary/civil-engineer/assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/preliminary/civil-engineer/sub-assistant-engineer": {
    "route": "/govt-job/engineer/preliminary/civil-engineer/sub-assistant-engineer",
    "page_key": "engineer/preliminary/civil-engineer/sub-assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "preliminary/civil-engineer",
    "subject": "sub-assistant-engineer",
    "title": "Engineer (Preliminary) — Civil Engineer — Sub-Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Civil Engineer",
        "url": ""
      },
      {
        "label": "Sub-Assistant Engineer",
        "url": "/govt-job/engineer/preliminary/civil-engineer/sub-assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/preliminary/civil-engineer/sub-assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/preliminary/civil-engineer/sub-assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/preliminary/eee/assistant-engineer": {
    "route": "/govt-job/engineer/preliminary/eee/assistant-engineer",
    "page_key": "engineer/preliminary/eee/assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "preliminary/eee",
    "subject": "assistant-engineer",
    "title": "Engineer (Preliminary) — EEE — Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "EEE",
        "url": ""
      },
      {
        "label": "Assistant Engineer",
        "url": "/govt-job/engineer/preliminary/eee/assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/preliminary/eee/assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/preliminary/eee/assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/preliminary/eee/sub-assistant-engineer": {
    "route": "/govt-job/engineer/preliminary/eee/sub-assistant-engineer",
    "page_key": "engineer/preliminary/eee/sub-assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "preliminary/eee",
    "subject": "sub-assistant-engineer",
    "title": "Engineer (Preliminary) — EEE — Sub-Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "EEE",
        "url": ""
      },
      {
        "label": "Sub-Assistant Engineer",
        "url": "/govt-job/engineer/preliminary/eee/sub-assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/preliminary/eee/sub-assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/preliminary/eee/sub-assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/preliminary/mechanical-engineer/assistant-engineer": {
    "route": "/govt-job/engineer/preliminary/mechanical-engineer/assistant-engineer",
    "page_key": "engineer/preliminary/mechanical-engineer/assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "preliminary/mechanical-engineer",
    "subject": "assistant-engineer",
    "title": "Engineer (Preliminary) — Mechanical Engineer — Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Mechanical Engineer",
        "url": ""
      },
      {
        "label": "Assistant Engineer",
        "url": "/govt-job/engineer/preliminary/mechanical-engineer/assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/preliminary/mechanical-engineer/assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/preliminary/mechanical-engineer/assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/preliminary/mechanical-engineer/sub-assistant-engineer": {
    "route": "/govt-job/engineer/preliminary/mechanical-engineer/sub-assistant-engineer",
    "page_key": "engineer/preliminary/mechanical-engineer/sub-assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "preliminary/mechanical-engineer",
    "subject": "sub-assistant-engineer",
    "title": "Engineer (Preliminary) — Mechanical Engineer — Sub-Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Mechanical Engineer",
        "url": ""
      },
      {
        "label": "Sub-Assistant Engineer",
        "url": "/govt-job/engineer/preliminary/mechanical-engineer/sub-assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/preliminary/mechanical-engineer/sub-assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/preliminary/mechanical-engineer/sub-assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/preliminary/cse/assistant-engineer": {
    "route": "/govt-job/engineer/preliminary/cse/assistant-engineer",
    "page_key": "engineer/preliminary/cse/assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "preliminary/cse",
    "subject": "assistant-engineer",
    "title": "Engineer (Preliminary) — CSE — Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "CSE",
        "url": ""
      },
      {
        "label": "Assistant Engineer",
        "url": "/govt-job/engineer/preliminary/cse/assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/preliminary/cse/assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/preliminary/cse/assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/preliminary/cse/sub-assistant-engineer": {
    "route": "/govt-job/engineer/preliminary/cse/sub-assistant-engineer",
    "page_key": "engineer/preliminary/cse/sub-assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "preliminary/cse",
    "subject": "sub-assistant-engineer",
    "title": "Engineer (Preliminary) — CSE — Sub-Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "CSE",
        "url": ""
      },
      {
        "label": "Sub-Assistant Engineer",
        "url": "/govt-job/engineer/preliminary/cse/sub-assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/preliminary/cse/sub-assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/preliminary/cse/sub-assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/written/civil-engineer/assistant-engineer": {
    "route": "/govt-job/engineer/written/civil-engineer/assistant-engineer",
    "page_key": "engineer/written/civil-engineer/assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "written/civil-engineer",
    "subject": "assistant-engineer",
    "title": "Engineer (Written) — Civil Engineer — Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Civil Engineer",
        "url": ""
      },
      {
        "label": "Assistant Engineer",
        "url": "/govt-job/engineer/written/civil-engineer/assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/written/civil-engineer/assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/written/civil-engineer/assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/written/civil-engineer/sub-assistant-engineer": {
    "route": "/govt-job/engineer/written/civil-engineer/sub-assistant-engineer",
    "page_key": "engineer/written/civil-engineer/sub-assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "written/civil-engineer",
    "subject": "sub-assistant-engineer",
    "title": "Engineer (Written) — Civil Engineer — Sub-Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Civil Engineer",
        "url": ""
      },
      {
        "label": "Sub-Assistant Engineer",
        "url": "/govt-job/engineer/written/civil-engineer/sub-assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/written/civil-engineer/sub-assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/written/civil-engineer/sub-assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/written/eee/assistant-engineer": {
    "route": "/govt-job/engineer/written/eee/assistant-engineer",
    "page_key": "engineer/written/eee/assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "written/eee",
    "subject": "assistant-engineer",
    "title": "Engineer (Written) — EEE — Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "EEE",
        "url": ""
      },
      {
        "label": "Assistant Engineer",
        "url": "/govt-job/engineer/written/eee/assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/written/eee/assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/written/eee/assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/written/eee/sub-assistant-engineer": {
    "route": "/govt-job/engineer/written/eee/sub-assistant-engineer",
    "page_key": "engineer/written/eee/sub-assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "written/eee",
    "subject": "sub-assistant-engineer",
    "title": "Engineer (Written) — EEE — Sub-Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "EEE",
        "url": ""
      },
      {
        "label": "Sub-Assistant Engineer",
        "url": "/govt-job/engineer/written/eee/sub-assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/written/eee/sub-assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/written/eee/sub-assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/written/mechanical-engineer/assistant-engineer": {
    "route": "/govt-job/engineer/written/mechanical-engineer/assistant-engineer",
    "page_key": "engineer/written/mechanical-engineer/assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "written/mechanical-engineer",
    "subject": "assistant-engineer",
    "title": "Engineer (Written) — Mechanical Engineer — Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Mechanical Engineer",
        "url": ""
      },
      {
        "label": "Assistant Engineer",
        "url": "/govt-job/engineer/written/mechanical-engineer/assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/written/mechanical-engineer/assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/written/mechanical-engineer/assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/written/mechanical-engineer/sub-assistant-engineer": {
    "route": "/govt-job/engineer/written/mechanical-engineer/sub-assistant-engineer",
    "page_key": "engineer/written/mechanical-engineer/sub-assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "written/mechanical-engineer",
    "subject": "sub-assistant-engineer",
    "title": "Engineer (Written) — Mechanical Engineer — Sub-Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Mechanical Engineer",
        "url": ""
      },
      {
        "label": "Sub-Assistant Engineer",
        "url": "/govt-job/engineer/written/mechanical-engineer/sub-assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/written/mechanical-engineer/sub-assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/written/mechanical-engineer/sub-assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/written/cse/assistant-engineer": {
    "route": "/govt-job/engineer/written/cse/assistant-engineer",
    "page_key": "engineer/written/cse/assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "written/cse",
    "subject": "assistant-engineer",
    "title": "Engineer (Written) — CSE — Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "CSE",
        "url": ""
      },
      {
        "label": "Assistant Engineer",
        "url": "/govt-job/engineer/written/cse/assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/written/cse/assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/written/cse/assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/engineer/written/cse/sub-assistant-engineer": {
    "route": "/govt-job/engineer/written/cse/sub-assistant-engineer",
    "page_key": "engineer/written/cse/sub-assistant-engineer",
    "category_slug": "engineer",
    "sub_category": "written/cse",
    "subject": "sub-assistant-engineer",
    "title": "Engineer (Written) — CSE — Sub-Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Engineer",
        "url": "/govt-job/engineer"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "CSE",
        "url": ""
      },
      {
        "label": "Sub-Assistant Engineer",
        "url": "/govt-job/engineer/written/cse/sub-assistant-engineer"
      }
    ],
    "banner_key": "govt-job/engineer/written/cse/sub-assistant-engineer",
    "banner_url": "/api/govt-job-banner/engineer/written/cse/sub-assistant-engineer",
    "accent": "#b45309"
  },
  "/govt-job/bpsc/preliminary/sub-registrar": {
    "route": "/govt-job/bpsc/preliminary/sub-registrar",
    "page_key": "bpsc/preliminary/sub-registrar",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "sub-registrar",
    "title": "BPSC (Preliminary) — Sub Registrar",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Sub Registrar",
        "url": "/govt-job/bpsc/preliminary/sub-registrar"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/sub-registrar",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/sub-registrar",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/drug-superintendent": {
    "route": "/govt-job/bpsc/preliminary/drug-superintendent",
    "page_key": "bpsc/preliminary/drug-superintendent",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "drug-superintendent",
    "title": "BPSC (Preliminary) — Drug Superintendent",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Drug Superintendent",
        "url": "/govt-job/bpsc/preliminary/drug-superintendent"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/drug-superintendent",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/drug-superintendent",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/research-officer": {
    "route": "/govt-job/bpsc/preliminary/research-officer",
    "page_key": "bpsc/preliminary/research-officer",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "research-officer",
    "title": "BPSC (Preliminary) — Research Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Research Officer",
        "url": "/govt-job/bpsc/preliminary/research-officer"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/research-officer",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/research-officer",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/upazilla-election-officer": {
    "route": "/govt-job/bpsc/preliminary/upazilla-election-officer",
    "page_key": "bpsc/preliminary/upazilla-election-officer",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "upazilla-election-officer",
    "title": "BPSC (Preliminary) — Upazilla Election Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Upazilla Election Officer",
        "url": "/govt-job/bpsc/preliminary/upazilla-election-officer"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/upazilla-election-officer",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/upazilla-election-officer",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/senior-stuff-nurse": {
    "route": "/govt-job/bpsc/preliminary/senior-stuff-nurse",
    "page_key": "bpsc/preliminary/senior-stuff-nurse",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "senior-stuff-nurse",
    "title": "BPSC (Preliminary) — Senior Stuff Nurse",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Senior Stuff Nurse",
        "url": "/govt-job/bpsc/preliminary/senior-stuff-nurse"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/senior-stuff-nurse",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/senior-stuff-nurse",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/food-inspector": {
    "route": "/govt-job/bpsc/preliminary/food-inspector",
    "page_key": "bpsc/preliminary/food-inspector",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "food-inspector",
    "title": "BPSC (Preliminary) — Food Inspector",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Food Inspector",
        "url": "/govt-job/bpsc/preliminary/food-inspector"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/food-inspector",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/food-inspector",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/administrative-officer": {
    "route": "/govt-job/bpsc/preliminary/administrative-officer",
    "page_key": "bpsc/preliminary/administrative-officer",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "administrative-officer",
    "title": "BPSC (Preliminary) — Administrative Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Administrative Officer",
        "url": "/govt-job/bpsc/preliminary/administrative-officer"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/administrative-officer",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/administrative-officer",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/personal-officer": {
    "route": "/govt-job/bpsc/preliminary/personal-officer",
    "page_key": "bpsc/preliminary/personal-officer",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "personal-officer",
    "title": "BPSC (Preliminary) — Personal Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Personal Officer",
        "url": "/govt-job/bpsc/preliminary/personal-officer"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/personal-officer",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/personal-officer",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/auditor": {
    "route": "/govt-job/bpsc/preliminary/auditor",
    "page_key": "bpsc/preliminary/auditor",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "auditor",
    "title": "BPSC (Preliminary) — Auditor",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Auditor",
        "url": "/govt-job/bpsc/preliminary/auditor"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/auditor",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/auditor",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/junior-instructor-polytechnic": {
    "route": "/govt-job/bpsc/preliminary/junior-instructor-polytechnic",
    "page_key": "bpsc/preliminary/junior-instructor-polytechnic",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "junior-instructor-polytechnic",
    "title": "BPSC (Preliminary) — Junior Instructor(Polytechnic)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Junior Instructor(Polytechnic)",
        "url": "/govt-job/bpsc/preliminary/junior-instructor-polytechnic"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/junior-instructor-polytechnic",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/junior-instructor-polytechnic",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/data-entry": {
    "route": "/govt-job/bpsc/preliminary/data-entry",
    "page_key": "bpsc/preliminary/data-entry",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "data-entry",
    "title": "BPSC (Preliminary) — Data Entry",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Data Entry",
        "url": "/govt-job/bpsc/preliminary/data-entry"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/data-entry",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/data-entry",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/computer-operator": {
    "route": "/govt-job/bpsc/preliminary/computer-operator",
    "page_key": "bpsc/preliminary/computer-operator",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "computer-operator",
    "title": "BPSC (Preliminary) — Computer Operator",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Computer Operator",
        "url": "/govt-job/bpsc/preliminary/computer-operator"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/computer-operator",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/computer-operator",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/preliminary/stenographer": {
    "route": "/govt-job/bpsc/preliminary/stenographer",
    "page_key": "bpsc/preliminary/stenographer",
    "category_slug": "bpsc",
    "sub_category": "preliminary",
    "subject": "stenographer",
    "title": "BPSC (Preliminary) — Stenographer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Preliminary",
        "url": ""
      },
      {
        "label": "Stenographer",
        "url": "/govt-job/bpsc/preliminary/stenographer"
      }
    ],
    "banner_key": "govt-job/bpsc/preliminary/stenographer",
    "banner_url": "/api/govt-job-banner/bpsc/preliminary/stenographer",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/sub-registrar": {
    "route": "/govt-job/bpsc/written/sub-registrar",
    "page_key": "bpsc/written/sub-registrar",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "sub-registrar",
    "title": "BPSC (Written) — Sub Registrar",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Sub Registrar",
        "url": "/govt-job/bpsc/written/sub-registrar"
      }
    ],
    "banner_key": "govt-job/bpsc/written/sub-registrar",
    "banner_url": "/api/govt-job-banner/bpsc/written/sub-registrar",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/drug-superintendent": {
    "route": "/govt-job/bpsc/written/drug-superintendent",
    "page_key": "bpsc/written/drug-superintendent",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "drug-superintendent",
    "title": "BPSC (Written) — Drug Superintendent",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Drug Superintendent",
        "url": "/govt-job/bpsc/written/drug-superintendent"
      }
    ],
    "banner_key": "govt-job/bpsc/written/drug-superintendent",
    "banner_url": "/api/govt-job-banner/bpsc/written/drug-superintendent",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/research-officer": {
    "route": "/govt-job/bpsc/written/research-officer",
    "page_key": "bpsc/written/research-officer",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "research-officer",
    "title": "BPSC (Written) — Research Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Research Officer",
        "url": "/govt-job/bpsc/written/research-officer"
      }
    ],
    "banner_key": "govt-job/bpsc/written/research-officer",
    "banner_url": "/api/govt-job-banner/bpsc/written/research-officer",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/upazilla-election-officer": {
    "route": "/govt-job/bpsc/written/upazilla-election-officer",
    "page_key": "bpsc/written/upazilla-election-officer",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "upazilla-election-officer",
    "title": "BPSC (Written) — Upazilla Election Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Upazilla Election Officer",
        "url": "/govt-job/bpsc/written/upazilla-election-officer"
      }
    ],
    "banner_key": "govt-job/bpsc/written/upazilla-election-officer",
    "banner_url": "/api/govt-job-banner/bpsc/written/upazilla-election-officer",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/senior-stuff-nurse": {
    "route": "/govt-job/bpsc/written/senior-stuff-nurse",
    "page_key": "bpsc/written/senior-stuff-nurse",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "senior-stuff-nurse",
    "title": "BPSC (Written) — Senior Stuff Nurse",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Senior Stuff Nurse",
        "url": "/govt-job/bpsc/written/senior-stuff-nurse"
      }
    ],
    "banner_key": "govt-job/bpsc/written/senior-stuff-nurse",
    "banner_url": "/api/govt-job-banner/bpsc/written/senior-stuff-nurse",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/food-inspector": {
    "route": "/govt-job/bpsc/written/food-inspector",
    "page_key": "bpsc/written/food-inspector",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "food-inspector",
    "title": "BPSC (Written) — Food Inspector",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Food Inspector",
        "url": "/govt-job/bpsc/written/food-inspector"
      }
    ],
    "banner_key": "govt-job/bpsc/written/food-inspector",
    "banner_url": "/api/govt-job-banner/bpsc/written/food-inspector",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/administrative-officer": {
    "route": "/govt-job/bpsc/written/administrative-officer",
    "page_key": "bpsc/written/administrative-officer",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "administrative-officer",
    "title": "BPSC (Written) — Administrative Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Administrative Officer",
        "url": "/govt-job/bpsc/written/administrative-officer"
      }
    ],
    "banner_key": "govt-job/bpsc/written/administrative-officer",
    "banner_url": "/api/govt-job-banner/bpsc/written/administrative-officer",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/personal-officer": {
    "route": "/govt-job/bpsc/written/personal-officer",
    "page_key": "bpsc/written/personal-officer",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "personal-officer",
    "title": "BPSC (Written) — Personal Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Personal Officer",
        "url": "/govt-job/bpsc/written/personal-officer"
      }
    ],
    "banner_key": "govt-job/bpsc/written/personal-officer",
    "banner_url": "/api/govt-job-banner/bpsc/written/personal-officer",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/auditor": {
    "route": "/govt-job/bpsc/written/auditor",
    "page_key": "bpsc/written/auditor",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "auditor",
    "title": "BPSC (Written) — Auditor",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Auditor",
        "url": "/govt-job/bpsc/written/auditor"
      }
    ],
    "banner_key": "govt-job/bpsc/written/auditor",
    "banner_url": "/api/govt-job-banner/bpsc/written/auditor",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/junior-instructor-polytechnic": {
    "route": "/govt-job/bpsc/written/junior-instructor-polytechnic",
    "page_key": "bpsc/written/junior-instructor-polytechnic",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "junior-instructor-polytechnic",
    "title": "BPSC (Written) — Junior Instructor(Polytechnic)",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Junior Instructor(Polytechnic)",
        "url": "/govt-job/bpsc/written/junior-instructor-polytechnic"
      }
    ],
    "banner_key": "govt-job/bpsc/written/junior-instructor-polytechnic",
    "banner_url": "/api/govt-job-banner/bpsc/written/junior-instructor-polytechnic",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/data-entry": {
    "route": "/govt-job/bpsc/written/data-entry",
    "page_key": "bpsc/written/data-entry",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "data-entry",
    "title": "BPSC (Written) — Data Entry",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Data Entry",
        "url": "/govt-job/bpsc/written/data-entry"
      }
    ],
    "banner_key": "govt-job/bpsc/written/data-entry",
    "banner_url": "/api/govt-job-banner/bpsc/written/data-entry",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/computer-operator": {
    "route": "/govt-job/bpsc/written/computer-operator",
    "page_key": "bpsc/written/computer-operator",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "computer-operator",
    "title": "BPSC (Written) — Computer Operator",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Computer Operator",
        "url": "/govt-job/bpsc/written/computer-operator"
      }
    ],
    "banner_key": "govt-job/bpsc/written/computer-operator",
    "banner_url": "/api/govt-job-banner/bpsc/written/computer-operator",
    "accent": "#0f766e"
  },
  "/govt-job/bpsc/written/stenographer": {
    "route": "/govt-job/bpsc/written/stenographer",
    "page_key": "bpsc/written/stenographer",
    "category_slug": "bpsc",
    "sub_category": "written",
    "subject": "stenographer",
    "title": "BPSC (Written) — Stenographer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "BPSC",
        "url": "/govt-job/bpsc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Stenographer",
        "url": "/govt-job/bpsc/written/stenographer"
      }
    ],
    "banner_key": "govt-job/bpsc/written/stenographer",
    "banner_url": "/api/govt-job-banner/bpsc/written/stenographer",
    "accent": "#0f766e"
  },
  "/govt-job/police-and-nsi/police/sub-inspector": {
    "route": "/govt-job/police-and-nsi/police/sub-inspector",
    "page_key": "police-and-nsi/police/sub-inspector",
    "category_slug": "police-nsi",
    "sub_category": "police",
    "subject": "sub-inspector",
    "title": "Police — Sub Inspector",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police",
        "url": "/govt-job/police-nsi/police"
      },
      {
        "label": "Sub Inspector",
        "url": "/govt-job/police-and-nsi/police/sub-inspector"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/police/sub-inspector",
    "banner_url": "/api/govt-job-banner/police-and-nsi/police/sub-inspector",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/police/constable": {
    "route": "/govt-job/police-and-nsi/police/constable",
    "page_key": "police-and-nsi/police/constable",
    "category_slug": "police-nsi",
    "sub_category": "police",
    "subject": "constable",
    "title": "Police — Constable",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police",
        "url": "/govt-job/police-nsi/police"
      },
      {
        "label": "Constable",
        "url": "/govt-job/police-and-nsi/police/constable"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/police/constable",
    "banner_url": "/api/govt-job-banner/police-and-nsi/police/constable",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/preliminary/assistant-director": {
    "route": "/govt-job/police-and-nsi/nsi/preliminary/assistant-director",
    "page_key": "police-and-nsi/nsi/preliminary/assistant-director",
    "category_slug": "police-nsi",
    "sub_category": "nsi/preliminary",
    "subject": "assistant-director",
    "title": "NSI (Priliminary) — Assistant Director",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Assistant Director",
        "url": "/govt-job/police-and-nsi/nsi/preliminary/assistant-director"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/preliminary/assistant-director",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/preliminary/assistant-director",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/preliminary/assistant-programmer": {
    "route": "/govt-job/police-and-nsi/nsi/preliminary/assistant-programmer",
    "page_key": "police-and-nsi/nsi/preliminary/assistant-programmer",
    "category_slug": "police-nsi",
    "sub_category": "nsi/preliminary",
    "subject": "assistant-programmer",
    "title": "NSI (Priliminary) — Assistant Programmer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Assistant Programmer",
        "url": "/govt-job/police-and-nsi/nsi/preliminary/assistant-programmer"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/preliminary/assistant-programmer",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/preliminary/assistant-programmer",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/preliminary/research-officer": {
    "route": "/govt-job/police-and-nsi/nsi/preliminary/research-officer",
    "page_key": "police-and-nsi/nsi/preliminary/research-officer",
    "category_slug": "police-nsi",
    "sub_category": "nsi/preliminary",
    "subject": "research-officer",
    "title": "NSI (Priliminary) — Research Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Research Officer",
        "url": "/govt-job/police-and-nsi/nsi/preliminary/research-officer"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/preliminary/research-officer",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/preliminary/research-officer",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/preliminary/field-officer": {
    "route": "/govt-job/police-and-nsi/nsi/preliminary/field-officer",
    "page_key": "police-and-nsi/nsi/preliminary/field-officer",
    "category_slug": "police-nsi",
    "sub_category": "nsi/preliminary",
    "subject": "field-officer",
    "title": "NSI (Priliminary) — Field Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Field Officer",
        "url": "/govt-job/police-and-nsi/nsi/preliminary/field-officer"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/preliminary/field-officer",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/preliminary/field-officer",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/preliminary/junior-field-officer": {
    "route": "/govt-job/police-and-nsi/nsi/preliminary/junior-field-officer",
    "page_key": "police-and-nsi/nsi/preliminary/junior-field-officer",
    "category_slug": "police-nsi",
    "sub_category": "nsi/preliminary",
    "subject": "junior-field-officer",
    "title": "NSI (Priliminary) — Junior Field Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Junior Field Officer",
        "url": "/govt-job/police-and-nsi/nsi/preliminary/junior-field-officer"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/preliminary/junior-field-officer",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/preliminary/junior-field-officer",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/preliminary/constable": {
    "route": "/govt-job/police-and-nsi/nsi/preliminary/constable",
    "page_key": "police-and-nsi/nsi/preliminary/constable",
    "category_slug": "police-nsi",
    "sub_category": "nsi/preliminary",
    "subject": "constable",
    "title": "NSI (Priliminary) — Constable",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Constable",
        "url": "/govt-job/police-and-nsi/nsi/preliminary/constable"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/preliminary/constable",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/preliminary/constable",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/written/assistant-director": {
    "route": "/govt-job/police-and-nsi/nsi/written/assistant-director",
    "page_key": "police-and-nsi/nsi/written/assistant-director",
    "category_slug": "police-nsi",
    "sub_category": "nsi/written",
    "subject": "assistant-director",
    "title": "NSI (Written) — Assistant Director",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Assistant Director",
        "url": "/govt-job/police-and-nsi/nsi/written/assistant-director"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/written/assistant-director",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/written/assistant-director",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/written/assistant-programmer": {
    "route": "/govt-job/police-and-nsi/nsi/written/assistant-programmer",
    "page_key": "police-and-nsi/nsi/written/assistant-programmer",
    "category_slug": "police-nsi",
    "sub_category": "nsi/written",
    "subject": "assistant-programmer",
    "title": "NSI (Written) — Assistant Programmer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Assistant Programmer",
        "url": "/govt-job/police-and-nsi/nsi/written/assistant-programmer"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/written/assistant-programmer",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/written/assistant-programmer",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/written/research-officer": {
    "route": "/govt-job/police-and-nsi/nsi/written/research-officer",
    "page_key": "police-and-nsi/nsi/written/research-officer",
    "category_slug": "police-nsi",
    "sub_category": "nsi/written",
    "subject": "research-officer",
    "title": "NSI (Written) — Research Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Research Officer",
        "url": "/govt-job/police-and-nsi/nsi/written/research-officer"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/written/research-officer",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/written/research-officer",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/written/field-officer": {
    "route": "/govt-job/police-and-nsi/nsi/written/field-officer",
    "page_key": "police-and-nsi/nsi/written/field-officer",
    "category_slug": "police-nsi",
    "sub_category": "nsi/written",
    "subject": "field-officer",
    "title": "NSI (Written) — Field Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Field Officer",
        "url": "/govt-job/police-and-nsi/nsi/written/field-officer"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/written/field-officer",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/written/field-officer",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/written/junior-field-officer": {
    "route": "/govt-job/police-and-nsi/nsi/written/junior-field-officer",
    "page_key": "police-and-nsi/nsi/written/junior-field-officer",
    "category_slug": "police-nsi",
    "sub_category": "nsi/written",
    "subject": "junior-field-officer",
    "title": "NSI (Written) — Junior Field Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Junior Field Officer",
        "url": "/govt-job/police-and-nsi/nsi/written/junior-field-officer"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/written/junior-field-officer",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/written/junior-field-officer",
    "accent": "#1e3a8a"
  },
  "/govt-job/police-and-nsi/nsi/written/constable": {
    "route": "/govt-job/police-and-nsi/nsi/written/constable",
    "page_key": "police-and-nsi/nsi/written/constable",
    "category_slug": "police-nsi",
    "sub_category": "nsi/written",
    "subject": "constable",
    "title": "NSI (Written) — Constable",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "Police & NSI",
        "url": "/govt-job/police-and-nsi"
      },
      {
        "label": "NSI",
        "url": ""
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Constable",
        "url": "/govt-job/police-and-nsi/nsi/written/constable"
      }
    ],
    "banner_key": "govt-job/police-and-nsi/nsi/written/constable",
    "banner_url": "/api/govt-job-banner/police-and-nsi/nsi/written/constable",
    "accent": "#1e3a8a"
  },
  "/govt-job/nbr/preliminary/assistant-revenue-officer": {
    "route": "/govt-job/nbr/preliminary/assistant-revenue-officer",
    "page_key": "nbr/preliminary/assistant-revenue-officer",
    "category_slug": "nbr",
    "sub_category": "preliminary",
    "subject": "assistant-revenue-officer",
    "title": "NBR (Priliminary) — Assistant Revenue Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/nbr"
      },
      {
        "label": "NBR",
        "url": "/govt-job/nbr"
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Assistant Revenue Officer",
        "url": "/govt-job/nbr/preliminary/assistant-revenue-officer"
      }
    ],
    "banner_key": "govt-job/nbr/preliminary/assistant-revenue-officer",
    "banner_url": "/api/govt-job-banner/nbr/preliminary/assistant-revenue-officer",
    "accent": "#4338ca"
  },
  "/govt-job/nbr/preliminary/tax-inspector": {
    "route": "/govt-job/nbr/preliminary/tax-inspector",
    "page_key": "nbr/preliminary/tax-inspector",
    "category_slug": "nbr",
    "sub_category": "preliminary",
    "subject": "tax-inspector",
    "title": "NBR (Priliminary) — Tax Inspector",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/nbr"
      },
      {
        "label": "NBR",
        "url": "/govt-job/nbr"
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Tax Inspector",
        "url": "/govt-job/nbr/preliminary/tax-inspector"
      }
    ],
    "banner_key": "govt-job/nbr/preliminary/tax-inspector",
    "banner_url": "/api/govt-job-banner/nbr/preliminary/tax-inspector",
    "accent": "#4338ca"
  },
  "/govt-job/nbr/preliminary/upper-division-assistant": {
    "route": "/govt-job/nbr/preliminary/upper-division-assistant",
    "page_key": "nbr/preliminary/upper-division-assistant",
    "category_slug": "nbr",
    "sub_category": "preliminary",
    "subject": "upper-division-assistant",
    "title": "NBR (Priliminary) — Upper Division Assitant",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/nbr"
      },
      {
        "label": "NBR",
        "url": "/govt-job/nbr"
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Upper Division Assitant",
        "url": "/govt-job/nbr/preliminary/upper-division-assistant"
      }
    ],
    "banner_key": "govt-job/nbr/preliminary/upper-division-assistant",
    "banner_url": "/api/govt-job-banner/nbr/preliminary/upper-division-assistant",
    "accent": "#4338ca"
  },
  "/govt-job/nbr/preliminary/computer-operator": {
    "route": "/govt-job/nbr/preliminary/computer-operator",
    "page_key": "nbr/preliminary/computer-operator",
    "category_slug": "nbr",
    "sub_category": "preliminary",
    "subject": "computer-operator",
    "title": "NBR (Priliminary) — Computer Operator",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/nbr"
      },
      {
        "label": "NBR",
        "url": "/govt-job/nbr"
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Computer Operator",
        "url": "/govt-job/nbr/preliminary/computer-operator"
      }
    ],
    "banner_key": "govt-job/nbr/preliminary/computer-operator",
    "banner_url": "/api/govt-job-banner/nbr/preliminary/computer-operator",
    "accent": "#4338ca"
  },
  "/govt-job/nbr/preliminary/office-assistant": {
    "route": "/govt-job/nbr/preliminary/office-assistant",
    "page_key": "nbr/preliminary/office-assistant",
    "category_slug": "nbr",
    "sub_category": "preliminary",
    "subject": "office-assistant",
    "title": "NBR (Priliminary) — Office Assistant",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/nbr"
      },
      {
        "label": "NBR",
        "url": "/govt-job/nbr"
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Office Assistant",
        "url": "/govt-job/nbr/preliminary/office-assistant"
      }
    ],
    "banner_key": "govt-job/nbr/preliminary/office-assistant",
    "banner_url": "/api/govt-job-banner/nbr/preliminary/office-assistant",
    "accent": "#4338ca"
  },
  "/govt-job/nbr/preliminary/sepoy": {
    "route": "/govt-job/nbr/preliminary/sepoy",
    "page_key": "nbr/preliminary/sepoy",
    "category_slug": "nbr",
    "sub_category": "preliminary",
    "subject": "sepoy",
    "title": "NBR (Priliminary) — Sepoy",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/nbr"
      },
      {
        "label": "NBR",
        "url": "/govt-job/nbr"
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Sepoy",
        "url": "/govt-job/nbr/preliminary/sepoy"
      }
    ],
    "banner_key": "govt-job/nbr/preliminary/sepoy",
    "banner_url": "/api/govt-job-banner/nbr/preliminary/sepoy",
    "accent": "#4338ca"
  },
  "/govt-job/nbr/written/assistant-revenue-officer": {
    "route": "/govt-job/nbr/written/assistant-revenue-officer",
    "page_key": "nbr/written/assistant-revenue-officer",
    "category_slug": "nbr",
    "sub_category": "written",
    "subject": "assistant-revenue-officer",
    "title": "NBR (Written) — Assistant Revenue Officer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/nbr"
      },
      {
        "label": "NBR",
        "url": "/govt-job/nbr"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Assistant Revenue Officer",
        "url": "/govt-job/nbr/written/assistant-revenue-officer"
      }
    ],
    "banner_key": "govt-job/nbr/written/assistant-revenue-officer",
    "banner_url": "/api/govt-job-banner/nbr/written/assistant-revenue-officer",
    "accent": "#4338ca"
  },
  "/govt-job/nbr/written/tax-inspector": {
    "route": "/govt-job/nbr/written/tax-inspector",
    "page_key": "nbr/written/tax-inspector",
    "category_slug": "nbr",
    "sub_category": "written",
    "subject": "tax-inspector",
    "title": "NBR (Written) — Tax Inspector",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/nbr"
      },
      {
        "label": "NBR",
        "url": "/govt-job/nbr"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Tax Inspector",
        "url": "/govt-job/nbr/written/tax-inspector"
      }
    ],
    "banner_key": "govt-job/nbr/written/tax-inspector",
    "banner_url": "/api/govt-job-banner/nbr/written/tax-inspector",
    "accent": "#4338ca"
  },
  "/govt-job/power-sector/assistant-engineer": {
    "route": "/govt-job/power-sector/assistant-engineer",
    "page_key": "power-sector/assistant-engineer",
    "category_slug": "power-sector",
    "sub_category": "post",
    "subject": "assistant-engineer",
    "title": "Power Sector — Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/power-sector"
      },
      {
        "label": "Power Sector",
        "url": "/govt-job/power-sector"
      },
      {
        "label": "Assistant Engineer",
        "url": "/govt-job/power-sector/assistant-engineer"
      }
    ],
    "banner_key": "govt-job/power-sector/assistant-engineer",
    "banner_url": "/api/govt-job-banner/power-sector/assistant-engineer",
    "accent": "#d97706"
  },
  "/govt-job/power-sector/sub-assistant-engineer": {
    "route": "/govt-job/power-sector/sub-assistant-engineer",
    "page_key": "power-sector/sub-assistant-engineer",
    "category_slug": "power-sector",
    "sub_category": "post",
    "subject": "sub-assistant-engineer",
    "title": "Power Sector — Sub-Assistant Engineer",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/power-sector"
      },
      {
        "label": "Power Sector",
        "url": "/govt-job/power-sector"
      },
      {
        "label": "Sub-Assistant Engineer",
        "url": "/govt-job/power-sector/sub-assistant-engineer"
      }
    ],
    "banner_key": "govt-job/power-sector/sub-assistant-engineer",
    "banner_url": "/api/govt-job-banner/power-sector/sub-assistant-engineer",
    "accent": "#d97706"
  },
  "/govt-job/power-sector/assistant-manager": {
    "route": "/govt-job/power-sector/assistant-manager",
    "page_key": "power-sector/assistant-manager",
    "category_slug": "power-sector",
    "sub_category": "post",
    "subject": "assistant-manager",
    "title": "Power Sector — Assistant Manager",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/power-sector"
      },
      {
        "label": "Power Sector",
        "url": "/govt-job/power-sector"
      },
      {
        "label": "Assistant Manager",
        "url": "/govt-job/power-sector/assistant-manager"
      }
    ],
    "banner_key": "govt-job/power-sector/assistant-manager",
    "banner_url": "/api/govt-job-banner/power-sector/assistant-manager",
    "accent": "#d97706"
  },
  "/govt-job/power-sector/junior-assistant-manager": {
    "route": "/govt-job/power-sector/junior-assistant-manager",
    "page_key": "power-sector/junior-assistant-manager",
    "category_slug": "power-sector",
    "sub_category": "post",
    "subject": "junior-assistant-manager",
    "title": "Power Sector — Junior Assistant Manager",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/power-sector"
      },
      {
        "label": "Power Sector",
        "url": "/govt-job/power-sector"
      },
      {
        "label": "Junior Assistant Manager",
        "url": "/govt-job/power-sector/junior-assistant-manager"
      }
    ],
    "banner_key": "govt-job/power-sector/junior-assistant-manager",
    "banner_url": "/api/govt-job-banner/power-sector/junior-assistant-manager",
    "accent": "#d97706"
  },
  "/govt-job/power-sector/office-assistant": {
    "route": "/govt-job/power-sector/office-assistant",
    "page_key": "power-sector/office-assistant",
    "category_slug": "power-sector",
    "sub_category": "post",
    "subject": "office-assistant",
    "title": "Power Sector — Office Assistant",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/power-sector"
      },
      {
        "label": "Power Sector",
        "url": "/govt-job/power-sector"
      },
      {
        "label": "Office Assistant",
        "url": "/govt-job/power-sector/office-assistant"
      }
    ],
    "banner_key": "govt-job/power-sector/office-assistant",
    "banner_url": "/api/govt-job-banner/power-sector/office-assistant",
    "accent": "#d97706"
  },
  "/govt-job/acc/preliminary/assistant-director": {
    "route": "/govt-job/acc/preliminary/assistant-director",
    "page_key": "acc/preliminary/assistant-director",
    "category_slug": "acc",
    "sub_category": "preliminary",
    "subject": "assistant-director",
    "title": "ACC (Priliminary) — Assistant Director",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/acc"
      },
      {
        "label": "ACC",
        "url": "/govt-job/acc"
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Assistant Director",
        "url": "/govt-job/acc/preliminary/assistant-director"
      }
    ],
    "banner_key": "govt-job/acc/preliminary/assistant-director",
    "banner_url": "/api/govt-job-banner/acc/preliminary/assistant-director",
    "accent": "#be123c"
  },
  "/govt-job/acc/preliminary/deputy-assistant-director": {
    "route": "/govt-job/acc/preliminary/deputy-assistant-director",
    "page_key": "acc/preliminary/deputy-assistant-director",
    "category_slug": "acc",
    "sub_category": "preliminary",
    "subject": "deputy-assistant-director",
    "title": "ACC (Priliminary) — Deputy Assistant Director",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/acc"
      },
      {
        "label": "ACC",
        "url": "/govt-job/acc"
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Deputy Assistant Director",
        "url": "/govt-job/acc/preliminary/deputy-assistant-director"
      }
    ],
    "banner_key": "govt-job/acc/preliminary/deputy-assistant-director",
    "banner_url": "/api/govt-job-banner/acc/preliminary/deputy-assistant-director",
    "accent": "#be123c"
  },
  "/govt-job/acc/preliminary/inspector": {
    "route": "/govt-job/acc/preliminary/inspector",
    "page_key": "acc/preliminary/inspector",
    "category_slug": "acc",
    "sub_category": "preliminary",
    "subject": "inspector",
    "title": "ACC (Priliminary) — Inspector",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/acc"
      },
      {
        "label": "ACC",
        "url": "/govt-job/acc"
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Inspector",
        "url": "/govt-job/acc/preliminary/inspector"
      }
    ],
    "banner_key": "govt-job/acc/preliminary/inspector",
    "banner_url": "/api/govt-job-banner/acc/preliminary/inspector",
    "accent": "#be123c"
  },
  "/govt-job/acc/preliminary/constable": {
    "route": "/govt-job/acc/preliminary/constable",
    "page_key": "acc/preliminary/constable",
    "category_slug": "acc",
    "sub_category": "preliminary",
    "subject": "constable",
    "title": "ACC (Priliminary) — Constable",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/acc"
      },
      {
        "label": "ACC",
        "url": "/govt-job/acc"
      },
      {
        "label": "Priliminary",
        "url": ""
      },
      {
        "label": "Constable",
        "url": "/govt-job/acc/preliminary/constable"
      }
    ],
    "banner_key": "govt-job/acc/preliminary/constable",
    "banner_url": "/api/govt-job-banner/acc/preliminary/constable",
    "accent": "#be123c"
  },
  "/govt-job/acc/written/assistant-director": {
    "route": "/govt-job/acc/written/assistant-director",
    "page_key": "acc/written/assistant-director",
    "category_slug": "acc",
    "sub_category": "written",
    "subject": "assistant-director",
    "title": "ACC (Written) — Assistant Director",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/acc"
      },
      {
        "label": "ACC",
        "url": "/govt-job/acc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Assistant Director",
        "url": "/govt-job/acc/written/assistant-director"
      }
    ],
    "banner_key": "govt-job/acc/written/assistant-director",
    "banner_url": "/api/govt-job-banner/acc/written/assistant-director",
    "accent": "#be123c"
  },
  "/govt-job/acc/written/deputy-assistant-director": {
    "route": "/govt-job/acc/written/deputy-assistant-director",
    "page_key": "acc/written/deputy-assistant-director",
    "category_slug": "acc",
    "sub_category": "written",
    "subject": "deputy-assistant-director",
    "title": "ACC (Written) — Deputy Assistant Director",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/acc"
      },
      {
        "label": "ACC",
        "url": "/govt-job/acc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Deputy Assistant Director",
        "url": "/govt-job/acc/written/deputy-assistant-director"
      }
    ],
    "banner_key": "govt-job/acc/written/deputy-assistant-director",
    "banner_url": "/api/govt-job-banner/acc/written/deputy-assistant-director",
    "accent": "#be123c"
  },
  "/govt-job/acc/written/inspector": {
    "route": "/govt-job/acc/written/inspector",
    "page_key": "acc/written/inspector",
    "category_slug": "acc",
    "sub_category": "written",
    "subject": "inspector",
    "title": "ACC (Written) — Inspector",
    "section_title": "Questions & PDFs",
    "breadcrumbs": [
      {
        "label": "Govt. Job",
        "url": "/govt-job/acc"
      },
      {
        "label": "ACC",
        "url": "/govt-job/acc"
      },
      {
        "label": "Written",
        "url": ""
      },
      {
        "label": "Inspector",
        "url": "/govt-job/acc/written/inspector"
      }
    ],
    "banner_key": "govt-job/acc/written/inspector",
    "banner_url": "/api/govt-job-banner/acc/written/inspector",
    "accent": "#be123c"
  }
};

const GOVT_JOB_UPLOAD_OPTIONS = {
  "bcs": [
    {
      "slug": "preliminary",
      "name": "BCS — Preliminary",
      "subjects": [
        {
          "slug": "all",
          "name": "All Subjects / Full Question"
        },
        {
          "slug": "bangla",
          "name": "Bangla"
        },
        {
          "slug": "english",
          "name": "English"
        },
        {
          "slug": "bangladesh-affairs",
          "name": "Bangladesh Affairs"
        },
        {
          "slug": "international-affairs",
          "name": "International Affairs"
        },
        {
          "slug": "math",
          "name": "Math"
        },
        {
          "slug": "mental-ability",
          "name": "Mental Ability"
        },
        {
          "slug": "general-science",
          "name": "General Science"
        },
        {
          "slug": "ict",
          "name": "ICT"
        },
        {
          "slug": "geography-ethics",
          "name": "Geography & Ethics"
        }
      ]
    },
    {
      "slug": "written",
      "name": "BCS — Written (General 6 Subjects)",
      "subjects": [
        {
          "slug": "bangla",
          "name": "Bangla"
        },
        {
          "slug": "english",
          "name": "English"
        },
        {
          "slug": "bangladesh-affairs",
          "name": "Bangladesh Affairs"
        },
        {
          "slug": "international-affairs",
          "name": "International Affairs"
        },
        {
          "slug": "mathematical-reasoning-and-mental-ability",
          "name": "Mathematical Resoning & Mental Ability"
        },
        {
          "slug": "general-science-and-technology",
          "name": "General Science & Technology"
        }
      ]
    },
    {
      "slug": "written/post-related/health-medical",
      "name": "BCS Written → Post Related → Health & Medical",
      "subjects": [
        {
          "slug": "mbbs",
          "name": "MBBS"
        },
        {
          "slug": "dental",
          "name": "Dental"
        }
      ]
    },
    {
      "slug": "written/post-related/engineering",
      "name": "BCS Written → Post Related → Engineering",
      "subjects": [
        {
          "slug": "cse",
          "name": "CSE"
        },
        {
          "slug": "civil",
          "name": "Civil"
        },
        {
          "slug": "eee",
          "name": "EEE"
        },
        {
          "slug": "mechanical",
          "name": "Mechanical"
        },
        {
          "slug": "chemical",
          "name": "Chemical"
        },
        {
          "slug": "metallurgical",
          "name": "Mettalurgical"
        },
        {
          "slug": "architecture",
          "name": "Architecture"
        },
        {
          "slug": "naval-architecture-and-marine-engineering",
          "name": "Naval Architecture & Marine Engineering"
        },
        {
          "slug": "textile",
          "name": "Textile"
        },
        {
          "slug": "leather",
          "name": "Leather"
        },
        {
          "slug": "urban-development",
          "name": "Urban Devolment"
        },
        {
          "slug": "water-resources",
          "name": "Water Resources"
        },
        {
          "slug": "mining",
          "name": "Mining"
        },
        {
          "slug": "electronic",
          "name": "Electronic"
        },
        {
          "slug": "ict",
          "name": "ICT"
        }
      ]
    },
    {
      "slug": "written/post-related/agriculture-environment",
      "name": "BCS Written → Post Related → Agriculture & Environment",
      "subjects": [
        {
          "slug": "agriculture",
          "name": "Agriculture"
        },
        {
          "slug": "agricultural-economics",
          "name": "Agricultural Economics"
        },
        {
          "slug": "agricultural-engineering",
          "name": "Agricultural Engineering"
        },
        {
          "slug": "animal-husbandry",
          "name": "Animal Husbandry"
        },
        {
          "slug": "veterinary-science",
          "name": "Veterinary Science"
        },
        {
          "slug": "fisheries",
          "name": "Fisheries"
        },
        {
          "slug": "marine-science",
          "name": "Marine Science"
        },
        {
          "slug": "forestry",
          "name": "Forestry"
        }
      ]
    },
    {
      "slug": "written/post-related/pure-science",
      "name": "BCS Written → Post Related → Pure Science",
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
          "slug": "mathematics",
          "name": "Mathematics"
        },
        {
          "slug": "statistics",
          "name": "Statistics"
        },
        {
          "slug": "geology",
          "name": "Geology"
        },
        {
          "slug": "botany",
          "name": "Botany"
        },
        {
          "slug": "zoology",
          "name": "Zoology"
        },
        {
          "slug": "biochemistry",
          "name": "Biochemistry"
        },
        {
          "slug": "pharmacy",
          "name": "Pharmacy"
        },
        {
          "slug": "environmental-science",
          "name": "Environmental Science"
        }
      ]
    },
    {
      "slug": "written/post-related/business-studies",
      "name": "BCS Written → Post Related → Business Studies",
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
          "slug": "marketing",
          "name": "Marketing"
        },
        {
          "slug": "management",
          "name": "Management"
        },
        {
          "slug": "business-administration",
          "name": "Business Administrative"
        }
      ]
    },
    {
      "slug": "written/post-related/humanities",
      "name": "BCS Written → Post Related → Humanities",
      "subjects": [
        {
          "slug": "bangla",
          "name": "Bangla"
        },
        {
          "slug": "english",
          "name": "English"
        },
        {
          "slug": "arabic",
          "name": "Arabic"
        },
        {
          "slug": "history",
          "name": "History"
        },
        {
          "slug": "economics",
          "name": "Economics"
        },
        {
          "slug": "political-science",
          "name": "Political Science"
        },
        {
          "slug": "sociology",
          "name": "Sociology"
        },
        {
          "slug": "public-administration",
          "name": "Public Administrative"
        },
        {
          "slug": "anthropology",
          "name": "Antropology"
        }
      ]
    }
  ],
  "bank-job": [
    {
      "slug": "private-bank-job/preliminary",
      "name": "Private Bank Job — Preliminary",
      "subjects": [
        {
          "slug": "all",
          "name": "All Posts / General"
        }
      ]
    },
    {
      "slug": "private-bank-job/written",
      "name": "Private Bank Job — Written",
      "subjects": [
        {
          "slug": "all",
          "name": "All Posts / General"
        }
      ]
    },
    {
      "slug": "bangladesh-bank/preliminary",
      "name": "Bangladesh Bank — Preliminary",
      "subjects": [
        {
          "slug": "assistant-director-general",
          "name": "Assistant Director(General)"
        },
        {
          "slug": "assistant-director-specialized",
          "name": "Asiistant Director(Specialized)"
        },
        {
          "slug": "assistant-programmer",
          "name": "Assistant Programmer"
        },
        {
          "slug": "medical-officer",
          "name": "Medical Officer"
        },
        {
          "slug": "officer-general",
          "name": "Officer(General)"
        },
        {
          "slug": "officer-cash",
          "name": "Officer(Cash)"
        },
        {
          "slug": "data-entry",
          "name": "Data Entry"
        }
      ]
    },
    {
      "slug": "bangladesh-bank/written",
      "name": "Bangladesh Bank — Written",
      "subjects": [
        {
          "slug": "assistant-director-general",
          "name": "Assistant Director(General)"
        },
        {
          "slug": "assistant-director-specialized",
          "name": "Asiistant Director(Specialized)"
        },
        {
          "slug": "assistant-programmer",
          "name": "Assistant Programmer"
        },
        {
          "slug": "medical-officer",
          "name": "Medical Officer"
        },
        {
          "slug": "officer-general",
          "name": "Officer(General)"
        },
        {
          "slug": "officer-cash",
          "name": "Officer(Cash)"
        },
        {
          "slug": "data-entry",
          "name": "Data Entry"
        }
      ]
    },
    {
      "slug": "others-govt-bank/preliminary",
      "name": "Others Govt Bank — Preliminary",
      "subjects": [
        {
          "slug": "senior-officer-general",
          "name": "Senior Officer(General)"
        },
        {
          "slug": "senior-officer-it",
          "name": "Senior Officer(IT)"
        },
        {
          "slug": "officer-general",
          "name": "Officer(General)"
        },
        {
          "slug": "officer-cash",
          "name": "Officer(Cash)"
        },
        {
          "slug": "officer-it",
          "name": "Officer(IT)"
        },
        {
          "slug": "officer-rural-credit",
          "name": "Officer(Rural Credit)"
        },
        {
          "slug": "data-entry",
          "name": "Data Entry"
        }
      ]
    },
    {
      "slug": "others-govt-bank/written",
      "name": "Others Govt Bank — Written",
      "subjects": [
        {
          "slug": "senior-officer-general",
          "name": "Senior Officer(General)"
        },
        {
          "slug": "senior-officer-it",
          "name": "Senior Officer(IT)"
        },
        {
          "slug": "officer-general",
          "name": "Officer(General)"
        },
        {
          "slug": "officer-cash",
          "name": "Officer(Cash)"
        },
        {
          "slug": "officer-it",
          "name": "Officer(IT)"
        },
        {
          "slug": "officer-rural-credit",
          "name": "Officer(Rural Credit)"
        },
        {
          "slug": "data-entry",
          "name": "Data Entry"
        }
      ]
    }
  ],
  "teacher": [
    {
      "slug": "preliminary/primary",
      "name": "Teacher Preliminary — Primary",
      "subjects": [
        {
          "slug": "head-teacher",
          "name": "Head Teacher"
        },
        {
          "slug": "assistant-teacher",
          "name": "Assistant Teacher"
        }
      ]
    },
    {
      "slug": "preliminary",
      "name": "Teacher Preliminary — NTRCA",
      "subjects": [
        {
          "slug": "ntrca-school",
          "name": "NTRCA(School)"
        },
        {
          "slug": "ntrca-college",
          "name": "NTRCA(College)"
        }
      ]
    },
    {
      "slug": "written/ntrca-school",
      "name": "Teacher Written — NTRCA(School)",
      "subjects": [
        {
          "slug": "bangla",
          "name": "Bangla"
        },
        {
          "slug": "english",
          "name": "English"
        },
        {
          "slug": "arabic",
          "name": "Arabic"
        },
        {
          "slug": "history",
          "name": "History"
        },
        {
          "slug": "civics",
          "name": "Civics"
        },
        {
          "slug": "geography",
          "name": "Geography"
        },
        {
          "slug": "economics",
          "name": "Economics"
        },
        {
          "slug": "sociology",
          "name": "Sociology"
        },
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
          "slug": "mathematics",
          "name": "Mathematics"
        },
        {
          "slug": "ict",
          "name": "ICT"
        },
        {
          "slug": "agriculture",
          "name": "Agriculture"
        },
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
          "name": "Business Entrepreneurship"
        },
        {
          "slug": "home-science",
          "name": "Home Science"
        },
        {
          "slug": "physical-education",
          "name": "Physical Education"
        },
        {
          "slug": "arts-and-crafts",
          "name": "Arts & Crafts"
        },
        {
          "slug": "islam",
          "name": "Islam"
        },
        {
          "slug": "hindu",
          "name": "Hindu"
        },
        {
          "slug": "buddhist",
          "name": "Buddhist"
        },
        {
          "slug": "christian",
          "name": "Christian"
        }
      ]
    },
    {
      "slug": "written/ntrca-college",
      "name": "Teacher Written — NTRCA(College)",
      "subjects": [
        {
          "slug": "bangla",
          "name": "Bangla"
        },
        {
          "slug": "english",
          "name": "English"
        },
        {
          "slug": "history",
          "name": "History"
        },
        {
          "slug": "islamic-history",
          "name": "Islamic History"
        },
        {
          "slug": "philosophy",
          "name": "Philosophy"
        },
        {
          "slug": "sanskrit",
          "name": "Sanskrit"
        },
        {
          "slug": "pali",
          "name": "Pali"
        },
        {
          "slug": "economics",
          "name": "Economics"
        },
        {
          "slug": "political-science",
          "name": "Political Science"
        },
        {
          "slug": "sociology",
          "name": "Sociology"
        },
        {
          "slug": "social-work",
          "name": "Social work"
        },
        {
          "slug": "psychology",
          "name": "Psychology"
        },
        {
          "slug": "geography",
          "name": "Geography"
        },
        {
          "slug": "physics",
          "name": "Physics"
        },
        {
          "slug": "chemistry",
          "name": "Chemistry"
        },
        {
          "slug": "mathematics",
          "name": "Mathematics"
        },
        {
          "slug": "statistics",
          "name": "Statistics"
        },
        {
          "slug": "botany",
          "name": "Botany"
        },
        {
          "slug": "zoology",
          "name": "Zoology"
        },
        {
          "slug": "soil-science",
          "name": "Soil Science"
        },
        {
          "slug": "biochemistry",
          "name": "Biochemistry"
        },
        {
          "slug": "environmental-science",
          "name": "Environmental Science"
        },
        {
          "slug": "ict",
          "name": "ICT"
        },
        {
          "slug": "agriculture",
          "name": "Agriculture"
        },
        {
          "slug": "accounting",
          "name": "Accounting"
        },
        {
          "slug": "finance",
          "name": "Finance"
        },
        {
          "slug": "banking",
          "name": "Banking"
        },
        {
          "slug": "marketing",
          "name": "Marketing"
        },
        {
          "slug": "management",
          "name": "Management"
        },
        {
          "slug": "secretarial-science",
          "name": "Secretarial Science"
        },
        {
          "slug": "entrepreneurship-development",
          "name": "Entrepreneurship Development"
        }
      ]
    }
  ],
  "judge": [
    {
      "slug": "preliminary",
      "name": "Judge — Preliminary",
      "subjects": [
        {
          "slug": "all",
          "name": "All Subjects / Full BJS Preli"
        }
      ]
    },
    {
      "slug": "written",
      "name": "Judge — Written (10 Subjects)",
      "subjects": [
        {
          "slug": "bangla",
          "name": "Bangla"
        },
        {
          "slug": "english",
          "name": "English"
        },
        {
          "slug": "bangladesh-and-international-affairs",
          "name": "Bangladesh & International Affairs"
        },
        {
          "slug": "math-and-science",
          "name": "Math & Science"
        },
        {
          "slug": "constitutional-law",
          "name": "Constitutional Law"
        },
        {
          "slug": "civil-law-1",
          "name": "Civil Law 1"
        },
        {
          "slug": "civil-law-2",
          "name": "Civil Law 2"
        },
        {
          "slug": "criminal-law-1",
          "name": "Criminal Law 1"
        },
        {
          "slug": "criminal-law-2",
          "name": "Criminal Law 2"
        },
        {
          "slug": "specialized-law",
          "name": "Specialized Law"
        }
      ]
    }
  ],
  "engineer": [
    {
      "slug": "preliminary/civil-engineer",
      "name": "Engineer Preliminary — Civil Engineer",
      "subjects": [
        {
          "slug": "assistant-engineer",
          "name": "Assistant Engineer"
        },
        {
          "slug": "sub-assistant-engineer",
          "name": "Sub-Assistant Engineer"
        }
      ]
    },
    {
      "slug": "preliminary/eee",
      "name": "Engineer Preliminary — EEE",
      "subjects": [
        {
          "slug": "assistant-engineer",
          "name": "Assistant Engineer"
        },
        {
          "slug": "sub-assistant-engineer",
          "name": "Sub-Assistant Engineer"
        }
      ]
    },
    {
      "slug": "preliminary/mechanical-engineer",
      "name": "Engineer Preliminary — Mechanical Engineer",
      "subjects": [
        {
          "slug": "assistant-engineer",
          "name": "Assistant Engineer"
        },
        {
          "slug": "sub-assistant-engineer",
          "name": "Sub-Assistant Engineer"
        }
      ]
    },
    {
      "slug": "preliminary/cse",
      "name": "Engineer Preliminary — CSE",
      "subjects": [
        {
          "slug": "assistant-engineer",
          "name": "Assistant Engineer"
        },
        {
          "slug": "sub-assistant-engineer",
          "name": "Sub-Assistant Engineer"
        }
      ]
    },
    {
      "slug": "written/civil-engineer",
      "name": "Engineer Written — Civil Engineer",
      "subjects": [
        {
          "slug": "assistant-engineer",
          "name": "Assistant Engineer"
        },
        {
          "slug": "sub-assistant-engineer",
          "name": "Sub-Assistant Engineer"
        }
      ]
    },
    {
      "slug": "written/eee",
      "name": "Engineer Written — EEE",
      "subjects": [
        {
          "slug": "assistant-engineer",
          "name": "Assistant Engineer"
        },
        {
          "slug": "sub-assistant-engineer",
          "name": "Sub-Assistant Engineer"
        }
      ]
    },
    {
      "slug": "written/mechanical-engineer",
      "name": "Engineer Written — Mechanical Engineer",
      "subjects": [
        {
          "slug": "assistant-engineer",
          "name": "Assistant Engineer"
        },
        {
          "slug": "sub-assistant-engineer",
          "name": "Sub-Assistant Engineer"
        }
      ]
    },
    {
      "slug": "written/cse",
      "name": "Engineer Written — CSE",
      "subjects": [
        {
          "slug": "assistant-engineer",
          "name": "Assistant Engineer"
        },
        {
          "slug": "sub-assistant-engineer",
          "name": "Sub-Assistant Engineer"
        }
      ]
    }
  ],
  "bpsc": [
    {
      "slug": "preliminary",
      "name": "BPSC — Preliminary",
      "subjects": [
        {
          "slug": "sub-registrar",
          "name": "Sub Registrar"
        },
        {
          "slug": "drug-superintendent",
          "name": "Drug Superintendent"
        },
        {
          "slug": "research-officer",
          "name": "Research Officer"
        },
        {
          "slug": "upazilla-election-officer",
          "name": "Upazilla Election Officer"
        },
        {
          "slug": "senior-stuff-nurse",
          "name": "Senior Stuff Nurse"
        },
        {
          "slug": "food-inspector",
          "name": "Food Inspector"
        },
        {
          "slug": "administrative-officer",
          "name": "Administrative Officer"
        },
        {
          "slug": "personal-officer",
          "name": "Personal Officer"
        },
        {
          "slug": "auditor",
          "name": "Auditor"
        },
        {
          "slug": "junior-instructor-polytechnic",
          "name": "Junior Instructor(Polytechnic)"
        },
        {
          "slug": "data-entry",
          "name": "Data Entry"
        },
        {
          "slug": "computer-operator",
          "name": "Computer Operator"
        },
        {
          "slug": "stenographer",
          "name": "Stenographer"
        }
      ]
    },
    {
      "slug": "written",
      "name": "BPSC — Written",
      "subjects": [
        {
          "slug": "sub-registrar",
          "name": "Sub Registrar"
        },
        {
          "slug": "drug-superintendent",
          "name": "Drug Superintendent"
        },
        {
          "slug": "research-officer",
          "name": "Research Officer"
        },
        {
          "slug": "upazilla-election-officer",
          "name": "Upazilla Election Officer"
        },
        {
          "slug": "senior-stuff-nurse",
          "name": "Senior Stuff Nurse"
        },
        {
          "slug": "food-inspector",
          "name": "Food Inspector"
        },
        {
          "slug": "administrative-officer",
          "name": "Administrative Officer"
        },
        {
          "slug": "personal-officer",
          "name": "Personal Officer"
        },
        {
          "slug": "auditor",
          "name": "Auditor"
        },
        {
          "slug": "junior-instructor-polytechnic",
          "name": "Junior Instructor(Polytechnic)"
        },
        {
          "slug": "data-entry",
          "name": "Data Entry"
        },
        {
          "slug": "computer-operator",
          "name": "Computer Operator"
        },
        {
          "slug": "stenographer",
          "name": "Stenographer"
        }
      ]
    }
  ],
  "police-nsi": [
    {
      "slug": "police",
      "name": "Police",
      "subjects": [
        {
          "slug": "sub-inspector",
          "name": "Sub Inspector"
        },
        {
          "slug": "constable",
          "name": "Constable"
        }
      ]
    },
    {
      "slug": "nsi/preliminary",
      "name": "NSI — Priliminary",
      "subjects": [
        {
          "slug": "assistant-director",
          "name": "Assistant Director"
        },
        {
          "slug": "assistant-programmer",
          "name": "Assistant Programmer"
        },
        {
          "slug": "research-officer",
          "name": "Research Officer"
        },
        {
          "slug": "field-officer",
          "name": "Field Officer"
        },
        {
          "slug": "junior-field-officer",
          "name": "Junior Field Officer"
        },
        {
          "slug": "constable",
          "name": "Constable"
        }
      ]
    },
    {
      "slug": "nsi/written",
      "name": "NSI — Written",
      "subjects": [
        {
          "slug": "assistant-director",
          "name": "Assistant Director"
        },
        {
          "slug": "assistant-programmer",
          "name": "Assistant Programmer"
        },
        {
          "slug": "research-officer",
          "name": "Research Officer"
        },
        {
          "slug": "field-officer",
          "name": "Field Officer"
        },
        {
          "slug": "junior-field-officer",
          "name": "Junior Field Officer"
        },
        {
          "slug": "constable",
          "name": "Constable"
        }
      ]
    }
  ],
  "nbr": [
    {
      "slug": "preliminary",
      "name": "NBR — Priliminary",
      "subjects": [
        {
          "slug": "assistant-revenue-officer",
          "name": "Assistant Revenue Officer"
        },
        {
          "slug": "tax-inspector",
          "name": "Tax Inspector"
        },
        {
          "slug": "upper-division-assistant",
          "name": "Upper Division Assitant"
        },
        {
          "slug": "computer-operator",
          "name": "Computer Operator"
        },
        {
          "slug": "office-assistant",
          "name": "Office Assistant"
        },
        {
          "slug": "sepoy",
          "name": "Sepoy"
        }
      ]
    },
    {
      "slug": "written",
      "name": "NBR — Written",
      "subjects": [
        {
          "slug": "assistant-revenue-officer",
          "name": "Assistant Revenue Officer"
        },
        {
          "slug": "tax-inspector",
          "name": "Tax Inspector"
        }
      ]
    }
  ],
  "power-sector": [
    {
      "slug": "post",
      "name": "Power Sector Posts",
      "subjects": [
        {
          "slug": "assistant-engineer",
          "name": "Assistant Engineer"
        },
        {
          "slug": "sub-assistant-engineer",
          "name": "Sub-Assistant Engineer"
        },
        {
          "slug": "assistant-manager",
          "name": "Assistant Manager"
        },
        {
          "slug": "junior-assistant-manager",
          "name": "Junior Assistant Manager"
        },
        {
          "slug": "office-assistant",
          "name": "Office Assistant"
        }
      ]
    }
  ],
  "acc": [
    {
      "slug": "preliminary",
      "name": "ACC — Priliminary",
      "subjects": [
        {
          "slug": "assistant-director",
          "name": "Assistant Director"
        },
        {
          "slug": "deputy-assistant-director",
          "name": "Deputy Assistant Director"
        },
        {
          "slug": "inspector",
          "name": "Inspector"
        },
        {
          "slug": "constable",
          "name": "Constable"
        }
      ]
    },
    {
      "slug": "written",
      "name": "ACC — Written",
      "subjects": [
        {
          "slug": "assistant-director",
          "name": "Assistant Director"
        },
        {
          "slug": "deputy-assistant-director",
          "name": "Deputy Assistant Director"
        },
        {
          "slug": "inspector",
          "name": "Inspector"
        }
      ]
    }
  ]
};

module.exports = { GOVT_JOB_MENU_TREE, GOVT_JOB_PAGES, GOVT_JOB_UPLOAD_OPTIONS };
