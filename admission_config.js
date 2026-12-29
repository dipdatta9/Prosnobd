"use strict";

const ADMISSION_MENU_TREE = [
  {
    "slug": "general-universities",
    "label": "General Universities",
    "children": [
      {
        "slug": "dhaka-university",
        "label": "Dhaka University",
        "url": "/admission-test/general-universities/dhaka-university"
      },
      {
        "slug": "jagannath-university",
        "label": "Jagannath University",
        "url": "/admission-test/general-universities/jagannath-university"
      },
      {
        "slug": "jahangirnagar-university",
        "label": "Jahangirnagar University",
        "url": "/admission-test/general-universities/jahangirnagar-university"
      },
      {
        "slug": "rajshahi-university",
        "label": "Rajshahi University",
        "url": "/admission-test/general-universities/rajshahi-university"
      },
      {
        "slug": "chittagong-university",
        "label": "Chittagong University",
        "url": "/admission-test/general-universities/chittagong-university"
      },
      {
        "slug": "khulna-university",
        "label": "Khulna University",
        "url": "/admission-test/general-universities/khulna-university"
      },
      {
        "slug": "cumilla-university",
        "label": "Cumilla University",
        "url": "/admission-test/general-universities/cumilla-university"
      },
      {
        "slug": "bup",
        "label": "BUP",
        "url": "/admission-test/general-universities/bup"
      },
      {
        "slug": "gst-cluster",
        "label": "GST (Cluster)",
        "url": "/admission-test/general-universities/gst-cluster"
      }
    ]
  },
  {
    "slug": "engineering-universities",
    "label": "Engineering Universities",
    "children": [
      {
        "slug": "buet",
        "label": "BUET",
        "url": "/admission-test/engineering-universities/buet"
      },
      {
        "slug": "cuet",
        "label": "CUET",
        "url": "/admission-test/engineering-universities/cuet"
      },
      {
        "slug": "ruet",
        "label": "RUET",
        "url": "/admission-test/engineering-universities/ruet"
      },
      {
        "slug": "kuet",
        "label": "KUET",
        "url": "/admission-test/engineering-universities/kuet"
      },
      {
        "slug": "duet",
        "label": "DUET",
        "url": "/admission-test/engineering-universities/duet"
      },
      {
        "slug": "butex",
        "label": "BUTEX",
        "url": "/admission-test/engineering-universities/butex"
      },
      {
        "slug": "mist",
        "label": "MIST",
        "url": "/admission-test/engineering-universities/mist"
      }
    ]
  },
  {
    "slug": "medical",
    "label": "Medical",
    "url": "/admission-test/medical"
  },
  {
    "slug": "science-and-technology",
    "label": "Science & Technology",
    "children": [
      {
        "slug": "sust",
        "label": "SUST",
        "url": "/admission-test/science-and-technology/sust"
      },
      {
        "slug": "hstu",
        "label": "HSTU",
        "url": "/admission-test/science-and-technology/hstu"
      }
    ]
  },
  {
    "slug": "agricultural-universities",
    "label": "Agricultural Universities",
    "url": "/admission-test/agricultural-universities"
  },
  {
    "slug": "dhaka-central-university",
    "label": "Dhaka Central University (7 College)",
    "url": "/admission-test/dhaka-central-university"
  },
  {
    "slug": "national-university",
    "label": "National University",
    "url": "/admission-test/national-university"
  },
  {
    "slug": "aviation-university",
    "label": "Aviation University",
    "url": "/admission-test/aviation-university"
  },
  {
    "slug": "private-universities",
    "label": "Private Universities",
    "url": "/admission-test/private-universities"
  }
];

const ADMISSION_UNIVERSITIES = {
  "dhaka-university": {
    "slug": "dhaka-university",
    "group_slug": "general-universities",
    "group_name": "General Universities",
    "name": "Dhaka University",
    "short_name": "DU",
    "bn": "ঢাকা বিশ্ববিদ্যালয়",
    "route": "/admission-test/general-universities/dhaka-university",
    "default_card": "/static/images/cards/uni-du.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Curzon Hall",
        "caption": "Historic Red-Brick Science Faculty Heritage Building",
        "image_url": "/api/campus-banner/dhaka-university/0",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 1,
        "title": "Aparajeyo Bangla",
        "caption": "Iconic Liberation War Sculpture at Arts Building",
        "image_url": "/api/campus-banner/dhaka-university/1",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 2,
        "title": "TSC (Teacher-Student Centre)",
        "caption": "Vibrant Cultural Heart of Dhaka University",
        "image_url": "/api/campus-banner/dhaka-university/2",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 3,
        "title": "Raju Memorial Sculpture",
        "caption": "Anti-Terrorism Memorial at TSC Intersection",
        "image_url": "/api/campus-banner/dhaka-university/3",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 4,
        "title": "Arts Building (Kala Bhaban)",
        "caption": "Central Humanities & Social Sciences Hub",
        "image_url": "/api/campus-banner/dhaka-university/4",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      }
    ],
    "units": [
      {
        "slug": "a-unit",
        "name": "A Unit (Science)"
      },
      {
        "slug": "b-unit",
        "name": "B Unit (Arts, Law & Social Sciences)"
      },
      {
        "slug": "c-unit",
        "name": "C Unit (Business Studies)"
      },
      {
        "slug": "fine-arts-unit",
        "name": "Fine Arts Unit (Cha Unit)"
      },
      {
        "slug": "iba-unit",
        "name": "IBA Unit (Institute of Business Administration)"
      }
    ]
  },
  "jagannath-university": {
    "slug": "jagannath-university",
    "group_slug": "general-universities",
    "group_name": "General Universities",
    "name": "Jagannath University",
    "short_name": "JnU",
    "bn": "জগন্নাথ বিশ্ববিদ্যালয়",
    "route": "/admission-test/general-universities/jagannath-university",
    "default_card": "/static/images/cards/uni-du.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Shaheed Minar (JnU Central Shaheed Minar)",
        "caption": "Central Language Movement Memorial",
        "image_url": "/api/campus-banner/jagannath-university/0",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 1,
        "title": "Ekattorer Gonohotya o Muktijuddho Prostuti Sculpture",
        "caption": "Iconic 1971 Liberation Memorial",
        "image_url": "/api/campus-banner/jagannath-university/1",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 2,
        "title": "Shanto Chattar & Main Gate",
        "caption": "Historic Old Dhaka Campus Entrance",
        "image_url": "/api/campus-banner/jagannath-university/2",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 3,
        "title": "Science Building (Bigyan Bhaban)",
        "caption": "Science & Life Sciences Academic Complex",
        "image_url": "/api/campus-banner/jagannath-university/3",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 4,
        "title": "Sajid Bhaban / Academic Building & Campus Courtyard",
        "caption": "Central Academic Plaza",
        "image_url": "/api/campus-banner/jagannath-university/4",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      }
    ],
    "units": [
      {
        "slug": "a-unit",
        "name": "A Unit (Science & Life and Earth Sciences)"
      },
      {
        "slug": "b-unit",
        "name": "B Unit (Arts & Law)"
      },
      {
        "slug": "c-unit",
        "name": "C Unit (Business Studies)"
      },
      {
        "slug": "d-unit",
        "name": "D Unit (Social Sciences)"
      },
      {
        "slug": "e-unit",
        "name": "E Unit (Fine Arts)"
      }
    ]
  },
  "jahangirnagar-university": {
    "slug": "jahangirnagar-university",
    "group_slug": "general-universities",
    "group_name": "General Universities",
    "name": "Jahangirnagar University",
    "short_name": "JU",
    "bn": "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়",
    "route": "/admission-test/general-universities/jahangirnagar-university",
    "default_card": "/static/images/cards/uni-gst.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Amar Ekushey Sculpture",
        "caption": "Monumental Tribute to the 1952 Language Movement",
        "image_url": "/api/campus-banner/jahangirnagar-university/0",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 1,
        "title": "JU Central Shaheed Minar (Tallest in Bangladesh)",
        "caption": "71-Foot Iconic Landmark at Savar",
        "image_url": "/api/campus-banner/jahangirnagar-university/1",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 2,
        "title": "Sangsaptak Sculpture",
        "caption": "Symbol of Undefeated Liberation War Spirit",
        "image_url": "/api/campus-banner/jahangirnagar-university/2",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 3,
        "title": "JU Guest House Lake & Migratory Birds",
        "caption": "Scenic Red-Lotus Lakes & Natural Sanctuary",
        "image_url": "/api/campus-banner/jahangirnagar-university/3",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 4,
        "title": "Main Gate (Prantik / Dairy Gate) & Green Campus Avenue",
        "caption": "Lush Tree-Lined Residential Campus",
        "image_url": "/api/campus-banner/jahangirnagar-university/4",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      }
    ],
    "units": [
      {
        "slug": "a-unit",
        "name": "A Unit (Mathematical & Physical Sciences and Institute of Information Technology)"
      },
      {
        "slug": "b-unit",
        "name": "B Unit (Social Sciences)"
      },
      {
        "slug": "c-unit",
        "name": "C Unit (Arts & Humanities and Law)"
      },
      {
        "slug": "c1-unit",
        "name": "C1 Unit (Drama & Dramatics and Fine Arts)"
      },
      {
        "slug": "d-unit",
        "name": "D Unit (Biological Sciences)"
      },
      {
        "slug": "e-unit",
        "name": "E Unit (Business Studies)"
      },
      {
        "slug": "iba",
        "name": "IBA (Institute of Business Administration — IBA-JU)"
      }
    ]
  },
  "rajshahi-university": {
    "slug": "rajshahi-university",
    "group_slug": "general-universities",
    "group_name": "General Universities",
    "name": "Rajshahi University",
    "short_name": "RU",
    "bn": "রাজশাহী বিশ্ববিদ্যালয়",
    "route": "/admission-test/general-universities/rajshahi-university",
    "default_card": "/static/images/cards/uni-gst.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Shabash Bangladesh Sculpture",
        "caption": "Iconic Liberation War Monument by Nitun Kundu",
        "image_url": "/api/campus-banner/rajshahi-university/0",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 1,
        "title": "Paris Road (Tree-Lined Avenue)",
        "caption": "Famous Scenic Canopy Walkway of RU",
        "image_url": "/api/campus-banner/rajshahi-university/1",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 2,
        "title": "Administration Building (Syed Nazrul Islam Bhaban)",
        "caption": "Central Administrative Complex",
        "image_url": "/api/campus-banner/rajshahi-university/2",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 3,
        "title": "RU Central Shaheed Minar",
        "caption": "Historic Language Martyrs Memorial",
        "image_url": "/api/campus-banner/rajshahi-university/3",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 4,
        "title": "Golden Jubilee Tower (Subarna Jayanti Tower)",
        "caption": "Landmark Monument of Motihar Green Campus",
        "image_url": "/api/campus-banner/rajshahi-university/4",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      }
    ],
    "units": [
      {
        "slug": "a-unit",
        "name": "A Unit (Arts, Law, Social Sciences, Fine Arts & Institute of Education and Research)"
      },
      {
        "slug": "b-unit",
        "name": "B Unit (Business Studies & Institute of Business Administration)"
      },
      {
        "slug": "c-unit",
        "name": "C Unit (Science, Agriculture, Engineering, Biosciences & Geosciences)"
      }
    ]
  },
  "chittagong-university": {
    "slug": "chittagong-university",
    "group_slug": "general-universities",
    "group_name": "General Universities",
    "name": "Chittagong University",
    "short_name": "CU",
    "bn": "চট্টগ্রাম বিশ্ববিদ্যালয়",
    "route": "/admission-test/general-universities/chittagong-university",
    "default_card": "/static/images/cards/uni-gst.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "CU Shuttle Train",
        "caption": "Iconic University Commuter Train of Bangladesh",
        "image_url": "/api/campus-banner/chittagong-university/0",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 1,
        "title": "Smaran Sculpture (CU Liberation War Memorial)",
        "caption": "Tribute to Freedom Fighters",
        "image_url": "/api/campus-banner/chittagong-university/1",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 2,
        "title": "CU Central Shaheed Minar",
        "caption": "Central Language Movement Monument",
        "image_url": "/api/campus-banner/chittagong-university/2",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 3,
        "title": "Buddhi Jibi Chattar & Intellectual Memorial",
        "caption": "Martyred Intellectuals Plaza",
        "image_url": "/api/campus-banner/chittagong-university/3",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 4,
        "title": "Administrative Building & Scenic Hill Campus",
        "caption": "Largest Lush Hilly Campus in Hathazari",
        "image_url": "/api/campus-banner/chittagong-university/4",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      }
    ],
    "units": [
      {
        "slug": "a-unit",
        "name": "A Unit (Science, Biological Sciences, Engineering & Marine Sciences)"
      },
      {
        "slug": "b-unit",
        "name": "B Unit (Arts & Humanities)"
      },
      {
        "slug": "b1-unit",
        "name": "B1 Unit (Drama, Music & Fine Arts)"
      },
      {
        "slug": "b2-unit",
        "name": "B2 Unit (Arabic, Islamic Studies & Pali)"
      },
      {
        "slug": "c-unit",
        "name": "C Unit (Business Administration)"
      },
      {
        "slug": "d-unit",
        "name": "D Unit (Social Sciences, Law & Education)"
      },
      {
        "slug": "d1-unit",
        "name": "D1 Unit (Physical Education & Sports Science)"
      }
    ]
  },
  "khulna-university": {
    "slug": "khulna-university",
    "group_slug": "general-universities",
    "group_name": "General Universities",
    "name": "Khulna University",
    "short_name": "KU",
    "bn": "খুলনা বিশ্ববিদ্যালয়",
    "route": "/admission-test/general-universities/khulna-university",
    "default_card": "/static/images/cards/uni-gst.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Adomya Bangla Sculpture",
        "caption": "Iconic Liberation War Monument of Khulna University",
        "image_url": "/api/campus-banner/khulna-university/0",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 1,
        "title": "KU Central Shaheed Minar",
        "caption": "Central Campus Monument",
        "image_url": "/api/campus-banner/khulna-university/1",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 2,
        "title": "Hadi Chattar & Main Gate (Joy Bangla Gate)",
        "caption": "Signature Campus Entrance Plaza",
        "image_url": "/api/campus-banner/khulna-university/2",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 3,
        "title": "Academic Building 1 (Satyendra Nath Bose Academic Bhaban)",
        "caption": "Core Science & Engineering Building",
        "image_url": "/api/campus-banner/khulna-university/3",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 4,
        "title": "Kazi Nazrul Islam Central Library & Campus Lake",
        "caption": "Peaceful Academic Waterfront",
        "image_url": "/api/campus-banner/khulna-university/4",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      }
    ],
    "units": [
      {
        "slug": "a-unit",
        "name": "A Unit (Science, Engineering & Technology School)"
      },
      {
        "slug": "b-unit",
        "name": "B Unit (Life Science School)"
      },
      {
        "slug": "c-unit",
        "name": "C Unit (Arts & Humanities, Social Science, Law, Education & Fine Arts Schools)"
      },
      {
        "slug": "d-unit",
        "name": "D Unit (Management & Business Administration School)"
      }
    ]
  },
  "cumilla-university": {
    "slug": "cumilla-university",
    "group_slug": "general-universities",
    "group_name": "General Universities",
    "name": "Cumilla University",
    "short_name": "CoU",
    "bn": "কুমিল্লা বিশ্ববিদ্যালয়",
    "route": "/admission-test/general-universities/cumilla-university",
    "default_card": "/static/images/cards/uni-gst.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Sunyatay Surjo Sculpture (CoU Liberation War Memorial)",
        "caption": "Historic Kotbari Campus Sculpture",
        "image_url": "/api/campus-banner/cumilla-university/0",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 1,
        "title": "CoU Central Shaheed Minar",
        "caption": "Language Movement Tribute",
        "image_url": "/api/campus-banner/cumilla-university/1",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 2,
        "title": "Administrative Building & Main Gate",
        "caption": "Entrance to Shalban Hill Campus",
        "image_url": "/api/campus-banner/cumilla-university/2",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 3,
        "title": "Kotbari Hill Campus & Faculty Buildings",
        "caption": "Scenic Red-Soil Hilltop Faculties",
        "image_url": "/api/campus-banner/cumilla-university/3",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 4,
        "title": "Muktijoddha Chattar & Campus Courtyard",
        "caption": "Vibrant Student Gathering Square",
        "image_url": "/api/campus-banner/cumilla-university/4",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      }
    ],
    "units": [
      {
        "slug": "a-unit",
        "name": "A Unit (Science & Engineering)"
      },
      {
        "slug": "b-unit",
        "name": "B Unit (Arts, Humanities, Social Sciences & Law)"
      },
      {
        "slug": "c-unit",
        "name": "C Unit (Business Studies)"
      }
    ]
  },
  "bup": {
    "slug": "bup",
    "group_slug": "general-universities",
    "group_name": "General Universities",
    "name": "BUP (Bangladesh University of Professionals)",
    "short_name": "BUP",
    "bn": "বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস",
    "route": "/admission-test/general-universities/bup",
    "default_card": "/static/images/cards/uni-du.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Bijoy Auditorium & Academic Complex",
        "caption": "Modern Flagship Academic Hall at Mirpur",
        "image_url": "/api/campus-banner/bup/0",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 1,
        "title": "BUP Central Plaza & Flag Monument",
        "caption": "Disciplined & Iconic Central Courtyard",
        "image_url": "/api/campus-banner/bup/1",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 2,
        "title": "Mirpur Cantonment Green Campus Avenue",
        "caption": "Clean Green Campus Environment",
        "image_url": "/api/campus-banner/bup/2",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 3,
        "title": "BUP Central Library & Faculty Tower",
        "caption": "Multi-Story Academic & Research Tower",
        "image_url": "/api/campus-banner/bup/3",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 4,
        "title": "Shaheed Minar & Independence Monument",
        "caption": "National Heritage Monument",
        "image_url": "/api/campus-banner/bup/4",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      }
    ],
    "units": [
      {
        "slug": "fass",
        "name": "FASS (Faculty of Arts and Social Sciences)"
      },
      {
        "slug": "fsss",
        "name": "FSSS (Faculty of Security and Strategic Studies)"
      },
      {
        "slug": "fbs",
        "name": "FBS (Faculty of Business Studies)"
      },
      {
        "slug": "fst-fet-fms",
        "name": "FST / FET / FMS (Faculty of Science & Technology / Engineering & Technology / Medical Studies)"
      }
    ]
  },
  "gst-cluster": {
    "slug": "gst-cluster",
    "group_slug": "general-universities",
    "group_name": "General Universities",
    "name": "GST (Cluster)",
    "short_name": "GST",
    "bn": "জিএসটি গুচ্ছ বিশ্ববিদ্যালয় (২৩টি)",
    "route": "/admission-test/general-universities/gst-cluster",
    "default_card": "/static/images/cards/uni-gst.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Islamic University, Kushtia (IU)",
        "caption": "Kushtia • Iconic Central Auditorium & Campus Avenue",
        "image_url": "/api/campus-banner/gst-cluster/0",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 1,
        "title": "Shahjalal University of Science & Technology (SUST)",
        "caption": "Sylhet • Iconic Hilltop Shaheed Minar & Kilo Road",
        "image_url": "/api/campus-banner/gst-cluster/1",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 2,
        "title": "Khulna University (KU)",
        "caption": "Khulna • Adomya Bangla & Green Campus",
        "image_url": "/api/campus-banner/gst-cluster/2",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 3,
        "title": "Hajee Mohammad Danesh Science & Technology University (HSTU)",
        "caption": "Dinajpur • Main Gate & Wazed Bhaban",
        "image_url": "/api/campus-banner/gst-cluster/3",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 4,
        "title": "Mawlana Bhashani Science & Technology University (MBSTU)",
        "caption": "Tangail • Santosh Historic Campus",
        "image_url": "/api/campus-banner/gst-cluster/4",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 5,
        "title": "Noakhali Science & Technology University (NSTU)",
        "caption": "Noakhali • Academic Complex & Central Plaza",
        "image_url": "/api/campus-banner/gst-cluster/5",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 6,
        "title": "Jagannath University (JnU)",
        "caption": "Old Dhaka • Shaheed Minar & Shanto Chattar",
        "image_url": "/api/campus-banner/gst-cluster/6",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 7,
        "title": "Comilla University (CoU)",
        "caption": "Kotbari, Cumilla • Sunyatay Surjo & Hill Campus",
        "image_url": "/api/campus-banner/gst-cluster/7",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 8,
        "title": "Jatiya Kabi Kazi Nazrul Islam University (JKKNIU)",
        "caption": "Trishal, Mymensingh • Churulia Mancha & Campus",
        "image_url": "/api/campus-banner/gst-cluster/8",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 9,
        "title": "Jashore University of Science & Technology (JUST)",
        "caption": "Jashore • Central Plaza & Science Complex",
        "image_url": "/api/campus-banner/gst-cluster/9",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 10,
        "title": "Begum Rokeya University, Rangpur (BRUR)",
        "caption": "Rangpur • Independence Memorial & Campus",
        "image_url": "/api/campus-banner/gst-cluster/10",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 11,
        "title": "Pabna University of Science & Technology (PUST)",
        "caption": "Pabna • Independence Square & Academic Building",
        "image_url": "/api/campus-banner/gst-cluster/11",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 12,
        "title": "Gopalganj Science & Technology University (GSTU)",
        "caption": "Gopalganj • Central Library & Campus Lake",
        "image_url": "/api/campus-banner/gst-cluster/12",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 13,
        "title": "University of Barishal (BU)",
        "caption": "Barishal • Kirtankhola Campus & Central Plaza",
        "image_url": "/api/campus-banner/gst-cluster/13",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 14,
        "title": "Rangamati Science & Technology University (RMSTU)",
        "caption": "Rangamati • Scenic Hilltop Campus",
        "image_url": "/api/campus-banner/gst-cluster/14",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 15,
        "title": "Rabindra University, Bangladesh (RUB)",
        "caption": "Shahjadpur, Sirajganj • Cultural Heritage Campus",
        "image_url": "/api/campus-banner/gst-cluster/15",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 16,
        "title": "Gazipur Digital University (GDU)",
        "caption": "Kaliakair, Gazipur • Smart Tech Campus",
        "image_url": "/api/campus-banner/gst-cluster/16",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 17,
        "title": "Netrokona University (NEU)",
        "caption": "Netrokona • Academic Campus & Haor Heritage",
        "image_url": "/api/campus-banner/gst-cluster/17",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 18,
        "title": "Jamalpur Science & Technology University (JSTU)",
        "caption": "Jamalpur • Central Academic Complex",
        "image_url": "/api/campus-banner/gst-cluster/18",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 19,
        "title": "Kishoreganj University (KiU)",
        "caption": "Kishoreganj • Campus Square & Academic Hall",
        "image_url": "/api/campus-banner/gst-cluster/19",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 20,
        "title": "Chandpur Science & Technology University (CSTU)",
        "caption": "Chandpur • Riverfront Academic Campus",
        "image_url": "/api/campus-banner/gst-cluster/20",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 21,
        "title": "Sunamganj Science & Technology University (SSTU)",
        "caption": "Sunamganj • Haor Region Academic Hub",
        "image_url": "/api/campus-banner/gst-cluster/21",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 22,
        "title": "Pirojpur Science & Technology University (PRSTU)",
        "caption": "Pirojpur • Southern Coastal Campus",
        "image_url": "/api/campus-banner/gst-cluster/22",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      }
    ],
    "units": [
      {
        "slug": "unit-a",
        "name": "Unit A (Science)"
      },
      {
        "slug": "unit-b",
        "name": "Unit B (Humanities / Arts)"
      },
      {
        "slug": "unit-c",
        "name": "Unit C (Business Studies)"
      }
    ]
  },
  "buet": {
    "slug": "buet",
    "group_slug": "engineering-universities",
    "group_name": "Engineering Universities",
    "name": "BUET (Bangladesh University of Engineering and Technology)",
    "short_name": "BUET",
    "bn": "বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয়",
    "route": "/admission-test/engineering-universities/buet",
    "default_card": "/static/images/cards/uni-buet.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Dr. M. A. Rashid Administrative Building",
        "caption": "Iconic Architectural Landmark of BUET",
        "image_url": "/api/campus-banner/buet/0",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 1,
        "title": "BUET Central Shaheed Minar",
        "caption": "Historic Engineering Campus Monument",
        "image_url": "/api/campus-banner/buet/1",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 2,
        "title": "ECE Building (Electrical & Computer Engineering Tower)",
        "caption": "Premier Technology & Research Complex",
        "image_url": "/api/campus-banner/buet/2",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 3,
        "title": "Ahsanullah Hall & Historic Campus Courtyard",
        "caption": "Heritage Engineering Residence Hall",
        "image_url": "/api/campus-banner/buet/3",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 4,
        "title": "BUET Cafeteria & Main Gate Avenue",
        "caption": "Vibrant Student Hub of Palashi",
        "image_url": "/api/campus-banner/buet/4",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      }
    ],
    "units": [
      {
        "slug": "group-ka",
        "name": "Group Ka (Engineering & Urban and Regional Planning)"
      },
      {
        "slug": "group-kha",
        "name": "Group Kha (Engineering, Urban and Regional Planning & Architecture)"
      }
    ]
  },
  "cuet": {
    "slug": "cuet",
    "group_slug": "engineering-universities",
    "group_name": "Engineering Universities",
    "name": "CUET (Chittagong University of Engineering & Technology)",
    "short_name": "CUET",
    "bn": "চট্টগ্রাম প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়",
    "route": "/admission-test/engineering-universities/cuet",
    "default_card": "/static/images/cards/uni-buet.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "CUET Main Gate & Independence Monument (Swadhinata Chattar)",
        "caption": "Signature Entrance of Raozan Campus",
        "image_url": "/api/campus-banner/cuet/0",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 1,
        "title": "CUET Central Shaheed Minar",
        "caption": "Campus Language Martyrs Memorial",
        "image_url": "/api/campus-banner/cuet/1",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 2,
        "title": "Administrative Building & Scenic Pahartali Hill Campus",
        "caption": "Lush Green Hilltop Engineering Campus",
        "image_url": "/api/campus-banner/cuet/2",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 3,
        "title": "Gol Chattar & Academic Complex",
        "caption": "Central Engineering Academic Hub",
        "image_url": "/api/campus-banner/cuet/3",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 4,
        "title": "CUET Central Library & Auditorium",
        "caption": "Modern Research & Event Centre",
        "image_url": "/api/campus-banner/cuet/4",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      }
    ],
    "units": [
      {
        "slug": "group-ka",
        "name": "Group Ka (Engineering & Urban and Regional Planning)"
      },
      {
        "slug": "group-kha",
        "name": "Group Kha (Engineering, Urban and Regional Planning & Architecture)"
      }
    ]
  },
  "ruet": {
    "slug": "ruet",
    "group_slug": "engineering-universities",
    "group_name": "Engineering Universities",
    "name": "RUET (Rajshahi University of Engineering & Technology)",
    "short_name": "RUET",
    "bn": "রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়",
    "route": "/admission-test/engineering-universities/ruet",
    "default_card": "/static/images/cards/uni-buet.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Durjoy Bangla Sculpture (RUET Liberation War Monument)",
        "caption": "Iconic Campus Monument",
        "image_url": "/api/campus-banner/ruet/0",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 1,
        "title": "RUET Central Shaheed Minar",
        "caption": "Central Language Memorial",
        "image_url": "/api/campus-banner/ruet/1",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 2,
        "title": "Administrative Building & Main Gate",
        "caption": "Kazla Engineering Campus Entrance",
        "image_url": "/api/campus-banner/ruet/2",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 3,
        "title": "RUET Central Library & Auditorium",
        "caption": "Academic Knowledge Hub",
        "image_url": "/api/campus-banner/ruet/3",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 4,
        "title": "Academic Buildings & Green Campus Avenue",
        "caption": "Clean Tree-Lined Engineering Walkway",
        "image_url": "/api/campus-banner/ruet/4",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      }
    ],
    "units": [
      {
        "slug": "group-ka",
        "name": "Group Ka (Engineering & Urban and Regional Planning)"
      },
      {
        "slug": "group-kha",
        "name": "Group Kha (Engineering, Urban and Regional Planning & Architecture)"
      }
    ]
  },
  "kuet": {
    "slug": "kuet",
    "group_slug": "engineering-universities",
    "group_name": "Engineering Universities",
    "name": "KUET (Khulna University of Engineering & Technology)",
    "short_name": "KUET",
    "bn": "খুলনা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়",
    "route": "/admission-test/engineering-universities/kuet",
    "default_card": "/static/images/cards/uni-buet.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Durbar Bangla Sculpture (KUET Liberation War Monument)",
        "caption": "Signature Monument at Fulbarigate",
        "image_url": "/api/campus-banner/kuet/0",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 1,
        "title": "KUET Central Shaheed Minar",
        "caption": "Campus Heritage Monument",
        "image_url": "/api/campus-banner/kuet/1",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 2,
        "title": "Administrative Building & Main Gate",
        "caption": "Entrance to KUET Campus",
        "image_url": "/api/campus-banner/kuet/2",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 3,
        "title": "KUET Central Library & Student Welfare Centre",
        "caption": "Core Academic & Student Hub",
        "image_url": "/api/campus-banner/kuet/3",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 4,
        "title": "Academic Complex & Green Campus Lake",
        "caption": "Scenic Waterfront Engineering Campus",
        "image_url": "/api/campus-banner/kuet/4",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      }
    ],
    "units": [
      {
        "slug": "kuet-admission",
        "name": "KUET Admission Questions"
      }
    ]
  },
  "duet": {
    "slug": "duet",
    "group_slug": "engineering-universities",
    "group_name": "Engineering Universities",
    "name": "DUET (Dhaka University of Engineering & Technology)",
    "short_name": "DUET",
    "bn": "ঢাকা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়",
    "route": "/admission-test/engineering-universities/duet",
    "default_card": "/static/images/cards/uni-buet.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "DUET Main Gate & Administrative Building",
        "caption": "Gazipur Premier Diploma-to-BSc Engineering University",
        "image_url": "/api/campus-banner/duet/0",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 1,
        "title": "DUET Central Shaheed Minar",
        "caption": "Central Language Movement Tribute",
        "image_url": "/api/campus-banner/duet/1",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 2,
        "title": "Dr. Kudrat-E-Khuda Academic Building",
        "caption": "Main Engineering Faculty Complex",
        "image_url": "/api/campus-banner/duet/2",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 3,
        "title": "Old Academic Building & Campus Courtyard",
        "caption": "Heritage Academic Plaza",
        "image_url": "/api/campus-banner/duet/3",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 4,
        "title": "DUET Central Library & Auditorium",
        "caption": "Engineering Research & Seminar Hub",
        "image_url": "/api/campus-banner/duet/4",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      }
    ],
    "units": [
      {
        "slug": "1st-paper",
        "name": "1st Paper (Common Non-Departmental — Physics, Chemistry, Mathematics & English)"
      },
      {
        "slug": "2nd-paper-ce",
        "name": "2nd Paper(CE) (Civil Engineering)"
      },
      {
        "slug": "2nd-paper-cse",
        "name": "2nd Paper(CSE) (Computer Science & Engineering)"
      },
      {
        "slug": "2nd-paper-me-ipe-mme",
        "name": "2nd Paper(ME, IPE, MME) (Mechanical Engineering, Industrial & Production Engineering, Materials & Metallurgical Engineering)"
      },
      {
        "slug": "2nd-paper-eee",
        "name": "2nd Paper(EEE) (Electrical & Electronic Engineering)"
      },
      {
        "slug": "2nd-paper-te",
        "name": "2nd Paper(TE) (Textile Engineering)"
      },
      {
        "slug": "2nd-paper-arch",
        "name": "2nd Paper(Arch) (Architecture)"
      },
      {
        "slug": "2nd-paper-che",
        "name": "2nd Paper(ChE) (Chemical Engineering)"
      },
      {
        "slug": "2nd-paper-fe",
        "name": "2nd Paper(FE) (Food Engineering)"
      }
    ]
  },
  "butex": {
    "slug": "butex",
    "group_slug": "engineering-universities",
    "group_name": "Engineering Universities",
    "name": "BUTEX (Bangladesh University of Textiles)",
    "short_name": "BUTEX",
    "bn": "বাংলাদেশ টেক্সটাইল বিশ্ববিদ্যালয়",
    "route": "/admission-test/engineering-universities/butex",
    "default_card": "/static/images/cards/uni-buet.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "BUTEX Main Gate & Administrative Building (Tejgaon Campus)",
        "caption": "Flagship Textile Engineering University",
        "image_url": "/api/campus-banner/butex/0",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 1,
        "title": "BUTEX Central Shaheed Minar",
        "caption": "Campus Heritage Monument",
        "image_url": "/api/campus-banner/butex/1",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 2,
        "title": "Academic & Textile Engineering Laboratory Complex",
        "caption": "Specialized Yarn, Fabric & Wet Processing Labs",
        "image_url": "/api/campus-banner/butex/2",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 3,
        "title": "G. M. A. G. Osmani Hall & Campus Courtyard",
        "caption": "Student Residential & Activity Hub",
        "image_url": "/api/campus-banner/butex/3",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 4,
        "title": "BUTEX Auditorium & Central Library",
        "caption": "Modern Academic Resource Centre",
        "image_url": "/api/campus-banner/butex/4",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      }
    ],
    "units": [
      {
        "slug": "butex-admission",
        "name": "BUTEX Admission Questions"
      }
    ]
  },
  "mist": {
    "slug": "mist",
    "group_slug": "engineering-universities",
    "group_name": "Engineering Universities",
    "name": "MIST (Military Institute of Science and Technology)",
    "short_name": "MIST",
    "bn": "মিলিটারি ইনস্টিটিউট অব সায়েন্স অ্যান্ড টেকনোলজি",
    "route": "/admission-test/engineering-universities/mist",
    "default_card": "/static/images/cards/uni-buet.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "MIST Main Gate & Mirpur Cantonment Entrance",
        "caption": "Premier Disciplined Engineering Campus",
        "image_url": "/api/campus-banner/mist/0",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 1,
        "title": "Tower Building (Academic & Administrative Complex)",
        "caption": "Iconic High-Rise Faculty Tower",
        "image_url": "/api/campus-banner/mist/1",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 2,
        "title": "Plaza & Central Flag Monument",
        "caption": "Central Ceremonial Plaza",
        "image_url": "/api/campus-banner/mist/2",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 3,
        "title": "Osmany Hall & Student Residential Complex",
        "caption": "Modern Cadet & Student Residence",
        "image_url": "/api/campus-banner/mist/3",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 4,
        "title": "MIST Central Library & Engineering Laboratory Complex",
        "caption": "Advanced Research & Labs",
        "image_url": "/api/campus-banner/mist/4",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      }
    ],
    "units": [
      {
        "slug": "unit-a",
        "name": "Unit A (Engineering & Architecture — Combined)"
      },
      {
        "slug": "unit-b",
        "name": "Unit B (Architecture)"
      },
      {
        "slug": "unit-c",
        "name": "Unit C (Engineering)"
      }
    ]
  },
  "sust": {
    "slug": "sust",
    "group_slug": "science-and-technology",
    "group_name": "Science & Technology",
    "name": "SUST (Shahjalal University of Science and Technology)",
    "short_name": "SUST",
    "bn": "শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়",
    "route": "/admission-test/science-and-technology/sust",
    "default_card": "/static/images/cards/uni-gst.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Chetona '71 Sculpture (SUST Liberation War Memorial)",
        "caption": "Iconic Liberation War Sculpture at SUST Campus",
        "image_url": "/api/campus-banner/sust/0",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 1,
        "title": "SUST Central Shaheed Minar (hilltop Shaheed Minar with 101 stairs)",
        "caption": "Famous Scenic Hilltop Shaheed Minar of Sylhet",
        "image_url": "/api/campus-banner/sust/1",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 2,
        "title": "1-Kilometer Road (Kilo Road) & Main Gate",
        "caption": "Signature Tree-Lined Entrance Avenue",
        "image_url": "/api/campus-banner/sust/2",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 3,
        "title": "Dr. M. A. Wazed Miah IICT Building & Academic Complex",
        "caption": "Premier Computing, Science & Technology Hub",
        "image_url": "/api/campus-banner/sust/3",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 4,
        "title": "SUST Central Library & Gol Chattar",
        "caption": "Central Academic Plaza & Research Library",
        "image_url": "/api/campus-banner/sust/4",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      }
    ],
    "units": [
      {
        "slug": "unit-a-group-1",
        "name": "Unit A(Group 1)"
      },
      {
        "slug": "unit-a-group-2",
        "name": "Unit A(Group 2)"
      },
      {
        "slug": "unit-b",
        "name": "Unit B"
      }
    ]
  },
  "hstu": {
    "slug": "hstu",
    "group_slug": "science-and-technology",
    "group_name": "Science & Technology",
    "name": "HSTU (Hajee Mohammad Danesh Science and Technology University)",
    "short_name": "HSTU",
    "bn": "হাজী মোহাম্মদ দানেশ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়",
    "route": "/admission-test/science-and-technology/hstu",
    "default_card": "/static/images/cards/uni-gst.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "HSTU Main Gate & Administrative Building (Dr. M. A. Wazed Bhaban)",
        "caption": "Dinajpur Flagship Science & Technology Entrance",
        "image_url": "/api/campus-banner/hstu/0",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 1,
        "title": "HSTU Central Shaheed Minar",
        "caption": "Central Language Movement Monument",
        "image_url": "/api/campus-banner/hstu/1",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 2,
        "title": "TSC (Teacher-Student Centre) & Central Auditorium",
        "caption": "Student Cultural & Seminar Hub",
        "image_url": "/api/campus-banner/hstu/2",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 3,
        "title": "Kazi Nazrul Islam Academic Building & Green Campus Avenue",
        "caption": "Core Faculty Complex & Lush Walkway",
        "image_url": "/api/campus-banner/hstu/3",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 4,
        "title": "HSTU Central Library & Botanical Garden / Campus Lake",
        "caption": "Peaceful Academic Waterfront & Botanical Reserve",
        "image_url": "/api/campus-banner/hstu/4",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      }
    ],
    "units": [
      {
        "slug": "unit-a",
        "name": "Unit A (Agriculture, Fisheries, Veterinary & Animal Science)"
      },
      {
        "slug": "unit-b",
        "name": "Unit B (Computer Science & Engineering, Engineering & Science)"
      },
      {
        "slug": "unit-c",
        "name": "Unit C (Business Studies)"
      },
      {
        "slug": "unit-d",
        "name": "Unit D (Social Science & Humanities)"
      }
    ]
  },
  "medical": {
    "slug": "medical",
    "group_slug": "medical",
    "group_name": "Medical",
    "name": "Medical Admission (MBBS & BDS)",
    "short_name": "Medical",
    "bn": "মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষা",
    "route": "/admission-test/medical",
    "default_card": "/static/images/cards/uni-medical.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Bangladesh Medical University (BMU / former BSMMU)",
        "caption": "Shahbag, Dhaka • Premier Postgraduate Medical University",
        "image_url": "/api/campus-banner/medical/0",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 1,
        "title": "Chittagong Medical University (CMU)",
        "caption": "Chattogram • Specialized Regional Medical University",
        "image_url": "/api/campus-banner/medical/1",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 2,
        "title": "Rajshahi Medical University (RMU)",
        "caption": "Rajshahi • Northern Medical University Hub",
        "image_url": "/api/campus-banner/medical/2",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 3,
        "title": "Sylhet Medical University (SMU)",
        "caption": "Sylhet • Dedicated Health Sciences University",
        "image_url": "/api/campus-banner/medical/3",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 4,
        "title": "Khulna Medical University (KMU)",
        "caption": "Khulna • Southern Health Sciences University",
        "image_url": "/api/campus-banner/medical/4",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 5,
        "title": "Dhaka Medical College (DMC)",
        "caption": "Dhaka • Historic Premier Govt. Medical College (Est. 1946)",
        "image_url": "/api/campus-banner/medical/5",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 6,
        "title": "Sir Salimullah Medical College (SSMC)",
        "caption": "Mitford, Dhaka • Heritage Govt. Medical Institution",
        "image_url": "/api/campus-banner/medical/6",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 7,
        "title": "Shaheed Suhrawardy Medical College (ShSMC)",
        "caption": "Sher-e-Bangla Nagar, Dhaka • Major Tertiary Medical College",
        "image_url": "/api/campus-banner/medical/7",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 8,
        "title": "Mugda Medical College (MuMC)",
        "caption": "Mugda, Dhaka • Modern Government Medical College",
        "image_url": "/api/campus-banner/medical/8",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 9,
        "title": "Chittagong Medical College (CMC)",
        "caption": "Chattogram • Premier Port City Govt. Medical College",
        "image_url": "/api/campus-banner/medical/9",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 10,
        "title": "Rajshahi Medical College (RMC)",
        "caption": "Rajshahi • Leading Northern Govt. Medical College",
        "image_url": "/api/campus-banner/medical/10",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 11,
        "title": "Mymensingh Medical College (MMC)",
        "caption": "Mymensingh • Renowned Tertiary Teaching Hospital",
        "image_url": "/api/campus-banner/medical/11",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 12,
        "title": "Sylhet M. A. G. Osmani Medical College (SOMC)",
        "caption": "Sylhet • Flagship Medical College of Sylhet Division",
        "image_url": "/api/campus-banner/medical/12",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 13,
        "title": "Sher-e-Bangla Medical College (SBMC)",
        "caption": "Barishal • Premier Southern Govt. Medical College",
        "image_url": "/api/campus-banner/medical/13",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 14,
        "title": "Rangpur Medical College (RpMC)",
        "caption": "Rangpur • Major Northern Healthcare & Teaching Hub",
        "image_url": "/api/campus-banner/medical/14",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 15,
        "title": "Comilla Medical College (CuMC)",
        "caption": "Cumilla • Leading Eastern Govt. Medical College",
        "image_url": "/api/campus-banner/medical/15",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 16,
        "title": "Khulna Medical College (KMC)",
        "caption": "Khulna • Key Southwestern Govt. Medical College",
        "image_url": "/api/campus-banner/medical/16",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 17,
        "title": "Shaheed Ziaur Rahman Medical College (SZMC)",
        "caption": "Bogura • Prominent North Bengal Medical College",
        "image_url": "/api/campus-banner/medical/17",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 18,
        "title": "Faridpur Medical College (FMC)",
        "caption": "Faridpur • Dedicated Public Medical Institution",
        "image_url": "/api/campus-banner/medical/18",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 19,
        "title": "Dinajpur Medical College (DjMC)",
        "caption": "Dinajpur • Major Northern Teaching Medical College",
        "image_url": "/api/campus-banner/medical/19",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 20,
        "title": "Pabna Medical College (PMC)",
        "caption": "Pabna • Government Medical College & Hospital",
        "image_url": "/api/campus-banner/medical/20",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 21,
        "title": "Abdul Malek Ukil Medical College (AMUMC)",
        "caption": "Noakhali • Coastal Region Govt. Medical College",
        "image_url": "/api/campus-banner/medical/21",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 22,
        "title": "Cox's Bazar Medical College (CoxMC)",
        "caption": "Cox's Bazar • Scenic Coastal Govt. Medical College",
        "image_url": "/api/campus-banner/medical/22",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 23,
        "title": "Jashore Medical College (JMC)",
        "caption": "Jashore • Southwestern Public Medical College",
        "image_url": "/api/campus-banner/medical/23",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 24,
        "title": "Satkhira Medical College (SMC)",
        "caption": "Satkhira • Government Medical College",
        "image_url": "/api/campus-banner/medical/24",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 25,
        "title": "Shaheed Syed Nazrul Islam Medical College (SSNIMC)",
        "caption": "Kishoreganj • Haor Region Govt. Medical College",
        "image_url": "/api/campus-banner/medical/25",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 26,
        "title": "Kushtia Medical College (KuMC)",
        "caption": "Kushtia • Public Medical Education Complex",
        "image_url": "/api/campus-banner/medical/26",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 27,
        "title": "Sheikh Sayera Khatun Medical College (Gopalganj MC)",
        "caption": "Gopalganj • Government Medical College",
        "image_url": "/api/campus-banner/medical/27",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 28,
        "title": "Shaheed Tajuddin Ahmad Medical College (STAMC)",
        "caption": "Gazipur • Major Tertiary Public Medical College",
        "image_url": "/api/campus-banner/medical/28",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 29,
        "title": "Tangail Medical College (TMC)",
        "caption": "Tangail • Government Medical College",
        "image_url": "/api/campus-banner/medical/29",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 30,
        "title": "Jamalpur Medical College (JaMC)",
        "caption": "Jamalpur • Public Medical College & Teaching Hospital",
        "image_url": "/api/campus-banner/medical/30",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 31,
        "title": "Manikganj Medical College (MnMC)",
        "caption": "Manikganj • Government Medical College",
        "image_url": "/api/campus-banner/medical/31",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 32,
        "title": "Rangamati Medical College (RmMC)",
        "caption": "Rangamati • Hill Tracts Govt. Medical College",
        "image_url": "/api/campus-banner/medical/32",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 33,
        "title": "Patuakhali Medical College (PtMC)",
        "caption": "Patuakhali • Southern Coastal Govt. Medical College",
        "image_url": "/api/campus-banner/medical/33",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 34,
        "title": "Habiganj Medical College (HMC)",
        "caption": "Habiganj • Sylhet Division Public Medical College",
        "image_url": "/api/campus-banner/medical/34",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 35,
        "title": "Netrokona Medical College (NMC)",
        "caption": "Netrokona • Government Medical College",
        "image_url": "/api/campus-banner/medical/35",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 36,
        "title": "Nilphamari Medical College (NpMC)",
        "caption": "Nilphamari • Northern Public Medical College",
        "image_url": "/api/campus-banner/medical/36",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 37,
        "title": "Magura Medical College (MgMC)",
        "caption": "Magura • Government Medical College",
        "image_url": "/api/campus-banner/medical/37",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 38,
        "title": "Naogaon Medical College (NgMC)",
        "caption": "Naogaon • North Bengal Govt. Medical College",
        "image_url": "/api/campus-banner/medical/38",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 39,
        "title": "Chandpur Medical College (ChMC)",
        "caption": "Chandpur • Riverfront Public Medical College",
        "image_url": "/api/campus-banner/medical/39",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 40,
        "title": "Sunamganj Medical College (SuMC)",
        "caption": "Sunamganj • Haor Region Public Medical College",
        "image_url": "/api/campus-banner/medical/40",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 41,
        "title": "Armed Forces Medical College (AFMC)",
        "caption": "Dhaka Cantonment • Premier Military Medical College",
        "image_url": "/api/campus-banner/medical/41",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 42,
        "title": "Dhaka Dental College (DDC)",
        "caption": "Mirpur, Dhaka • Flagship Public Dental (BDS) College",
        "image_url": "/api/campus-banner/medical/42",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 43,
        "title": "Chittagong Medical College Dental Unit",
        "caption": "Chattogram • Leading Public BDS Dental Unit",
        "image_url": "/api/campus-banner/medical/43",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 44,
        "title": "Rajshahi Medical College Dental Unit",
        "caption": "Rajshahi • Prominent Public BDS Dental Unit",
        "image_url": "/api/campus-banner/medical/44",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      }
    ],
    "units": [
      {
        "slug": "medical-admission",
        "name": "Medical Admission Questions"
      }
    ]
  },
  "agricultural-universities": {
    "slug": "agricultural-universities",
    "group_slug": "agricultural-universities",
    "group_name": "Agricultural Universities",
    "name": "Agricultural Universities (ACAS)",
    "short_name": "ACAS",
    "bn": "কৃষি গুচ্ছ বিশ্ববিদ্যালয় (৯টি)",
    "route": "/admission-test/agricultural-universities",
    "default_card": "/static/images/cards/uni-gst.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Bangladesh Agricultural University (BAU)",
        "caption": "Mymensingh • Flagship Green Campus on the Brahmaputra",
        "image_url": "/api/campus-banner/agricultural-universities/0",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 1,
        "title": "Bangabandhu Sheikh Mujibur Rahman Agricultural University (BSMRAU / Gazipur Agricultural University)",
        "caption": "Gazipur • Premier Agricultural Research University",
        "image_url": "/api/campus-banner/agricultural-universities/1",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 2,
        "title": "Sher-e-Bangla Agricultural University (SAU)",
        "caption": "Sher-e-Bangla Nagar, Dhaka • Historic Agricultural Institution",
        "image_url": "/api/campus-banner/agricultural-universities/2",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 3,
        "title": "Sylhet Agricultural University (SylAU)",
        "caption": "Sylhet • Scenic Tilagarh Agricultural Campus",
        "image_url": "/api/campus-banner/agricultural-universities/3",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 4,
        "title": "Chattogram Veterinary and Animal Sciences University (CVASU)",
        "caption": "Chattogram • Specialized Veterinary & Food Science University",
        "image_url": "/api/campus-banner/agricultural-universities/4",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 5,
        "title": "Patuakhali Science and Technology University (PSTU)",
        "caption": "Dumki, Patuakhali • Southern Coastal Agri & Tech Campus",
        "image_url": "/api/campus-banner/agricultural-universities/5",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 6,
        "title": "Khulna Agricultural University (KAU)",
        "caption": "Khulna • Southwestern Agricultural Education Hub",
        "image_url": "/api/campus-banner/agricultural-universities/6",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 7,
        "title": "Habiganj Agricultural University (HAU)",
        "caption": "Habiganj • Modern Regional Agricultural University",
        "image_url": "/api/campus-banner/agricultural-universities/7",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 8,
        "title": "Kurigram Agricultural University (KuriAU)",
        "caption": "Kurigram • Northern Agricultural Research Campus",
        "image_url": "/api/campus-banner/agricultural-universities/8",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      }
    ],
    "units": [
      {
        "slug": "acas-admission",
        "name": "Agricultural Universities (ACAS) Admission Questions"
      }
    ]
  },
  "dhaka-central-university": {
    "slug": "dhaka-central-university",
    "group_slug": "dhaka-central-university",
    "group_name": "Dhaka Central University (7 College)",
    "name": "Dhaka Central University (7 College)",
    "short_name": "7 College",
    "bn": "ঢাকা সেন্ট্রাল ইউনিভার্সিটি (সাত কলেজ)",
    "route": "/admission-test/dhaka-central-university",
    "default_card": "/static/images/cards/uni-du.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Dhaka College",
        "caption": "New Market, Dhaka • Historic Institution Established in 1841",
        "image_url": "/api/campus-banner/dhaka-central-university/0",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 1,
        "title": "Eden Mohila College",
        "caption": "Azimpur, Dhaka • Premier Women's Higher Education Campus",
        "image_url": "/api/campus-banner/dhaka-central-university/1",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 2,
        "title": "Government Shaheed Suhrawardy College",
        "caption": "Laxmibazar, Old Dhaka • Historic Public College",
        "image_url": "/api/campus-banner/dhaka-central-university/2",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 3,
        "title": "Kabi Nazrul Government College",
        "caption": "Laxmibazar, Old Dhaka • Heritage Academic Institution",
        "image_url": "/api/campus-banner/dhaka-central-university/3",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 4,
        "title": "Begum Badrunnesa Government Girls' College",
        "caption": "Bakshibazar, Dhaka • Leading Women's Government College",
        "image_url": "/api/campus-banner/dhaka-central-university/4",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 5,
        "title": "Mirpur Government Bangla College",
        "caption": "Mirpur, Dhaka • Iconic Bengali-Medium Higher Education Campus",
        "image_url": "/api/campus-banner/dhaka-central-university/5",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 6,
        "title": "Government Titumir College",
        "caption": "Mohakhali, Dhaka • Largest Public College Campus in Dhaka",
        "image_url": "/api/campus-banner/dhaka-central-university/6",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      }
    ],
    "units": [
      {
        "slug": "science-unit",
        "name": "Science Unit"
      },
      {
        "slug": "arts-social-science-unit",
        "name": "Arts & Social Science Unit"
      },
      {
        "slug": "business-studies-unit",
        "name": "Business Studies Unit"
      }
    ]
  },
  "national-university": {
    "slug": "national-university",
    "group_slug": "national-university",
    "group_name": "National University",
    "name": "National University (NU) Admission",
    "short_name": "NU",
    "bn": "জাতীয় বিশ্ববিদ্যালয় ভর্তি পরীক্ষা",
    "route": "/admission-test/national-university",
    "default_card": "/static/images/cards/uni-gst.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "Rajshahi College",
        "caption": "Rajshahi • Top-Ranked Historic National University College",
        "image_url": "/api/campus-banner/national-university/0",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 1,
        "title": "Ananda Mohan College (Mymensingh)",
        "caption": "Mymensingh • Iconic Century-Old Academic Campus",
        "image_url": "/api/campus-banner/national-university/1",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 2,
        "title": "Carmichael College (Rangpur)",
        "caption": "Rangpur • Heritage Architectural Landmark of North Bengal",
        "image_url": "/api/campus-banner/national-university/2",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 3,
        "title": "Government Brojomohun (BM) College (Barishal)",
        "caption": "Barishal • Premier Southern Heritage Institution",
        "image_url": "/api/campus-banner/national-university/3",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 4,
        "title": "Chittagong College / Murari Chand (MC) College (Sylhet)",
        "caption": "Chattogram & Sylhet • Renowned Historic Affiliated Campuses",
        "image_url": "/api/campus-banner/national-university/4",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      }
    ],
    "units": [
      {
        "slug": "science-unit",
        "name": "Science Unit"
      },
      {
        "slug": "humanities-unit",
        "name": "Humanities Unit"
      },
      {
        "slug": "business-studies-unit",
        "name": "Business Studies Unit"
      }
    ]
  },
  "aviation-university": {
    "slug": "aviation-university",
    "group_slug": "aviation-university",
    "group_name": "Aviation University",
    "name": "Aviation University (AAUB)",
    "short_name": "AAUB",
    "bn": "অ্যাভিয়েশন অ্যান্ড অ্যারোস্পেস ইউনিভার্সিটি",
    "route": "/admission-test/aviation-university",
    "default_card": "/static/images/cards/uni-buet.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "AAUB Lalmonirhat Permanent Campus & Main Gate",
        "caption": "Dedicated Aviation & Aerospace Permanent Campus",
        "image_url": "/api/campus-banner/aviation-university/0",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 1,
        "title": "Aviation Hangar & Aircraft Engineering Training Facility",
        "caption": "Hands-On Propulsion & Airframe Training Hangar",
        "image_url": "/api/campus-banner/aviation-university/1",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 2,
        "title": "Academic & Aerospace Research Complex",
        "caption": "Avionics, Satellite & Aerospace Engineering Labs",
        "image_url": "/api/campus-banner/aviation-university/2",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 3,
        "title": "AAUB Central Shaheed Minar & Campus Plaza",
        "caption": "Central Heritage Monument & Courtyard",
        "image_url": "/api/campus-banner/aviation-university/3",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 4,
        "title": "Dhaka Old Airport Campus & Flight Simulation Lab",
        "caption": "Tejgaon Campus & Modern Flight Simulator Hub",
        "image_url": "/api/campus-banner/aviation-university/4",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      }
    ],
    "units": [
      {
        "slug": "aviation-admission",
        "name": "Aviation University Admission Questions"
      }
    ]
  },
  "private-universities": {
    "slug": "private-universities",
    "group_slug": "private-universities",
    "group_name": "Private Universities",
    "name": "Private Universities Admission",
    "short_name": "Private Uni",
    "bn": "বেসরকারি বিশ্ববিদ্যালয় ভর্তি পরীক্ষা",
    "route": "/admission-test/private-universities",
    "default_card": "/static/images/cards/uni-du.png",
    "slides": [
      {
        "slide_index": 0,
        "title": "North South University (NSU)",
        "caption": "Bashundhara, Dhaka • Premier Private University Campus",
        "image_url": "/api/campus-banner/private-universities/0",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 1,
        "title": "BRAC University (BRACU)",
        "caption": "Merul Badda, Dhaka • Iconic Sustainable Inner-City Campus",
        "image_url": "/api/campus-banner/private-universities/1",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 2,
        "title": "Ahsanullah University of Science and Technology (AUST)",
        "caption": "Tejgaon, Dhaka • Flagship Private Engineering University",
        "image_url": "/api/campus-banner/private-universities/2",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 3,
        "title": "Independent University, Bangladesh (IUB)",
        "caption": "Bashundhara, Dhaka • Liberal Arts, Business & Tech Campus",
        "image_url": "/api/campus-banner/private-universities/3",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      },
      {
        "slide_index": 4,
        "title": "East West University (EWU)",
        "caption": "Aftabnagar, Dhaka • Modern Urban Academic Complex",
        "image_url": "/api/campus-banner/private-universities/4",
        "colors": [
          "#064e3b",
          "#0f766e",
          "#f59e0b"
        ]
      },
      {
        "slide_index": 5,
        "title": "American International University-Bangladesh (AIUB)",
        "caption": "Kuratoli, Dhaka • Iconic Futuristic Circular Campus",
        "image_url": "/api/campus-banner/private-universities/5",
        "colors": [
          "#1e3a8a",
          "#2563eb",
          "#38bdf8"
        ]
      },
      {
        "slide_index": 6,
        "title": "Daffodil International University (DIU)",
        "caption": "Daffodil Smart City, Birulia • Expansive Green Tech Campus",
        "image_url": "/api/campus-banner/private-universities/6",
        "colors": [
          "#7c2d12",
          "#c2410c",
          "#fbbf24"
        ]
      },
      {
        "slide_index": 7,
        "title": "United International University (UIU)",
        "caption": "United City, Madani Avenue • Modern Eco-Campus",
        "image_url": "/api/campus-banner/private-universities/7",
        "colors": [
          "#4c1d95",
          "#7c3aed",
          "#f472b6"
        ]
      },
      {
        "slide_index": 8,
        "title": "University of Liberal Arts Bangladesh (ULAB)",
        "caption": "Mohammadpur, Dhaka • Permanent Green Campus",
        "image_url": "/api/campus-banner/private-universities/8",
        "colors": [
          "#0f172a",
          "#334155",
          "#10b981"
        ]
      },
      {
        "slide_index": 9,
        "title": "Southeast University / Stamford University",
        "caption": "Dhaka • Leading Private Undergraduate & Graduate Campuses",
        "image_url": "/api/campus-banner/private-universities/9",
        "colors": [
          "#881337",
          "#e11d48",
          "#fdba74"
        ]
      }
    ],
    "units": [
      {
        "slug": "north-south-university",
        "name": "North South University"
      },
      {
        "slug": "brac-university",
        "name": "BRAC University"
      },
      {
        "slug": "ahsanullah-university",
        "name": "Ahsanullah University"
      },
      {
        "slug": "iub",
        "name": "IUB"
      },
      {
        "slug": "east-west-university",
        "name": "East West University"
      },
      {
        "slug": "aiub",
        "name": "AIUB"
      }
    ]
  }
};

const ADMISSION_ROUTE_MAP = {
  "/admission-test/general-universities/dhaka-university": "dhaka-university",
  "/admission-test/general-universities/jagannath-university": "jagannath-university",
  "/admission-test/general-universities/jahangirnagar-university": "jahangirnagar-university",
  "/admission-test/general-universities/rajshahi-university": "rajshahi-university",
  "/admission-test/general-universities/chittagong-university": "chittagong-university",
  "/admission-test/general-universities/khulna-university": "khulna-university",
  "/admission-test/general-universities/cumilla-university": "cumilla-university",
  "/admission-test/general-universities/bup": "bup",
  "/admission-test/general-universities/gst-cluster": "gst-cluster",
  "/admission-test/engineering-universities/buet": "buet",
  "/admission-test/engineering-universities/cuet": "cuet",
  "/admission-test/engineering-universities/ruet": "ruet",
  "/admission-test/engineering-universities/kuet": "kuet",
  "/admission-test/engineering-universities/duet": "duet",
  "/admission-test/engineering-universities/butex": "butex",
  "/admission-test/engineering-universities/mist": "mist",
  "/admission-test/science-and-technology/sust": "sust",
  "/admission-test/science-and-technology/hstu": "hstu",
  "/admission-test/medical": "medical",
  "/admission-test/agricultural-universities": "agricultural-universities",
  "/admission-test/dhaka-central-university": "dhaka-central-university",
  "/admission-test/national-university": "national-university",
  "/admission-test/aviation-university": "aviation-university",
  "/admission-test/private-universities": "private-universities",
  "/admission-test/dhaka-central-university-7-college": "dhaka-central-university"
};

module.exports = { ADMISSION_MENU_TREE, ADMISSION_UNIVERSITIES, ADMISSION_ROUTE_MAP };
