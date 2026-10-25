"use client";

import type { ReactNode } from "react";
import { cn } from "cn";

export interface Option<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface OptionGroupProps<T extends string> {
  /** Shared `name` for the underlying radio inputs - must be unique on the page. */
  name: string;
  legend: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
  className?: string;
}

/**
 * A row of pill-shaped choices backed by real radio inputs, so arrow-key
 * navigation, form semantics, and screen-reader announcements come for free.
 */
export function OptionGroup<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
  className,
}: OptionGroupProps<T>) {
  return (
    <fieldset className={cn("space-y-2", className)}>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border bg-background px-3 py-2 text-sm font-semibold text-muted-foreground transition-all select-none",
                "hover:border-brand-accent/50 hover:text-foreground",
                "peer-checked:border-brand-accent peer-checked:bg-brand-accent/10 peer-checked:text-foreground peer-checked:shadow-[inset_0_0_0_1px_var(--brand-accent)]",
                "peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
              )}
            >
              {option.icon}
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
