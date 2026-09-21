import { Store, PartyPopper, Package, IdCard } from "lucide-react";

const USE_CASES = [
  { icon: Store, title: "Restaurants & retail", description: "Digital menus, Wi-Fi access, and reviews at the table or counter." },
  { icon: PartyPopper, title: "Events", description: "Link to schedules, RSVPs, or livestreams from a poster or badge." },
  { icon: Package, title: "Packaging", description: "Point to care instructions, warranty registration, or unboxing guides." },
  { icon: IdCard, title: "Business cards", description: "Share a vCard or portfolio link without dictating an email address." },
] as const;

export function UseCases() {
  return (
    <section className="border-y bg-muted">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
          Built for how people actually use QR codes
        </h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((useCase) => (
            <div key={useCase.title} className="text-center sm:text-left">
              <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-background text-brand-accent shadow-sm sm:mx-0">
                <useCase.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-bold">{useCase.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{useCase.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
