import StaffLayout from "@/layouts/StaffLayout";
import AuthPage from "@/pages/AuthPage";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import PublicMenuPage from "@/pages/PublicMenuPage";
import StaffAvailabilityPage from "@/pages/StaffAvailabilityPage";
import StaffMenuPage from "@/pages/StaffMenuPage";
import StaffProfilePage from "@/pages/StaffProfilePage";
import PrivateRoute from "@/router/PrivateRoute";

export const routes = [
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/menu/:slug",
    element: <PublicMenuPage />,
  },
  {
    path: "/staff/login",
    element: <AuthPage />,
  },
  {
    element: <PrivateRoute />,
    children: [
      {
        path: "/staff",
        element: <StaffLayout />,
        children: [
          {
            index: true,
            element: <StaffAvailabilityPage />,
          },
          {
            path: "menu",
            element: <StaffMenuPage />,
          },
          {
            path: "profile",
            element: <StaffProfilePage />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
];
