import { IdCard, Package, PartyPopper, Store } from "lucide-react";
import { QrArt } from "./qr-art";

const USE_CASES = [
  { icon: Store, title: "Restaurants & retail", description: "Menus, Wi-Fi access, and review links at the table or counter.", seed: 3 },
  { icon: PartyPopper, title: "Events", description: "Schedules, RSVPs, and livestreams from a poster or badge.", seed: 17 },
  { icon: Package, title: "Packaging", description: "Care instructions, warranty sign-up, and setup guides.", seed: 23 },
  { icon: IdCard, title: "Business cards", description: "Share a contact card or portfolio without spelling out an email.", seed: 41 },
] as const;

export function UseCases() {
  return (
    <section className="relative overflow-hidden bg-ink text-ink-foreground">
      <div className="absolute inset-0 bg-dots text-white/[0.05]" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold tracking-[0.14em] text-brand-highlight uppercase">Made for real life</p>
          <h2 className="mt-2 text-balance text-3xl font-extrabold sm:text-4xl">
            Wherever people point a camera.
          </h2>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((useCase) => (
            <div
              key={useCase.title}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:bg-white/[0.07]"
            >
              <QrArt
                seed={useCase.seed}
                className="absolute -right-6 -bottom-6 size-28 text-white/[0.06] transition-transform duration-500 group-hover:scale-110"
              />
              <span className="relative grid size-11 place-items-center rounded-2xl bg-brand-highlight text-brand-highlight-foreground">
                <useCase.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="relative mt-5 text-lg font-bold">{useCase.title}</h3>
              <p className="relative mt-1.5 text-sm text-ink-muted">{useCase.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
