import { useEffect, useRef, useState } from "react";
import PublicHeader from "../components/PublicHeader";
import "./ContactPage.css";

const contactCards = [
  {
    title: "Adresse",
    icon: "A",
    lines: [
      "Km 13, route d'Amizmiz",
      "Route du barrage Lalla Takerkoust",
      "42312 - Marrakech - Maroc",
    ],
  },
  {
    title: "Telephone",
    icon: "T",
    lines: ["+212 (0) 5 24 48 70 00"],
  },
  {
    title: "Email",
    icon: "E",
    lines: ["contact@upm.ac.ma"],
  },
  {
    title: "Horaires",
    icon: "H",
    lines: ["Lun-Ven : 8h00 - 18h00", "Sam : 9h00 - 13h00"],
  },
];

const socialLinks = [
  { label: "Facebook", value: "UPM Marrakech Facebook", icon: "F", href: "https://www.facebook.com/share/1CXZU29vQY/?mibextid=wwXIfr" },
  { label: "Instagram", value: "@upmarrakech Instagram", icon: "I", href: "https://www.instagram.com/upmarrakech?igsh=OWhscW5tenhzMml2" },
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

export default function ContactPage() {
  const [heroRef, heroVisible] = useReveal();
  const [contactRef, contactVisible] = useReveal();
  const [mapRef, mapVisible] = useReveal();

  return (
    <div className="contact-page">
      <PublicHeader activeItem="Contact" />

      <main>
        <section ref={heroRef} className="contact-hero">
          <img
            src="https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=2000&q=80"
            alt="Accueil du service relation etudiants"
            className="contact-hero-bg"
          />
          <div className="contact-hero-overlay" />
          <div className={`contact-hero-content ${heroVisible ? "in" : ""}`}>
            <span className="contact-badge">CONTACT</span>
            <h1>Parlons de votre projet universitaire</h1>
            <p>Admissions, orientation, programmes ou partenariat : notre equipe vous repond rapidement avec une experience plus directe et plus premium.</p>
          </div>
        </section>

        <section ref={contactRef} className={`contact-main-section ${contactVisible ? "in" : ""}`}>
          <div className="contact-shell">
            <div className="contact-layout">
              <div className="contact-section-head">
                <span>COORDONNEES</span>
                <h2>Contactez l'equipe UPM</h2>
                <p>Retrouvez ici toutes les coordonnees officielles et les reseaux utiles pour joindre rapidement l'universite.</p>
              </div>

              <div className="contact-cards-grid">
                {contactCards.map((card) => (
                  <article key={card.title} className="contact-info-card">
                    <div className="contact-info-icon">{card.icon}</div>
                    <div>
                      <h3>{card.title}</h3>
                      {card.lines.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>

                <article className="contact-social-card">
                  <div className="contact-social-head">
                    <span>CONTACTS OFFICIELS</span>
                    <h3>Retrouvez les canaux officiels de l'UPM</h3>
                  </div>

                  <div className="contact-social-list">
                    {socialLinks.map((item) => (
                      <a key={item.label} href={item.href} className="contact-social-item" target={item.href.startsWith("http") ? "_blank" : undefined} rel={item.href.startsWith("http") ? "noreferrer" : undefined}>
                        <span className="contact-social-icon">{item.icon}</span>
                        <div>
                          <strong>{item.label}</strong>
                        <small>{item.value}</small>
                      </div>
                    </a>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        <section ref={mapRef} className={`contact-map-section ${mapVisible ? "in" : ""}`}>
          <div className="contact-shell">
            <div className="contact-map-head">
              <span>LOCALISATION</span>
              <h2>Nous trouver</h2>
            </div>

            <div className="contact-map-card">
              <iframe
                title="Carte UPM Marrakech"
                src="https://www.google.com/maps?q=Km+13+route+d'Amizmiz+Marrakech&z=14&output=embed"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
