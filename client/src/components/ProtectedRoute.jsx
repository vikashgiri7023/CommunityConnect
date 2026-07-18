import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

export default function ProtectedRoute({ children, role }) {
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);
  const [user, setUser] = useState(null);

useEffect(() => {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  let userString = null;

  const localUser = localStorage.getItem("user");
  const sessionUser = sessionStorage.getItem("user");

  if (localUser && localUser !== "{}") {
    userString = localUser;
  } else if (sessionUser && sessionUser !== "{}") {
    userString = sessionUser;
  }

  if (!userString) {
    setIsAuth(false);
    setLoading(false);
    return;
  }

  try {
    const parsedUser = JSON.parse(userString);
    setUser(parsedUser);
    setIsAuth(true);
  } catch (err) {
    localStorage.clear();
    sessionStorage.clear();
    setIsAuth(false);
  }

  setLoading(false);
}, []);

  // 🔥 IMPORTANT: jab tak check ho raha hai kuch mat dikha
  if (loading) return null;

  // ❌ Not logged in
  if (!isAuth) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // ❌ Role mismatch
  if (role && user?.role?.toLowerCase() !== role.toLowerCase()) {
    return <Navigate to="/" replace />;
  }

  // ✅ Allowed
  return children;
}