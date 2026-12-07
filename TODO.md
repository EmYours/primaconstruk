# To-do

Open items for the Prima Construk site. Claude reads this file at the start of each session and reminds you about the "Remind me later" items.

## Ask the owner

- [ ] **Face-to-face design meeting.** Show the three designs in `concepts/` (double-click `concepts/open-designs.bat`). Note which design, and which parts of the others, the owner likes; also ask whether the studio is in Las Piñas or Quezon City (Facebook says Quezon City) and whether the four extra client messages from the Instagram Testimonials highlight can go on the site.
- [ ] **Licences and credentials** to show on the site: PRC licence numbers of the architects, PCAB contractor licence (if any), DTI or SEC registration, BIR. Also ask whether they want the numbers shown in full.
- [ ] **Business hours.** The site currently says Monday to Friday, 9 AM to 6 PM ("usual business hours"). Confirm, or give the real hours (and whether Saturday counts).
- [ ] **Data privacy contact.** The privacy notice names Prima Construk and primaconstruk@gmail.com as the contact for personal data. Confirm who handles it (a named Data Protection Officer is best practice under RA 10173), and have the owner read the notice at `/privacy/`.

## Remind me later

- [ ] **Real content to replace placeholders:** testimonial quotes (empty cards show "coming soon"), photos for Ash Condo, Gala Residence, Vilan Kitchen and Wong Condo, and the team bios marked "Sample text, will be replaced".
- [ ] **Expected reply time** (for example "we reply within one working day"). Ask the owner, then add it to the contact areas.
- [ ] **Test submission to the studio's real Google Form.** Needs the owner's OK. Then switch `target` to `'live'` in `assets/inquiry-form.js` at launch.
- [ ] **Google Business Profile** (part of the SEO plan at launch): set it up as a *service-area business* with the address hidden (no walk-in office), listing Metro Manila and nearby provinces as the service area.

## Launch checklist

See "Maintenance mode" in `CLAUDE.md`: replace the sample bios, set the form to `'live'`, remove the maintenance gate blocks (homepage, start-a-project, privacy, 404, project pages) and `maintenance.html`, then rebuild. Then run the SEO plan.
