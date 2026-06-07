import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { calendarDays, dayEvents } from "../data/mobileMockData";

const weekDays = ["L", "M", "M", "J", "V", "S", "D"];
const markedDays = new Set([8, 12, 15, 21, 28]);

export default function CalendarPage() {
  return (
    <MobileCommunityLayout title="Calendrier" activeNav="home">
      <div className="calendar-month-select">Avril 2026</div>

      <section className="calendar-card">
        <div className="calendar-weekdays">
          {weekDays.map((day, index) => (
            <span key={`${day}-${index}`}>{day}</span>
          ))}
        </div>

        <div className="calendar-grid">
          {calendarDays.flat().map((day, index) => (
            <div key={`${day}-${index}`} className={`calendar-day${day === 21 ? " selected" : ""}${!day ? " empty" : ""}`}>
              {day || ""}
              {markedDays.has(day) ? <span className="calendar-dot" /> : null}
            </div>
          ))}
        </div>
      </section>

      <section className="day-events-card">
        <h3>Evenements du jour</h3>
        <div className="day-event-list">
          {dayEvents.map((item) => (
            <article className="day-event-item" key={item.title}>
              <div className="event-time-box">{item.time}</div>
              <div className="day-event-details">
                <span className={`day-event-dot ${item.tone}`} />
                <div>
                  <strong>{item.title}</strong>
                  <p>Salle A-204 - Campus UPM</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </MobileCommunityLayout>
  );
}
