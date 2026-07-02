import { safetyReminder } from "@/lib/safety";

export function PageHeader({ title, eyebrow, description }: { title: string; eyebrow?: string; description?: string }) {
  return (
    <section className="panel">
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      <div className="notice soft small">{safetyReminder}</div>
    </section>
  );
}
