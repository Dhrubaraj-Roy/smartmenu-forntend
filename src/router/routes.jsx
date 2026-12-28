import { RouteErrorFallback } from "@/components/ErrorBoundary";
import AuthPage from "@/pages/AuthPage";
import HomePage from "@/pages/HomePage";
import LegalPage from "@/pages/LegalPage";
import PublicMenuPage from "@/pages/PublicMenuPage";
import {
  NotFoundPage,
  StaffAvailabilityPage,
  StaffKitchenPage,
  StaffLayout,
  StaffMenuPage,
  StaffProfilePage,
  StaffRestaurantProfilePage,
  SubscriptionContactPage,
  SubscriptionPage,
} from "@/router/lazyPages";
import PrivateRoute from "@/router/PrivateRoute";
import RootLayout from "@/router/RootLayout";

export const routes = [
  {
    element: <RootLayout />,
    errorElement: <RouteErrorFallback />,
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
        path: "/about",
        element: <LegalPage pageKey="about" />,
      },
      {
        path: "/terms",
        element: <LegalPage pageKey="terms" />,
      },
      {
        path: "/privacy",
        element: <LegalPage pageKey="privacy" />,
      },
      {
        path: "/refund-policy",
        element: <LegalPage pageKey="refund" />,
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
