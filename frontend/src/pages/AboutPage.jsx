import { useEffect, useRef, useState } from "react";
import heroCampus from "../assets/hero-campus.png";
import PublicHeader from "../components/PublicHeader";
import "./AboutPage.css";

const stats = [
  { value: "2005", label: "Année de fondation" },
  { value: "3000+", label: "Étudiants actifs" },
  { value: "9", label: "Pôles de formation" },
  { value: "60+", label: "Programmes" },
];

const timeline = [
  { year: "2005", title: "Fondation de l'UPM", text: "Naissance de l'université autour d'une vision académique d'excellence au Maroc." },
  { year: "2009", title: "Expansion des filières", text: "Ouverture de nouveaux pôles et structuration d'une offre pluridisciplinaire." },
  { year: "2013", title: "Ouverture internationale", text: "Partenariats universitaires et premiers échanges Europe-Afrique." },
  { year: "2017", title: "Reconnaissance officielle d'État", text: "Équivalence officielle des diplômes accordée par le Ministère marocain." },
  { year: "2020", title: "Expansion au Sénégal", text: "Ouverture du campus UPM Dakar et accélération de la dimension panafricaine." },
  { year: "2025", title: "20 ans d'excellence", text: "UPM célèbre 20 ans d'innovation, d'impact académique et d'ouverture internationale." },
];

const values = [
  { title: "Innovation pédagogique", text: "Méthodes d'enseignement modernes reliant théorie, pratique et numérique." },
  { title: "Ouverture internationale", text: "Partenariats actifs avec des universités d'Europe, d'Amérique et d'Afrique." },
  { title: "Excellence académique", text: "Un corps professoral reconnu et engagé dans la transmission du savoir." },
  { title: "Ancrage marocain", text: "Une identité locale forte ouverte sur la richesse africaine et mondiale." },
];

const accreditations = [
  { title: "Ministère de l'Éducation Nationale", text: "Reconnaissance officielle depuis 2017" },
  { title: "Diplômes équivalents État", text: "Licence, Master & Doctorat reconnus" },
  { title: "Présence Internationale", text: "Maroc & Sénégal — Dakar campus" },
  { title: "Campus Accrédité", text: "Km 13, Route d'Amizmiz, Marrakech" },
];

function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, visible];
}

export default function AboutPage() {
  const [heroRef, heroVisible] = useReveal();
  const [historyRef, historyVisible] = useReveal();
  const [timelineRef, timelineVisible] = useReveal();
  const [valuesRef, valuesVisible] = useReveal();
  const [accRef, accVisible] = useReveal();
  const [ctaRef, ctaVisible] = useReveal();

  return (
    <div className="about-page">
      <PublicHeader activeItem="A propos" />

      <section ref={heroRef} className="about-hero">
        <img src={heroCampus} alt="UPM Marrakech" className="about-hero-bg" />
        <div className="about-hero-overlay" />
        <div className="about-hero-content">
          <span className={`about-badge ${heroVisible ? "in" : ""}`}>À PROPOS DE L'UPM</span>
          <h1>
            <span className={heroVisible ? "line in" : "line"}>Vingt ans au service</span>
            <span className={heroVisible ? "line gold in delay" : "line gold"}>de l'Excellence Africaine</span>
          </h1>
          <p className={heroVisible ? "in delay-2" : ""}>
            Fondée en 2005 par Mohamed Kabbadj, l'Université Privée de Marrakech forme les leaders de demain avec des
            diplômes reconnus par l'État marocain et une présence internationale au Maroc et au Sénégal.
          </p>
          <div className="hero-stats">
            {stats.map((s, i) => (
              <article key={s.label} className={`glass-card ${heroVisible ? "in" : ""}`} style={{ transitionDelay: `${i * 90}ms` }}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section ref={historyRef} className="about-history">
        <div className={`history-text ${historyVisible ? "in" : ""}`}>
          <div className="history-tabs">
            <button type="button" className="active">Notre Histoire</button>
          </div>
          <h2>L'UPM, née d'une vision audacieuse</h2>
          <p>
            En 2005, Mohamed Kabbadj pose la première pierre d'un projet éducatif ambitieux : offrir à la jeunesse
            marocaine et africaine une formation supérieure alliant rigueur académique et ouverture sur le monde.
          </p>
          <p>
            En 2017, le Ministère marocain de l'Éducation Nationale reconnaît officiellement les diplômes UPM comme
            équivalents aux diplômes d'État.
          </p>
        </div>
        <div className={`history-media ${historyVisible ? "in" : ""}`}>
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80"
            alt="Cour intérieure d'un campus"
          />
          <div className="history-tag top">Reconnu État 2017</div>
          <div className="history-tag bottom">20 ans d'excellence</div>
        </div>
      </section>

      <section ref={timelineRef} className="about-timeline">
        <h2 className={timelineVisible ? "in" : ""}>Les Étapes Clés de l'UPM</h2>
        <div className={`timeline-line ${timelineVisible ? "grow" : ""}`} />
        <div className="timeline-grid">
          {timeline.map((item, i) => (
            <article key={item.year} className={`timeline-card ${i % 2 === 0 ? "left" : "right"} ${timelineVisible ? "in" : ""}`} style={{ transitionDelay: `${i * 90}ms` }}>
              <div className="timeline-dot">{String(i + 1).padStart(2, "0")}</div>
              <small>{item.year}</small>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section ref={valuesRef} className="about-values">
        <h2 className={valuesVisible ? "in" : ""}>Ce Qui Nous Distingue</h2>
        <div className="values-grid">
          {values.map((value, i) => (
            <article key={value.title} className={`value-card ${valuesVisible ? "in" : ""}`} style={{ transitionDelay: `${i * 90}ms` }}>
              <span className="value-icon">◉</span>
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section ref={accRef} className="about-accreditations">
        <h2 className={accVisible ? "in" : ""}>Une Université Officiellement Reconnue</h2>
        <div className="accreditation-grid">
          {accreditations.map((card, i) => (
            <article key={card.title} className={`accreditation-card ${accVisible ? "in" : ""}`} style={{ transitionDelay: `${i * 80}ms` }}>
              <span>◌</span>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section ref={ctaRef} className="about-cta">
        <h2 className={ctaVisible ? "in" : ""}>Rejoignez la Communauté UPM</h2>
        <p className={ctaVisible ? "in delay-1" : ""}>
          Découvrez nos programmes, visitez le campus et rencontrez nos équipes.
        </p>
        <div className={`cta-actions ${ctaVisible ? "in delay-2" : ""}`}>
          <a href="/login/etudiant" className="primary">Se connecter</a>
        </div>
      </section>
    </div>
  );
}
