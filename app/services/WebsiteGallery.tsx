"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Expand, X } from "lucide-react";

const shots = ["main", "1", "2", "3", "4"];

export default function WebsiteGallery({ title, folder, href }: {
  title: string;
  folder: string;
  href: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);

  return (
    <>
      <button
        type="button"
        aria-label={`View ${title} screenshots`}
        aria-haspopup="dialog"
        className="group relative shrink-0 overflow-hidden w-20 lg:w-28 aspect-[1.6] rounded-md border border-white/20 hover:border-ember cursor-zoom-in"
        onClick={() => {
          setSelected(0);
          dialog.current?.showModal();
        }}
      >
        <Image src={`${folder}/main.png`} alt="" fill sizes="112px" className="object-cover object-top opacity-80 group-hover:opacity-100 transition-opacity" />
        <Expand size={18} className="absolute right-1 bottom-1 p-0.5 rounded bg-black/65" />
      </button>
      <dialog
        ref={dialog}
        aria-label={`${title} screenshots`}
        className="m-auto w-[94vw] max-w-4xl max-h-[94dvh] overscroll-contain rounded-xl bg-ink-soft text-white border border-white/15 p-4 sm:p-6 backdrop:bg-black/85"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="flex justify-between items-center gap-3 mb-4">
          <h3 className="text-lg sm:text-2xl tracking-tight font-light">{title}</h3>
          <a className="ml-auto text-sm inline-flex items-center gap-1 hover:text-ember min-h-11" href={href} target="_blank" rel="noopener noreferrer">
            Visit site <ArrowUpRight size={15} />
          </a>
          <button type="button" className="size-11 grid place-items-center hover:text-ember cursor-pointer" aria-label="Close gallery" onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
        </div>
        <div className="relative w-full aspect-video max-h-[59dvh]">
          <Image
            src={`${folder}/${shots[selected]}.png`}
            alt={`${title} screenshot ${selected + 1} of ${shots.length}`}
            fill
            sizes="(max-width: 950px) 94vw, 850px"
            className="object-contain"
          />
        </div>
        <div className="flex justify-center mt-4 gap-2">
          {shots.map((shot, i) => (
            <button
              type="button"
              key={shot}
              aria-label={`Show screenshot ${i + 1}`}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
              className="relative min-h-11 w-24 aspect-video rounded overflow-hidden border border-transparent opacity-60 hover:opacity-100 aria-pressed:opacity-100 aria-pressed:border-ember cursor-pointer"
            >
              <Image src={`${folder}/${shot}.png`} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      </dialog>
    </>
  );
}
