import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { useEffect, useState } from "react";

function App() {

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔥 simulate auth check (very fast)
    const timer = setTimeout(() => {
      setLoading(false);
    }, 50); // 50ms enough hai

    return () => clearTimeout(timer);
  }, []);

  // ✅ IMPORTANT: jab tak ready nahi → kuch render mat kar
  if (loading) return null;

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;