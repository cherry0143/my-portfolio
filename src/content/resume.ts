export type SkillCategoryId =
  | "programming"
  | "machine-learning"
  | "ai"
  | "libraries"
  | "data"
  | "tools";

export type Skill = {
  id: string;
  name: string;
  context: string;
  category: SkillCategoryId;
};

export type SkillCategory = {
  id: SkillCategoryId;
  label: string;
  shortLabel: string;
  color: string;
  description: string;
};

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  problem: string;
  outcome: string;
  stack: string[];
  highlights: string[];
  metrics: { value: string; label: string }[];
  github: string | null;
  live: string | null;
  visual: "risk" | "rag";
};

export type EducationItem = {
  institution: string;
  qualification: string;
  result: string;
  period: string;
  detail: string;
};

export type Certification = {
  title: string;
  issuer: string;
  date: string;
  details: string[];
  kind: "cloud" | "programming" | "research" | "design";
};

export type TimelineItem = {
  id: string;
  date: string;
  sortDate: string;
  type: "education" | "certification";
  title: string;
  organisation: string;
  summary: string;
  details?: string[];
};

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const resume = {
  name: "Emandi Chharan",
  shortName: "Chharan",
  initials: "EC",
  headline: "AI/ML Engineer",
  subheadline: "Generative AI & Applied Machine Learning",
  role: "Computer Science Engineering student",
  email: "pavanchharan@gmail.com",
  phone: "+91 90638 59849",
  phoneHref: "+919063859849",
  github: "https://github.com/cherry0143",
  githubLabel: "github.com/cherry0143",
  linkedin: "https://www.linkedin.com/in/emandi-chharan-6a7a973a7",
  linkedinLabel: "linkedin.com/in/emandi-chharan",
  resumePath: `${basePath}/resume/emandi-chharan-resume.pdf`,
  resumeFileName: "Emandi-Chharan-Resume.pdf",
  siteUrl: "https://cherry0143.github.io/my-portfolio",
  summary:
    "B.Tech Computer Science student building applied machine learning and Generative AI systems. Built a credit risk and anomaly detection pipeline that catches 52 of 54 suspicious accounts (96.3% recall, 0.999 ROC-AUC) at a 0.6% false-positive rate, and a RAG question-answering system (LangChain, ChromaDB, Groq API) that reaches 88% answer accuracy at 1.8s average latency.",
  summaryShort:
    "I build applied machine learning and Generative AI systems — from leakage-safe risk models to grounded retrieval pipelines — and measure them against held-out data.",
  focus:
    "Skilled in Python, scikit-learn, PyTorch, rigorous model evaluation, leakage-safe imbalanced-data handling, and semantic search.",
  heroTerminal: [
    "profile.load(\"emandi_chharan\")",
    "focus = [\"applied-ml\", \"generative-ai\", \"evaluation\"]",
    "projects.count = 2",
  ],
} as const;

export const skillCategories: SkillCategory[] = [
  {
    id: "programming",
    label: "Programming Languages",
    shortLabel: "Languages",
    color: "#00E5FF",
    description: "Core languages used to build models, services, and data workflows.",
  },
  {
    id: "machine-learning",
    label: "Applied Machine Learning",
    shortLabel: "ML",
    color: "#67E8F9",
    description: "Modeling, evaluation, and leakage-safe experimentation on real datasets.",
  },
  {
    id: "ai",
    label: "AI, Deep Learning & Generative AI",
    shortLabel: "AI / GenAI",
    color: "#8B5CF6",
    description: "Neural systems, retrieval architecture, embeddings, and grounded LLM output.",
  },
  {
    id: "libraries",
    label: "Libraries & Frameworks",
    shortLabel: "Libraries",
    color: "#A78BFA",
    description: "The Python and serving stack used across projects.",
  },
  {
    id: "data",
    label: "Data & Databases",
    shortLabel: "Data",
    color: "#2DD4BF",
    description: "Storage, semantic retrieval, and exploratory analysis.",
  },
  {
    id: "tools",
    label: "Tools & MLOps",
    shortLabel: "MLOps",
    color: "#E2E8F0",
    description: "Versioning, experiment tracking, packaging, and deployment.",
  },
];

export const skills: Skill[] = [
  { id: "python", name: "Python", context: "Primary language for ML pipelines, RAG services, and evaluation tooling.", category: "programming" },
  { id: "sql", name: "SQL", context: "Used to query and analyze Zepto product records alongside Pandas and NumPy.", category: "programming" },
  { id: "java", name: "Java", context: "Core programming language listed in the resume's technical stack.", category: "programming" },

  { id: "classification", name: "Classification", context: "Compared Logistic Regression, Random Forest, HistGradientBoosting, and a PyTorch MLP on SentinelPay.", category: "machine-learning" },
  { id: "anomaly-detection", name: "Anomaly Detection", context: "Evaluated an unsupervised Isolation Forest against supervised classifiers for rare-account detection.", category: "machine-learning" },
  { id: "isolation-forest", name: "Isolation Forest", context: "Used as the unsupervised baseline in the SentinelPay anomaly detection comparison.", category: "machine-learning" },
  { id: "clustering", name: "Clustering", context: "Applied KMeans with k=4 to segment accounts and located 65% of suspicious accounts in cluster 2.", category: "machine-learning" },
  { id: "kmeans", name: "KMeans", context: "Segmented 8,950 credit-card accounts into four behavioral clusters.", category: "machine-learning" },
  { id: "pca", name: "PCA", context: "Reduced dimensionality before clustering in the SentinelPay analysis.", category: "machine-learning" },
  { id: "evaluation", name: "Model Evaluation", context: "Worked with precision, recall, F1, ROC-AUC, and PR-AUC across held-out evaluations.", category: "machine-learning" },
  { id: "cross-validation", name: "Cross-Validation", context: "Used five-fold RandomizedSearchCV and cross-validation for tuning and threshold selection.", category: "machine-learning" },
  { id: "hyperparameter-tuning", name: "Hyperparameter Tuning", context: "Tuned Random Forest and HistGradientBoosting with RandomizedSearchCV.", category: "machine-learning" },
  { id: "smote", name: "SMOTE", context: "Applied SMOTE inside a pipeline so it was fit only on training folds, preventing leakage.", category: "machine-learning" },
  { id: "leakage-prevention", name: "Data Leakage Prevention", context: "Kept scaling and resampling inside training folds to preserve unbiased validation and test metrics.", category: "machine-learning" },
  { id: "feature-engineering", name: "Feature Engineering", context: "Selected 20 of 30 features using mutual information for the risk model.", category: "machine-learning" },
  { id: "threshold-optimization", name: "Threshold Optimization", context: "Tuned the decision threshold by cross-validation to prioritize recall on rare fraud cases.", category: "machine-learning" },
  { id: "imbalanced-learning", name: "Imbalanced Learning", context: "Handled a 3% positive class with leakage-safe resampling and recall-focused evaluation.", category: "machine-learning" },

  { id: "neural-networks", name: "Neural Networks", context: "Implemented a PyTorch MLP for the SentinelPay classifier comparison.", category: "ai" },
  { id: "pytorch-mlp", name: "PyTorch MLP", context: "Compared the MLP against classical models on held-out data.", category: "ai" },
  { id: "llms", name: "Large Language Models", context: "Used a Groq-hosted Llama 3.1 8B model for grounded question answering.", category: "ai" },
  { id: "rag", name: "Retrieval-Augmented Generation", context: "Built an end-to-end RAG pipeline over Zepto product data.", category: "ai" },
  { id: "langchain", name: "LangChain", context: "Orchestrated the retrieval chain in the Zepto product assistant.", category: "ai" },
  { id: "embeddings", name: "Embeddings", context: "Used all-MiniLM-L6-v2 embeddings for semantic search.", category: "ai" },
  { id: "semantic-search", name: "Semantic Search", context: "Retrieved top-k 5 chunks from ChromaDB with a 85% hit-rate@5.", category: "ai" },
  { id: "chunking", name: "Chunking Strategies", context: "Compared fixed-size and recursive character chunking on the same 100-question test set.", category: "ai" },
  { id: "prompt-engineering", name: "Prompt Engineering", context: "Engineered context-only prompts and a 'not found' fallback to improve answer accuracy.", category: "ai" },
  { id: "groq", name: "Groq API", context: "Served Llama 3.1 8B inference through the Groq API.", category: "ai" },

  { id: "scikit-learn", name: "scikit-learn", context: "Built pipelines, classifiers, scaling, feature selection, and evaluation with scikit-learn.", category: "libraries" },
  { id: "imbalanced-learn", name: "imbalanced-learn", context: "Applied SMOTE through imbalanced-learn inside training folds.", category: "libraries" },
  { id: "pytorch", name: "PyTorch", context: "Built and evaluated the neural-network classifier for SentinelPay.", category: "libraries" },
  { id: "pandas", name: "Pandas", context: "Cleaned and analyzed 1,000 Zepto product records.", category: "libraries" },
  { id: "numpy", name: "NumPy", context: "Supported numerical analysis in the Zepto data workflow.", category: "libraries" },
  { id: "matplotlib", name: "Matplotlib", context: "Listed in the resume's libraries and frameworks stack.", category: "libraries" },
  { id: "fastapi", name: "FastAPI", context: "Exposed the RAG pipeline through a /ask endpoint.", category: "libraries" },
  { id: "streamlit", name: "Streamlit", context: "Built a dashboard for single and batch credit-risk scoring.", category: "libraries" },

  { id: "mysql", name: "MySQL", context: "Listed in the resume's data and database stack.", category: "data" },
  { id: "chromadb", name: "ChromaDB", context: "Stored product embeddings and served semantic top-k retrieval.", category: "data" },
  { id: "eda", name: "Exploratory Data Analysis", context: "Found a 25% price variation and 15% out-of-stock rate across Zepto categories.", category: "data" },
  { id: "data-cleaning", name: "Data Cleaning", context: "Prepared product records for retrieval and analysis with Pandas and NumPy.", category: "data" },
  { id: "data-analysis", name: "Data Analysis", context: "Analyzed product prices, categories, and stock behavior across 1,000 records.", category: "data" },

  { id: "git", name: "Git", context: "Version control across applied ML and RAG projects.", category: "tools" },
  { id: "github", name: "GitHub", context: "Public repositories for SentinelPay and the Zepto RAG assistant.", category: "tools" },
  { id: "mlflow", name: "MLflow", context: "Tracked experiments and model versions for SentinelPay.", category: "tools" },
  { id: "wandb", name: "Weights & Biases", context: "Logged metrics, ROC/PR curves, and confusion matrices.", category: "tools" },
  { id: "docker", name: "Docker", context: "Containerized SentinelPay for deployment on Render and packaged the Zepto RAG service.", category: "tools" },
  { id: "render", name: "Render", context: "Deployed the containerized SentinelPay application.", category: "tools" },
  { id: "vscode", name: "VS Code", context: "Listed in the resume's tools and MLOps stack.", category: "tools" },
];

export const projects: Project[] = [
  {
    slug: "sentinelpay",
    title: "SentinelPay",
    subtitle: "ML-based credit risk & anomaly detection",
    summary:
      "An end-to-end machine learning pipeline that detects rare suspicious credit-card accounts without leaking information across folds.",
    problem:
      "Suspicious accounts are rare — only 3% of 8,950 accounts — so the system had to prioritize recall without inflating false positives or contaminating validation data.",
    outcome:
      "The tuned threshold caught 52 of 54 suspicious accounts at a 0.6% false-positive rate, with experiment tracking, a scoring dashboard, and a containerized deployment.",
    stack: ["scikit-learn", "PyTorch", "MLflow", "Weights & Biases", "Streamlit", "Docker"],
    highlights: [
      "Built the pipeline on 8,950 credit-card accounts, comparing supervised classifiers with an unsupervised Isolation Forest.",
      "Applied SMOTE and scaling inside a pipeline so they were fit only on training folds, preventing data leakage and keeping validation and test metrics unbiased.",
      "Selected 20 of 30 features using mutual information and tuned Random Forest and HistGradientBoosting with RandomizedSearchCV (5-fold), raising PR-AUC from 0.72 to 0.89.",
      "Compared Logistic Regression, Random Forest, HistGradientBoosting, Isolation Forest, and a PyTorch MLP; Logistic Regression performed best on the held-out test set (0.999 ROC-AUC, 0.977 PR-AUC, 0.897 F1) versus 0.91 PR-AUC for the MLP.",
      "Optimized the decision threshold with cross-validation to favor recall on rare fraud cases, catching 52 of 54 suspicious accounts (96.3% recall, 83.9% precision) at a 0.6% false-positive rate; analyzed errors with confusion matrices, ROC and PR curves, and feature importance.",
      "Applied PCA and KMeans (k=4) to segment accounts, finding 65% of suspicious accounts concentrated in cluster 2.",
      "Tracked experiments and model versions in MLflow and logged metrics, ROC/PR curves, and confusion matrices to Weights & Biases; built a Streamlit dashboard for single and batch scoring, then containerized and deployed it with Docker on Render.",
    ],
    metrics: [
      { value: "96.3%", label: "recall" },
      { value: "0.999", label: "ROC-AUC" },
      { value: "0.6%", label: "false-positive rate" },
    ],
    github: "https://github.com/cherry0143/SentinelPay",
    live: null,
    visual: "risk",
  },
  {
    slug: "zepto-rag",
    title: "Zepto Product RAG Assistant",
    subtitle: "Grounded retrieval-augmented question answering",
    summary:
      "A RAG service that turns 1,000 cleaned Zepto product records into grounded, low-latency answers instead of plausible guesses.",
    problem:
      "Product catalog questions need answers backed by retrieved context. The system had to improve retrieval quality, answer accuracy, and latency together rather than optimizing one at the expense of another.",
    outcome:
      "The final pipeline reached 88% answer accuracy and 85% hit-rate@5 on a 100-question test set at 1.8s average latency, served through a FastAPI endpoint.",
    stack: ["LangChain", "ChromaDB", "Groq API", "FastAPI", "Docker", "Pandas", "SQL"],
    highlights: [
      "Built a RAG pipeline with a LangChain retrieval chain, ChromaDB semantic search (all-MiniLM-L6-v2 embeddings, 500-character recursive chunks, top-k 5), and a Groq-hosted Llama 3.1 8B model.",
      "Reached 85% retrieval hit-rate@5 and 88% answer accuracy on a 100-question test set at 1.8s average latency.",
      "Improved answer accuracy by 12 points (76% to 88%, a 16% relative gain) by engineering grounded prompts with context-only answers and a 'not found' fallback, and by tuning top-k retrieval.",
      "Compared fixed-size and recursive character chunking on the same 100-question test set.",
      "Served the pipeline through a FastAPI /ask endpoint packaged in a Docker container.",
      "Cleaned and analyzed 1,000 Zepto product records with Pandas, NumPy, and SQL, finding a 25% variation in product prices across categories and a 15% out-of-stock rate through EDA.",
    ],
    metrics: [
      { value: "88%", label: "answer accuracy" },
      { value: "85%", label: "hit-rate@5" },
      { value: "1.8s", label: "average latency" },
    ],
    github: "https://github.com/cherry0143/Zepto-Capstone",
    live: null,
    visual: "rag",
  },
];

export const education: EducationItem[] = [
  {
    institution: "MVGR College of Engineering",
    qualification: "B.Tech in Computer Science and Engineering",
    result: "8.2 CGPA",
    period: "2024 – Present",
    detail:
      "Computer Science and Engineering foundation, applied to machine learning and Generative AI projects.",
  },
  {
    institution: "Tirumala Junior College",
    qualification: "Intermediate (MPC)",
    result: "88.5%",
    period: "2022 – 2024",
    detail: "Mathematics, Physics, and Chemistry foundation.",
  },
];

export const certifications: Certification[] = [
  {
    title: "AWS Artificial Intelligence Practitioner Learning Plan",
    issuer: "AWS Training & Certification",
    date: "May 2026",
    details: [
      "Fundamentals of Machine Learning and Artificial Intelligence",
      "Developing Machine Learning Solutions",
      "Developing Generative AI Solutions",
      "Optimizing Foundation Models",
      "Essentials of Prompt Engineering",
      "Exploring AI Use Cases and Applications",
      "Responsible AI Practices",
      "Security, Compliance, and Governance for AI Solutions",
    ],
    kind: "cloud",
  },
  {
    title: "Python Essentials 1",
    issuer: "Cisco Networking Academy",
    date: "February 2026",
    details: [],
    kind: "programming",
  },
  {
    title: "Quantum Fundamentals Program",
    issuer: "Amaravati Quantum Valley, Qubitech and WISER",
    date: "2026",
    details: ["4-week program", "1 academic credit"],
    kind: "research",
  },
  {
    title: "User Interface Design",
    issuer: "Cursa",
    date: "September 2026",
    details: [],
    kind: "design",
  },
  {
    title: "C Essentials 1",
    issuer: "Cisco Networking Academy",
    date: "May 2025",
    details: [],
    kind: "programming",
  },
];

export const timeline: TimelineItem[] = [
  {
    id: "intermediate",
    date: "2022 — 2024",
    sortDate: "2022-06",
    type: "education",
    title: "Intermediate (MPC)",
    organisation: "Tirumala Junior College",
    summary: "88.5% · Mathematics, Physics and Chemistry foundation.",
  },
  {
    id: "btech",
    date: "2024 — Present",
    sortDate: "2024-08",
    type: "education",
    title: "B.Tech, Computer Science and Engineering",
    organisation: "MVGR College of Engineering",
    summary: "8.2 CGPA · Focused on applied machine learning and Generative AI.",
  },
  {
    id: "c-essentials",
    date: "May 2025",
    sortDate: "2025-05",
    type: "certification",
    title: "C Essentials 1",
    organisation: "Cisco Networking Academy",
    summary: "Programming fundamentals certification.",
  },
  {
    id: "python-essentials",
    date: "February 2026",
    sortDate: "2026-02",
    type: "certification",
    title: "Python Essentials 1",
    organisation: "Cisco Networking Academy",
    summary: "Python programming fundamentals certification.",
  },
  {
    id: "quantum",
    date: "2026",
    sortDate: "2026-03",
    type: "certification",
    title: "Quantum Fundamentals Program",
    organisation: "Amaravati Quantum Valley · Qubitech · WISER",
    summary: "Completed a 4-week program carrying 1 academic credit.",
  },
  {
    id: "aws-ai",
    date: "May 2026",
    sortDate: "2026-05",
    type: "certification",
    title: "AWS Artificial Intelligence Practitioner Learning Plan",
    organisation: "AWS Training & Certification",
    summary:
      "Completed the full AI practitioner learning plan spanning ML fundamentals, generative AI, foundation model optimization, prompt engineering, responsible AI, and AI governance.",
    details: [
      "Fundamentals of Machine Learning and Artificial Intelligence",
      "Developing Machine Learning Solutions",
      "Developing Generative AI Solutions",
      "Optimizing Foundation Models",
      "Essentials of Prompt Engineering",
      "Exploring AI Use Cases and Applications",
      "Responsible AI Practices",
      "Security, Compliance, and Governance for AI Solutions",
    ],
  },
  {
    id: "ui-design",
    date: "September 2026",
    sortDate: "2026-09",
    type: "certification",
    title: "User Interface Design",
    organisation: "Cursa",
    summary: "Interface design certification.",
  },
];

export type ComponentKey = "cpu" | "gpu" | "ram" | "motherboard" | "ssd" | "neural" | "circuits";

export const componentInfo: Record<
  ComponentKey,
  { title: string; designation: string; description: string; skills: string[]; metric?: string }
> = {
  cpu: {
    title: "Logic Core",
    designation: "Programming & problem solving",
    description:
      "The logic layer. Python, SQL, and Java are the tools used to turn an ambiguous problem into an executable, testable system.",
    skills: ["Python", "SQL", "Java"],
  },
  gpu: {
    title: "Energy Chamber",
    designation: "AI & machine learning",
    description:
      "The applied intelligence layer: classification, anomaly detection, clustering, model evaluation, and leakage-safe experimentation.",
    skills: ["scikit-learn", "PyTorch", "Model Evaluation", "SMOTE"],
    metric: "0.999 ROC-AUC · SentinelPay",
  },
  ram: {
    title: "Ring Memory",
    designation: "Technical knowledge",
    description:
      "Working memory for libraries, frameworks, data transforms, and the details that make an experiment reproducible.",
    skills: ["Pandas", "NumPy", "scikit-learn", "FastAPI", "Streamlit"],
  },
  motherboard: {
    title: "Outer Shell",
    designation: "Engineering fundamentals",
    description:
      "The structural discipline behind every result: clean data, honest validation, reproducible experiments, and measured outcomes.",
    skills: ["Cross-Validation", "Data Leakage Prevention", "Feature Engineering"],
    metric: "8.2 CGPA · B.Tech CSE",
  },
  ssd: {
    title: "Fragment Archive",
    designation: "Projects & practical experience",
    description:
      "Stored proof of work. Two end-to-end systems, each taken from raw data to evaluation, serving, and deployment.",
    skills: ["SentinelPay", "Zepto RAG Assistant"],
  },
  neural: {
    title: "Neural Lattice",
    designation: "Generative AI expertise",
    description:
      "The retrieval and language layer: embeddings, semantic search, grounded prompts, and low-latency LLM inference.",
    skills: ["RAG", "LangChain", "ChromaDB", "Groq API", "Prompt Engineering"],
    metric: "88% answer accuracy · Zepto RAG",
  },
  circuits: {
    title: "Energy Network",
    designation: "Skills in relation",
    description:
      "No skill sits in isolation. Data flows from cleaning to modeling, then into evaluation, serving, and deployment.",
    skills: ["SQL", "scikit-learn", "MLflow", "FastAPI", "Docker", "Render"],
  },
};

export const navSections = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;

export const sectionIds = navSections.map((item) => item.id);
