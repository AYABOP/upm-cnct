import { Link } from "react-router-dom";
import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { polls } from "../data/mobileMockData";

export default function PollsPage() {
  return (
    <MobileCommunityLayout
      title="Sondages"
      activeNav="community"
      rightAction={
        <Link className="round-action green-action" to="/community/sondages/new">
          +
        </Link>
      }
    >
      <div className="poll-list">
        {polls.map((poll) => (
          <article className="poll-card" key={poll.title}>
            <div className="poll-icon">▥</div>
            <div className="poll-copy">
              <h3>{poll.title}</h3>
              <p>{poll.description}</p>
            </div>

            <div className="poll-options">
              {poll.options.map((option) => (
                <button type="button" className="poll-option" key={option}>
                  {option}
                </button>
              ))}
            </div>

            <div className="poll-footer">
              <span>{poll.votes} votes</span>
              <div className="listing-meta">
                <span>♡ 1</span>
                <span>◌ 1</span>
                <span>↗ 0</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </MobileCommunityLayout>
  );
}
