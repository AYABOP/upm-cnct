import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { newsItems } from "../data/mobileMockData";

export default function NewsPage() {
  return (
    <MobileCommunityLayout title="Actualites" activeNav="home">
      <div className="story-feed">
        {newsItems.map((item) => (
          <article className="story-card" key={item.title}>
            <div className="story-image">
              <span className="story-date-badge">{item.date.replace("Publie le ", "")}</span>
            </div>
            <div className="story-copy">
              <h3>{item.title}</h3>
              <small>{item.date}</small>
              <p>{item.excerpt}</p>
            </div>
          </article>
        ))}
      </div>
    </MobileCommunityLayout>
  );
}
