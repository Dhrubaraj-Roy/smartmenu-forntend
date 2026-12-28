import { lazy, Suspense } from "react";

function lazyRoute(loader) {
  const LazyComponent = lazy(loader);
  return function LazyRoute(props) {
    return (
      <Suspense fallback={null}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}

export const NotFoundPage = lazyRoute(() => import("@/pages/NotFoundPage"));
export const StaffAvailabilityPage = lazyRoute(() => import("@/pages/StaffAvailabilityPage"));
export const StaffKitchenPage = lazyRoute(() => import("@/pages/StaffKitchenPage"));
export const StaffLayout = lazyRoute(() => import("@/layouts/StaffLayout"));
export const StaffMenuPage = lazyRoute(() => import("@/pages/StaffMenuPage"));
export const StaffProfilePage = lazyRoute(() => import("@/pages/StaffProfilePage"));
export const StaffRestaurantProfilePage = lazyRoute(
  () => import("@/pages/StaffRestaurantProfilePage")
);
export const SubscriptionContactPage = lazyRoute(() => import("@/pages/SubscriptionContactPage"));
export const SubscriptionPage = lazyRoute(() => import("@/pages/SubscriptionPage"));
