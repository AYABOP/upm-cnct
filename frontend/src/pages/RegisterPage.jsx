import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import UpmLogo from "../components/UpmLogo";
import { useAuth } from "../context/AuthContext";
import { filieres } from "../data/mobileMockData";
import { findRolePortal, findRolePortalByAuthRole } from "../data/rolePortal";

const roleOptions = [
  { value: "student", label: "Etudiant" },
  { value: "teacher", label: "Enseignant" },
  { value: "admin_scolarite", label: "Laureat" },
  { value: "super_admin", label: "Staff administratif" },
];

const REGISTRATION_AVAILABLE = false;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, loading } = useAuth();
  const roleFromQuery = searchParams.get("role");
  const preselectedRolePortal = roleFromQuery ? findRolePortal(roleFromQuery) : null;
  const [form, setForm] = useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    matricule: "",
    phone: "",
    filiere: filieres[0],
    password: "",
    role: preselectedRolePortal?.authRoles?.[0] || "student",
  });
  const [error, setError] = useState("");

  const selectedRole = useMemo(
    () => findRolePortalByAuthRole(form.role),
    [form.role]
  );

  useEffect(() => {
    if (!preselectedRolePortal?.authRoles?.[0]) return;
    setForm((current) => ({
      ...current,
      role: preselectedRolePortal.authRoles[0],
    }));
  }, [preselectedRolePortal]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!REGISTRATION_AVAILABLE) {
      setError("La creation de comptes sera geree par une API externe. Cette partie n'est pas encore disponible.");
      return;
    }

    try {
      const payload = {
        ...form,
        username: form.username.trim(),
        email: form.email.trim().toLowerCase(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
      };

      const response = await register(payload);
      const matchedRole = findRolePortalByAuthRole(response?.user?.role);
      navigate(matchedRole ? `/espace/${matchedRole.slug}` : "/dashboard");
    } catch (err) {
      const details = err.response?.details;
      setError(Array.isArray(details) && details.length > 0 ? details.join(" ") : err.response?.message || err.message);
    }
  }

  return (
    <div className="auth-page">
      <div className="mobile-shell auth-shell auth-modern-shell">
        <section className="auth-hero auth-hero-curved auth-hero-register">
          <div className="auth-brand-center">
            <UpmLogo compact />
          </div>
        </section>

        <section className="mobile-body auth-body">
          <form className="auth-form-card auth-card-modern" onSubmit={handleSubmit}>
            <h1>Inscription</h1>
            <p className="muted auth-intro">
              {selectedRole
                ? `La creation de compte ${selectedRole.title.toLowerCase()} passera par une API externe.`
                : "La creation de compte passera par une API externe."}
            </p>

            {!REGISTRATION_AVAILABLE ? (
              <div className="error-banner">
                La creation des comptes etudiant, enseignant, laureat et staff administratif n'est pas encore disponible ici.
              </div>
            ) : null}

            <div className="form-grid">
              <label>
                Prenom
                <div className="icon-input">
                  <span>U</span>
                  <input
                    required
                    value={form.firstName}
                    onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))}
                  />
                </div>
              </label>
              <label>
                Nom
                <div className="icon-input">
                  <span>U</span>
                  <input
                    required
                    value={form.lastName}
                    onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))}
                  />
                </div>
              </label>
            </div>

            <label>
              Matricule
              <div className="icon-input">
                <span>M</span>
                <input
                  value={form.matricule}
                  onChange={(event) => setForm((current) => ({ ...current, matricule: event.target.value }))}
                  placeholder="UPM-2026-001"
                />
              </div>
            </label>

            <label>
              Identifiant
              <div className="icon-input">
                <span>U</span>
                <input
                  required
                  minLength={4}
                  value={form.username}
                  onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
                  placeholder="Au moins 4 caracteres"
                />
              </div>
            </label>

            <label>
              Email
              <div className="icon-input">
                <span>@</span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                />
              </div>
            </label>

            <label>
              Telephone
              <div className="icon-input">
                <span>T</span>
                <input
                  value={form.phone}
                  onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                  placeholder="+212 6..."
                />
              </div>
            </label>

            <label>
              Filiere
              <div className="icon-input">
                <span>F</span>
                <select
                  value={form.filiere}
                  onChange={(event) => setForm((current) => ({ ...current, filiere: event.target.value }))}
                >
                  {filieres.map((filiere) => (
                    <option key={filiere} value={filiere}>
                      {filiere}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <div className="form-grid">
              <label>
                Mot de passe
                <div className="icon-input">
                  <span>C</span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                    placeholder="Minimum 8 caracteres"
                  />
                </div>
              </label>
              <label>
                Role
                <div className="icon-input">
                  <span>R</span>
                  <select
                    value={form.role}
                    onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                  >
                    {roleOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </label>
            </div>

            {error ? <div className="error-banner">{error}</div> : null}

            <button className="primary-button" type="submit" disabled={loading || !REGISTRATION_AVAILABLE}>
              {loading ? "Creation..." : "S'inscrire"}
            </button>

            <p className="auth-footer">
              Vous avez deja un compte ?{" "}
              <Link to={selectedRole ? `/login/${selectedRole.slug}` : "/login"}>
                Connexion
              </Link>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
