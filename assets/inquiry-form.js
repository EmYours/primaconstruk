/**
 * Client inquiry form for /start-a-project/.
 *
 * Answers are sent to the studio's Google Form ("CLIENT INQUIRY FORM"), so they
 * land in the same responses sheet as the Google Form itself.
 *
 * Keep this file in sync with the Google Form:
 * - `entry` is the Google Form question ID (the number in "entry.NNNN").
 * - Each option `value` must match the Google Form option text EXACTLY,
 *   typos included, or Google drops the answer. `label` is what visitors see.
 * - `googleRequired` mirrors the "Required" switch in the Google Form. When a
 *   required question is hidden or left empty here, `fallback` is sent instead
 *   so Google still accepts the response.
 * - `type` "other" options send Google's "Other" answer with the typed text.
 *
 * Question types: text, email, tel, textarea, area, chips (radio), checks
 * (checkboxes), cards (radio with a description), date, time, datetext and
 * timetext (date or time pickers sent as text to a short-answer question).
 */
window.PRIMA_INQUIRY_FORM = {
    // Where answers go. Keep 'test' until launch, then switch to 'live'.
    target: 'test',
    targets: {
        // The studio's real form. Question IDs are the `entry` values below.
        live: {
            action: 'https://docs.google.com/forms/d/e/1FAIpQLSeGHcHl8IbKIwlSL8fwoh5uxvOYp8ASCvR9We2Svc7x6m6m3w/formResponse',
            // The Google Form has nine pages; Google needs the page path to accept them all.
            pageHistory: '0,1,2,3,4,5,6,7,8'
        },
        // A private copy made with scripts/google-form-test-copy.gs. A copy has its
        // own question IDs, listed in `entries` by question id. While `action` is
        // empty, the page sends nothing and offers email or Messenger instead.
        test: {
            action: 'https://docs.google.com/forms/d/e/1FAIpQLSdQPkt7orQcOZXP64Ra75paaeLHq4SFSAyEzqDXxS78ZuaTZA/formResponse',
            pageHistory: '0,1,2,3,4,5,6,7,8',
            entries: {
                name: '4169944',
                email: '1108620717',
                phone: '1832203164',
                contactApps: '1070958379',
                contactTime: '1399733399',
                location: '765208898',
                projectType: '837103158',
                projectStatus: '1269183436',
                floorArea: '1809164674',
                services: '1541223009',
                priorities: '1461371897',
                budget: '308408071',
                budgetBasis: '153574424',
                start: '1098525246',
                deadline: '1755549946',
                deadlineDetail: '688849375',
                meetingType: '264946128',
                meetDate: '376457690',
                meetTime: '15555698',
                meetDateAlt: '937645792',
                meetTimeAlt: '1590026581',
                siteVisit: '1568234592',
                siteDate: '1839539241',
                siteTime: '973497147',
                siteDateAlt: '91596521',
                siteContact: '669298149',
                notes: '877703483',
                documents: '1915951936',
                approvers: '1880728658',
                decisionMaker: '537258090',
                otherPeople: '1724730804'
            }
        }
    },
    email: 'primaconstruk@gmail.com',
    messenger: 'https://m.me/Primaconstruk',
    steps: [
        {
            name: 'About you',
            title: 'Let’s get to know you.',
            questions: [
                { id: 'name', entry: '1673252533', type: 'text', label: 'Full name', required: true, autocomplete: 'name', placeholder: 'Juan Dela Cruz' },
                { id: 'email', entry: '2126899200', type: 'email', label: 'Email address', required: true, autocomplete: 'email', placeholder: 'you@example.com', half: true },
                { id: 'phone', entry: '1117543396', type: 'tel', label: 'Contact number', required: true, autocomplete: 'tel', placeholder: '0917 123 4567', half: true, help: 'Let us know if this number is on Viber, WhatsApp or another chat app.' },
                {
                    id: 'contactApps', entry: '226156707', type: 'checks', label: 'How should we contact you?', required: true, help: 'Choose all that work for you.',
                    options: [
                        { value: 'Email' }, { value: 'SMS' }, { value: 'Facebook messenger', label: 'Messenger' }, { value: 'Viber' },
                        { value: 'WhatsApp' }, { value: 'Telegram' }, { value: 'Line' }
                    ]
                },
                {
                    id: 'contactTime', entry: '2070060541', type: 'checks', label: 'Best time to reach you', joinAsText: true,
                    options: [
                        { value: 'Morning (8 AM–12 NN)', label: 'Morning' }, { value: 'Afternoon (12 NN–5 PM)', label: 'Afternoon' },
                        { value: 'Evening (5–8 PM)', label: 'Evening' }, { value: 'Weekends', label: 'Weekends' }
                    ]
                }
            ]
        },
        {
            name: 'Your project',
            title: 'Tell us about the project.',
            questions: [
                { id: 'location', entry: '1568633898', type: 'text', label: 'Where is the project?', required: true, list: 'inquiryCities', autocomplete: 'address-level2', placeholder: 'City or village, e.g. Las Piñas' },
                {
                    id: 'projectType', entry: '1868547955', type: 'chips', label: 'Project type', required: true,
                    options: [
                        { value: 'PRIVATE RESIDENCE', label: 'House / private residence' }, { value: 'CONDOMINIUM', label: 'Condominium' },
                        { value: 'COMMERCIAL', label: 'Commercial' }, { value: 'OFFICE', label: 'Office' }, { value: 'RETAIL', label: 'Retail' },
                        { value: 'CLINIC', label: 'Clinic' }, { value: 'RESTAURANT/ F&B', label: 'Restaurant / F&B' },
                        { value: 'RESORT/ HOSPITALITY', label: 'Resort / hospitality' }, { value: 'OTHER:', label: 'Other', detail: 'What kind of project is it?' }
                    ]
                },
                {
                    id: 'projectStatus', entry: '1729264825', type: 'checks', label: 'Where is the project now?', required: true, help: 'Choose all that apply.',
                    options: [
                        { value: 'PLANNING STAGE', label: 'Still planning' },
                        { value: 'EXISTING STRUCTURE- FOR RENOVATION', label: 'Existing, for renovation' },
                        { value: 'EXISTING STRUCTURE- FOR EXTENSION', label: 'Existing, for extension' },
                        { value: 'NEW CONSTRUCTION', label: 'New construction' },
                        { value: 'PARTIALLY CONSTRUCTED', label: 'Partially built' },
                        { value: 'ALREADY UNDER CONSTRUCTION', label: 'Already under construction' },
                        { value: 'FOR INTERIOR FIT-OUT', label: 'For interior fit-out' },
                        { value: 'FOR STYLING', label: 'For styling' },
                        { type: 'other', label: 'Other' }
                    ]
                },
                { id: 'floorArea', entry: '906368903', type: 'area', label: 'Approximate floor area', required: true }
            ]
        },
        {
            name: 'What you need',
            title: 'What would you like Prima to help with?',
            questions: [
                {
                    id: 'services', entry: '1087263051', type: 'checks', label: 'Services', required: true, help: 'Choose all that apply.',
                    exclusive: 'NOT SURE YET-I WOULD LIKE PRIMA TO RECOMMEND THE APPROPRIATE SERVICE',
                    options: [
                        { value: 'DESIGN & BUILD', label: 'Design & build' },
                        { value: 'ARCHITECTURAL/DESIGN SERVICES', label: 'Architectural design' },
                        { value: 'INTERIOR DESIGN', label: 'Interior design' },
                        { value: 'INTERIOR STYLING', label: 'Interior styling' },
                        { value: 'CONSTRUCTION', label: 'Construction' },
                        { value: 'RENOVATION', label: 'Renovation' },
                        { value: 'FIT-OUT', label: 'Fit-out' },
                        { value: 'ENGINEERING SCOPE: STRUCTURAL, MECHANICAL, ELECTRICAL, PLUMBING, FIRE-PRO', label: 'Engineering (structural, MEPF)' },
                        { value: 'LAND DEVELOPMENT', label: 'Land development' },
                        { value: 'PROJECT MANAGEMENT', label: 'Project management' },
                        { value: 'CONSULTATION', label: 'Consultation' },
                        { value: 'NOT SURE YET-I WOULD LIKE PRIMA TO RECOMMEND THE APPROPRIATE SERVICE', label: 'Not sure yet, recommend for me' }
                    ]
                },
                {
                    id: 'priorities', entry: '240653903', type: 'checks', label: 'What matters most to you?', required: true, max: 3, help: 'Pick up to three.',
                    options: [
                        { value: 'DESIGN & AESTHETIC', label: 'Design & aesthetic' },
                        { value: 'BUDGET CONTROL', label: 'Budget control' },
                        { value: 'QUALITY & WORKMANSHIP', label: 'Quality & workmanship' },
                        { value: 'TIMELINE', label: 'Timeline' },
                        { value: 'FUNCTIONALITY', label: 'Functionality' },
                        { value: 'INTERIOR STYLING', label: 'Interior styling' },
                        { value: 'SUSTANABILITY', label: 'Sustainability' },
                        { value: 'LESS TO NO STRESS', label: 'Little to no stress' },
                        { type: 'other', label: 'Other' }
                    ]
                }
            ]
        },
        {
            name: 'Budget & timing',
            title: 'Budget and timing.',
            intro: 'Your budget helps us recommend the right scope and level of finish.',
            questions: [
                {
                    id: 'budget', entry: '462728499', type: 'chips', label: 'Professional fee and construction budget', required: true,
                    options: [
                        { value: 'Below 1M', label: 'Below ₱1M' }, { value: '1M-1.5M', label: '₱1M – 1.5M' }, { value: '2M - 3M', label: '₱2M – 3M' },
                        { value: '3M - 5M', label: '₱3M – 5M' }, { value: '5M - 8M', label: '₱5M – 8M' }, { value: '8M - 10M', label: '₱8M – 10M' },
                        { value: '10M - 20M', label: '₱10M – 20M' }, { value: '20M - 50M', label: '₱20M – 50M' }, { value: 'above 50M', label: 'Above ₱50M' },
                        { value: 'still to be determined', label: 'Still to be determined' }
                    ]
                },
                {
                    id: 'budgetBasis', entry: '84473875', type: 'chips', label: 'How did you arrive at this budget?', required: true,
                    options: [
                        { value: 'PERSONAL ESTIMATE', label: 'My own estimate' }, { value: 'BASED ON PREVIOUS PROJECT', label: 'A previous project' },
                        { value: "BASED ON CONTRACTOR'S QUOTATION", label: 'A contractor’s quotation' }, { value: 'BASED ON MARKET PRICING', label: 'Market pricing' },
                        { value: 'NOT YET DETERMINED', label: 'Not yet determined' }
                    ]
                },
                {
                    id: 'start', entry: '2015899025', type: 'chips', label: 'When would you like to start?', required: true,
                    options: [
                        { value: 'WITHIN 1 MONTH', label: 'Within 1 month' }, { value: '1-3 MONTHS', label: '1–3 months' }, { value: '3-6 MONTHS', label: '3–6 months' },
                        { value: '6-12 MONTHS', label: '6–12 months' }, { value: 'MORE THAN 1 YEAER', label: 'More than a year' },
                        { value: 'STILL PLANNING', label: 'Still planning' }, { type: 'other', label: 'Other' }
                    ]
                },
                {
                    id: 'deadline', entry: '1642081674', type: 'chips', label: 'Is there a move-in deadline?',
                    options: [
                        { value: 'BEFORE CHRISTMAS', label: 'Before Christmas' }, { value: 'BEFORE NEW YEAR', label: 'Before New Year' },
                        { value: 'BEFORE THE SCHOOL YEAR STARTS', label: 'Before the school year' }, { value: 'BEFORE SUMMER VACATION', label: 'Before summer vacation' },
                        { value: 'Others', label: 'Something else' }
                    ]
                },
                { id: 'deadlineDetail', entry: '1548637096', type: 'text', label: 'Tell us about the deadline', placeholder: 'E.g. a wedding, a business opening, a lease ending', showIf: { id: 'deadline', has: true } }
            ]
        },
        {
            name: 'Meeting',
            title: 'Let’s plan our first meeting.',
            questions: [
                {
                    id: 'meetingType', entry: '1964969326', type: 'cards', label: 'How would you like to meet?', required: true,
                    options: [
                        { value: 'ONLINE MEETING', label: 'Online meeting', small: 'Zoom, Google Meet or similar', tag: 'Free' },
                        { value: 'FACE-TO-FACE MEETING AT PROJECT SITE', label: 'Face to face at the project site', small: 'Within Metro Manila', tag: '₱2,500' },
                        { value: 'FACE-TO-FACE MEETING SOMEWHERE', label: 'Face to face somewhere else', small: 'Our office or a place you choose, within Metro Manila', tag: '₱2,500' },
                        { value: 'EITHER IS FINE', label: 'Either is fine', small: 'We will suggest what suits your project' }
                    ],
                    note: 'Online consultations are free. The face-to-face fee is waived or credited once you award the project to Prima.'
                },
                { id: 'meetDate', entry: '1311441530', type: 'date', label: 'Preferred date', required: true, half: true, future: true },
                { id: 'meetTime', entry: '600830457', type: 'time', label: 'Preferred time', required: true, half: true },
                { id: 'meetDateAlt', entry: '950200580', type: 'date', label: 'Backup date', required: true, half: true, future: true },
                { id: 'meetTimeAlt', entry: '798176322', type: 'time', label: 'Backup time', required: true, half: true },
                {
                    id: 'siteVisit', entry: '1343615452', type: 'cards', label: 'Would you like an initial site assessment?', required: true,
                    help: 'We check existing conditions, take measurements and note site requirements, so our proposal is accurate.',
                    options: [
                        { value: 'YES', label: 'Yes, please', small: '₱3,500 within Metro Manila. Outside Metro Manila, fuel, tolls and travel may be added.' },
                        { value: 'NOT YET', label: 'Not yet' },
                        { value: "I'M NOT SURE YET - I WOULD LIKE TO DISCUSS FIRST", label: 'I’d like to discuss it first' }
                    ],
                    note: 'The site assessment fee is waived or credited once you award the project to Prima.'
                },
                { id: 'siteDate', entry: '1043623545', type: 'datetext', label: 'Preferred site visit date', half: true, future: true, showIf: { id: 'siteVisit', equals: 'YES' } },
                { id: 'siteTime', entry: '269269771', type: 'timetext', label: 'Preferred time', half: true, showIf: { id: 'siteVisit', equals: 'YES' } },
                { id: 'siteDateAlt', entry: '349762736', type: 'date', label: 'Backup date, in case our team is unavailable', future: true, showIf: { id: 'siteVisit', equals: 'YES' } },
                {
                    id: 'siteContact', entry: '2114196001', type: 'text', label: 'Contact person at the site', placeholder: 'Name and number of who will meet us',
                    required: true, showIf: { id: 'siteVisit', equals: 'YES' }, googleRequired: true, fallback: 'No site visit requested yet'
                },
                { id: 'notes', entry: '1992834887', type: 'textarea', label: 'Anything you’d like us to know before the meeting?', maxlength: 1200, placeholder: 'The feeling you want, what isn’t working now, must-haves…' }
            ]
        },
        {
            name: 'Files & team',
            title: 'Last step: files and decisions.',
            questions: [
                {
                    id: 'documents', entry: '1003896011', type: 'checks', label: 'Which project documents do you already have?', required: true,
                    help: 'You can send the files on Messenger or by email after this.', exclusive: 'NONE YET',
                    options: [
                        { value: 'ARCHITECTURAL PLANS', label: 'Architectural plans' }, { value: 'RENDERS', label: 'Renders' },
                        { value: 'EXISTING FLOOR PLANS', label: 'Existing floor plans' }, { value: 'SITE DEVELOPMENT PLAN', label: 'Site development plan' },
                        { value: 'PHOTOS/VIDEOS OF EXISTING PROPERTY', label: 'Photos or videos of the property' },
                        { value: 'PREVIOUS QUOTATION', label: 'A previous quotation' }, { value: 'BOQ', label: 'Bill of quantities (BOQ)' },
                        { value: 'BUILDING PERMIT/ DOCUMENTS', label: 'Building permit or documents' }, { value: 'NONE YET', label: 'None yet' }
                    ]
                },
                {
                    id: 'approvers', entry: '222238310', type: 'checks', label: 'Who will approve the project?', required: true, help: 'Choose all that apply.',
                    options: [
                        { value: 'PROPERTY OWNER', label: 'Property owner' }, { value: 'SPOUSE/ PARTNER', label: 'Spouse or partner' },
                        { value: 'FAMILY MEMBERS', label: 'Family members' }, { value: 'BUSINESS PARTNERS', label: 'Business partners' },
                        { value: 'COMPANY MANAGEMENT', label: 'Company management' }, { type: 'other', label: 'Other' }
                    ]
                },
                { id: 'decisionMaker', entry: '1991468709', type: 'text', label: 'Main decision maker', required: true, placeholder: 'Name, and their role if not you' },
                {
                    id: 'otherPeople', entry: '1052671567', type: 'text', label: 'Anyone else to include in major decisions?', placeholder: 'Optional',
                    googleRequired: true, fallback: 'None'
                }
            ]
        }
    ]
};
