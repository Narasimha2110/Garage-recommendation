import { useState, useEffect } from "react";
import { collection, query, where, getDocs, addDoc, updateDoc, doc } from "firebase/firestore";
import { db, auth } from "../firebase/config";
import { onAuthStateChanged } from "firebase/auth";
import ReviewList from "../components/ReviewList";

function GarageDashboard() {
  const [user, setUser] = useState(null);
  const [garage, setGarage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    name: "", address: "", lat: "", lng: "",
    avgRepairTime: "", services: "",
    priceMin: "", priceMax: ""
  });
  const [message, setMessage] = useState("");

  // Watch auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) fetchGarage(u.uid);
      else setLoading(false);
    });
    return () => unsub();
  }, []);

  // Fetch garage owned by this user
  const fetchGarage = async (uid) => {
    const q = query(collection(db, "garages"), where("ownerId", "==", uid));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const data = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
      setGarage(data);
      setForm({
        name: data.name,
        address: data.address,
        lat: data.lat,
        lng: data.lng,
        avgRepairTime: data.avgRepairTime,
        services: data.services.join(", "),
        priceMin: data.priceRange.min,
        priceMax: data.priceRange.max
      });
    }
    setLoading(false);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Add new garage
  const handleAddGarage = async () => {
    if (!form.name || !form.address || !form.lat || !form.lng) {
      setMessage("❌ Please fill all required fields!");
      return;
    }
    try {
      await addDoc(collection(db, "garages"), {
        ownerId: user.uid,
        name: form.name,
        address: form.address,
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        avgRepairTime: parseInt(form.avgRepairTime),
        services: form.services.split(",").map((s) => s.trim()),
        priceRange: { min: parseInt(form.priceMin), max: parseInt(form.priceMax) },
        rating: 0,
        totalReviews: 0
      });
      setMessage("✅ Garage added successfully!");
      setAdding(false);
      fetchGarage(user.uid);
    } catch (err) {
      setMessage("❌ Failed to add garage!");
    }
  };

  // Update existing garage
  const handleUpdate = async () => {
    try {
      await updateDoc(doc(db, "garages", garage.id), {
        name: form.name,
        address: form.address,
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        avgRepairTime: parseInt(form.avgRepairTime),
        services: form.services.split(",").map((s) => s.trim()),
        priceRange: { min: parseInt(form.priceMin), max: parseInt(form.priceMax) }
      });
      setMessage("✅ Garage updated successfully!");
      setEditing(false);
      fetchGarage(user.uid);
    } catch (err) {
      setMessage("❌ Failed to update garage!");
    }
  };

  // Not logged in
  if (!loading && !user) {
    return (
      <div style={styles.center}>
        <h2>🔒 Please <a href="/login">login</a> to access your dashboard</h2>
      </div>
    );
  }

  if (loading) return <p style={styles.loading}>Loading dashboard...</p>;

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🏠 Garage Dashboard</h2>
      <p style={styles.subtitle}>Welcome, {user?.email}</p>

      {message && <p style={styles.message}>{message}</p>}

      {/* No garage yet */}
      {!garage && !adding && (
        <div style={styles.emptyBox}>
          <p>You haven't registered a garage yet.</p>
          <button style={styles.button} onClick={() => setAdding(true)}>
            + Add Your Garage
          </button>
        </div>
      )}

      {/* Add Garage Form */}
      {adding && (
        <div style={styles.formBox}>
          <h3 style={styles.formTitle}>Add Your Garage</h3>
          {["name", "address", "lat", "lng", "avgRepairTime", "priceMin", "priceMax"].map((field) => (
            <input
              key={field}
              style={styles.input}
              name={field}
              placeholder={
                field === "lat" ? "Latitude (e.g. 12.9716)" :
                field === "lng" ? "Longitude (e.g. 77.5946)" :
                field === "avgRepairTime" ? "Avg Repair Time (hours)" :
                field === "priceMin" ? "Min Price (₹)" :
                field === "priceMax" ? "Max Price (₹)" :
                field.charAt(0).toUpperCase() + field.slice(1)
              }
              value={form[field]}
              onChange={handleChange}
            />
          ))}
          <input
            style={styles.input}
            name="services"
            placeholder="Services (comma separated: Oil Change, Brake Repair)"
            value={form.services}
            onChange={handleChange}
          />
          <div style={styles.btnRow}>
            <button style={styles.button} onClick={handleAddGarage}>Submit</button>
            <button style={styles.cancelBtn} onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Existing Garage Info */}
      {garage && !editing && (
        <div style={styles.garageBox}>
          <div style={styles.garageHeader}>
            <h3 style={styles.garageName}>{garage.name}</h3>
            <button style={styles.editBtn} onClick={() => setEditing(true)}>✏️ Edit</button>
          </div>
          <p style={styles.info}>📍 {garage.address}</p>
          <p style={styles.info}>⭐ Rating: {garage.rating} ({garage.totalReviews} reviews)</p>
          <p style={styles.info}>🕒 Avg Repair Time: {garage.avgRepairTime} hrs</p>
          <p style={styles.info}>💰 ₹{garage.priceRange?.min} - ₹{garage.priceRange?.max}</p>
          <div style={styles.services}>
            {(garage.services || []).map((s, i) => (
              <span key={i} style={styles.tag}>{s}</span>
            ))}
          </div>

          {/* Reviews for this garage */}
          <div style={{ marginTop: "24px" }}>
            <h4 style={styles.reviewTitle}>Customer Reviews</h4>
            <ReviewList garageId={garage.id} />
          </div>
        </div>
      )}

      {/* Edit Garage Form */}
      {garage && editing && (
        <div style={styles.formBox}>
          <h3 style={styles.formTitle}>Edit Your Garage</h3>
          {["name", "address", "lat", "lng", "avgRepairTime", "priceMin", "priceMax"].map((field) => (
            <input
              key={field}
              style={styles.input}
              name={field}
              placeholder={field}
              value={form[field]}
              onChange={handleChange}
            />
          ))}
          <input
            style={styles.input}
            name="services"
            placeholder="Services (comma separated)"
            value={form.services}
            onChange={handleChange}
          />
          <div style={styles.btnRow}>
            <button style={styles.button} onClick={handleUpdate}>Save Changes</button>
            <button style={styles.cancelBtn} onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: "800px", margin: "0 auto", padding: "30px 20px" },
  title: { fontSize: "26px", color: "#1a1a2e", marginBottom: "4px" },
  subtitle: { color: "#666", fontSize: "14px", marginBottom: "20px" },
  message: { padding: "10px 16px", backgroundColor: "#f0f9f0", borderRadius: "8px", color: "#2d7a3a", marginBottom: "16px" },
  loading: { textAlign: "center", padding: "40px", color: "#666" },
  center: { textAlign: "center", padding: "60px" },
  emptyBox: { textAlign: "center", padding: "40px", backgroundColor: "white", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" },
  formBox: { backgroundColor: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" },
  formTitle: { fontSize: "18px", color: "#1a1a2e", marginBottom: "16px" },
  input: { width: "100%", padding: "10px", margin: "6px 0", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box", fontSize: "14px" },
  btnRow: { display: "flex", gap: "10px", marginTop: "12px" },
  button: { padding: "10px 24px", backgroundColor: "#1a1a2e", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "14px" },
  cancelBtn: { padding: "10px 24px", backgroundColor: "#eee", color: "#333", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "14px" },
  editBtn: { padding: "8px 16px", backgroundColor: "#fff3cd", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "13px" },
  garageBox: { backgroundColor: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" },
  garageHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  garageName: { fontSize: "20px", color: "#1a1a2e", margin: 0 },
  info: { color: "#444", fontSize: "14px", marginBottom: "6px" },
  services: { display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "10px" },
  tag: { backgroundColor: "#e8f4fd", color: "#1a73e8", padding: "4px 10px", borderRadius: "20px", fontSize: "12px" },
  reviewTitle: { fontSize: "16px", color: "#1a1a2e", marginBottom: "10px" }
};

export default GarageDashboard;