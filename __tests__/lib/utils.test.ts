import { formatDateRange, formatDay } from "@/lib/utils";

describe("formatDateRange", () => {
  it("formats a range within the same month", () => {
    expect(formatDateRange("2024-01-01", "2024-01-05")).toBe("1 - 5 January, 2024");
  });

  it("handles cross-month ranges", () => {
    expect(formatDateRange("2024-01-29", "2024-02-02")).toBe("29 January - 2 February, 2024");
  });

  it("works for end of year into new year", () => {
    expect(formatDateRange("2023-12-31", "2024-01-04")).toBe("31 December - 4 January, 2023");
  });

  it("single day range still formats correctly", () => {
    const result = formatDateRange("2024-03-15", "2024-03-15");
    expect(result).toContain("15");
    expect(result).toContain("March");
  });
});

describe("formatDay", () => {
  it("formats a date as short month and day", () => {
    expect(formatDay("2024-01-15")).toBe("Jan 15");
  });

  it("formats first day of month", () => {
    expect(formatDay("2024-06-01")).toBe("Jun 1");
  });
});