import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AnalyticsTimeseriesChart } from "@/components/qr/analytics-timeseries-chart";

describe("AnalyticsTimeseriesChart", () => {
  it("exposes every point's date, scans, and unique scans in an accessible data table", () => {
    render(
      <AnalyticsTimeseriesChart
        points={[
          { date: "2026-09-18", scans: 0, uniqueScans: 0 },
          { date: "2026-09-19", scans: 5, uniqueScans: 3 },
          { date: "2026-09-20", scans: 2, uniqueScans: 2 },
        ]}
      />,
    );

    const table = screen.getByRole("table", { hidden: true });
    expect(table).toHaveTextContent("Sep 19");
    expect(table).toHaveTextContent("5");
    expect(table).toHaveTextContent("3");
  });

  it("renders a chart region with an accessible label even for a single day", () => {
    render(<AnalyticsTimeseriesChart points={[{ date: "2026-09-20", scans: 1, uniqueScans: 1 }]} />);
    expect(screen.getByRole("img")).toHaveAccessibleName(/scans from sep 20 to sep 20/i);
  });

  it("renders nothing crash-worthy for an empty range", () => {
    render(<AnalyticsTimeseriesChart points={[]} />);
    expect(screen.getByRole("img")).toBeInTheDocument();
  });
});
