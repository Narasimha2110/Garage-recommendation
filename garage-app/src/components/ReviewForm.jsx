import { useState } from "react";
import { collection, addDoc, doc, updateDoc } from "firebase/firestore";
import { db, auth } from "../firebase/config";

function ReviewForm({ garage, onReviewSubmitted }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [hover, setHover] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!auth.currentUser) {
      setError("Please login to submit a review!");
      return;
    }
    if (rating === 0) {
      setError("Please select a star rating!");
      return;
    }
    if (comment.trim() === "") {
      setError("Please write a comment!");
      return;
    }

    try {
      // Add review to Firestore
      await addDoc(collection(db, "reviews"), {
        garageId: garage.id,
        garageName: garage.name,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.email,
        rating,
        comment,
        createdAt: new Date()
      });

      // Update garage average rating
      const newTotal = garage.totalReviews + 1;
      const newRating = ((garage.rating * garage.totalReviews) + rating) / newTotal;
      await updateDoc(doc(db, "garages", garage.id), {
        rating: Math.round(newRating * 10) / 10,
        totalReviews: newTotal
      });

      setSubmitted(true);
      if (onReviewSubmitted) onReviewSubmitted();
    } catch (err) {
      setError("Failed to submit review. Try again!");
    }
  };

  if (submitted) {
    return (
      <div style={styles.successBox}>
        <p style={styles.successText}>✅ Review submitted successfully! Thank you!</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h4 style={styles.title}>Leave a Review</h4>

      {/* Star Rating */}
      <div style={styles.stars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            style={{
              ...styles.star,
              color: star <= (hover || rating) ? "#f5a623" : "#ccc"
            }}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
          >
            ★
          </span>
        ))}
        <span style={styles.ratingText}>
          {rating > 0 ? `${rating}/5` : "Select rating"}
        </span>
      </div>

      {/* Comment Box */}
      <textarea
        style={styles.textarea}
        placeholder="Share your experience with this garage..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
      />

      {error && <p style={styles.error}>{error}</p>}

      <button style={styles.button} onClick={handleSubmit}>
        Submit Review
      </button>
    </div>
  );
}

const styles = {
  container: { backgroundColor: "#f9f9f9", borderRadius: "10px", padding: "16px", marginTop: "12px" },
  title: { fontSize: "16px", color: "#1a1a2e", marginBottom: "10px" },
  stars: { display: "flex", alignItems: "center", gap: "4px", marginBottom: "12px" },
  star: { fontSize: "32px", cursor: "pointer", transition: "color 0.2s" },
  ratingText: { fontSize: "14px", color: "#666", marginLeft: "8px" },
  textarea: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px", resize: "none", boxSizing: "border-box" },
  button: { marginTop: "10px", padding: "10px 24px", backgroundColor: "#1a1a2e", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "14px" },
  error: { color: "red", fontSize: "13px", marginTop: "6px" },
  successBox: { backgroundColor: "#e6f4ea", borderRadius: "10px", padding: "16px", marginTop: "12px" },
  successText: { color: "#2d7a3a", fontSize: "15px", textAlign: "center" }
};

export default ReviewForm;