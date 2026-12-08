import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  createArea,
  createParkingFacility,
  getAreas,
  getParkingFacilities,
  getCurrentUser,
  getReservations,
  uploadFacilityImage,
} from "./api";
import { AdminManagement } from "./screens/AdminManagement";
import { Dashboard } from "./screens/Dashboard";
import { Login } from "./screens/Login";
import { ParkingResults } from "./screens/ParkingResults";
import { Register } from "./screens/Register";
import { FacilityDetails } from "./screens/FacilityDetails";
import { Reservation } from "./screens/Reservation";
import { Vehicles } from "./screens/Vehicles";
import { Reservations } from "./screens/Reservations";
import { CancelReservation } from "./screens/CancelReservation";
import { CancellationComplete } from "./screens/CancellationComplete";
import { Profile } from "./screens/Profile";
import { ReservationDetails } from "./screens/ReservationDetails";
import { PaymentSuccess } from "./screens/PaymentSuccess";
import { PaymentFailure } from "./screens/PaymentFailure";

function RequireAuth({ authenticated, authLoading, children }) {
  if (authLoading) {
    return <p>Loading...</p>;
  }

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
  const [authLoading, setAuthLoading] = useState(true);
  const [areas, setAreas] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setAuthLoading(false);
      return;
    }

    getCurrentUser()
      .then((currentUser) => {
        setUser(currentUser);
        setIsAdmin(currentUser.role === "ADMIN");
        setAuthenticated(true);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setAuthenticated(false);
        setIsAdmin(false);
        setUser(null);
      })
      .finally(() => {
        setAuthLoading(false);
      });
  }, []);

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
    localStorage.removeItem("token");
    setAuthenticated(false);
    setIsAdmin(false);
    setUser(null);
    navigate("/login");
  };

  return (
    <Routes>
      <Route path="/login" element={<Login onRegister={() => navigate("/register")} onLogin={async () => {
        const user = await getCurrentUser();
        setUser(user);
        setIsAdmin(user.role === "ADMIN");
        setAuthenticated(true);
        const redirect = new URLSearchParams(location.search).get("redirect");
        navigate(redirect?.startsWith("/") ? redirect : "/dashboard", { replace: true });
      }} />} />
      <Route path="/register" element={<Register onLogin={() => navigate("/login")} />} />
      <Route path="/dashboard" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}><Dashboard
        areas={areas}
        onLogout={logout}
        onSearchParking={(areaId) => navigate(`/results?areaId=${areaId}`)}
        isAdmin={isAdmin}
        onAdmin={() => isAdmin && navigate("/admin")}
        onVehicles={() => navigate("/vehicles")}
        onReservations={() => navigate("/reservations")}
        onProfile={() => navigate("/profile")}
        user={user}
      /></RequireAuth>} />
      <Route path="/profile" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}><Profile user={user} onLogout={logout} /></RequireAuth>} />
      <Route path="/vehicles" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}><Vehicles onLogout={logout} /></RequireAuth>} />
      <Route path="/reservations" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}><Reservations onBack={() => navigate("/dashboard")} onLogout={logout} onDetails={(reservation) => navigate(`/reservations/${reservation.id}`, { state: { reservation } })} onCancel={(reservation) => navigate(`/reservations/${reservation.id}/cancel`, { state: { reservation } })} /></RequireAuth>} />
      <Route path="/reservations/:reservationId" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}><ReservationDetailsRoute onBack={() => navigate("/reservations")} onLogout={logout} onCancel={(reservation) => navigate(`/reservations/${reservation.id}/cancel`, { state: { reservation } })} /></RequireAuth>} />
      <Route path="/reservations/:reservationId/cancel" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}><CancelReservation onBack={() => navigate("/reservations")} onLogout={logout} /></RequireAuth>} />
      <Route path="/reservations/:reservationId/cancelled" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}><CancellationComplete onReservations={() => navigate("/reservations")} onLogout={logout} /></RequireAuth>} />
      <Route path="/results" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}><ResultsRoute
        areas={areas} facilities={facilities} onBack={() => navigate("/dashboard")}
      /></RequireAuth>} />
      <Route path="/facilities/:facilityId" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}><FacilityRoute facilities={facilities} onBack={() => navigate(-1)} /></RequireAuth>} />
      <Route path="/reserve/:facilityId" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}><ReservationRoute facilities={facilities} onBack={() => navigate(-1)} /></RequireAuth>} />
      <Route path="/admin" element={<RequireAuth authenticated={authenticated} authLoading={authLoading}>
        {isAdmin ? <AdminManagement
          onAddArea={createArea}
          onAddFacility={createParkingFacility}
          onUploadFacilityImage={uploadFacilityImage}
          onBack={() => navigate("/dashboard")}
          onLogout={logout}
        /> : <Navigate to="/dashboard" replace />}
      </RequireAuth>} />
      <Route path="/payment/success" element={<PaymentSuccess />} />
      <Route path="/payment/failure" element={<PaymentFailure />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function FacilityRoute({ facilities, onBack }) {
  const { facilityId } = useParams();
  const facility = facilities.find((item) => item.id === Number(facilityId));
  return <FacilityDetails facility={facility} onBack={onBack} />;
}

function ReservationRoute({ facilities, onBack }) {
  const { facilityId } = useParams();
  return <Reservation facility={facilities.find((item) => item.id === Number(facilityId))} onBack={onBack} />;
}

function ReservationDetailsRoute({ onBack, onLogout, onCancel }) {
  const location = useLocation();
  const { reservationId } = useParams();
  const [reservation, setReservation] = useState(location.state?.reservation || null);
  const [loading, setLoading] = useState(!reservation);
  useEffect(() => {
    if (reservation) return undefined;
    let active = true;
    getReservations().then((items) => {
      if (active) setReservation((Array.isArray(items) ? items : []).find((item) => String(item.id) === reservationId));
    }).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [reservation, reservationId]);
  if (loading) return <main className="min-h-screen bg-[#f6f7f9] p-10 text-center">Loading reservation…</main>;
  return <ReservationDetails reservation={reservation} onBack={onBack} onLogout={onLogout} onCancel={onCancel} />;
}
