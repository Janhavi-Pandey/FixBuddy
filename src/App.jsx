import { Navigate, Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Services from "./pages/Services.jsx";
import Booking from "./pages/Booking.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import PartnerDashboard from "./pages/PartnerDashboard.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import CustomerDashboard from "./pages/CustomerDashboard.jsx";
import CustomerPage from "./pages/CustomerPage.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function CustomerRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "partner") {
    return <Navigate to="/partner-dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/book/:serviceId" element={<Booking />} />
        <Route path="/book" element={<Booking />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/partner-dashboard" element={<PartnerDashboard />} />
        <Route path="/services" element={<CustomerRoute><Services /></CustomerRoute>} />
        <Route path="/book/:serviceId" element={<CustomerRoute><Booking /></CustomerRoute>} />
        <Route path="/book" element={<CustomerRoute><Booking /></CustomerRoute>} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/partner-dashboard" element={<PartnerDashboard />} />
        <Route path="/dashboard" element={<CustomerRoute><CustomerDashboard /></CustomerRoute>} />
        <Route path="/history" element={<CustomerRoute><CustomerPage type="history" /></CustomerRoute>} />
        <Route path="/notifications" element={<CustomerRoute><CustomerPage type="notifications" /></CustomerRoute>} />
        <Route path="/profile" element={<CustomerRoute><CustomerPage type="profile" /></CustomerRoute>} />
        <Route path="/tracking/:bookingId" element={<CustomerRoute><CustomerPage type="tracking" /></CustomerRoute>} />
      </Routes>
    </AuthProvider>
  );
}
