// frontend/src/App.jsx
import { Route, Routes } from "react-router-dom";

import BackgroundEffects from "./components/animation/BackgroundEffects";

import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifyOtp";
import VerifyRegistration from "./pages/VerifyRegistration";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyPasswordReset from "./pages/VerifyPasswordReset";
import AuthCallback from "./pages/AuthCallback";

import Home from "./pages/Home";
import Profile from "./pages/User/Profile";
import Plans from "./pages/Plans/Plans";
import Settings from "./pages/Settings";
import WatchParty from "./pages/WatchParty/WatchParty";
import WatchPartyRoom from "./pages/WatchParty/WatchPartyRoom";
import VideoDetails from "./pages/Video/VideoDetails";
import VideoPlayer from "./pages/Video/VideoPlayer";
import NotFound from "./pages/NotFound";

import ProtectedRoute from "./components/ProtectedRoute";
import ScrollToTop from "./components/ScrollToTop";

const App = () => {
  return (
    <>
      <BackgroundEffects />
      <ScrollToTop />

      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-registration" element={<VerifyRegistration />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/verify-password-reset"
          element={<VerifyPasswordReset />}
        />
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Authenticated app */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/watch-party" element={<WatchParty />} />
          <Route path="/watch-party/:roomId" element={<WatchPartyRoom />} />
          <Route path="/video/:id" element={<VideoDetails />} />
          <Route path="/watch/:id" element={<VideoPlayer />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default App;
