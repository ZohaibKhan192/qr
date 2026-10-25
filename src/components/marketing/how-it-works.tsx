import { Download, MousePointerClick, Paintbrush } from "lucide-react";
import { SectionHeading } from "./section-heading";

const STEPS = [
  {
    icon: MousePointerClick,
    title: "Pick a type",
    description: "Website, Wi-Fi, contact card, WhatsApp and more - nine formats built in.",
  },
  {
    icon: Paintbrush,
    title: "Make it yours",
    description: "Choose a palette, shape the dots and corner eyes, and drop in your logo.",
  },
  {
    icon: Download,
    title: "Download & print",
    description: "Up to 2048 px PNG or crisp vector SVG. No account, no watermark, no expiry.",
  },
] as const;

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="How it works"
        title="Three steps. Zero accounts."
        description="The generator above is the whole product - there's nothing to sign up for and nothing to unlock."
      />
      <ol className="mt-12 grid gap-5 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-soft"
          >
            <span
              className="absolute -top-4 -right-1 font-heading text-8xl font-extrabold text-muted"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <span className="relative grid size-11 place-items-center rounded-2xl bg-brand-accent text-brand-accent-foreground shadow-[0_4px_0_var(--shadow-brand)]">
              <step.icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="relative mt-5 text-xl font-bold">{step.title}</h3>
            <p className="relative mt-2 text-muted-foreground">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
