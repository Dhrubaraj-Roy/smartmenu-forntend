import { ImagePlus, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";

import Button from "@/components/Button";
import PlanLimitNotice from "@/components/PlanLimitNotice";
import { getPlanLimitNotice } from "@/helpers/restaurant";
import {
  commitRestaurantBranding,
  removeRestaurantBranding,
  requestBrandingUploadSignature,
  uploadFileToCloudinary,
} from "@/services/menu";
import "./styles.css";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const ALLOWED_EXTENSIONS_RE = /\.(jpe?g|png|webp|avif)$/i;

const BRANDING_SLOTS = [
  {
    key: "logo",
    urlField: "logo_url",
    title: "Restaurant Logo",
    recommended: "Square 1:1 (optimized to 256×256)",
    description: "Appears in your public QR menu header, sticky filter bar, and staff workspace.",
    previewClass: "branding-slot__preview--logo",
  },
  {
    key: "banner_desktop",
    urlField: "banner_desktop_url",
    title: "Desktop Banner",
    recommended: "Wide landscape ~16:5 (up to 1600px wide)",
    description: "Background banner behind the restaurant header on desktop and tablet screens.",
    previewClass: "branding-slot__preview--desktop",
  },
  {
    key: "banner_mobile",
    urlField: "banner_mobile_url",
    title: "Mobile Banner",
    recommended: "Optional mobile crop (up to 900px wide)",
    description: "Used on mobile phone screens; automatically uses Desktop Banner if left empty.",
    previewClass: "branding-slot__preview--mobile",
  },
];

function validateImageFile(file) {
  if (!file) {
    return "Please choose an image file.";
  }

  const hasValidType = ALLOWED_MIME_TYPES.has(file.type);
  const hasValidExt = ALLOWED_EXTENSIONS_RE.test(file.name || "");
  if (!hasValidType && !hasValidExt) {
    return "Unsupported file type. Please upload a JPG, PNG, WebP, or AVIF image.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "Image exceeds the 5 MB upload limit. Please choose a smaller file.";
  }

  return "";
}

const BrandingSlotCard = ({
  slot,
  restaurant,
  canCustomizeBranding = true,
  onRestaurantUpdated,
  onStatusChange,
}) => {
  const inputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [localPreviewUrl, setLocalPreviewUrl] = useState("");
  const [slotError, setSlotError] = useState("");

  const savedUrl = restaurant?.[slot.urlField] || "";
  const displayUrl = localPreviewUrl || savedUrl;
  const isBusy = isUploading || isRemoving;

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    setSlotError("");
    onStatusChange("");

    const validationError = validateImageFile(file);
    if (validationError) {
      setSlotError(validationError);
      return;
    }

    const objectUrl =
      typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
        ? URL.createObjectURL(file)
        : "";
    if (objectUrl) {
      setLocalPreviewUrl(objectUrl);
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const signaturePayload = await requestBrandingUploadSignature(restaurant.id, slot.key);
      const uploaded = await uploadFileToCloudinary(signaturePayload, file, {
        onProgress: setUploadProgress,
      });
      await commitRestaurantBranding(restaurant.id, {
        slot: slot.key,
        public_id: uploaded.public_id,
        version: uploaded.version,
      });
      await onRestaurantUpdated();
      onStatusChange(`${slot.title} uploaded and published.`);
    } catch (error) {
      setSlotError(error?.message || `Could not upload ${slot.title.toLowerCase()}.`);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      setLocalPreviewUrl("");
      if (objectUrl && typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(objectUrl);
      }
    }
  };

  const handleRemove = async () => {
    if (!savedUrl || isBusy) {
      return;
    }

    setSlotError("");
    onStatusChange("");
    setIsRemoving(true);

    try {
      await removeRestaurantBranding(restaurant.id, slot.key);
      await onRestaurantUpdated();
      onStatusChange(`${slot.title} removed.`);
    } catch (error) {
      setSlotError(error?.message || `Could not remove ${slot.title.toLowerCase()}.`);
    } finally {
      setIsRemoving(false);
    }
  };

  const inputId = `branding-upload-${restaurant.id}-${slot.key}`;

  return (
    <article className="branding-slot" aria-label={slot.title}>
      <div className="branding-slot__header">
        <div>
          <h3 className="branding-slot__title">{slot.title}</h3>
          <p className="branding-slot__meta">{slot.recommended}</p>
        </div>
        <span className={`sm-badge ${savedUrl ? "sm-badge--success" : ""}`.trim()}>
          {savedUrl ? "Uploaded" : "Not set"}
        </span>
      </div>

      <div className={`branding-slot__preview ${slot.previewClass}`.trim()}>
        {displayUrl ? (
          <img
            src={displayUrl}
            alt={
              slot.key === "logo"
                ? `${restaurant.name} logo`
                : restaurant.banner_alt || `${restaurant.name} ${slot.title.toLowerCase()}`
            }
            className="branding-slot__img"
          />
        ) : (
          <div className="branding-slot__empty">
            <ImagePlus size={22} aria-hidden="true" />
            <span>No {slot.title.toLowerCase()} yet</span>
          </div>
        )}
      </div>

      <p className="branding-slot__description">{slot.description}</p>

      {isUploading && (
        <div className="branding-slot__progress" aria-live="polite">
          <div
            className="branding-slot__progress-bar"
            role="progressbar"
            aria-label={`Uploading ${slot.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={uploadProgress}
          >
            <div
              className="branding-slot__progress-fill"
              style={{ width: `${Math.max(8, uploadProgress)}%` }}
            />
          </div>
          <span className="branding-slot__progress-label">
            Uploading… {uploadProgress > 0 ? `${uploadProgress}%` : ""}
          </span>
        </div>
      )}

      {slotError && (
        <div className="sm-alert-error" role="alert">
          {slotError}
        </div>
      )}

      <div className="branding-slot__actions">
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="branding-slot__file-input"
          aria-label={`Upload ${slot.title}`}
          disabled={isBusy || !canCustomizeBranding}
          onChange={handleFileSelected}
        />
        <Button
          variant="secondary"
          disabled={isBusy || !canCustomizeBranding}
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={15} aria-hidden="true" />
          <span>{savedUrl ? "Replace" : "Upload"}</span>
        </Button>

        {savedUrl && (
          <Button
            variant="danger"
            disabled={isBusy}
            onClick={handleRemove}
            aria-label={`Remove ${slot.title}`}
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>{isRemoving ? "Removing…" : "Remove"}</span>
          </Button>
        )}
      </div>
    </article>
  );
};

const BrandingAssetsPanel = ({ restaurant, onRestaurantUpdated }) => {
  const [statusMessage, setStatusMessage] = useState("");
  const canCustomizeBranding = restaurant?.can_customize_branding !== false;
  const brandingNotice = !canCustomizeBranding
    ? getPlanLimitNotice(restaurant, { context: "branding" })
    : null;

  return (
    <section className="sm-card branding-panel" aria-labelledby="restaurant-branding-heading">
      <div>
        <h2 id="restaurant-branding-heading" className="restaurant-section__title">
          Logo &amp; Banners
        </h2>
        <p className="sm-card-subtitle">
          Upload your restaurant logo and banners. Images are automatically resized and optimized
          for fast mobile QR loading (JPG, PNG, WebP, or AVIF, max 5 MB).
        </p>
      </div>

      {!canCustomizeBranding && (
        <PlanLimitNotice
          notice={brandingNotice}
          fallbackMessage="You're on the Free Plan. Subscribe to a Pro Plan (or try 30 days free) to upload custom logos and banners."
          ctaLabel="Upgrade to upload branding"
        />
      )}

      {statusMessage && (
        <div className="sm-alert-success" role="status">
          {statusMessage}
        </div>
      )}

      <div className="branding-panel__grid">
        {BRANDING_SLOTS.map((slot) => (
          <BrandingSlotCard
            key={`${restaurant.id}-${slot.key}`}
            slot={slot}
            restaurant={restaurant}
            canCustomizeBranding={canCustomizeBranding}
            onRestaurantUpdated={onRestaurantUpdated}
            onStatusChange={setStatusMessage}
          />
        ))}
      </div>
    </section>
  );
};

export default BrandingAssetsPanel;
