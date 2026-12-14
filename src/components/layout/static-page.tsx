import { PageHeader } from "./page-header";

export function StaticPage({
  title,
  description,
  updated,
  sections,
  note,
  children,
}: {
  title: string;
  description?: string;
  updated?: string;
  sections?: { h: string; p: string[] }[];
  note?: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <PageHeader title={title} description={description} crumbs={[{ label: title }]} />
      <div className="container-page grid gap-12 lg:grid-cols-[220px_1fr]">
        {sections && sections.length > 2 ? (
          <nav aria-label="Mundarija" className="hidden lg:block">
            <ul className="sticky top-[130px] space-y-2 border-l border-line pl-4 text-[13.5px]">
              {sections.map((s, i) => (
                <li key={i}>
                  <a href={`#s${i}`} className="text-muted hover:text-ink">{s.h}</a>
                </li>
              ))}
            </ul>
          </nav>
        ) : (
          <div className="hidden lg:block" />
        )}
        <div className="max-w-3xl">
          {note && <p className="mb-8 rounded-2xl border border-dashed border-line-strong p-4 text-[13px] text-muted">{note}</p>}
          {children}
          {sections && (
            <div className="prose-sahifa text-[16px]">
              {sections.map((s, i) => (
                <section key={i} id={`s${i}`} className="scroll-mt-32">
                  <h2>{s.h}</h2>
                  {s.p.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </section>
              ))}
            </div>
          )}
          {updated && <p className="mt-10 text-[13px] text-muted">Oxirgi yangilanish: {updated}</p>}
        </div>
      </div>
    </>
  );
}
