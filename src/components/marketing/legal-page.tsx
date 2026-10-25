import { PageHeader } from "./page-header";

/** Shared shell for the privacy and terms pages: ink header + readable prose column. */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: title }]}
        title={title}
        description={`Last updated ${updated}`}
      />
      <article className="mx-auto max-w-3xl space-y-4 px-4 py-12 text-muted-foreground sm:px-6 lg:px-8 [&_a]:font-semibold [&_a]:text-brand-accent [&_a]:underline-offset-4 [&_a:hover]:underline [&_h2]:pt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-foreground">
        {children}
      </article>
    </>
  );
}
