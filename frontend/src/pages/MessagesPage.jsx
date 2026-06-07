import { Link } from "react-router-dom";
import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { conversations } from "../data/mobileMockData";

export default function MessagesPage() {
  return (
    <MobileCommunityLayout
      title="Messages"
      activeNav="community"
      rightAction={
        <div className="header-icon-group">
          <span className="mini-icon">✎</span>
          <Link className="mini-icon" to="/community/groups/new">
            +
          </Link>
        </div>
      }
    >
      <div className="search-bar">Rechercher une conversation...</div>

      <div className="pill-row">
        <button className="pill-filter active" type="button">
          Toutes
        </button>
        <button className="pill-filter" type="button">
          Non lues
        </button>
        <button className="pill-filter" type="button">
          Groupes
        </button>
        <button className="pill-filter" type="button">
          Favoris
        </button>
      </div>

      <div className="conversation-list">
        {conversations.map((conversation) => (
          <Link to={`/community/messages/chat/${conversation.id}`} className="conversation-item" key={conversation.id}>
            <div className="conversation-avatar">{conversation.name.charAt(0)}</div>
            <div className="conversation-copy">
              <strong>{conversation.name}</strong>
              <p>{conversation.type === "audio" ? "Message vocal" : conversation.preview}</p>
            </div>
            <span className="conversation-date">{conversation.date}</span>
          </Link>
        ))}
      </div>
    </MobileCommunityLayout>
  );
}
