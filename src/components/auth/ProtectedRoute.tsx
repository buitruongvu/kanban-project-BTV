import { useAuth } from "@/hooks/useAuth";
import { setUserProfile } from "@/store/authSlice";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (user) {
      dispatch(setUserProfile(user));
    }
  }, [user]);

  if (!isAuthenticated) return <Navigate to="/auth/login" />;

  return <Outlet />;
}
