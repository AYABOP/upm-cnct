import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import UpmLogo from "../components/UpmLogo";

export default function SplashPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate("/welcome", { replace: true });
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="splash-page">
      <div className="splash-card">
        <UpmLogo />
        <div className="splash-copy">
          <p>UNIVERSITE PRIVEE DE MARRAKECH</p>
          <h1>UPM Connect</h1>
          <span>Vie universitaire, academique et administrative</span>
        </div>
        <div className="splash-loader" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
