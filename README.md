# VeriText 🔍
### Analyze submissions. Detect similarities. Ensure academic integrity.

VeriText is a full-stack academic integrity and source code / text similarity review web application designed to help instructors review student submissions and detect plagiarism across assignments. Instead of relying on brittle manual checks or basic keyword matching, VeriText processes text answers and source code submissions through a server-side **N-gram tokenizer and Jaccard similarity coefficient engine**.

The platform includes instructor and student authentication, a protected assignment dashboard, code generation, submission processing for text and code answers, cross-submission pairwise matrix computation, persistent similarity reports, and an interactive review dashboard with a real-time similarity threshold slider. Application data is persisted in MongoDB Atlas and managed through a modular Express REST API.

* **Live Frontend (React):** [https://demoo-1r2n.onrender.com](https://demoo-1r2n.onrender.com/)
* **Live Backend API:** [https://veritext-backend-oe56.onrender.com](https://veritext-backend-oe56.onrender.com/)
* **API Endpoints base:** [https://veritext-backend-oe56.onrender.com/api](https://veritext-backend-oe56.onrender.com/api)
* **GitHub repository:** [rt2407-08/demoo](https://github.com/rt2407-08/demoo)

---

## 📦 Repository Folders (Evaluation Structure)

| Folder | Stage | Description |
| :--- | :--- | :--- |
| **`CE1/`** | Continuous Evaluation 1 | Vanilla **HTML5, CSS3, JavaScript**, and browser **`localStorage`** prototype (instructor & student portals, client-side similarity analysis, and report view). |
| **`CE2/`** | Continuous Evaluation 2 | Full **Node.js, Express, and MongoDB Atlas** backend following the **MVC** architecture with REST API endpoints, JWT auth, duplicate-submission checks, and N-gram/Jaccard similarity engine. |
| **`FE/`** | Final React Frontend | **React 19 + Vite** conversion of `CE1`, featuring React Router, Context state management (`AuthContext`, `ThemeContext`), dark/light theme toggle, and full integration with `CE2` APIs. |

**Team Contributors:** Aarti Thakur, Ishita Dahiya, Krrish Makkar

---

## Table of contents
* [Repository Folders](#-repository-folders-evaluation-structure)
* [Project overview](#-project-overview)
* [Features](#-features)
* [Screenshots](#-screenshots)
* [How VeriText works](#-how-veritext-works)
* [Technology stack](#-technology-stack)
* [Architecture](#-architecture)
* [Application Flow (Flowcharts)](#-application-flow-flowcharts)
* [Project structure](#-project-structure)
* [Run the project locally](#-run-the-project-locally)
* [Environment variables](#-environment-variables)
* [API reference](#-api-reference)
* [Similarity engine](#-similarity-engine)
* [Database collections](#-database-collections)
* [Testing with Postman](#-testing-with-postman)
* [Deployment](#-deployment)
* [Troubleshooting](#-troubleshooting)
* [Security and data notes](#-security-and-data-notes)
* [Project summary](#-project-summary)

---

## 🌟 Project overview

Evaluating academic submissions manually becomes impractical as class sizes scale. VeriText solves this challenge through an automated, server-driven workflow:

1. **Assignment creation:** The instructor creates an assignment with custom text and code questions, word/character constraints, target programming languages, and a baseline similarity threshold.
2. **Student submissions:** Students authenticate using their university roll numbers and submit text or source code answers.
3. **Server-side pipeline:** Submissions are validated on the server and stored securely in MongoDB Atlas.
4. **Algorithmic analysis:** The backend tokenizes all submissions into character and word $n$-grams, computes pairwise Jaccard similarity coefficients, and flags high-risk pairs.
5. **Interactive reporting:** Instructors review detailed comparisons on a dedicated report page equipped with a live threshold slider, 4 summary stat cards, and side-by-side monospace answer comparisons.

The frontend is built with HTML5, CSS3, modern JavaScript, and React (Vite). The backend uses Node.js, Express, and Mongoose, with MongoDB Atlas providing persistent cloud data storage.

---

## ✨ Features

### Account and session management
* **Role-based authentication:** Separate registration and login portals for instructors and students.
* **Roll number & email support:** Students can log in using either their official roll number or university email address.
* **Password security:** Passwords are encrypted with `bcryptjs` using 10 salt rounds prior to database persistence.
* **Stateless JWT tokens:** Cryptographically signed JSON Web Tokens (`HS256`) carrying user identity and role scopes (`instructor`, `student`).
* **Route protection:** Middleware guards ensure student endpoints and instructor administrative controls are strictly compartmentalized.

### Assignment management
* **Multi-question assignments:** Supports mixed assignments containing both descriptive text questions and programming tasks.
* **Programming language support:** Question-level language selection for Python, Java, C, C++, and JavaScript.
* **Automatic code generation:** Generates unique, human-readable assignment codes (e.g., `VT-6D8RZ6`) for student access.
* **Submission constraints:** Configurable minimum/maximum word counts and assignment-level baseline similarity thresholds.
* **Dashboard metrics:** Tracks active assignments, submission counts, and overall course integrity statistics.

### Student submission portal
* **Assignment code lookup:** Students fetch real-time assignment details and questions directly from the cloud backend.
* **Multi-question response:** Input fields dynamically render according to question types (text area or syntax-highlighted code editor).
* **Submission receipt:** Immediate confirmation with unique submission IDs and server timestamps.

### Similarity reports & analytics
* **Overall submission-pair similarity:** Computes pairwise similarity scores across all student submissions for an assignment.
* **Highest similarity alert card:** Instantly highlights the pair with the highest match percentage.
* **Interactive similarity threshold slider:** Real-time slider (0% to 100%) dynamically re-filters displayed pairs without page reloads.
* **Status indicators:** Automatic classification into `HIGH` (flagged), `REVIEW` (moderate), and `LOW` (safe) risk bands.
* **Question-by-question breakdown:** Detailed question-level similarity percentages comparing specific answers.
* **Side-by-side comparison toggle:** Monospace preformatted code diff blocks allowing instructors to inspect matching tokens side by side.

---

## 📸 Screenshots

### 1. Landing Page
![VeriText Landing Page](docs/screenshots/landing_page.png)

### 2. Instructor Dashboard & Similarity Reports
![Instructor Dashboard](docs/screenshots/instructor_dashboard.png)

### 3. Student Submission Portal
![Student Submission Portal](docs/screenshots/student_portal.png)

---

## 🔄 How VeriText works

A typical user workflow:

1. **Instructor registers or logs in:** The backend verifies credentials, signs a role-aware JWT token, and returns the instructor profile.
2. **Create an assignment:** The instructor specifies title, questions (text or code), target programming language, and similarity threshold. The server assigns an assignment code (e.g. `VT-6D8RZ6`).
3. **Students join and submit:** Students log in with their roll number, enter the assignment code, and submit their solutions.
4. **Backend ingestion:** Express validates incoming requests and persists submission records into MongoDB Atlas.
5. **Generate similarity report:** When the instructor accesses the report page, the backend retrieves all assignment submissions, runs the N-gram tokenization and Jaccard scoring engine, and builds a cross-submission pair matrix.
6. **Review & adjust:** The instructor reviews flagged submissions, adjusts the similarity threshold slider to filter pairs, and expands side-by-side answer comparisons.

---

## 🧰 Technology stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, JavaScript (ES6+), React, Vite | Multi-page portals, dashboards, threshold slider, dynamic report views |
| **API Server** | Node.js, Express.js | HTTP server, RESTful API routing, request validation |
| **Architecture** | MVC Pattern | Strict separation of Models, Views, Controllers, Routes, and Middleware |
| **Database** | MongoDB Atlas, Mongoose ODM | Cloud storage for users, assignments, submissions, and reports |
| **Similarity Engine** | Custom Server-Side N-Gram Tokenizer | Character and word n-gram generation and Jaccard similarity computation |
| **Authentication** | JSON Web Tokens (JWT), Bcrypt.js | Stateless role-based authorization and salted password hashing |
| **API Testing** | Postman / Thunder Client | Automated endpoint verification, response validation, and test suites |
| **Hosting** | Render.com | Cloud web service hosting with automatic branch deployments |

---

## 🏗️ Architecture

VeriText follows a strict **Model-View-Controller (MVC)** architectural pattern to ensure clean separation of concerns, scalability, and code maintainability:

```text
 ┌────────────────┐
 │    Frontend    │ <────── HTTP Requests / JSON Responses ──────> Express Server
 │ (React / Views)│
 └───────┬────────┘
         │
         ▼
 ┌────────────────┐
 │     Routes     │ ──────> URL Dispatching (/api/assignments, /api/submissions, etc.)
 └───────┬────────┘
         │
         ▼
 ┌────────────────┐
 │   Middleware   │ ──────> JWT Authentication Guard
 └───────┬────────┘
         │
         ▼
 ┌────────────────┐         ┌─────────────────────────┐
 │  Controllers   │ <─────> │   Algorithmic Engines   │ (ngramSimilarity.js)
 └───────┬────────┘         └─────────────────────────┘
         │
         ▼
 ┌────────────────┐
 │     Models     │ <─────> MongoDB Atlas (Mongoose ODM)
 └────────────────┘
```

### MVC Responsibilities:
* **Model:** Defines Mongoose database schemas, validation rules, and indexes (`Assignment`, `Submission`, `Student`, `Instructor`, `SimilarityReport`).
* **View:** The user interface presentation layer located in `FE/` (React + Vite) and `CE1/` (Vanilla HTML/CSS/JS + `localStorage`), providing interactive dashboards, real-time threshold filtering, and comparison tables.
* **Controller:** Contains core business logic, input sanitization, database queries, and response formatting (`CE2/src/controllers/`).
* **Route:** Maps HTTP methods and URL paths to specific controller handlers (`CE2/src/routes/`).
* **Middleware:** Performs cross-cutting tasks such as role-based JWT validation (`authMiddleware.js`).
* **Utils / Engines:** Standalone algorithmic logic (`ngramSimilarity.js`, `submissionCheck.js`) handles tokenization, normalization, Jaccard mathematics, and duplicate submission checks independently of HTTP controllers.

---

## 🔄 Application Flow (Flowcharts)

### 1. Complete User Journey

```mermaid
flowchart TD
    A["🌐 Open / (LandingPage)"] --> B{"Select Role"}

    B -->|"Instructor"| C{"Authenticated?"}
    C -->|"No"| D["🔐 Login / Signup (/login, /signup)"]
    D --> E["📊 Instructor Dashboard (/dashboard)"]
    C -->|"Yes"| E

    E --> F["➕ Create Assignment Modal"]
    E --> G["📁 Assignments View"]
    E --> H["📑 Similarity Reports"]

    F -->|"POST /api/assignments"| I["🏷️ Code VT-XXXXXX Generated"]
    G --> J["👁️ View Assignment Modal"]
    G --> K["🗑️ Delete Assignment"]

    H --> L["⚑ Flagged pairs (≥ 60%)"]
    H --> M["◷ Moderate (30–59%)"]
    H --> N["🎚️ Similarity Threshold Slider"]
    L --> O["🔍 Detailed Report & Side-by-Side Diff"]
    M --> O
    N --> O

    B -->|"Student"| P{"Authenticated?"}
    P -->|"No"| Q["🎓 Student Login / Signup (/student-login)"]
    Q --> R["📝 Student Portal (/student)"]
    P -->|"Yes"| R

    R --> S["🔑 Enter Assignment Code (VT-XXXXXX)"]
    S --> T["📤 Submit Text & Code Answers"]

    style A fill:#0ea5e9,color:#ffffff,stroke:#0284c7
    style E fill:#3b82f6,color:#ffffff,stroke:#2563eb
    style R fill:#14b8a6,color:#ffffff,stroke:#0d9488
    style I fill:#10b981,color:#ffffff,stroke:#059669
    style L fill:#ef4444,color:#ffffff,stroke:#dc2626
    style M fill:#f59e0b,color:#111827,stroke:#d97706
    style O fill:#6366f1,color:#ffffff,stroke:#4f46e5
```

### 2. Student Submission & Duplicate-Check Flow

```mermaid
flowchart TD
    A["🎓 Open Student Portal (/student)"] --> B["🔑 Enter Assignment Code (VT-XXXXXX)"]
    B --> C["GET /api/assignments/code/:code"]
    C --> D{"Already Submitted? (submissionCheck.js)"}

    D -->|"Yes"| E["⛔ 403 Error: Already Submitted"]
    D -->|"No"| F["📋 Render Text & Code Questions"]

    F --> G["✍️ Enter Answers & Word-Limit Check"]
    G --> H["📤 Click Submit Answers"]
    H --> I{"Client + Server Validation"}

    I -->|"Missing / Invalid Limits"| J["❌ Show Validation Error"]
    I -->|"Valid"| K["POST /api/submissions (CE2 Express + MongoDB)"]

    K --> L["💾 Save Submission Record"]
    L --> M["📊 Available to Instructor Similarity Matrix"]
    M --> N["✅ Submission Confirmed"]

    style A fill:#8b5cf6,color:#ffffff,stroke:#7c3aed
    style E fill:#ef4444,color:#ffffff,stroke:#dc2626
    style H fill:#0ea5e9,color:#ffffff,stroke:#0284c7
    style J fill:#ef4444,color:#ffffff,stroke:#dc2626
    style N fill:#10b981,color:#ffffff,stroke:#059669
```

### 3. N-Gram & Jaccard Similarity Engine Pipeline

```mermaid
flowchart TD
    A["📥 Load Assignment Submissions (M total)"] --> B["🔗 Build M(M-1)/2 Submission Pairs"]
    B --> C["🔄 For Each Question in Pair"]
    C --> D{"Question Type?"}

    D -->|"Text Answer"| E["🧹 Normalize Case & Strip Punctuation"]
    E --> F["🔤 Generate Word 3-Grams"]

    D -->|"Code Submission"| G["🧹 Strip Comments & Normalize Whitespace"]
    G --> H["🧩 Generate Token / Character N-Grams"]

    F --> I["📐 Compute Intersection |A ∩ B| & Union |A ∪ B|"]
    H --> I

    I --> J["📊 Jaccard Score J(A,B) = |A ∩ B| / |A ∪ B|"]
    J --> K["📈 Aggregate Overall Pair Similarity (0% – 100%)"]
    K --> L{"Classify Risk Band"}

    L -->|"≥ 60%"| M["🔴 High Similarity (Flagged pairs)"]
    L -->|"30% – 59%"| N["🟡 Moderate Similarity (30–59% tab)"]
    L -->|"< 30%"| O["🟢 Lower Similarity"]

    M --> P["📑 Render Table & Side-by-Side Comparison"]
    N --> P
    O --> P

    style D fill:#6366f1,color:#ffffff,stroke:#4f46e5
    style L fill:#6366f1,color:#ffffff,stroke:#4f46e5
    style M fill:#ef4444,color:#ffffff,stroke:#dc2626
    style N fill:#f59e0b,color:#111827,stroke:#d97706
    style O fill:#10b981,color:#ffffff,stroke:#059669
    style P fill:#0ea5e9,color:#ffffff,stroke:#0284c7
```

### 4. Client-Server API & Auth Routing Flow

```mermaid
flowchart LR
    A["⚛️ React App (FE) + ThemeContext"] --> B{"AuthContext & ProtectedRoute"}
    B -->|"Unauthenticated"| C["🔐 Redirect to Login"]
    B -->|"Valid Role & JWT"| D["🌐 api.js Request"]

    D --> E{"Window Hostname?"}
    E -->|"localhost / 127.0.0.1"| F["🖥️ http://127.0.0.1:5000/api"]
    E -->|"Render Production"| G["☁️ veritext-backend-oe56.onrender.com/api"]

    F --> H["⚙️ CE2 Express + JWT Middleware"]
    G --> H
    H --> I["🗄️ MongoDB Atlas (VeriText DB)"]
    I --> J["🔄 Update Dashboard / Portal UI"]

    style A fill:#0ea5e9,color:#ffffff,stroke:#0284c7
    style C fill:#ef4444,color:#ffffff,stroke:#dc2626
    style F fill:#3b82f6,color:#ffffff,stroke:#2563eb
    style G fill:#14b8a6,color:#ffffff,stroke:#0d9488
    style J fill:#10b981,color:#ffffff,stroke:#059669
```

---

## 🗂️ Project structure

```text
The_Assignment_Plagiarism/
├── CE1/                                    # Phase 1: Vanilla HTML, CSS, JS & localStorage
│   ├── css/style.css                       # Global styles & responsive layouts
│   ├── js/                                 # Client-side auth, similarity, and localStorage logic
│   ├── index.html                          # Landing page
│   ├── instructor.html                     # Instructor dashboard
│   ├── report.html                         # Similarity report page
│   ├── student.html                        # Student submission portal
│   ├── login.html / signup.html            # Instructor authentication pages
│   ├── student-login.html / student-signup.html
│   └── readme.md                           # CE1 notes
│
├── CE2/                                    # Phase 2: Node.js / Express / MongoDB MVC Backend
│   ├── src/
│   │   ├── controllers/                    # Business logic & request orchestration
│   │   │   ├── assignmentController.js     # Assignment CRUD & code generation
│   │   │   ├── instructorController.js     # Instructor signup & JWT login
│   │   │   ├── studentController.js        # Student signup & roll-number login
│   │   │   ├── submissionController.js     # Student submission processing & retrieval
│   │   │   └── similarityReportController.js # Pairwise n-gram report calculation
│   │   ├── middleware/                     # Request interceptors
│   │   │   ├── authMiddleware.js           # JWT role validation (instructor/student)
│   │   │   └── uploadMiddleware.js         # Multer in-memory storage for file uploads
│   │   ├── models/                         # Mongoose database schemas
│   │   │   ├── Assignment.js               # Questions, constraints, thresholds
│   │   │   ├── Instructor.js               # Instructor profiles with bcrypt passwords
│   │   │   ├── Student.js                  # Student profiles (roll number / email)
│   │   │   ├── Submission.js               # Student answers, file buffers, timestamps
│   │   │   └── SimilarityReport.js         # Pairwise similarity matrix & flags
│   │   ├── routes/                         # Modular REST API endpoints
│   │   │   ├── authRoutes.js               # Standard /api/auth routes
│   │   │   ├── assignmentRoutes.js         # Routes for /api/assignments
│   │   │   ├── instructorRoutes.js         # Routes for /api/instructors
│   │   │   ├── studentRoutes.js            # Routes for /api/students
│   │   │   ├── submissionRoutes.js         # Routes for /api/submissions
│   │   │   └── similarityReportRoutes.js   # Routes for /api/similarity-reports
│   │   ├── utils/                          # Algorithmic & validation utilities
│   │   │   ├── ngramSimilarity.js          # Server-side N-gram & Jaccard algorithm
│   │   │   └── submissionCheck.js          # Duplicate submission check helper
│   │   └── server.js                       # Express application & MongoDB connection
│   ├── .env.example                        # Safe template for environment variables
│   ├── package.json                        # Backend dependencies & scripts
│   └── server.js                           # Entry point forwarding to src/server.js
│
├── FE/                                     # Phase 3: React + Vite Frontend
│   ├── public/                             # Static SVGs and favicon assets
│   ├── src/
│   │   ├── assets/                         # Images and icons
│   │   ├── components/                     # Reusable UI components (common, dashboard, instructor, student)
│   │   ├── context/                        # AuthContext & ThemeContext
│   │   ├── pages/                          # Page views (Landing, Dashboard, Student, Auth)
│   │   ├── services/api.js                 # Backend API integration layer
│   │   ├── styles/                         # Modular CSS themes & layouts
│   │   ├── utils/                          # Client-side similarity & submission parsing
│   │   ├── App.jsx                         # React Router root component
│   │   └── main.jsx                        # React DOM mounting
│   ├── index.html                          # Vite HTML entry
│   ├── package.json                        # Frontend dependencies (React, Vite)
│   └── vite.config.js                      # Vite configuration
│
├── docs/                                   # Documentation screenshots
│   └── screenshots/                        # UI screenshots embedded in README
├── .gitignore                              # Protects secrets (.env), node_modules & build artifacts
└── README.md                               # Project documentation
```

---

## 🚀 Run the project locally

### Prerequisites
* **Node.js** (v18.x or later installed)
* **npm** (v9.x or later installed)
* **MongoDB Atlas** database connection string (or local MongoDB on port 27017)
* **Git** installed on your system

### 1. Clone the repository
```bash
git clone https://github.com/rt2407-08/demoo.git
cd demoo
```

### 2. Install backend dependencies (`CE2`)
```bash
cd CE2
npm install
```

### 3. Create the environment file
Create a file named `.env` inside the `CE2/` directory:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.g6nere2.mongodb.net/VeriText?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_2026
```
*(Replace placeholders with your real MongoDB Atlas credentials. Never commit `.env` to GitHub).*

### 4. Start the backend server
For development with automatic reload:
```bash
npm run dev
```
Or run standard production start:
```bash
npm start
```
The backend binds to `0.0.0.0` and listens on port `5000` by default:
* Local server: `http://localhost:5000`
* Local API base: `http://localhost:5000/api`

### 5. Start the React frontend (`FE`)
Open a separate terminal:
```bash
cd FE
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. All API requests from the React frontend communicate with the `CE2` backend.

*(To view the Phase 1 `CE1` vanilla JS + `localStorage` version, open `CE1/index.html` in a browser or serve `CE1/` with a static server.)*

### 6. Confirm local connectivity
Verify that the server and database are functioning by sending a GET request:
```bash
curl http://localhost:5000/api
```
Response:
```json
{
  "success": true,
  "message": "VeriText backend API is live and operational!",
  "database": "connected"
}
```

---

## 🔐 Environment variables

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `MONGODB_URI` | **Yes** | MongoDB Atlas cloud connection string |
| `JWT_SECRET` | **Yes** | Secret cryptographic key used to sign and verify JSON Web Tokens |
| `PORT` | Local default | Server port; defaults to `5000` when not provided |

### Production Environment Notes
Configure `MONGODB_URI`, `JWT_SECRET`, and `PORT` in the Render Web Service Environment settings. Render dynamically provides `PORT` (or defaults to `5000`). Never paste secrets into public commits, screenshots, or README examples.

---

## 🔌 API reference

All API responses are formatted in JSON. Authentication endpoints issue signed JWT tokens. Protected instructor and student endpoints require the standard `Authorization: Bearer <token>` header.

* **Production API Base:** `https://veritext-backend-oe56.onrender.com/api`
* **Local API Base:** `http://localhost:5000/api`

### Health & Discovery
| Method | Endpoint | Description | Access |
| :---: | :--- | :--- | :---: |
| `GET` | `/` | Root health check & database state | Public |
| `GET` | `/api` | Operational endpoints directory & database connection | Public |
| `GET` | `/api/health` | Service uptime and MongoDB connectivity | Public |

### Authentication
| Method | Endpoint | Description | Access |
| :---: | :--- | :--- | :---: |
| `POST` | `/api/auth/signup` / `/api/auth/register` | Register instructor account (standard auth alias) | Public |
| `POST` | `/api/auth/login` | Authenticate instructor & return JWT token | Public |
| `POST` | `/api/instructors/signup` / `/register` | Register new instructor account | Public |
| `POST` | `/api/instructors/login` | Authenticate instructor & return JWT token | Public |
| `GET` | `/api/instructors/me` | Fetch authenticated instructor profile | Instructor |
| `POST` | `/api/students/signup` / `/register` | Register student (requires unique student ID & email) | Public |
| `POST` | `/api/students/login` | Authenticate student via roll number or email | Public |
| `GET` | `/api/students/me` | Fetch authenticated student profile | Student |

Example Instructor Login Request:
```json
POST /api/instructors/login
Content-Type: application/json

{
  "email": "proftest@university.edu",
  "password": "Password123!"
}
```

Example Instructor Login Response:
```json
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "instructor": {
    "id": "6ade311284d7da25b8f5832c",
    "name": "Prof Test",
    "email": "proftest@university.edu",
    "role": "instructor"
  }
}
```

### Assignments
| Method | Endpoint | Description | Access |
| :---: | :--- | :--- | :---: |
| `GET` | `/api/assignments` | List assignments (supports `?instructorId=` query) | Public |
| `POST` | `/api/assignments` | Create assignment with questions and threshold | Instructor |
| `GET` | `/api/assignments/code/:code` | Fetch assignment by alphanumeric code (e.g. `VT-6D8RZ6`; checks duplicate submission when student token/query is provided) | Public / Optional JWT |
| `PATCH` | `/api/assignments/:id` | Update assignment settings or threshold | Instructor |
| `DELETE` | `/api/assignments/:id` | Delete assignment record | Instructor |

### Submissions
| Method | Endpoint | Description | Access |
| :---: | :--- | :--- | :---: |
| `GET` | `/api/submissions` | Retrieve all submissions | Public |
| `GET` | `/api/submissions/assignment/:assignmentId` | Retrieve submissions for a specific assignment | Public |
| `POST` | `/api/submissions` | Submit answers (JSON body, enforces one submission per student) | Student / Optional JWT |

Example JSON Submission Request:
```json
POST /api/submissions
Content-Type: application/json

{
  "assignmentId": "6ade15f0c083d01645fb3d17",
  "studentName": "Rohan Verma",
  "studentId": "2410993161",
  "content": "Question 1 (Java):\nQuestion: write a code\nAnswer:\npublic class Solution { ... }"
}
```

### Similarity Reports
| Method | Endpoint | Description | Access |
| :---: | :--- | :--- | :---: |
| `POST` | `/api/similarity-reports` | Persist a similarity report record | Instructor |
| `GET` | `/api/similarity-reports` | List all persisted similarity reports | Instructor |
| `GET` | `/api/similarity-reports/assignment/:id` | Compute/retrieve server-side N-gram similarity report for an assignment | Instructor |
| `GET` | `/api/similarity-reports/submission/:submissionId` | Retrieve similarity reports linked to a submission | Instructor |
| `GET` | `/api/assignments/:id/similarity-report` | Compute/retrieve similarity report by assignment ID or code | Instructor |

Example Similarity Report Response:
```json
{
  "success": true,
  "report": {
    "assignmentCode": "VT-6D8RZ6",
    "assignmentTitle": "Mid sem",
    "totalSubmissions": 5,
    "totalComparisons": 10,
    "flaggedCount": 6,
    "averageSimilarity": 60,
    "highestSimilarity": 100,
    "flaggedPairs": [
      {
        "studentA": "Rohan Verma",
        "studentIdA": "2410993161",
        "studentB": "Aarti Thakur",
        "studentIdB": "2410993160",
        "similarity": 100,
        "status": "HIGH",
        "questionDetails": [
          {
            "questionIndex": 1,
            "similarity": 100
          }
        ]
      }
    ]
  }
}
```

---

## 🧠 Similarity engine

The plagiarism detection engine runs server-side in `CE2/src/utils/ngramSimilarity.js`. It executes a four-stage analysis:

### 1. Preprocessing & Normalization
* **Text Answers:** Normalizes letter cases, strips leading/trailing punctuation, and condenses multiple whitespace characters into single spaces.
* **Code Submissions:** Strips single-line (`//`, `#`) and multi-line (`/* ... */`) comments, normalizes bracket formatting, and ignores variable indentation differences.

### 2. N-Gram Generation
The normalized string is sliced into overlapping sequences of $N$ tokens:
* Word $n$-grams (default: $N = 3$) for descriptive English answers.
* Character $n$-grams (default: $N = 4$ or $5$) for programming source code to capture structural syntactic flow.

### 3. Jaccard Similarity Calculation
For two submission token sets $A$ and $B$, the engine computes the Jaccard similarity index:

$$J(A, B) = \frac{|A \cap B|}{|A \cup B|} = \frac{|A \cap B|}{|A| + |B| - |A \cap B|}$$

* **Score:** Range $0\%$ to $100\%$.
* **Intersection ($|A \cap B|$):** Count of common identical $n$-grams.
* **Union ($|A \cup B|$):** Total count of unique $n$-grams across both submissions.

### 4. Pairwise Comparison Matrix
For $M$ submissions, the engine evaluates all $\frac{M(M-1)}{2}$ unique unordered pairs across all assignment questions. If a pair's aggregated score is greater than or equal to the assignment's threshold ($\tau$), the pair is marked `HIGH` and added to `flaggedPairs`.

---

## 💾 Database collections

| Collection | Purpose | Key Attributes |
| :--- | :--- | :--- |
| `instructors` | Faculty accounts & authentication | `name`, `email`, `password` (bcrypt), `department`, `role: "instructor"` |
| `students` | Student accounts & enrollment | `name`, `studentId` (roll number), `email`, `password` (bcrypt), `role: "student"` |
| `assignments` | Assignment definitions & constraints | `title`, `assignmentCode`, `questions` (array), `similarityThreshold`, `instructorId` |
| `submissions` | Student submissions | `assignmentId`, `studentName`, `studentId`, `content`, `submittedAt` |
| `similarityreports` | Persisted cross-submission analysis | `assignmentId`, `assignmentCode`, `totalSubmissions`, `flaggedCount`, `pairs` |

---

## 🧪 Testing with Postman

A pre-built Postman collection is configured to test the full API lifecycle:

1. **Health Check:** `GET /` and `GET /api` — verify database connection returns `"database": "connected"`.
2. **Instructor Auth:** `POST /api/instructors/login` — authenticate and copy the returned JWT token.
3. **Create Assignment:** `POST /api/assignments` — add `Authorization: Bearer <token>` and create an assignment. Note the returned `assignmentCode` (e.g. `VT-6D8RZ6`).
4. **Student Auth:** `POST /api/students/login` — log in with roll number `2410993999`.
5. **Submit Answers:** `POST /api/submissions` — submit JSON answers.
6. **Generate Report:** `GET /api/assignments/:id/similarity-report` — view computed similarity scores, average percentages, and flagged pairs.

### Postman Notes:
* Set collection variable `baseUrl` to `https://veritext-backend-oe56.onrender.com/api` for cloud testing, or `http://localhost:5000/api` for local testing.

---

## ☁️ Deployment

### Current Live Services
| Component | Hosting Provider | URL | Status |
| :--- | :--- | :--- | :---: |
| **Frontend (React)** | Render.com | [https://demoo-1r2n.onrender.com](https://demoo-1r2n.onrender.com/) | ✅ Live |
| **Backend API** | Render.com | [https://veritext-backend-oe56.onrender.com](https://veritext-backend-oe56.onrender.com/) | ✅ Live |
| **Database** | MongoDB Atlas | Cloud Cluster (`0.0.0.0/0` Whitelist) | ✅ Connected |
| **Source Code** | GitHub | [rt2407-08/demoo](https://github.com/rt2407-08/demoo) | ✅ Active |

### Deploying Backend (`CE2`) on Render.com
1. Connect your GitHub repository to Render as a **Web Service**.
2. Configure build and start parameters:
   * **Root Directory:** `CE2`
   * **Build Command:** `npm install`
   * **Start Command:** `npm start` (or `node src/server.js`)
3. Add environment variables in the Render dashboard:
   * `PORT`: `5000`
   * `MONGODB_URI`: `mongodb+srv://<user>:<password>@cluster0.g6nere2.mongodb.net/VeriText?retryWrites=true&w=majority`
   * `JWT_SECRET`: `your_super_secret_jwt_key_2026`
4. In MongoDB Atlas **Network Access**, ensure `0.0.0.0/0` (Allow Access from Anywhere) is active so Render's dynamic cloud IP addresses can connect.

### Deploying Frontend (`FE`) on Render.com
1. Connect `rt2407-08/demoo` (`main` branch) to Render as a **Static Site**.
2. Configure build and publish settings:
   * **Root Directory:** `FE`
   * **Build Command:** `npm install && npm run build`
   * **Publish Directory:** `dist`
3. Under **Redirects/Rewrites**, add the SPA fallback rule so React Router paths work on direct access and refresh:
   * **Source:** `/*` → **Destination:** `/index.html` → **Action:** `Rewrite`

---

## 🛠️ Troubleshooting

| Symptom | Cause | Solution |
| :--- | :--- | :--- |
| **502 Bad Gateway** | Render free tier service is spinning up after inactivity | Wait 30–50 seconds for container spin-up and refresh. Free-tier containers enter sleep mode after 15 minutes of idle time. |
| **401 Unauthorized** | Missing or expired JWT token | Log in via `/api/instructors/login` or `/api/students/login` and include `Authorization: Bearer <token>` in the header. |
| **Cannot GET /api** | Outdated server route | Ensure `app.get(["/", "/api"], ...)` is deployed in `server.js`. |
| **MongoDB connection error** | Atlas IP whitelist or invalid URI | Verify that `0.0.0.0/0` is whitelisted in MongoDB Atlas Network Access and confirm database credentials in `MONGODB_URI`. |
| **CORS Network Error** | Missing origin headers | `server.js` includes `app.use(cors())` to permit cross-origin requests from frontend origins. |
| **Local Port 5000 in use** | An existing Node process is running | Run `lsof -i :5000` and `kill -9 <PID>` to free up the port, or change `PORT` in `.env`. |

---

## 🔒 Security and data notes

* **Keep `.env` out of Git:** Production secrets (`MONGODB_URI`, `JWT_SECRET`) must never be committed to public repositories. Verified `.gitignore` rules protect `.env` files.
* **Password Hashing:** Passwords are never stored in plaintext. `bcryptjs` is applied server-side with 10 salt rounds before database persistence.
* **Stateless Authorization:** Secure JWT signatures prevent client-side credential spoofing. Token expiration ensures stale sessions expire automatically.

---

## 📌 Project summary

VeriText delivers full-stack academic integrity verification, automated submission ingestion, multi-language code similarity detection, and interactive reporting in one cohesive platform. Its MVC architecture cleanly decouples client views from backend routing and algorithmic computation, creating an extensible foundation for academic integrity management.

---

## 🔗 Live Application Links

* **Live Frontend Application:** [https://demoo-1r2n.onrender.com](https://demoo-1r2n.onrender.com/)
* **Live Backend Service:** [https://veritext-backend-oe56.onrender.com](https://veritext-backend-oe56.onrender.com/)
* **API Endpoints Directory:** [https://veritext-backend-oe56.onrender.com/api](https://veritext-backend-oe56.onrender.com/api)
* **Sample Live Similarity Report:** [https://veritext-backend-oe56.onrender.com/api/assignments/VT-6D8RZ6/similarity-report](https://veritext-backend-oe56.onrender.com/api/assignments/VT-6D8RZ6/similarity-report)
* **GitHub Repository:** [https://github.com/rt2407-08/demoo](https://github.com/rt2407-08/demoo)
