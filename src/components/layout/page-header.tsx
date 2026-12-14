import { Breadcrumbs } from "@/components/ui/misc";

export function PageHeader({
  title,
  description,
  eyebrow,
  crumbs,
  children,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  crumbs?: { label: string; href?: string }[];
  children?: React.ReactNode;
}) {
  return (
    <div className="container-page pb-10 pt-8">
      {crumbs && <Breadcrumbs items={[{ label: "Bosh sahifa", href: "/" }, ...crumbs]} />}
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h1 className="text-[38px] leading-[1.05] sm:text-[52px]">{title}</h1>
      {description && <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">{description}</p>}
      {children}
    </div>
  );
}
