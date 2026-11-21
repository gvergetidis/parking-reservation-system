import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  createArea,
  createParkingFacility,
  getAreas,
  getParkingFacilities,
  getCurrentUser,
} from "./api";
import { AdminManagement } from "./screens/AdminManagement";
import { Dashboard } from "./screens/Dashboard";
import { Login } from "./screens/Login";
import { ParkingResults } from "./screens/ParkingResults";
import { Register } from "./screens/Register";

function RequireAuth({ authenticated, children }) {
  return authenticated ? children : <Navigate to="/login" replace />;
}

function ResultsRoute({ areas, facilities, onBack }) {
  const [searchParams] = useSearchParams();
  return (
    <ParkingResults
      areaId={searchParams.get("areaId")}
      areas={areas}
      facilities={facilities}
      onBack={onBack}
    />
  );
}

export default function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const [authenticated, setAuthenticated] = useState(false);
  const [areas, setAreas] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (["/login", "/register"].includes(location.pathname)) return;
    Promise.all([getAreas(), getParkingFacilities()])
      .then(([loadedAreas, loadedFacilities]) => {
        setAreas(loadedAreas);
        setFacilities(loadedFacilities);
      })
      .catch((error) => console.error("Failed to load parking data", error));
  }, [location.pathname]);

  const logout = () => {
    setAuthenticated(false);
    setIsAdmin(false);
    navigate("/login");
  };

  return (
    <Routes>
      <Route path="/login" element={<Login onRegister={() => navigate("/register")} onLogin={async () => {
        const user = await getCurrentUser();
        setIsAdmin(user.role === "ADMIN");
        setAuthenticated(true);
        navigate("/dashboard", { replace: true });
      }} />} />
      <Route path="/register" element={<Register onLogin={() => navigate("/login")} />} />
      <Route path="/dashboard" element={<RequireAuth authenticated={authenticated}><Dashboard
        areas={areas}
        onLogout={logout}
        onSearchParking={(areaId) => navigate(`/results?areaId=${areaId}`)}
        isAdmin={isAdmin}
        onAdmin={() => isAdmin && navigate("/admin")}
      /></RequireAuth>} />
      <Route path="/results" element={<RequireAuth authenticated={authenticated}><ResultsRoute
        areas={areas} facilities={facilities} onBack={() => navigate("/dashboard")}
      /></RequireAuth>} />
      <Route path="/admin" element={<RequireAuth authenticated={authenticated}>
        {isAdmin ? <AdminManagement
          onAddArea={createArea}
          onAddFacility={createParkingFacility}
          onBack={() => navigate("/dashboard")}
          onLogout={logout}
        /> : <Navigate to="/dashboard" replace />}
      </RequireAuth>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
