import { Link } from "react-router-dom";
import { notificationItems } from "../data/mobileMockData";

export default function NotificationsPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(33, 107, 165, 0.08), transparent 24%), linear-gradient(180deg, #F5F9FC 0%, #E8F0F7 100%)",
        padding: "32px 16px 96px",
      }}
    >
      <div
        style={{
          maxWidth: "920px",
          margin: "0 auto",
          display: "grid",
          gap: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
            padding: "20px 22px",
            borderRadius: "24px",
            background: "rgba(255,255,255,0.9)",
            border: "1px solid rgba(191, 219, 254, 0.9)",
            boxShadow: "0 18px 40px rgba(33, 107, 165, 0.08)",
          }}
        >
          <div>
            <div style={{ color: "#216BA5", fontSize: "0.78rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase" }}>
              Centre de notifications
            </div>
            <h1 style={{ margin: "8px 0 0", color: "#0f172a", fontSize: "clamp(2rem, 4vw, 2.8rem)", lineHeight: 1 }}>
              Notifications
            </h1>
          </div>

          <Link
            to="/dashboard"
            style={{
              minHeight: "46px",
              padding: "0 18px",
              borderRadius: "999px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #216BA5 0%, #3D7DB3 100%)",
              color: "#fff",
              fontWeight: 700,
              textDecoration: "none",
              boxShadow: "0 14px 28px rgba(33, 107, 165, 0.18)",
            }}
          >
            Retour au dashboard
          </Link>
        </div>

        <div
          style={{
            display: "grid",
            gap: "14px",
          }}
        >
          {notificationItems.map((item, index) => (
            <article
              key={`${item.type}-${index}`}
              style={{
                display: "grid",
                gridTemplateColumns: "auto 1fr auto",
                gap: "14px",
                alignItems: "center",
                padding: "18px",
                borderRadius: "22px",
                background: item.unread ? "rgba(239, 246, 255, 0.94)" : "rgba(255,255,255,0.94)",
                border: item.unread ? "1px solid rgba(147, 197, 253, 0.9)" : "1px solid rgba(226, 232, 240, 0.9)",
                boxShadow: "0 14px 34px rgba(15, 23, 42, 0.06)",
              }}
            >
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "14px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: item.unread ? "linear-gradient(135deg, #216BA5 0%, #6F9EC5 100%)" : "#E8F0F7",
                  color: item.unread ? "#ffffff" : "#1B5C8E",
                  fontWeight: 800,
                  flex: "0 0 auto",
                }}
              >
                {item.type.charAt(0)}
              </div>

              <div style={{ minWidth: 0 }}>
                <strong style={{ display: "block", color: "#0f172a", marginBottom: "4px" }}>{item.type}</strong>
                <p style={{ margin: 0, color: "#475569", lineHeight: 1.55 }}>{item.text}</p>
              </div>

              <span style={{ color: "#64748b", fontSize: "0.88rem", whiteSpace: "nowrap" }}>{item.time}</span>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
