export class ApiError extends Error {
  constructor(message, { status = 0, data = null, fieldErrors = {} } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.fieldErrors = fieldErrors;
  }
}

export function apiErrorHandler(status, data) {
  const fieldErrors = {};
  let message = `Request failed with status ${status}.`;

  if (data && typeof data === "object" && !Array.isArray(data)) {
    for (const [key, value] of Object.entries(data)) {
      if (Array.isArray(value) && value.length > 0) {
        fieldErrors[key] = String(value[0]);
      } else if (typeof value === "string" && key !== "detail") {
        fieldErrors[key] = value;
      }
    }

    if (typeof data.detail === "string" && data.detail.trim()) {
      message = data.detail;
    } else if (
      Array.isArray(data.non_field_errors) &&
      typeof data.non_field_errors[0] === "string"
    ) {
      message = data.non_field_errors[0];
    } else {
      const firstFieldError = Object.values(fieldErrors)[0];
      if (firstFieldError) {
        message = firstFieldError;
      }
    }
  } else if (typeof data === "string" && data.trim()) {
    message = data.trim();
  }

  return new ApiError(message, { status, data, fieldErrors });
}
