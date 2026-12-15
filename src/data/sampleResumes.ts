export interface SampleResumeText {
  id: string;
  label: string;
  title: string;
  text: string;
}

export const SAMPLE_RESUMES: SampleResumeText[] = [
  {
    id: 'sample-python-flask',
    label: 'Aarav_Mehta_Backend_Resume.txt',
    title: 'Python / Flask / PostgreSQL Engineer',
    text: `AARAV MEHTA
Bengaluru, India | aarav.mehta.dev@gmail.com | +91 98450 22190 | linkedin.com/in/aaravmehta | github.com/amehta-py

PROFESSIONAL SUMMARY
Backend Engineer with 4.5 years of experience designing RESTful microservices in Python, Flask, and PostgreSQL. Built automated document parsing pipelines using spaCy and PDFPlumber for recruitment and fintech compliance teams.

TECHNICAL SKILLS
Languages: Python, SQL, Bash, JavaScript
Frameworks: Flask, spaCy, PDFPlumber, SQLAlchemy, FastAPI
Databases & Cloud: PostgreSQL, Redis, Docker, AWS (EC2, S3, RDS)
Tools: Git, Pytest, Celery, GitHub Actions

EXPERIENCE
Senior Software Engineer — FinParse Technologies (May 2023 - Present | Bengaluru)
- Built a Flask and Celery ingestion service parsing 15,000+ PDF invoices and resumes daily using PDFPlumber and custom spaCy NER models.
- Designed normalized PostgreSQL schemas with full-text tsvector indexes, improving candidate skill search latency by 65%.
- Automated unit and integration tests using Pytest and GitHub Actions CI.

Software Engineer — CloudBridge Solutions (Jul 2021 - Apr 2023 | Pune)
- Developed internal HR analytics APIs with Flask, SQLAlchemy, and PostgreSQL.
- Containerized Python services with Docker and deployed to AWS ECS.

EDUCATION
B.Tech in Computer Science and Engineering — NIT Karnataka, Surathkal (2021)
CGPA: 8.9 / 10.0

CERTIFICATIONS
AWS Certified Developer - Associate`,
  },
  {
    id: 'sample-data-eng',
    label: 'Hannah_Lindqvist_Data_Resume.txt',
    title: 'Data & Analytics Engineer',
    text: `HANNAH LINDQVIST
Chicago, IL | hannah.lindqvist@outlook.com | (312) 555-0194 | linkedin.com/in/hlindqvist

SUMMARY
Data Engineer with 6 years of experience building scalable ETL pipelines, warehouse modeling, and NLP text classification workflows in Python and PostgreSQL.

SKILLS
Python, SQL, dbt, Apache Airflow, Spark, PostgreSQL, Snowflake, BigQuery, Docker, Terraform, Pandas, Scikit-learn, Data Modeling

WORK HISTORY
Lead Data Engineer — MetricFlow Health (2022 - Present | Chicago, IL)
- Orchestrated daily Airflow DAGs ingesting 4M+ clinical records into PostgreSQL and Snowflake.
- Standardized candidate and provider credential normalization pipelines in Python.

Data Engineer — Midwest Retail Group (2020 - 2022 | Chicago, IL)
- Migrated legacy SQL Server reporting tables to PostgreSQL and dbt models.

EDUCATION
M.S. in Analytics — Northwestern University (2020)
B.S. in Mathematics — University of Illinois Urbana-Champaign (2018)`,
  },
  {
    id: 'sample-frontend',
    label: 'Sofia_Castellanos_Frontend_CV.txt',
    title: 'Senior Frontend Engineer',
    text: `SOFIA CASTELLANOS
New York, NY | sofia.castellanos@hey.com | (917) 555-0148 | github.com/sofiacast

PROFILE
Senior Frontend Engineer with 5+ years crafting accessible enterprise SaaS interfaces, design systems, and high-density data tables in TypeScript and React.

CORE COMPETENCIES
TypeScript, JavaScript, HTML, CSS, React, Next.js, Tailwind CSS, Vite, GraphQL, Vitest, Playwright, Accessibility (WCAG AA)

EXPERIENCE
Senior Frontend Engineer — LedgerDesk (2023 - Present | New York, NY)
- Led the rebuild of a multi-facet search workspace and keyboard-navigable table grid handling 50k+ rows.
- Partnered with backend teams to integrate REST and GraphQL search APIs.

Frontend Engineer — Studio North (2020 - 2023 | Brooklyn, NY)
- Built reusable accessible React component libraries and automated visual regression tests in Playwright.

EDUCATION
B.A. in Computer Science — New York University (2020), Magna Cum Laude`,
  },
];
