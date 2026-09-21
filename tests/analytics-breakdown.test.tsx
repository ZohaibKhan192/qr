import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AnalyticsBreakdown } from "@/components/qr/analytics-breakdown";

describe("AnalyticsBreakdown", () => {
  it("renders an empty state when there are no entries", () => {
    render(<AnalyticsBreakdown title="Device" entries={[]} />);
    expect(screen.getByText("No data for this range.")).toBeInTheDocument();
  });

  it("renders each entry's label, count, and share percentage as real text", () => {
    render(
      <AnalyticsBreakdown
        title="Device"
        entries={[
          { label: "Mobile", count: 75 },
          { label: "Desktop", count: 25 },
        ]}
      />,
    );

    expect(screen.getByText("Mobile")).toBeInTheDocument();
    expect(screen.getByText("75 (75%)")).toBeInTheDocument();
    expect(screen.getByText("Desktop")).toBeInTheDocument();
    expect(screen.getByText("25 (25%)")).toBeInTheDocument();
  });
});
