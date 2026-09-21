import type { QrCode } from "@/types/api";

export type QrStatusFilter = "all" | "active" | "disabled";
export type QrSortOrder = "newest" | "oldest";

/** Case-insensitive match over the fields a user would actually search by. */
export function searchQrCodes(qrCodes: QrCode[], query: string): QrCode[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return qrCodes;

  return qrCodes.filter((qr) => {
    return (
      qr.name.toLowerCase().includes(trimmed) ||
      (qr.destinationUrl?.toLowerCase().includes(trimmed) ?? false) ||
      (qr.shortCode?.toLowerCase().includes(trimmed) ?? false)
    );
  });
}

export function filterQrCodesByStatus(qrCodes: QrCode[], status: QrStatusFilter): QrCode[] {
  if (status === "all") return qrCodes;
  return qrCodes.filter((qr) => qr.status === status);
}

export function sortQrCodes(qrCodes: QrCode[], order: QrSortOrder): QrCode[] {
  const sorted = [...qrCodes];
  sorted.sort((a, b) => {
    const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return order === "newest" ? -diff : diff;
  });
  return sorted;
}

export function applyQrCodeListView(
  qrCodes: QrCode[],
  options: { query: string; status: QrStatusFilter; order: QrSortOrder },
): QrCode[] {
  const searched = searchQrCodes(qrCodes, options.query);
  const filtered = filterQrCodesByStatus(searched, options.status);
  return sortQrCodes(filtered, options.order);
}
