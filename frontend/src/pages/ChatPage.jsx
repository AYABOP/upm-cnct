import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { chatMessages } from "../data/mobileMockData";

export default function ChatPage() {
  return (
    <MobileCommunityLayout title="LABAL SALMA" subtitle="Etudiant UPM" activeNav="community">
      <div className="chat-thread">
        {chatMessages.map((message, index) => (
          <article key={`${message.time}-${index}`} className={`chat-bubble ${message.type === "sent" ? "sent" : "received"}`}>
            {message.contentType === "audio" ? (
              <div className="audio-card">
                <div className="audio-line" />
                <div className="audio-meta">
                  <span>00:00</span>
                  <span>{message.duration}</span>
                </div>
              </div>
            ) : null}

            {message.contentType === "location" ? <div className="media-placeholder">Localisation</div> : null}
            {message.contentType === "video" ? <div className="media-placeholder dark">Video non disponible</div> : null}
            {message.contentType === "deleted" ? <p className="deleted-text">{message.text}</p> : null}

            <small>{message.time}</small>
          </article>
        ))}
      </div>

      <div className="chat-input-bar">
        <button type="button" className="chat-plus">
          +
        </button>
        <input className="chat-input" placeholder="Message..." />
        <button type="button" className="chat-mic">
          ●
        </button>
      </div>
    </MobileCommunityLayout>
  );
}
