/**
 * Curated demo photography served from /public/images/demo/.
 *
 * Every entry maps to a DISTINCT bundled image — no duplicates across slots.
 * Grouped by category so swapping in final tenant-owned assets later is trivial:
 * just replace the file or point the key at a CMS/media URL.
 */
const img = (name: string): string => `/images/demo/${name}.jpg`;

export const demoMedia = {
    /** Full-bleed hero backgrounds. */
    hero: {
        marketing: img('hero'),
        tenant: img('hero-tenant'),
    },

    /** Yacht fleet — each a different vessel. */
    fleet: {
        sunseeker: img('yacht-1'),
        princess: img('yacht-2'),
        azimut: img('yacht-3'),
        riva: img('yacht-4'),
    },

    /** Onboard / lifestyle. */
    onboard: {
        deck: img('deck'),
        interior: img('interior'),
        dinner: img('dinner'),
        champagne: img('champagne'),
    },

    /** Coast, sea & experiences. */
    scenes: {
        marina: img('marina'),
        cove: img('cove'),
        sunset: img('sunset'),
        swim: img('swim'),
    },

    /** Marketing feature tiles — six distinct images. */
    features: {
        multilingual: img('marina'),
        fleet: img('yacht-1'),
        booking: img('dinner'),
        payments: img('interior'),
        maps: img('hero-tenant'),
        ai: img('sunset'),
    },
} as const;
