import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase/config";

function Navbar() {
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <nav style={{ ...styles.nav, ...(scrolled ? styles.navScrolled : {}) }}>
      <Link to="/" style={styles.brand}>
        🔧 <span style={styles.brandText}>GarageFind</span>
      </Link>
      <div style={styles.links}>
        {user ? (
          <>
            <Link to="/garages" style={styles.link}>Find Garages</Link>
            <Link to="/dashboard" style={styles.link}>Dashboard</Link>
            <div style={styles.userPill}>
              <span style={styles.userDot}>●</span>
              <span style={styles.email}>{user.email.split("@")[0]}</span>
            </div>
            <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.registerBtn}>Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 32px", backgroundColor: "#1a1a2e", position: "sticky", top: 0, zIndex: 1000, transition: "all 0.3s ease" },
  navScrolled: { boxShadow: "0 4px 20px rgba(0,0,0,0.3)", padding: "12px 32px" },
  brand: { color: "white", textDecoration: "none", display: "flex", alignItems: "center", gap: "8px" },
  brandText: { fontSize: "22px", fontWeight: "800", background: "linear-gradient(90deg, #fff, #aaa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  links: { display: "flex", gap: "24px", alignItems: "center" },
  link: { color: "rgba(255,255,255,0.8)", textDecoration: "none", fontSize: "15px", fontWeight: "500", transition: "color 0.2s" },
  userPill: { display: "flex", alignItems: "center", gap: "6px", backgroundColor: "rgba(255,255,255,0.1)", padding: "6px 14px", borderRadius: "20px" },
  userDot: { color: "#2ecc71", fontSize: "10px" },
  email: { color: "white", fontSize: "13px" },
  logoutBtn: { padding: "8px 18px", backgroundColor: "#e94560", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "14px", fontWeight: "600" },
  registerBtn: { padding: "8px 20px", backgroundColor: "#e94560", color: "white", borderRadius: "8px", fontSize: "14px", fontWeight: "600", textDecoration: "none" }
};

export default Navbar;