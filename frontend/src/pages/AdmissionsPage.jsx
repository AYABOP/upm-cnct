import { useEffect, useRef, useState } from "react";
import PublicHeader from "../components/PublicHeader";
import "./AdmissionsPage.css";

const processSteps = [
  {
    id: "01",
    title: "Candidature en ligne",
    description:
      "Remplissez le formulaire de candidature et téléversez vos documents (diplômes, relevés de notes, CV, lettre de motivation).",
  },
  {
    id: "02",
    title: "Étude du dossier",
    description:
      "Notre commission académique examine votre dossier dans un délai de 5 à 10 jours ouvrables et vous informe du résultat.",
  },
  {
    id: "03",
    title: "Entretien personnalisé",
    description:
      "Un entretien individuel avec un responsable pédagogique pour mieux vous connaître et valider votre orientation.",
  },
  {
    id: "04",
    title: "Confirmation & inscription",
    description:
      "Après acceptation, finalisez votre inscription en réglant les frais de scolarité et en récupérant votre badge étudiant.",
  },
];

const docsByLevel = [
  {
    title: "Licence",
    items: ["Baccalauréat toutes séries", "Relevés de notes", "Copie CIN / Passeport", "Lettre de motivation", "2 photos d'identité"],
  },
  {
    title: "Master",
    items: [
      "Licence ou équivalent (Bac+3)",
      "Relevés de notes L1-L3",
      "CV détaillé",
      "Lettre de motivation",
      "Deux lettres de recommandation",
    ],
  },
  {
    title: "Doctorat",
    items: [
      "Master ou équivalent (Bac+5)",
      "Projet de recherche",
      "CV académique",
      "Publications (si disponibles)",
      "Validation du directeur de thèse",
    ],
  },
];

function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

export default function AdmissionsPage() {
  const [processRef, processVisible] = useReveal();
  const [docsRef, docsVisible] = useReveal();

  return (
    <div className="admissions-page">
      <PublicHeader activeItem="Admissions" />

      <section className="admissions-hero">
        <img
          src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=2200&q=80"
          alt="Campus UPM"
          className="hero-bg"
        />
        <div className="hero-overlay" />
        <div className="hero-content">
          <span className="hero-badge">ADMISSIONS</span>
          <h1>Rejoignez la Communauté UPM</h1>
          <p>Inscriptions ouvertes pour l'année académique 2025-2026. Processus simplifié et transparent.</p>
          <a href="#processus" className="hero-cta">Candidater Maintenant</a>
        </div>
      </section>

      <section id="processus" ref={processRef} className="admissions-process section">
        <div className="section-head">
          <span>PROCESSUS</span>
          <h2>Comment Candidater ?</h2>
        </div>
        <div className="steps-line" />
        <div className="steps-grid">
          {processSteps.map((step, index) => (
            <article key={step.id} className={`step-card ${processVisible ? "in" : ""}`} style={{ transitionDelay: `${index * 90}ms` }}>
              <div className="step-badge">{step.id}</div>
              <div className="step-icon">◌</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section ref={docsRef} className="admissions-docs section">
        <div className="section-head">
          <span>DOCUMENTS</span>
          <h2>Pièces Requises par Niveau</h2>
        </div>
        <div className="docs-grid">
          {docsByLevel.map((doc, index) => (
            <article key={doc.title} className={`docs-card ${docsVisible ? "in" : ""}`} style={{ transitionDelay: `${index * 100}ms` }}>
              <h3><span>◉</span>{doc.title}</h3>
              <ul>
                {doc.items.map((item) => <li key={item}>✓ {item}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
