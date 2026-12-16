import StaffLayout from "@/layouts/StaffLayout";
import AuthPage from "@/pages/AuthPage";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import PublicMenuPage from "@/pages/PublicMenuPage";
import StaffAvailabilityPage from "@/pages/StaffAvailabilityPage";
import StaffKitchenPage from "@/pages/StaffKitchenPage";
import StaffMenuPage from "@/pages/StaffMenuPage";
import StaffProfilePage from "@/pages/StaffProfilePage";
import StaffRestaurantProfilePage from "@/pages/StaffRestaurantProfilePage";
import SubscriptionContactPage from "@/pages/SubscriptionContactPage";
import SubscriptionPage from "@/pages/SubscriptionPage";
import PrivateRoute from "@/router/PrivateRoute";
import RootLayout from "@/router/RootLayout";

export const routes = [
  {
    element: <RootLayout />,
    children: [
      {
        path: "/",
        element: <HomePage />,
      },
      {
        path: "/menu/:slug",
        element: <PublicMenuPage />,
      },
      {
        path: "/menu/:slug/table/:tableNumber",
        element: <PublicMenuPage />,
      },
      {
        path: "/staff/login",
        element: <AuthPage />,
      },
      {
        path: "/staff/register",
        element: <SubscriptionPage />,
      },
      {
        path: "/staff/register/contact",
        element: <SubscriptionContactPage />,
      },
      {
        path: "/subscription",
        element: <SubscriptionPage />,
      },
      {
        path: "/subscription/contact",
        element: <SubscriptionContactPage />,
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
                path: "kitchen",
                element: <StaffKitchenPage />,
              },
              {
                path: "menu",
                element: <StaffMenuPage />,
              },
              {
                path: "restaurant",
                element: <StaffRestaurantProfilePage />,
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
    ],
  },
];
