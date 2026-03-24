import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const loginUrl = import.meta.env.VITE_LOGIN_URL || "http://localhost:5173/login";

  if (loading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#f4f4f4"
      }}>
        <div style={{ textAlign: "center" }}>
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to frontend app login page
    window.location.href = loginUrl;
    return null;
  }

  return children;
};

export default ProtectedRoute;
