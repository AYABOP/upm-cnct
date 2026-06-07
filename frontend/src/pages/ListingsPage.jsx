import { Link, Navigate, useParams } from "react-router-dom";
import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { annonces, offres } from "../data/mobileMockData";

export default function ListingsPage() {
  const { listingType } = useParams();
  const config =
    listingType === "annonces"
      ? { title: "Annonces", items: annonces, isOffers: false }
      : listingType === "offres"
        ? { title: "Offres", items: offres, isOffers: true }
        : null;

  if (!config) {
    return <Navigate to="/" replace />;
  }

  return (
    <MobileCommunityLayout
      title={config.title}
      activeNav="community"
      activePlus={`/community/${listingType}/new`}
      rightAction={
        <Link className="round-action gold-action" to={`/community/${listingType}/new`}>
          +
        </Link>
      }
    >
      <div className="listing-feed">
        {config.items.map((item) => (
          <Link to={`/community/${listingType}/${item.id}`} className="listing-card" key={item.id}>
            <div className="listing-top">
              <span className="listing-badge">{config.isOffers ? "covoiturage" : item.category}</span>
              <span className="listing-location">{config.isOffers ? "Trajet" : item.city}</span>
            </div>

            <h3>{config.isOffers ? item.route : item.title}</h3>
            <p>{item.description}</p>

            <div className="listing-footer">
              <strong>{item.price}</strong>
              <div className="listing-meta">
                <span>♡ {item.likes}</span>
                <span>◌ {item.comments}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </MobileCommunityLayout>
  );
}
