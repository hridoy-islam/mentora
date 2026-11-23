import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ children }) => {
  const user = useSelector((state: any) => state.auth.user); // Get user from Redux state

  if (!user) {
    // If there's no user, redirect to the login page
    return <Navigate to="/" replace />;
  }

  if (!user.isVerified) {
    // Email not verified: block the dashboard and send a fresh OTP
    return (
      <Navigate
        to="/verify-account"
        replace
        state={{ email: user.email, sendOtp: true }}
      />
    );
  }

  return children; // If user exists, render the children (dashboard)
};

export default ProtectedRoute;
