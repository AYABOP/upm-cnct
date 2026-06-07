import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { settingsGroups } from "../data/mobileMockData";

export default function SettingsPage() {
  return (
    <MobileCommunityLayout title="Parametres" activeNav="profile">
      <div className="settings-groups">
        {settingsGroups.map((group) => (
          <section className="settings-card" key={group.title}>
            <h3>{group.title}</h3>
            <div className="settings-list">
              {group.items.map((item) => (
                <article className="settings-item" key={item.label}>
                  <span className="settings-icon">{item.label.charAt(0)}</span>
                  <strong>{item.label}</strong>
                  {item.type === "toggle" ? (
                    <span className={`toggle-switch${item.value ? " on" : ""}`}>
                      <span />
                    </span>
                  ) : (
                    <span className="settings-chevron">{">"}</span>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </MobileCommunityLayout>
  );
}
