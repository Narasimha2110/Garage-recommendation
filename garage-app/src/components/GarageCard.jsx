import { useState } from "react";
import ReviewForm from "./ReviewForm";
import ReviewList from "./ReviewList";

function GarageCard({ garage, rank }) {
  const [showReviews, setShowReviews] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{ ...styles.card, ...(hovered ? styles.cardHovered : {}) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Rank Badge */}
      {rank && (
        <div style={{ ...styles.rankBadge, backgroundColor: rank === 1 ? "#f5a623" : rank === 2 ? "#aaa" : rank === 3 ? "#cd7f32" : "#1a1a2e" }}>
          #{rank}
        </div>
      )}

      <div style={styles.header}>
        <div>
          <h3 style={styles.name}>{garage.name}</h3>
          <p style={styles.address}>📍 {garage.address}</p>
        </div>
        <div style={styles.ratingBox}>
          <span style={styles.ratingNumber}>{garage.rating}</span>
          <span style={styles.ratingStar}>⭐</span>
          <p style={styles.reviewCount}>{garage.totalReviews} reviews</p>
        </div>
      </div>

      {/* Info Grid */}
      <div style={styles.infoGrid}>
        <div style={styles.infoItem}>
          <span style={styles.infoIcon}>🕒</span>
          <div>
            <p style={styles.infoLabel}>Repair Time</p>
            <p style={styles.infoValue}>{garage.avgRepairTime} hrs</p>
          </div>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoIcon}>💰</span>
          <div>
            <p style={styles.infoLabel}>Cost Range</p>
            <p style={styles.infoValue}>₹{garage.priceRange?.min ?? "N/A"} - ₹{garage.priceRange?.max ?? "N/A"}</p>
          </div>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoIcon}>📏</span>
          <div>
            <p style={styles.infoLabel}>Distance</p>
            <p style={styles.infoValue}>{garage.distance ? garage.distance.toFixed(2) + " km" : "N/A"}</p>
          </div>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoIcon}>🤖</span>
          <div>
            <p style={styles.infoLabel}>Match Score</p>
            <p style={styles.infoValue}>{garage.knnScore ? (garage.knnScore * 100).toFixed(0) + "%" : "N/A"}</p>
          </div>
        </div>
      </div>

      {/* Services */}
      <div style={styles.services}>
        {(garage.services || []).map((s, i) => (
          <span key={i} style={styles.tag}>{s}</span>
        ))}
      </div>

      {/* Match Score Bar */}
      <div style={styles.scoreBar}>
        <div style={styles.scoreBarBg}>
          <div style={{
            ...styles.scoreBarFill,
            width: `${Math.min((garage.knnScore || garage.totalScore || 0) * 100, 100)}%`
          }} />
        </div>
      </div>

      {/* Review Button */}
      <div style={{ marginTop: "16px" }}>
        <button
          style={styles.reviewBtn}
          onClick={() => setShowReviews(!showReviews)}
        >
          {showReviews ? "🔼 Hide Reviews" : "📝 Show Reviews & Rate"}
        </button>
      </div>

      {/* Reviews Section */}
      {showReviews && (
        <div style={styles.reviewSection}>
          <ReviewList garageId={garage.id} />
          <ReviewForm garage={garage} />
        </div>
      )}
    </div>
  );
}

const styles = {
  card: { backgroundColor: "white", borderRadius: "16px", padding: "24px", marginBottom: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)", transition: "all 0.3s ease", position: "relative", overflow: "hidden" },
  cardHovered: { transform: "translateY(-4px)", boxShadow: "0 8px 30px rgba(0,0,0,0.15)" },
  rankBadge: { position: "absolute", top: "16px", right: "16px", color: "white", padding: "4px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: "700" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" },
  name: { fontSize: "20px", color: "#1a1a2e", marginBottom: "4px", fontWeight: "700" },
  address: { color: "#888", fontSize: "13px" },
  ratingBox: { textAlign: "center", backgroundColor: "#fff9f0", padding: "10px 16px", borderRadius: "12px" },
  ratingNumber: { fontSize: "24px", fontWeight: "800", color: "#1a1a2e" },
  ratingStar: { fontSize: "16px" },
  reviewCount: { fontSize: "11px", color: "#aaa", marginTop: "2px" },
  infoGrid: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px", marginBottom: "16px" },
  infoItem: { display: "flex", alignItems: "center", gap: "10px", backgroundColor: "#f8f9fa", padding: "10px 14px", borderRadius: "10px" },
  infoIcon: { fontSize: "20px" },
  infoLabel: { fontSize: "11px", color: "#aaa", marginBottom: "2px" },
  infoValue: { fontSize: "14px", color: "#1a1a2e", fontWeight: "600" },
  services: { display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "14px" },
  tag: { backgroundColor: "#eef4ff", color: "#1a73e8", padding: "5px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "500" },
  scoreBar: { marginBottom: "4px" },
  scoreBarBg: { backgroundColor: "#f0f0f0", borderRadius: "10px", height: "6px" },
  scoreBarFill: { background: "linear-gradient(90deg, #1a1a2e, #e94560)", height: "6px", borderRadius: "10px", transition: "width 0.8s ease" },
  reviewBtn: { width: "100%", padding: "10px", backgroundColor: "#f8f9fa", border: "1px solid #eee", borderRadius: "10px", cursor: "pointer", fontSize: "14px", color: "#1a1a2e", fontWeight: "500" },
  reviewSection: { marginTop: "16px", borderTop: "1px solid #f0f0f0", paddingTop: "16px" }
};

export default GarageCard;