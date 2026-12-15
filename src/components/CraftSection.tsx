import { STUDIO_CRAFT_IMAGE } from '../data/products';
import { ResilientImage } from './ResilientImage';

export function CraftSection() {
  return (
    <section
      id="craft"
      aria-labelledby="craft-heading"
      className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-16 sm:pt-24 pb-16 sm:pb-24"
    >
      <div className="liquid-glass rounded-[32px] p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#E61919]">
                Material Architecture
              </p>
              <h2
                id="craft-heading"
                className="mt-2 font-display-heading text-2xl sm:text-4xl font-extrabold tracking-[-0.015em] text-[#111113] [text-wrap:balance]"
              >
                Engineered in 260 GSM combed cotton for sculptural drape.
              </h2>
              <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#111113]/68 max-w-[58ch]">
                Every ROUND release is cut from pure white 100% heavyweight combed cotton
                at 260 GSM, finished with a modern relaxed drop-shoulder block, high-density
                screen printing, and delivered inside our signature white and crimson presentation box.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#111113]/[0.08]">
              <div>
                <p className="text-2xl font-bold tracking-tight text-[#111113] tabular-nums">
                  260 GSM
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#111113]/60">
                  Pure white 100% heavyweight combed cotton jersey
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight text-[#111113]">
                  Drop Fit
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#111113]/60">
                  Modern relaxed drop-shoulder silhouette with ribbed collar
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight text-[#111113]">
                  DM to Order
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#111113]/60">
                  Ships in the white &amp; crimson ROUND box via direct Instagram DM
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="w-full h-full min-h-[280px] sm:min-h-[340px] lg:min-h-0 rounded-[22px] overflow-hidden bg-[#EFEFF3]">
              <ResilientImage
                src={STUDIO_CRAFT_IMAGE}
                alt="Flat-lay of folded pure white ROUND oversized tee beside the white and crimson ROUND packaging box"
                fallbackTitle="ROUND Flat-Lay & Packaging"
                loading="lazy"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
