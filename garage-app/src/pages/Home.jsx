import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      {/* Hero Section */}
      <div style={styles.hero}>
        <div style={styles.badge}>🤖 AI-Powered Recommendations</div>
        <h1 style={styles.title}>Find the Best Garage<br />Near You</h1>
        <p style={styles.subtitle}>
          Compare repair costs, ratings, and distance — powered by KNN algorithm
        </p>
        <div style={styles.btnRow}>
          <button style={styles.primaryBtn} onClick={() => navigate("/garages")}>
            🔍 Find Garages Near Me
          </button>
          <button style={styles.secondaryBtn} onClick={() => navigate("/register")}>
            Register Your Garage
          </button>
        </div>
      </div>

      {/* Features Section */}
      <div style={styles.features}>
        {[
          { icon: "📍", title: "Location Based", desc: "Find garages closest to your current location" },
          { icon: "🤖", title: "KNN Powered", desc: "Smart recommendations using machine learning" },
          { icon: "💰", title: "Cost Comparison", desc: "Compare repair costs across multiple garages" },
          { icon: "⭐", title: "Verified Reviews", desc: "Read genuine reviews from real customers" }
        ].map((f, i) => (
          <div key={i} style={styles.featureCard}>
            <span style={styles.featureIcon}>{f.icon}</span>
            <h3 style={styles.featureTitle}>{f.title}</h3>
            <p style={styles.featureDesc}>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Stats Section */}
      <div style={styles.stats}>
        {[
          { number: "500+", label: "Garages Listed" },
          { number: "10k+", label: "Happy Customers" },
          { number: "4.8⭐", label: "Average Rating" },
          { number: "2hrs", label: "Avg Repair Time" }
        ].map((s, i) => (
          <div key={i} style={styles.statCard}>
            <h2 style={styles.statNumber}>{s.number}</h2>
            <p style={styles.statLabel}>{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { backgroundColor: "#f5f6fa", minHeight: "90vh" },
  hero: { textAlign: "center", padding: "80px 20px 60px", background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)", color: "white" },
  badge: { display: "inline-block", backgroundColor: "rgba(255,255,255,0.15)", padding: "8px 20px", borderRadius: "20px", fontSize: "14px", marginBottom: "24px", backdropFilter: "blur(10px)" },
  title: { fontSize: "52px", fontWeight: "800", marginBottom: "20px", lineHeight: "1.2" },
  subtitle: { fontSize: "18px", color: "rgba(255,255,255,0.8)", marginBottom: "40px", maxWidth: "500px", margin: "0 auto 40px" },
  btnRow: { display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" },
  primaryBtn: { padding: "16px 36px", backgroundColor: "#e94560", color: "white", border: "none", borderRadius: "12px", fontSize: "16px", cursor: "pointer", fontWeight: "600" },
  secondaryBtn: { padding: "16px 36px", backgroundColor: "rgba(255,255,255,0.15)", color: "white", border: "2px solid rgba(255,255,255,0.3)", borderRadius: "12px", fontSize: "16px", cursor: "pointer", fontWeight: "600" },
  features: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "24px", padding: "60px 40px", maxWidth: "1100px", margin: "0 auto" },
  featureCard: { backgroundColor: "white", borderRadius: "16px", padding: "32px 24px", textAlign: "center", boxShadow: "0 4px 16px rgba(0,0,0,0.08)", transition: "transform 0.2s" },
  featureIcon: { fontSize: "40px", marginBottom: "16px", display: "block" },
  featureTitle: { fontSize: "18px", color: "#1a1a2e", marginBottom: "10px", fontWeight: "700" },
  featureDesc: { fontSize: "14px", color: "#666", lineHeight: "1.6" },
  stats: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "24px", padding: "0 40px 60px", maxWidth: "1100px", margin: "0 auto" },
  statCard: { backgroundColor: "#1a1a2e", borderRadius: "16px", padding: "32px 24px", textAlign: "center" },
  statNumber: { fontSize: "36px", color: "white", fontWeight: "800", marginBottom: "8px" },
  statLabel: { fontSize: "14px", color: "rgba(255,255,255,0.6)" }
};

export default Home;