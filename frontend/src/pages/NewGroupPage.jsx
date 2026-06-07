import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { directoryStudents } from "../data/mobileMockData";

export default function NewGroupPage() {
  return (
    <MobileCommunityLayout title="Nouveau groupe" activeNav="community">
      <form className="editor-card">
        <div className="group-photo-zone">
          <div className="group-photo-circle">◎</div>
          <span className="group-photo-badge">◌</span>
        </div>

        <label className="editor-label">
          Nom
          <input className="editor-input" placeholder="Nom du groupe" />
        </label>

        <label className="editor-label">
          Description
          <textarea className="editor-textarea" placeholder="Optionnel" rows="4" />
        </label>

        <div className="editor-section">
          <h3>Inviter des amis</h3>
          <div className="friend-invite-list">
            {directoryStudents.map((student) => (
              <div className="friend-invite-item" key={student.code}>
                <div className="conversation-avatar">{student.name.charAt(0)}</div>
                <strong>{student.name}</strong>
                <span className="invite-check">○</span>
              </div>
            ))}
          </div>
        </div>

        <button type="button" className="primary-button wide-button">
          Creer
        </button>
      </form>
    </MobileCommunityLayout>
  );
}
