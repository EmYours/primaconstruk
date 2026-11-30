/**
 * Client testimonials.
 *
 * Every quote is copied from a client's own message, shared with permission
 * on Prima Construk's Instagram "Testimonials" story highlight. Chat spelling
 * is lightly tidied and emojis are dropped; no words are added or changed.
 *
 * Fields:
 *   quote        The client's words, shown as text so search engines can read them.
 *   translation  Optional English version of a Filipino or Taglish quote.
 *   client       How the client is named. Keep it anonymous unless they agree to more.
 *   project      Project name, matching the portfolio.
 *   detail       Scope and location, shown under the project name.
 *   image        Optional screenshot of the original message (assets/testimonials/).
 *   imageAlt     Description of that screenshot.
 *
 * An entry with an empty `quote` shows a "coming soon" card, so leave
 * placeholders out unless a quote is actually on its way.
 */
window.PRIMA_TESTIMONIALS = [
    {
        quote: "Hubby checked our place this morning and he is very happy. … I like the blue color of the kitchen and the combination. It also blends with our blue dining chair. … In the end he said “Good Job” to Henry.",
        client: "Homeowner",
        project: "L Residence",
        detail: "House renovation · McKinley Hill, Taguig",
        image: "assets/testimonials/l-residence-message.webp",
        imageAlt: "Message from the L Residence homeowner about the finished kitchen, accent wall, and entertainment room"
    },
    {
        quote: "Thank you again! We all love the place, including Ash.",
        client: "Condo owner",
        project: "Ash Condo",
        detail: "Condo interior · Greenfield District, Mandaluyong",
        image: "assets/testimonials/ash-condo-message.webp",
        imageAlt: "Message from the Ash Condo owner thanking Prima Construk"
    },
    {
        quote: "Went up again sa house. Ganda-ganda talaga ng kitchen!",
        translation: "Went up to the house again. The kitchen is really beautiful!",
        client: "Homeowner",
        project: "L Residence",
        detail: "Kitchen · McKinley Hill, Taguig",
        image: "assets/testimonials/l-residence-kitchen.webp",
        imageAlt: "Message from the L Residence homeowner praising the kitchen"
    },
    {
        quote: "Mukhang maganda at 'di kami ma-disappoint. Pag maganda talaga 'yung bahay ko, sa inyo ko na rin papa-design.",
        translation: "It looks beautiful, and we won't be disappointed. If my house turns out really beautiful, I'll have you design it too.",
        client: "Condo owner",
        project: "Wong Condo",
        detail: "Condo interior · San Juan City",
        image: "assets/testimonials/wong-condo-message.webp",
        imageAlt: "Message from the Wong Condo owner about the design"
    }
];
