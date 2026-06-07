import MobileCommunityLayout from "../components/MobileCommunityLayout";

export default function PollComposerPage() {
  return (
    <MobileCommunityLayout title="Nouveau sondage" activeNav="community">
      <form className="editor-card">
        <div className="editor-section">
          <h3>Contenu</h3>
          <input className="editor-input" placeholder="Titre" />
          <textarea className="editor-textarea" placeholder="Description" rows="5" />
        </div>

        <div className="editor-section">
          <h3>Options du sondage</h3>
          <div className="numbered-input">
            <span>1</span>
            <input className="editor-input" placeholder="Option 1" />
          </div>
          <div className="numbered-input">
            <span>2</span>
            <input className="editor-input" placeholder="Option 2" />
          </div>
          <button type="button" className="link-add">
            + Ajouter une option
          </button>
        </div>

        <div className="editor-section">
          <h3>Date</h3>
          <div className="date-select">Choisir une date</div>
        </div>

        <button type="button" className="primary-button wide-button">
          Publier
        </button>
      </form>
    </MobileCommunityLayout>
  );
}
