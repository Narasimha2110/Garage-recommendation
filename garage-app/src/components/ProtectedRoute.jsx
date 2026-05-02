import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/config";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // Still checking auth state
  if (user === undefined) return <p style={{ textAlign: "center", padding: "40px" }}>Loading...</p>;

  // Not logged in → redirect to login
  if (!user) return <Navigate to="/login" />;

  // Logged in → show page
  return children;
}

export default ProtectedRoute;