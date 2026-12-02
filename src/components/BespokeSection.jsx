import React, { useRef } from 'react';
import { Calendar, CheckCircle2, ArrowRight, Gem } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import { useRevealOnScroll } from '../utils/scroll';

export default function BespokeSection({ onOpenConsultation }) {
  const sectionRef = useRef(null);
  useRevealOnScroll(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="razo-craftsmanship"
      className="py-24 sm:py-32 bg-[#1A0A26] text-[#F6F1E8] border-b border-[#E5C99B]/15 relative overflow-hidden scroll-mt-20 craftsmanship-section"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Left Column: Studio Imagery of Finished Bespoke Jewelry */}
          <div id="razo-craft-visual" className="lg:col-span-6 reveal-fade-up craftsmanship-media">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-[#E5C99B]/30 shadow-2xl bg-[#120719]">
              <img
                src={assetUrl('/assets/products/bespoke_commission_velvet.webp')}
                srcSet={`${assetUrl('/assets/products/bespoke_commission_velvet_800.webp')} 800w, ${assetUrl('/assets/products/bespoke_commission_velvet.webp')} 1200w`}
                sizes="(max-width: 1024px) 100vw, 50vw"
                width={1200}
                height={896}
                alt="RAZO Bespoke Gemstone Creation"
                className="w-full h-full object-cover object-center scale-[0.92] transition-transform duration-700"
                loading="lazy"
                decoding="async"
              />
              {/* Both Sides Seamless Blends */}
              <div className="absolute inset-y-0 left-0 w-24 sm:w-36 bg-gradient-to-r from-[#120719] via-[#120719]/60 to-transparent pointer-events-none" />
              <div className="absolute inset-y-0 right-0 w-24 sm:w-36 bg-gradient-to-l from-[#120719] via-[#120719]/60 to-transparent pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120719]/80 via-transparent to-transparent opacity-60" />

              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-[#120719]/85 backdrop-blur-md border border-[#E5C99B]/30">
                <span className="text-[10px] uppercase tracking-wider text-[#E5C99B] font-semibold block mb-0.5">
                  Bespoke Commission
                </span>
                <p className="font-cinzel text-xs sm:text-sm text-[#F6F1E8]">
                  Verdant Dewdrop Zambian Emerald & Diamond Y-Necklace
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Narrative & Booking CTA */}
          <div id="razo-craft-copy" className="lg:col-span-6 space-y-6 reveal-fade-up craftsmanship-copy">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E5C99B]/35 bg-[#120719]/80 text-[#E5C99B] text-[10px] sm:text-xs uppercase tracking-[0.25em] font-medium">
              <Gem className="w-3.5 h-3.5" />
              <span>Bespoke Atelier Services</span>
            </div>

            <h2 className="font-editorial text-3xl sm:text-5xl text-[#F6F1E8] font-light uppercase tracking-wide leading-tight craftsmanship-title">
              From Raw Gemstones to <span className="text-[#E5C99B] italic">Eternal Heirlooms</span>
            </h2>

            <p className="text-xs sm:text-sm text-[#F6F1E8]/75 font-sans leading-relaxed craftsmanship-subtitle">
              Whether you possess a family heirloom gemstone seeking a contemporary minimal-weight setting, or desire a hand-selected unheated sapphire, our master jewelers in Kozhikode collaborate directly with you.
            </p>

            {/* Checklist */}
            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[#E5C99B] flex-shrink-0 mt-0.5" />
                <span className="text-xs text-[#F6F1E8]/80">
                  <strong className="text-[#E5C99B]">Uncut Stone Sourcing:</strong> Direct access to Colombian emeralds, Ceylon sapphires, and GIA-certified diamonds.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[#E5C99B] flex-shrink-0 mt-0.5" />
                <span className="text-xs text-[#F6F1E8]/80">
                  <strong className="text-[#E5C99B]">Minimal Weight Architecture:</strong> Hand-forged settings crafted to reduce unnecessary gold mass by up to 30%.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[#E5C99B] flex-shrink-0 mt-0.5" />
                <span className="text-xs text-[#F6F1E8]/80">
                  <strong className="text-[#E5C99B]">Private Viewing Suite:</strong> One-on-one consultation at our Mananchira flagship studio or encrypted video.
                </span>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={onOpenConsultation}
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#E5C99B] hover:bg-[#F2DFBE] text-[#120719] text-xs font-sans font-semibold uppercase tracking-[0.2em] transition-all shadow-[0_4px_25px_rgba(229,201,155,0.25)] cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Book a Custom Design Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
