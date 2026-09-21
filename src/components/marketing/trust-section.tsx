import { ShieldCheck, EyeOff, Gauge } from "lucide-react";

const POINTS = [
  { icon: ShieldCheck, title: "No malicious redirects", description: "Dynamic destinations are validated before they're saved and before every scan." },
  { icon: EyeOff, title: "No unnecessary tracking", description: "We only collect what's needed to show you scan activity - nothing sold, nothing extra." },
  { icon: Gauge, title: "Built for reliability", description: "Scan reliability takes priority over visual novelty in every customization option." },
] as const;

export function TrustSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-8 sm:grid-cols-3">
        {POINTS.map((point) => (
          <div key={point.title} className="flex gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <point.icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-medium">{point.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{point.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
