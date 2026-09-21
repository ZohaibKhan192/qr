"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { QrCode, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QrStatusBadge } from "./qr-status-badge";
import { QrCodeRowActions } from "./qr-code-row-actions";
import { applyQrCodeListView, type QrSortOrder, type QrStatusFilter } from "@/lib/qr/filter-sort";
import { formatDate } from "@/lib/format";
import type { QrCode as QrCodeModel } from "@/types/api";

export function QrCodeList({ qrCodes }: { qrCodes: QrCodeModel[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<QrStatusFilter>("all");
  const [order, setOrder] = useState<QrSortOrder>("newest");

  const visible = useMemo(
    () => applyQrCodeListView(qrCodes, { query, status, order }),
    [qrCodes, query, status, order],
  );

  const activeCount = qrCodes.filter((qr) => qr.status === "active").length;
  const disabledCount = qrCodes.length - activeCount;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Search by name, URL, or code…"
            aria-label="Search QR codes"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-8"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Tabs value={status} onValueChange={(value) => setStatus(value as QrStatusFilter)}>
            <TabsList>
              <TabsTrigger value="all">All ({qrCodes.length})</TabsTrigger>
              <TabsTrigger value="active">Active ({activeCount})</TabsTrigger>
              <TabsTrigger value="disabled">Disabled ({disabledCount})</TabsTrigger>
            </TabsList>
          </Tabs>
          <Select value={order} onValueChange={(value) => setOrder(value as QrSortOrder)}>
            <SelectTrigger aria-label="Sort order" className="w-full sm:w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border py-16 text-center">
          <QrCode className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">No QR codes match your search</p>
          <p className="text-sm text-muted-foreground">Try a different name, URL, or filter.</p>
        </div>
      ) : (
        <div className="divide-y rounded-xl border">
          {visible.map((qr) => (
            <div
              key={qr.id}
              className="group relative flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 first:rounded-t-xl last:rounded-b-xl"
            >
              <Link
                href={`/dashboard/qr-codes/${qr.id}`}
                className="flex min-w-0 flex-1 items-center gap-3 outline-none"
              >
                <QrCode className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium">{qr.name}</p>
                    <QrStatusBadge status={qr.status} className="shrink-0" />
                  </div>
                  <p className="truncate text-xs text-muted-foreground" title={qr.destinationUrl ?? undefined}>
                    {qr.destinationUrl ?? "No destination set"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">created {formatDate(qr.createdAt)}</p>
                </div>
              </Link>
              <QrCodeRowActions qrCode={qr} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
