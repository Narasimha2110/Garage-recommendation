import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/config";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/garages");
    } catch (err) {
      setError("Invalid email or password");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🔧 Login</h2>
        {error && <p style={styles.error}>{error}</p>}
        <input style={styles.input} type="email" placeholder="Email"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <input style={styles.input} type="password" placeholder="Password"
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <button style={styles.button} onClick={handleLogin}>Login</button>
        <p style={styles.text}>Don't have an account? <a href="/register">Register</a></p>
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

export default Login;