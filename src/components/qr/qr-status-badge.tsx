import { Badge } from "@/components/ui/badge";
import { QR_STATUS_META } from "@/lib/qr/status";
import type { QrCode } from "@/types/api";

export function QrStatusBadge({ status, className }: { status: QrCode["status"]; className?: string }) {
  const { label, icon: Icon, badgeVariant } = QR_STATUS_META[status];
  return (
    <Badge variant={badgeVariant} className={className}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
}
