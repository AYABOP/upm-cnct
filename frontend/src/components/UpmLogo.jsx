export default function UpmLogo({ compact = false }) {
  return (
    <div className={`upm-logo${compact ? " upm-logo-compact" : ""}`}>
      <div className="upm-logo-copy">
        <span>UNIVERSITE</span>
        <span>PRIVEE DE</span>
        <span>MARRAKECH</span>
      </div>
      <div className="upm-logo-divider" />
      <div className="upm-logo-mark">
        <strong>UPM</strong>
        <div className="upm-logo-stripes" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
