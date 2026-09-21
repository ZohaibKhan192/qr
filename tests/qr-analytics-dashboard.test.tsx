import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QrAnalyticsDashboard } from "@/components/qr/qr-analytics-dashboard";
import type { QrCodeAnalytics } from "@/types/api";

const fetchQrCodeAnalytics = vi.fn();

vi.mock("@/app/(dashboard)/dashboard/qr-codes/[id]/analytics-actions", () => ({
  fetchQrCodeAnalytics: (...args: unknown[]) => fetchQrCodeAnalytics(...args),
}));

function buildAnalytics(overrides: Partial<QrCodeAnalytics> = {}): QrCodeAnalytics {
  return {
    range: { from: "2026-08-22", to: "2026-09-20" },
    summary: {
      totalScans: 20,
      rangeScans: 10,
      rangeUniqueScans: 6,
      previousPeriod: { scans: 5, uniqueScans: 4, scansChangePct: 100, uniqueScansChangePct: 50 },
    },
    timeseries: [{ date: "2026-09-20", scans: 10, uniqueScans: 6 }],
    devices: [{ type: "mobile", count: 6 }, { type: "desktop", count: 4 }],
    browsers: [{ name: "Chrome", count: 10 }],
    operatingSystems: [{ name: "Android", count: 10 }],
    ...overrides,
  };
}

beforeEach(() => {
  fetchQrCodeAnalytics.mockReset();
});

describe("QrAnalyticsDashboard", () => {
  it("renders summary stats, the chart, and breakdowns for a populated result", () => {
    render(
      <QrAnalyticsDashboard qrCodeId="qr-1" initialAnalytics={buildAnalytics()} initialErrorMessage={null} />,
    );

    expect(screen.getByTestId("stat-total-scans")).toHaveTextContent("20");
    expect(screen.getByTestId("stat-range-scans")).toHaveTextContent("10");
    expect(screen.getByTestId("stat-unique-scans")).toHaveTextContent("6");
    expect(screen.getByText("+100% vs previous period")).toBeInTheDocument();
    expect(screen.getByText("+50% vs previous period")).toBeInTheDocument();
    expect(screen.getByText("Mobile")).toBeInTheDocument();
    expect(screen.getByText("Chrome")).toBeInTheDocument();
  });

  it('shows "no scans yet" when the QR has never been scanned', () => {
    render(
      <QrAnalyticsDashboard
        qrCodeId="qr-1"
        initialAnalytics={buildAnalytics({
          summary: {
            totalScans: 0,
            rangeScans: 0,
            rangeUniqueScans: 0,
            previousPeriod: { scans: 0, uniqueScans: 0, scansChangePct: 0, uniqueScansChangePct: 0 },
          },
          timeseries: [],
          devices: [],
          browsers: [],
          operatingSystems: [],
        })}
        initialErrorMessage={null}
      />,
    );

    expect(screen.getByText(/no scans yet/i)).toBeInTheDocument();
  });

  it('distinguishes "no scans in this range" from "no scans ever" when the QR has history outside the range', () => {
    render(
      <QrAnalyticsDashboard
        qrCodeId="qr-1"
        initialAnalytics={buildAnalytics({
          summary: {
            totalScans: 42,
            rangeScans: 0,
            rangeUniqueScans: 0,
            previousPeriod: { scans: 0, uniqueScans: 0, scansChangePct: 0, uniqueScansChangePct: 0 },
          },
          timeseries: [],
          devices: [],
          browsers: [],
          operatingSystems: [],
        })}
        initialErrorMessage={null}
      />,
    );

    expect(screen.getByText(/no scans in this date range/i)).toBeInTheDocument();
    expect(screen.queryByText(/no scans yet/i)).not.toBeInTheDocument();
    // Lifetime total is still visible even though this range is empty.
    expect(screen.getByTestId("stat-total-scans")).toHaveTextContent("42");
  });

  it("shows an error state with a Retry action when the initial fetch failed", () => {
    render(<QrAnalyticsDashboard qrCodeId="qr-1" initialAnalytics={null} initialErrorMessage="Analytics aren't available right now." />);
    expect(screen.getByText("Analytics aren't available right now.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
  });

  it("re-fetches with the new range when a preset tab is selected", async () => {
    fetchQrCodeAnalytics.mockResolvedValue({ ok: true, data: buildAnalytics({ summary: { ...buildAnalytics().summary, rangeScans: 99 } }) });
    const user = userEvent.setup();
    render(<QrAnalyticsDashboard qrCodeId="qr-1" initialAnalytics={buildAnalytics()} initialErrorMessage={null} />);

    await user.click(screen.getByRole("tab", { name: /last 7 days/i }));

    expect(fetchQrCodeAnalytics).toHaveBeenCalledWith("qr-1", expect.objectContaining({ from: expect.any(String), to: expect.any(String) }));
    await waitFor(() => expect(screen.getByTestId("stat-range-scans")).toHaveTextContent("99"));
  });

  it("shows the returned error message and keeps a Retry action when a range change fails", async () => {
    fetchQrCodeAnalytics.mockResolvedValue({ ok: false, message: "Couldn't load analytics right now." });
    const user = userEvent.setup();
    render(<QrAnalyticsDashboard qrCodeId="qr-1" initialAnalytics={buildAnalytics()} initialErrorMessage={null} />);

    await user.click(screen.getByRole("tab", { name: /last 90 days/i }));

    await waitFor(() => expect(screen.getByText("Couldn't load analytics right now.")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
  });
});
