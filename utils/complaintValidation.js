const ALLOWED_CATEGORIES = new Set([
  "pothole",
  "garbage",
  "water_leakage",
  "electricity",
  "road_damage",
  "street_light",
  "sewage",
  "tree_hazard",
  "graffiti",
  "other",
]);

const cleanText = (value) =>
  typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";

const validateComplaintInput = ({ title, description, category, lat, lng }, files = []) => {
  const errors = {};
  const cleanTitle = cleanText(title);
  const cleanDescription = cleanText(description);

  if (!cleanTitle) errors.title = "Title is required.";
  else if (cleanTitle.length > 100) errors.title = "Title cannot exceed 100 characters.";

  if (!cleanDescription) errors.description = "Description is required.";
  else if (cleanDescription.length > 1000) errors.description = "Description cannot exceed 1000 characters.";

  if (!category) errors.category = "Category is required.";
  else if (!ALLOWED_CATEGORIES.has(String(category))) errors.category = "Select a valid issue category.";

  const latitude = Number(lat);
  const longitude = Number(lng);
  if (lat === undefined || lat === null || String(lat).trim() === "" ||
      !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    errors.location = "A valid latitude and longitude are required.";
  } else if (lng === undefined || lng === null || String(lng).trim() === "" ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    errors.location = "A valid latitude and longitude are required.";
  }

  if (!Array.isArray(files) || files.length === 0) {
    errors.images = "At least one image is required.";
  } else if (files.length > 5) {
    errors.images = "A maximum of five images is allowed.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: {
      title: cleanTitle,
      description: cleanDescription,
      category: String(category || ""),
      lat: latitude,
      lng: longitude,
    },
  };
};

module.exports = { ALLOWED_CATEGORIES, validateComplaintInput };
