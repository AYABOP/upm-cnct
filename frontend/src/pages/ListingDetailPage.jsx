import { Link, Navigate, useParams } from "react-router-dom";
import { annonces, offres } from "../data/mobileMockData";

export default function ListingDetailPage() {
  const { listingType, itemId } = useParams();
  const items = listingType === "annonces" ? annonces : listingType === "offres" ? offres : null;
  const item = items?.find((entry) => entry.id === itemId);

  if (!item) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="community-page">
      <div className="community-shell detail-shell">
        <section className="detail-hero-image">
          <Link className="community-back floating-back" to={`/community/${listingType}`}>
            {"<"}
          </Link>
        </section>

        <section className="detail-content">
          <div className="detail-meta-row">
            <span className="listing-badge">{listingType === "offres" ? "covoiturage" : item.category}</span>
            <strong className="detail-price">{item.price}</strong>
          </div>

          <h1>{listingType === "offres" ? item.route : item.title}</h1>
          <p className="detail-location">{listingType === "offres" ? "Trajet inter-ville" : `Localisation: ${item.city}`}</p>
          <p className="detail-description">{item.description}</p>
        </section>

        <div className="detail-footer">
          <button type="button" className="primary-button wide-button">
            Contacter
          </button>
        </div>
      </div>
    </div>
  );
}
