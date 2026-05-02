- Imperial Chess World — Apple-inspired Site

A clean, minimalist single-page site (with smooth section scrolling) inspired by apple.com — large typography, generous whitespace, product-style reveals, subtle scroll animations. Built around a flagship grandmaster mentor.

## Look & Feel

- **Palette**: White background, near-black text (#1d1d1f), soft greys for secondary text and dividers. Single subtle accent (deep navy) used sparingly.
- **Type**: Large, tight-tracked display headings; light body text. System-style sans (SF-like via Inter).
- **Spacing**: Tall sections, centered content, max-width containers, gentle fade/slide-in on scroll.
- **Imagery**: High-contrast chess piece photography (single piece on white), board close-ups.

## Page Structure (single-page, anchor nav)

1. **Sticky top nav** — translucent white blur bar. Left: "Imperial Chess World" wordmark. Center: Programs · Coaches · Tournaments · Pricing · Contact. Right: small "Enroll" link.
2. **Hero — Grandmaster mentor reveal**
  - Tiny eyebrow: "Meet your mentor."
  - Huge headline: "Train with a Grandmaster."
  - Sub: one-line value prop.
  - Two text links: "Learn more ›" · "Book a session ›"
  - Centered portrait of the GM on white, soft shadow.
3. **Programs** — three product-style cards (Beginner / Intermediate / Advanced / Masters), each with icon-style chess piece, title, one-line tagline, "Learn more" link.
4. **Coaches** — grid of 4–6 coach portraits with name, title (IM/GM/FM), rating. Hover lifts subtly.
5. **Tournaments & Events** — clean list with date column, event name, location, and "Register" link. Featured event card on top.
6. **Testimonials** — large pull-quote carousel, one student at a time, name + achievement underneath.
7. **Pricing** — three-tier comparison (Casual / Serious / Elite). Apple-style: price, short description, feature list with checkmarks, single CTA per tier.
8. **Newsletter / Contact** — split section: left = email signup ("Get weekly puzzles"), right = simple contact form (name, email, message).
9. **Footer** — multi-column minimal footer (Learn, Compete, Company, Support) + fine print.

## Interactions

- Smooth scroll to anchors from nav.
- Fade/translate-up on section entry via IntersectionObserver.
- Nav background goes from transparent to blurred white on scroll.
- Forms show toast confirmations (no backend yet — just UI).

## Technical Notes

- Update `src/index.css` design tokens to the Apple-light palette (HSL): white bg, near-black fg, subtle grey muted, navy accent.
- Add Inter via `index.html`.
- Build reusable components: `Nav`, `Hero`, `Programs`, `Coaches`, `Tournaments`, `Testimonials`, `Pricing`, `Contact`, `Footer`, plus a small `Reveal` wrapper for scroll animations.
- All on `/` (replaces `src/pages/Index.tsx`). No backend / auth in this pass.
- Placeholder imagery generated as part of the build (chess pieces / coach portraits).

## Out of Scope (for now)

- Real auth, payments, booking system, CMS. These can be added later via Lovable Cloud.