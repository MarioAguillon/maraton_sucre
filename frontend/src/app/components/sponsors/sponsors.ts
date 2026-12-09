import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { SPONSORSHIP_WHATSAPP_URL } from '../../config/contact.config';
import { SPONSOR_TIERS, Sponsor } from '../../config/sponsors.config';
import { WHATSAPP_ICON_PATH } from '../../shared/brand-icons';

type TierCard = { kind: 'sponsor'; sponsor: Sponsor } | { kind: 'available'; index: number };

@Component({
  imports: [],
  selector: 'app-sponsors',
  styleUrl: './sponsors.scss',
  templateUrl: './sponsors.html',
})
export class Sponsors {
  readonly sponsorshipUrl = SPONSORSHIP_WHATSAPP_URL;
  readonly whatsappIcon = WHATSAPP_ICON_PATH;

  /** Cada nivel con sus patrocinadores reales + huecos disponibles hasta completar `slots`. */
  readonly tiers = SPONSOR_TIERS.map((tier) => {
    const cards: TierCard[] = tier.sponsors.map((sponsor) => ({ kind: 'sponsor', sponsor }));
    for (let i = cards.length; i < tier.slots; i++) cards.push({ kind: 'available', index: i });
    return { ...tier, cards };
  });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    const destroyRef = inject(DestroyRef);

    // En pantallas táctiles no hay hover: el logo se "enciende" (colores reales)
    // cuando su tarjeta pasa por la franja central de la pantalla al hacer scroll.
    afterNextRender(() => {
      if (!window.matchMedia('(hover: none)').matches || !('IntersectionObserver' in window)) return;
      const observer = new IntersectionObserver(
        (entries) => entries.forEach((e) => e.target.classList.toggle('is-lit', e.isIntersecting)),
        { rootMargin: '-38% 0px -38% 0px' },
      );
      host.nativeElement
        .querySelectorAll('.sponsors__card:not(.sponsors__card--available)')
        .forEach((card) => observer.observe(card));
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
