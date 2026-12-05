import { initThemeMode, ThemeProvider } from "flowbite-react";
import { tapiroTheme } from "./theme";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./api/utils/cache";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import "@fontsource-variable/jetbrains-mono";
import { MotionConfig } from "motion/react";
import "./index.css";
import { Layout } from "./layout/Layout";
import HomePage from "./pages/static/HomePage";
import AboutPage from "./pages/static/AboutPage";
import ApiDocsPage from "./pages/static/ApiDocsPage";
import UserDashboard from "./pages/UserDashboard/UserDashboard";
import StoreDashboard from "./pages/StoreDashboard/StoreDashboard";
import { AuthProviderWrapper } from "./context/AuthContext";
import PrivateRoute from "./components/auth/PrivateRoute";
import NotFoundPage from "./pages/static/NotFoundPage";
import ConnectPage from "./pages/ConnectPage";
import StoreProfilePage from "./pages/StoreDashboard/StoreProfilePage";
import UserProfilePage from "./pages/UserDashboard/UserProfilePage";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <AuthProviderWrapper>
        <Layout />
      </AuthProviderWrapper>
    ),
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "about",
        element: <AboutPage />,
      },
      {
        // Connect with Tapiro: stores send shoppers here to ask for access
        path: "connect/:storeId",
        element: <ConnectPage />,
      },
      {
        path: "api-docs",
        element: <ApiDocsPage />,
      },
      // --- Protected User Routes ---
      {
        element: <PrivateRoute allowedRoles={["user"]} />,
        children: [
          {
            path: "dashboard/user",
            element: <UserDashboard />,
          },
          {
            path: "profile/user",
            element: <UserProfilePage />,
          },
        ],
      },
      // --- Protected Store Routes ---
      {
        element: <PrivateRoute allowedRoles={["store"]} />,
        children: [
          {
            path: "dashboard/store",
            element: <StoreDashboard />,
          },
          // Add Store Profile Route
          {
            path: "profile/store",
            element: <StoreProfilePage />,
          },
        ],
      },
      // --- Catch-all 404 Route ---
      {
        path: "*", // This matches any path not matched above
        element: <NotFoundPage />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ThemeProvider theme={tapiroTheme}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ThemeProvider>
    </MotionConfig>
  </StrictMode>,
);

initThemeMode();
