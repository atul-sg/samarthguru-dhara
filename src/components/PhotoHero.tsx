import type { ReactNode } from "react";
import { Crumbs, Eyebrow, type Crumb } from "@/components/ui";

/** A dark green header with a photo on the right. The first block after it can overlap it with a negative margin. */
export default function PhotoHero({ crumbs, eyebrow, title, image, imageAlt, position = "50% 50%", children }: {
  crumbs: Crumb[];
  eyebrow: string;
  title: string;
  image: string;
  imageAlt: string;
  /** The part of the photo to keep in view. */
  position?: string;
  children: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-night pb-32 pt-10 text-white">
      {/* On phones and tablets the photo sits above the text; from lg it fills the right of the header. */}
      <div className="absolute inset-x-0 top-20 h-[290px] md:h-[400px] lg:bottom-0 lg:left-auto lg:top-0 lg:h-auto lg:w-[66%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={imageAlt} className="h-full w-full object-cover" style={{ objectPosition: position }} />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-transparent via-50% to-night/70 lg:bg-gradient-to-r lg:from-night lg:from-8% lg:via-night/80 lg:via-28% lg:to-transparent lg:to-65%" />
      </div>
      <div className="wrap relative">
        <Crumbs items={crumbs} light />
        <div className="rise max-w-xl pt-56 md:pt-80 lg:pb-6 lg:pt-10">
          <Eyebrow light>{eyebrow}</Eyebrow>
          <h1 className="mb-5 !text-white" style={{ fontSize: "clamp(2.3rem, 4.8vw, 3.7rem)" }}>
            {title}
          </h1>
          <div className="text-lg text-white/90">{children}</div>
        </div>
      </div>
    </section>
  );
}
