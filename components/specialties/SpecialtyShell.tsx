import type { ReactNode } from "react";
import type { Specialty } from "./data";

// One slide of the services slider: title + sentence + controls in a narrow
// left column, the live demo in the wide right column. DOM order is
// header → preview → controls so phones show the demo before its controls.
export default function SpecialtyShell({
  specialty,
  controls,
  preview,
}: {
  specialty: Specialty;
  controls?: ReactNode;
  preview: ReactNode;
}) {
  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <header className="lg:col-start-1 lg:row-start-1">
        <h3 className="text-3xl font-light tracking-tight text-white sm:text-4xl">{specialty.name}</h3>
        <p className="page-copy mt-4 max-w-[34ch]">{specialty.sentence}</p>
      </header>

      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">{preview}</div>

      {controls && <div className="space-y-6 lg:col-start-1 lg:row-start-2">{controls}</div>}
    </div>
  );
}
