import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { eventItems } from "../data/mobileMockData";

export default function EventsPage() {
  return (
    <MobileCommunityLayout title="Evenements" activeNav="home">
      <div className="story-feed">
        {eventItems.map((item) => (
          <article className="story-card event-card" key={item.title}>
            <div className="story-image event-image">
              <span className="event-badge">{item.dateBadge}</span>
              <span className="event-time-badge">{item.timeBadge}</span>
            </div>
            <div className="story-copy">
              <h3>{item.title}</h3>
              <p>{item.excerpt}</p>
              <button type="button" className="small-cta">
                {item.cta}
              </button>
            </div>
          </article>
        ))}
      </div>
    </MobileCommunityLayout>
  );
}
