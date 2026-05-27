import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MainLayout from "./components/layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import AuthLayout from "./components/layouts/AuthLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";
import { useAuth } from "./hooks/useAuth";
import NotFound from "./pages/NotFound";
import UserProfile from "./pages/UserProfile";
import BoardDetailPage from "./pages/BoardDetailPage";
import DefaultLayout from "./components/layouts/DefaultLayout";

// Code Spitling
// React Suspense 
function RootRedirect() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) return <Navigate to="/app/board" />;
  if (!isAuthenticated) return <Navigate to="/auth/login" />;
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootRedirect />,
  },
  {
    path: "/auth",
    element: <AuthLayout />,

    children: [
      {
        element: <PublicRoute />,
        children: [
          {
            path: "login",
            element: <LoginPage />,
          },
          {
            path: "register",
            element: <RegisterPage />,
          },
        ],
      },
    ],
  },
  {
    path: "/app",
    element: <MainLayout />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "board",
            element: <Dashboard />,
          },
          {
            path: "profile",
            element: <UserProfile />,
          },
        ],
      },
    ],
  },
  {
    path: "/app/board/:id",
    element: <DefaultLayout />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [
          {
            index: true,
            element: <BoardDetailPage />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
