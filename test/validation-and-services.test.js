const assert = require("node:assert/strict");
const test = require("node:test");

const { validateComplaintInput } = require("../utils/complaintValidation");
const { haversineDistanceMeters, isWithinIndia } = require("../utils/haversine");

test("complaint validation accepts complete valid input", () => {
  const result = validateComplaintInput(
    {
      title: "Large pothole",
      description: "The pothole is blocking the road.",
      category: "pothole",
      lat: "28.6139",
      lng: "77.2090",
    },
    [{ filename: "pothole.jpg" }],
  );

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
  assert.equal(result.value.lat, 28.6139);
  assert.equal(result.value.lng, 77.2090);
});

test("complaint validation rejects missing required fields", () => {
  const result = validateComplaintInput(
    { title: " ", description: "", category: "", lat: "", lng: "" },
    [],
  );

  assert.equal(result.valid, false);
  assert.equal(result.errors.title, "Title is required.");
  assert.equal(result.errors.description, "Description is required.");
  assert.equal(result.errors.category, "Category is required.");
  assert.equal(result.errors.location, "A valid latitude and longitude are required.");
  assert.equal(result.errors.images, "At least one image is required.");
});

test("complaint validation rejects invalid category and coordinate bounds", () => {
  const result = validateComplaintInput(
    {
      title: "Issue",
      description: "Valid description",
      category: "unknown",
      lat: "91",
      lng: "181",
    },
    [{ filename: "issue.jpg" }],
  );

  assert.equal(result.valid, false);
  assert.equal(result.errors.category, "Select a valid issue category.");
  assert.equal(result.errors.location, "A valid latitude and longitude are required.");
});

test("complaint validation rejects overlong text and more than five images", () => {
  const result = validateComplaintInput(
    {
      title: "x".repeat(101),
      description: "d".repeat(1001),
      category: "other",
      lat: 20,
      lng: 78,
    },
    Array.from({ length: 6 }, (_, index) => ({ filename: `${index}.jpg` })),
  );

  assert.equal(result.valid, false);
  assert.equal(result.errors.title, "Title cannot exceed 100 characters.");
  assert.equal(result.errors.description, "Description cannot exceed 1000 characters.");
  assert.equal(result.errors.images, "A maximum of five images is allowed.");
});

test("haversine returns zero for identical coordinates", () => {
  assert.equal(haversineDistanceMeters(28.6139, 77.2090, 28.6139, 77.2090), 0);
});

test("haversine returns a positive distance for separated coordinates", () => {
  const distance = haversineDistanceMeters(28.6139, 77.2090, 28.7041, 77.1025);
  assert.ok(distance > 10000);
  assert.ok(distance < 15000);
});

test("India coordinate guard accepts and rejects boundary cases", () => {
  assert.equal(isWithinIndia(28.6139, 77.2090), true);
  assert.equal(isWithinIndia(6.5, 68.0), true);
  assert.equal(isWithinIndia(40, 77), false);
  assert.equal(isWithinIndia(28, 100), false);
});
