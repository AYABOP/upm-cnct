import { useState } from "react";
import upmLogoHorizontal from "../assets/upm-logo-horizontal.svg";
import "./PublicHeader.css";

const navItems = ["Accueil", "A propos", "Admissions", "Contact"];

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10.5 12 4l8 6.5V20H4Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9.5 20v-5h5v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function AboutIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="7" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5.5 19a6.9 6.9 0 0 1 13 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function AdmissionsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m3.5 9 8.5-4 8.5 4-8.5 4-8.5-4Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M7.5 11.4V15c0 1.8 2 3.1 4.5 3.1s4.5-1.3 4.5-3.1v-3.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ContactIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="6.5" width="16" height="11" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m6.5 8.5 5.5 4.8 5.5-4.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 12a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7Zm-6.2 6.8a6.9 6.9 0 0 1 12.4 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 12h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 17h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const navMeta = {
  Accueil: { href: "/welcome", Icon: HomeIcon },
  "A propos": { href: "/about", Icon: AboutIcon },
  Admissions: { href: "/admissions", Icon: AdmissionsIcon },
  Contact: { href: "/contact", Icon: ContactIcon },
};

function getNavHref(item) {
  return navMeta[item]?.href || "/welcome";
}

export default function PublicHeader({ activeItem }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="public-header">
      <a href="/welcome" className="public-header-brand" aria-label="Accueil UPM">
        <img className="public-header-logo" src={upmLogoHorizontal} alt="Universite Privee de Marrakech" />
      </a>

      <nav className="public-header-nav" aria-label="Navigation principale">
        {navItems.map((item) => {
          const Icon = navMeta[item]?.Icon;
          return (
            <a key={item} href={getNavHref(item)} className={item === activeItem ? "is-active" : ""}>
              {Icon ? <Icon /> : null}
              <span>{item}</span>
            </a>
          );
        })}
      </nav>

      <div className="public-header-actions">
        <button
          type="button"
          className={`public-header-menu-btn${mobileMenuOpen ? " is-active" : ""}`}
          aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((value) => !value)}
        >
          {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
        <a href="/login/etudiant" className="public-header-login-link">
          <UserIcon />
          <span>Se connecter</span>
        </a>
      </div>

      <nav className={`public-header-mobile-nav${mobileMenuOpen ? " is-open" : ""}`} aria-label="Navigation mobile">
        {navItems.map((item) => {
          const Icon = navMeta[item]?.Icon;
          return (
            <a
              key={item}
              href={getNavHref(item)}
              className={item === activeItem ? "is-active" : ""}
              onClick={() => setMobileMenuOpen(false)}
            >
              {Icon ? <Icon /> : null}
              <span>{item}</span>
            </a>
          );
        })}
      </nav>
    </header>
  );
}
