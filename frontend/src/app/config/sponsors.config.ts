/**
 * Patrocinadores por nivel. Para añadir uno: agrégalo al array `sponsors` de su nivel
 * (logo en public/assets/sponsors/, idealmente SVG o PNG transparente horizontal).
 * Sin logo (personas): usa `nameLines` + `note` y se muestra como placa de honor con el nombre.
 * Los huecos hasta completar `slots` se muestran como "Espacio disponible".
 */

export type SponsorTierId = 'gold' | 'silver' | 'allies';

export interface Sponsor {
  name: string;
  logo?: string;
  /** Patrocinador sin logo: nombre en líneas (placa de honor). */
  nameLines?: string[];
  /** Texto bajo el nombre, p. ej. el punto de hidratación que dona. */
  note?: string;
  url?: string;
  /** Fondo de la tarjeta al pasar el mouse, para mostrar el logo con sus colores reales. */
  brandBg?: string;
  /** Color del brillo/borde en hover (por defecto, el color del nivel). */
  brandAccent?: string;
  /** Foto de fondo: en reposo en blanco y negro, al encenderse a color. */
  photo?: string;
}

export interface SponsorTier {
  id: SponsorTierId;
  name: string;
  tagline: string;
  slots: number;
  sponsors: Sponsor[];
}

export const SPONSOR_TIERS: readonly SponsorTier[] = [
  { id: 'gold', name: 'Patrocinadores Oro', tagline: 'Socios principales', slots: 2, sponsors: [
    { name: 'Junta de Ferias y Fiestas de Sucre', logo: 'assets/sponsors/junta-ferias-sucre.svg', photo: 'assets/images/sucre-atardecer.webp', url: 'https://wa.me/573152798099?text=Hola%2C%20te%20escribo%20desde%20la%20p%C3%A1gina%20de%20la%20Marat%C3%B3n%20Bol%C3%ADvar%20-%20Sucre' },
    { name: 'La Herradura Grill House', logo: 'assets/sponsors/la-herradura.png', url: 'https://www.instagram.com/laherraduracol/', brandBg: '#0b0b0b', brandAccent: '#ce2034' },
  ] },
  { id: 'silver', name: 'Patrocinadores Plata', tagline: 'Socios oficiales', slots: 3, sponsors: [] },
  { id: 'allies', name: 'Patrocinadores Bronce', tagline: 'Apoyo institucional y comunitario', slots: 4, sponsors: [
    { name: 'Fabiola Ardila Camacho', nameLines: ['Fabiola', 'Ardila Camacho'], note: 'Punto de hidratación Nº 3' },
  ] },
];
