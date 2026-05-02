import { useEffect, useState } from "react";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "../firebase/config";

function ReviewList({ garageId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const q = query(
          collection(db, "reviews"),
          where("garageId", "==", garageId)
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setReviews(data);
      } catch (err) {
        console.error("Error fetching reviews:", err);
      }
      setLoading(false);
    };
    fetchReviews();
  }, [garageId]);

  if (loading) return <p style={styles.loading}>Loading reviews...</p>;
  if (reviews.length === 0) return <p style={styles.empty}>No reviews yet. Be the first!</p>;

  return (
    <div style={styles.container}>
      <h4 style={styles.title}>Customer Reviews ({reviews.length})</h4>
      {reviews.map((review) => (
        <div key={review.id} style={styles.reviewCard}>
          <div style={styles.header}>
            <span style={styles.user}>👤 {review.userName}</span>
            <span style={styles.stars}>
              {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
            </span>
          </div>
          <p style={styles.comment}>{review.comment}</p>
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: { marginTop: "12px" },
  title: { fontSize: "16px", color: "#1a1a2e", marginBottom: "10px" },
  reviewCard: { backgroundColor: "white", borderRadius: "8px", padding: "12px", marginBottom: "10px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)" },
  header: { display: "flex", justifyContent: "space-between", marginBottom: "6px" },
  user: { fontSize: "13px", color: "#555", fontWeight: "bold" },
  stars: { color: "#f5a623", fontSize: "16px" },
  comment: { fontSize: "14px", color: "#444", margin: 0 },
  loading: { color: "#888", fontSize: "14px" },
  empty: { color: "#888", fontSize: "14px", fontStyle: "italic" }
};

export default ReviewList;