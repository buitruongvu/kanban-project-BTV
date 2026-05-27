import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { useGetProfileQuery, useLogoutMutation } from "@/store/api/baseApi";
import { logout } from "@/store/authSlice";
import { toast } from "sonner";

export function useAuth() {
  const dispatch = useDispatch();
  const { isAuthenticated, accessToken } = useSelector(
    (state: RootState) => state.auth
  );

  const { data: user } = useGetProfileQuery(undefined, { skip: !accessToken });
  const [logoutApi] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      const result = await logoutApi().unwrap();
      toast.success(result.message || "Đăng xuất thành công!");
    } catch (error) {
    } finally {
      dispatch(logout());
    }
  };

  return {
    isAuthenticated,
    user,
    logout: handleLogout,
  };
}
