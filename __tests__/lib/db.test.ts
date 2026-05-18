import { statusFromHours } from "@/lib/db";

describe("statusFromHours", () => {
  it("returns submitted when hours reach 40", () => {
    expect(statusFromHours(40)).toBe("submitted");
  });

  it("returns submitted for hours above 40", () => {
    expect(statusFromHours(45)).toBe("submitted");
  });

  it("returns draft when hours are logged but under 40", () => {
    expect(statusFromHours(24)).toBe("draft");
    expect(statusFromHours(1)).toBe("draft");
  });

  it("returns missing when no hours are logged", () => {
    expect(statusFromHours(0)).toBe("missing");
  });

  it("treats 39 hours as still incomplete", () => {
    expect(statusFromHours(39)).toBe("draft");
  });
});