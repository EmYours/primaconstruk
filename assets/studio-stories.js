/**
 * Studio identity sequence.
 * Keep this data separate from the layout so future team portraits can be
 * swapped in without rebuilding the scroll animation.
 *
 * Each entry fills the panel beside the photo while it is on screen:
 * kicker, title (name), meta (role) and bio.
 *
 * The bios below are SAMPLE text written for the layout, not the studio's
 * words. `bioSample: true` shows a "Sample text, will be replaced" label
 * above them. When the studio sends the real bio, paste it in and delete
 * `bioSample`. Before launch, every sample must be replaced or emptied.
 *
 * The photos are copies with the printed name removed (`-clean.webp`); the
 * originals stay beside them.
 */
window.PRIMA_STUDIO_STORIES = [
    {
        image: "assets/studio-identity/princess-clean.webp",
        alt: "Architect Princess Carla Seriosa, CEO and founding partner of Prima Construk",
        kicker: "Meet the designer",
        title: "Ar. Princess Carla Seriosa",
        meta: "CEO · Founding Partner",
        bio: "Princess leads the studio's design direction, shaping each project from the first conversation and floor plan to the finishes that make a space feel like home.",
        bioSample: true,
        tone: "clay",
        fit: "contain"
    },
    {
        image: "assets/studio-identity/paulene-clean.webp",
        alt: "Architect Paulene David, COO and founding partner of Prima Construk",
        kicker: "Meet the designer",
        title: "Ar. Paulene David",
        meta: "COO · Founding Partner",
        bio: "Paulene keeps every project moving, coordinating schedules, trades and site work so that what was designed is exactly what gets built.",
        bioSample: true,
        tone: "olive",
        fit: "contain"
    },
    {
        image: "assets/studio-identity/team-clean.webp",
        alt: "The skilled workers and wider team behind Prima Construk",
        kicker: "Built by people",
        title: "The team behind every finish.",
        meta: "Design · Build · Transform",
        bio: "Our skilled workers carry each plan from the drawing to the final finish, with the care that comes from building together, project after project.",
        bioSample: true,
        tone: "stone",
        fit: "contain"
    }
];
