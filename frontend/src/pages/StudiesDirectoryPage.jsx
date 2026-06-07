import { Link } from "react-router-dom";
import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { directoryStudents } from "../data/mobileMockData";

export default function StudiesDirectoryPage() {
  return (
    <MobileCommunityLayout title="Ma classe" activeNav="studies">
      <div className="pill-row">
        <button className="pill-filter active" type="button">
          Ma classe
        </button>
        <button className="pill-filter" type="button">
          Emploi du temps
        </button>
        <button className="pill-filter" type="button">
          Documents
        </button>
      </div>

      <div className="directory-list">
        {directoryStudents.map((student) => (
          <article className="directory-card" key={student.code}>
            <div className="directory-avatar">{student.name.charAt(0)}</div>
            <div className="directory-copy">
              <strong>{student.name}</strong>
              <p>
                <span className="level-pill">{student.level}</span> {student.code}
              </p>
            </div>
            <div className="directory-actions">
              <button type="button" className="small-action">
                Profil
              </button>
              <span className={`status-tag ${student.type}`}>{student.status}</span>
            </div>
          </article>
        ))}
      </div>

      <Link to="/community/groups/new" className="floating-fab">
        +
      </Link>
    </MobileCommunityLayout>
  );
}
