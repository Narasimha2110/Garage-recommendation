import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import GarageCard from "../components/GarageCard";
import MapView from "../components/MapView";

function GarageList() {
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [filter, setFilter] = useState("recommended");
  const [usingKNN, setUsingKNN] = useState(false);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setUserLocation({ lat: 12.9716, lng: 77.5946 })
    );
  }, []);

  useEffect(() => {
    if (!userLocation) return;
    fetchAndRecommend();
  }, [userLocation, filter]);

  const fetchAndRecommend = async () => {
    setLoading(true);
    try {
      // Step 1: Fetch garages from Firestore
      const snapshot = await getDocs(collection(db, "garages"));
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

      // Step 2: Try KNN API first
      try {
        const response = await fetch("http://127.0.0.1:5000/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            garages: data,
            userLat: userLocation.lat,
            userLng: userLocation.lng,
            priority: filter
          })
        });

        if (response.ok) {
          const result = await response.json();
          setGarages(result.recommended);
          setUsingKNN(true);
        } else {
          throw new Error("KNN API failed");
        }
      } catch (apiErr) {
        // Step 3: Fallback to basic algorithm if KNN API is down
        console.warn("KNN API unavailable, using basic algorithm");
        const fallback = basicRecommend(data, userLocation.lat, userLocation.lng);
        setGarages(fallback);
        setUsingKNN(false);
      }
    } catch (err) {
      console.error("Error fetching garages:", err);
    }
    setLoading(false);
  };

  // Basic fallback algorithm
  const basicRecommend = (garages, userLat, userLng) => {
    return garages
      .map((garage) => {
        const distance = getDistance(userLat, userLng, garage.lat, garage.lng);
        const distanceScore = 1 / (distance + 0.1);
        const ratingScore = garage.rating / 5;
        const costScore = 1 / (garage.priceRange?.min + 1);
        const totalScore = distanceScore * 0.4 + ratingScore * 0.4 + costScore * 0.2;
        return { ...garage, distance, totalScore };
      })
      .sort((a, b) => b.totalScore - a.totalScore);
  };

  const getDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  return (
    <div style={styles.container}>
      <div style={styles.titleRow}>
        <h2 style={styles.title}>🔧 Garages Near You</h2>
        <span style={usingKNN ? styles.knnBadge : styles.basicBadge}>
          {usingKNN ? "🤖 KNN Powered" : "⚡ Basic Mode"}
        </span>
      </div>

      {/* Map View */}
      {!loading && userLocation && (
        <MapView garages={garages} userLocation={userLocation} />
      )}

      <div style={{ marginBottom: "24px" }} />

      {/* Filter Buttons */}
      <div style={styles.filters}>
        {["recommended", "rating", "cost", "distance"].map((f) => (
          <button
            key={f}
            style={{ ...styles.filterBtn, ...(filter === f ? styles.activeBtn : {}) }}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Garage Cards */}
      {loading ? (
        <p style={styles.loading}>
          🤖 Running KNN algorithm & finding best garages...
        </p>
      ) : (
        <div style={styles.list}>
          {garages.map((garage, index) => (
            <GarageCard key={garage.id} garage={garage} rank={index + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: "800px", margin: "0 auto", padding: "30px 20px" },
  titleRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  title: { fontSize: "26px", color: "#1a1a2e", margin: 0 },
  knnBadge: { backgroundColor: "#1a1a2e", color: "white", padding: "6px 14px", borderRadius: "20px", fontSize: "13px" },
  basicBadge: { backgroundColor: "#eee", color: "#666", padding: "6px 14px", borderRadius: "20px", fontSize: "13px" },
  filters: { display: "flex", gap: "10px", marginBottom: "24px" },
  filterBtn: { padding: "8px 18px", borderRadius: "20px", border: "2px solid #1a1a2e", backgroundColor: "white", cursor: "pointer", fontSize: "14px" },
  activeBtn: { backgroundColor: "#1a1a2e", color: "white" },
  list: { display: "flex", flexDirection: "column", gap: "16px" },
  loading: { textAlign: "center", fontSize: "16px", color: "#666", marginTop: "40px" }
};

export default GarageList;