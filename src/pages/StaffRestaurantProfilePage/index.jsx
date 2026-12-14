import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "@/components/Button";
import RestaurantSelector from "@/components/RestaurantSelector";
import TableOrderingToggle from "@/components/TableOrderingToggle";
import useActiveStaffRestaurant from "@/hooks/useActiveStaffRestaurant";
import MenuHeader from "@/pages/PublicMenuPage/components/MenuHeader";
import { menuQueryKeys } from "@/services/menu";
import BrandingAssetsPanel from "./components/BrandingAssetsPanel";
import RestaurantDetailsForm from "./components/RestaurantDetailsForm";
import "./styles.css";

const StaffRestaurantProfilePage = () => {
  const queryClient = useQueryClient();
  const { restaurants, activeRestaurant, selectRestaurant, restaurantsQuery } =
    useActiveStaffRestaurant();

  const handleRestaurantUpdated = async () => {
    await queryClient.invalidateQueries({ queryKey: menuQueryKeys.staffRestaurants() });
    if (activeRestaurant?.slug) {
      await queryClient.invalidateQueries({ queryKey: ["public-menu", activeRestaurant.slug] });
    }
  };

  if (restaurantsQuery.isLoading) {
    return (
      <section
        className="sm-card staff-restaurant-state"
        role="status"
        aria-label="Loading restaurant profile"
      >
        <p className="sm-card-subtitle">Loading your restaurant profile…</p>
      </section>
    );
  }

  if (restaurantsQuery.isError) {
    return (
      <section className="sm-card staff-restaurant-state" aria-live="polite">
        <span className="sm-badge">Unable to load</span>
        <h1 className="sm-card-title staff-restaurant-state__title">
          Could not load your assigned restaurants
        </h1>
        <p className="sm-card-subtitle">
          {restaurantsQuery.error?.message || "Please check your connection and try again."}
        </p>
        <div className="staff-restaurant-state__actions">
          <Button onClick={() => restaurantsQuery.refetch()}>Try again</Button>
        </div>
      </section>
    );
  }

  if (!activeRestaurant) {
    return (
      <section className="sm-card staff-restaurant-state">
        <span className="sm-badge">No Restaurant Assigned</span>
        <h1 className="sm-card-title staff-restaurant-state__title">
          No restaurant workspace found
        </h1>
        <p className="sm-card-subtitle">
          Ask an administrator to assign your staff account to a restaurant so you can customize its
          profile and branding.
        </p>
      </section>
    );
  }

  return (
    <div className="staff-restaurant-page">
      <section className="sm-card staff-restaurant-hero">
        <div className="staff-restaurant-hero__top">
          <div>
            <span className="sm-badge sm-badge--success">Restaurant Profile</span>
            <h1 className="sm-card-title staff-restaurant-hero__title">
              Branding &amp; Storefront Details
            </h1>
            <p className="sm-card-subtitle">
              Customize your logo, desktop &amp; mobile banners, menu description, and currency for{" "}
              <strong>{activeRestaurant.name}</strong>.
            </p>
          </div>
        </div>

        <RestaurantSelector
          restaurants={restaurants}
          activeRestaurant={activeRestaurant}
          onSelectRestaurant={selectRestaurant}
          selectId="staff-restaurant-profile-select"
          actions={
            activeRestaurant.slug ? (
              <Link
                to={`/menu/${encodeURIComponent(activeRestaurant.slug)}`}
                className="sm-btn sm-btn--secondary staff-restaurant-live-btn"
                target="_blank"
                rel="noreferrer"
              >
                <span>Open live menu</span>
                <ExternalLink size={15} aria-hidden="true" />
              </Link>
            ) : null
          }
        />
      </section>

      <section
        className="sm-card staff-restaurant-preview"
        aria-labelledby="live-header-preview-heading"
      >
        <div>
          <h2 id="live-header-preview-heading" className="restaurant-section__title">
            Customer Header Preview
          </h2>
          <p className="sm-card-subtitle">
            Preview how your logo, banner, and description look at the top of your public QR menu.
          </p>
        </div>

        <div className="staff-restaurant-preview__frame">
          <MenuHeader
            name={activeRestaurant.name}
            slug={activeRestaurant.slug}
            description={activeRestaurant.description}
            availableCount={12}
            totalCount={24}
            categoryCount={4}
            restaurant={activeRestaurant}
            showThemeToggle={false}
          />
        </div>
      </section>

      <BrandingAssetsPanel
        key={`branding-${activeRestaurant.id}`}
        restaurant={activeRestaurant}
        onRestaurantUpdated={handleRestaurantUpdated}
      />

      <section
        className="sm-card staff-restaurant-ordering-card"
        aria-labelledby="table-ordering-setting-heading"
      >
        <div className="staff-restaurant-ordering-card__copy">
          <h2 id="table-ordering-setting-heading" className="restaurant-section__title">
            Table QR Ordering
          </h2>
          <p className="sm-card-subtitle">
            Let guests who scan a table QR code send orders straight to the kitchen. Turn this off
            anytime to pause table ordering while keeping your digital menu open.
          </p>
        </div>
        <TableOrderingToggle restaurant={activeRestaurant} />
      </section>

      <RestaurantDetailsForm
        key={`details-${activeRestaurant.id}`}
        restaurant={activeRestaurant}
        onRestaurantUpdated={handleRestaurantUpdated}
      />
    </div>
  );
};

export default StaffRestaurantProfilePage;
