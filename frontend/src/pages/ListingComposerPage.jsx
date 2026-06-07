import { useParams } from "react-router-dom";
import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { cities } from "../data/mobileMockData";

export default function ListingComposerPage() {
  const { listingType } = useParams();
  const isOffer = listingType === "offres";

  return (
    <MobileCommunityLayout title={isOffer ? "Nouvelle offre" : "Nouvelle annonce"} activeNav="community">
      <form className="editor-card">
        <div className="editor-section">
          <h3>Categorie</h3>
          <div className="select-like-field">
            <span>{isOffer ? "Covoiturage" : "Logement"}</span>
            <span>{">"}</span>
          </div>
        </div>

        <div className="editor-section">
          <h3>Contenu</h3>
          <input className="editor-input" placeholder="Titre" />
          <textarea className="editor-textarea" placeholder="Description" rows="5" />
        </div>

        <div className="editor-grid">
          <div className="editor-section">
            <h3>Prix</h3>
            <div className="price-field">
              <input className="editor-input price-input" placeholder="0" />
              <span className="field-suffix">MAD</span>
            </div>
          </div>
          <div className="editor-section">
            <h3>Ville</h3>
            <div className="select-like-field">
              <span>{cities[0]}</span>
              <span>{">"}</span>
            </div>
          </div>
        </div>

        <button type="button" className="primary-button wide-button">
          Publier
        </button>
      </form>
    </MobileCommunityLayout>
  );
}
