import type { Metadata } from "next";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { education, resume, skillCategories, skills } from "@/content/resume";

export const metadata: Metadata = {
  title: "EMANDI CHHARAN — AI/ML Engineer",
  description:
    "Portfolio of Emandi Chharan, a Computer Science Engineering student building applied machine learning and Generative AI systems.",
};

export default function HomePage() {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: resume.name,
    jobTitle: resume.headline,
    description: resume.summary,
    email: `mailto:${resume.email}`,
    telephone: resume.phone,
    url: resume.siteUrl,
    sameAs: [resume.github, resume.linkedin],
    knowsAbout: skills.map((skill) => skill.name),
    alumniOf: education.map((item) => ({
      "@type": "CollegeOrUniversity",
      name: item.institution,
    })),
    hasCredential: [
      {
        "@type": "EducationalOccupationalCredential",
        name: "AWS Artificial Intelligence Practitioner Learning Plan",
        credentialCategory: "certificate",
        recognizedBy: { "@type": "Organization", name: "AWS Training & Certification" },
      },
      {
        "@type": "EducationalOccupationalCredential",
        name: "Python Essentials 1",
        credentialCategory: "certificate",
        recognizedBy: { "@type": "Organization", name: "Cisco Networking Academy" },
      },
    ],
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": resume.siteUrl,
    },
    subjectOf: {
      "@type": "ProfilePage",
      name: `${resume.name} — ${resume.headline}`,
      mainEntity: { "@type": "Person", name: resume.name },
    },
    specialty: skillCategories.map((category) => category.label),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
        }}
      />
      <PortfolioShell />
    </>
  );
}
