import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { useNavigate } from "react-router-dom";

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", role: "user" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const { user } = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: form.name,
        email: form.email,
        phone: form.phone,
        role: form.role,
        createdAt: new Date()
      });
      navigate(form.role === "garage" ? "/dashboard" : "/garages");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🔧 Register</h2>
        {error && <p style={styles.error}>{error}</p>}
        <input style={styles.input} name="name" placeholder="Full Name" onChange={handleChange} />
        <input style={styles.input} name="email" type="email" placeholder="Email" onChange={handleChange} />
        <input style={styles.input} name="password" type="password" placeholder="Password" onChange={handleChange} />
        <input style={styles.input} name="phone" placeholder="Phone Number" onChange={handleChange} />
        <select style={styles.input} name="role" onChange={handleChange}>
          <option value="user">I am a Vehicle Owner</option>
          <option value="garage">I am a Garage Owner</option>
        </select>
        <button style={styles.button} onClick={handleRegister}>Register</button>
        <p style={styles.text}>Already have an account? <a href="/login">Login</a></p>
      </div>
    </div>
  );
}

const styles = {
  container: { display: "flex", justifyContent: "center", alignItems: "center", height: "90vh", backgroundColor: "#f0f0f0" },
  card: { backgroundColor: "white", padding: "40px", borderRadius: "12px", width: "360px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" },
  title: { textAlign: "center", marginBottom: "20px" },
  input: { width: "100%", padding: "10px", margin: "8px 0", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box" },
  button: { width: "100%", padding: "12px", backgroundColor: "#1a1a2e", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", marginTop: "10px" },
  error: { color: "red", textAlign: "center" },
  text: { textAlign: "center", marginTop: "12px" }
};

export default Register;