/**
 * Builds a private TEST copy of Prima Construk's "CLIENT INQUIRY FORM" in your
 * own Google account, so the website's /start-a-project/ form can be tested
 * without sending anything to the studio.
 *
 * How to run (about two minutes):
 * 1. Go to https://script.google.com and click "New project".
 * 2. Delete the sample code, paste this whole file, and click Save.
 * 3. Choose the function "createTestCopy" in the toolbar and click Run.
 *    Google asks for permission to create forms and sheets in your Drive: allow it.
 * 4. Open "Execution log" at the bottom. It shows two links:
 *    - "Respondent link": give this one to Claude.
 *    - "Edit link": where you see the test responses.
 *
 * The copy mirrors the real form exactly as it was on 2026-12-01 (same pages,
 * question wording, options, typos and required settings), because the website
 * must send answers that match the real form word for word. The two poster
 * images on the site-visit page are left out; they don't affect answers.
 */
function createTestCopy() {
  var form = FormApp.create('CLIENT INQUIRY FORM (website TEST copy)');
  form.setDescription("LET'S GET TO KNOW YOU");
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.setConfirmationMessage('TEST copy: your response was recorded.');
  try { form.setRequireLogin(false); } catch (e) { /* only exists for Workspace accounts */ }

  var text = function (title, required) { form.addTextItem().setTitle(title).setRequired(required); };
  var paragraph = function (title, required) { form.addParagraphTextItem().setTitle(title).setRequired(required); };
  var date = function (title, required) { form.addDateItem().setTitle(title).setRequired(required); };
  var time = function (title, required) { form.addTimeItem().setTitle(title).setRequired(required); };
  var header = function (title, help) {
    var item = form.addSectionHeaderItem().setTitle(title);
    if (help) item.setHelpText(help);
  };
  var page = function (title, help) {
    var item = form.addPageBreakItem().setTitle(title);
    if (help) item.setHelpText(help);
  };
  var checkboxes = function (title, required, options, other) {
    form.addCheckboxItem().setTitle(title).setChoiceValues(options).showOtherOption(Boolean(other)).setRequired(required);
  };
  var multipleChoice = function (title, required, options, other) {
    form.addMultipleChoiceItem().setTitle(title).setChoiceValues(options).showOtherOption(Boolean(other)).setRequired(required);
  };
  var dropdown = function (title, required, options) {
    form.addListItem().setTitle(title).setChoiceValues(options).setRequired(required);
  };

  // Page 1
  text('FULL NAME', true);
  text('EMAIL ADDRESS', true);
  text('CONTACT NUMBER', true);
  header('FOR CONTACT NUMBER', ' Kinly indicate if Viber, WhatsApp, or other Communication app ready. ');
  checkboxes('Preferred Method of Communication', true, ['Email', 'SMS', 'Facebook messenger', 'Viber', 'WhatsApp', 'Telegram', 'Line']);
  text('PREFERRED COMMUNICATION TIME', false);

  // Page 2
  page('ABOUT YOUR PROJECT');
  text('WHERE IS YOUR PROJECT LOCATED?', true);
  dropdown('PROJECT TYPE', true, ['PRIVATE RESIDENCE', 'CONDOMINIUM', 'COMMERCIAL', 'OFFICE', 'RETAIL', 'CLINIC', 'RESTAURANT/ F&B', 'RESORT/ HOSPITALITY', 'OTHER:']);
  checkboxes('PROJECT STATUS', true, ['PLANNING STAGE', 'EXISTING STRUCTURE- FOR RENOVATION', 'EXISTING STRUCTURE- FOR EXTENSION', 'NEW CONSTRUCTION', 'PARTIALLY CONSTRUCTED', 'ALREADY UNDER CONSTRUCTION', 'FOR INTERIOR FIT-OUT', 'FOR STYLING'], true);
  text('APPROXIMATE FLOOR AREA: HOW MANY SQM?', true);

  // Page 3
  page('WHAT WOULD YOU LIKE PRIMA TO ASSIST YOU WITH?');
  checkboxes('SERVICES OFFERED', true, ['ARCHITECTURAL/DESIGN SERVICES', 'LAND DEVELOPMENT', 'INTERIOR DESIGN', 'ENGINEERING SCOPE: STRUCTURAL, MECHANICAL, ELECTRICAL, PLUMBING, FIRE-PRO', 'CONSTRUCTION', 'DESIGN & BUILD', 'RENOVATION', 'FIT-OUT', 'PROJECT MANAGEMENT', 'CONSULTATION', 'INTERIOR STYLING', 'NOT SURE YET-I WOULD LIKE PRIMA TO RECOMMEND THE APPROPRIATE SERVICE']);

  // Page 4
  page('YOUR PRIORITY', 'WHAT MATTERS MOST TO YOU IN THIS PROJECT?');
  checkboxes('KINDLY MARK YOUR TOP 3 ONLY', true, ['DESIGN & AESTHETIC', 'BUDGET CONTROL', 'QUALITY & WORKMANSHIP', 'TIMELINE', 'FUNCTIONALITY', 'INTERIOR STYLING', 'SUSTANABILITY', 'LESS TO NO STRESS'], true);

  // Page 5
  page('BUDGET', 'To help us recommend an appropriate scope and level of finish, what is your approximate project budget?');
  multipleChoice('PROFESSIONAL FEE & CONSTRUCTION BUDGET', true, ['Below 1M', '1M-1.5M', '2M - 3M', '3M - 5M', '5M - 8M', '8M - 10M', '10M - 20M', '20M - 50M', 'above 50M', 'still to be determined']);
  multipleChoice('HOW ARE YOU ABLE TO ARRIVE AT YOUR CURRENT BUDGET?', true, ['PERSONAL ESTIMATE', 'BASED ON PREVIOUS PROJECT', "BASED ON CONTRACTOR'S QUOTATION", 'BASED ON MARKET PRICING', 'NOT YET DETERMINED']);

  // Page 6
  page('PROJECT TIMELINE');
  multipleChoice('WHEN WOULD YOU IDEALLY LIKE TO START?', true, ['WITHIN 1 MONTH', '1-3 MONTHS', '3-6 MONTHS', '6-12 MONTHS', 'MORE THAN 1 YEAER', 'STILL PLANNING'], true);
  dropdown('IS THERE A SPECIFIC MOVE-IN DEADLINE?', false, ['BEFORE NEW YEAR', 'BEFORE CHRISTMAS', 'BEFORE THE SCHOOL YEAR STARTS', 'BEFORE SUMMER VACATION', 'Others']);
  text('IS THERE A SPECIFIC MOVE-IN DEADLINE: (E.G. WEDDING, BUSINESS OPERATION AND OPENING, LEASE EXPIRATION/ ETC.)', false);

  // Page 7
  page('SITE VISIT & MEETING');
  multipleChoice('WOULD YOU LIKE PRIMA TO CONDUCT AN INITIAL SITE VISIT?', true, ['YES', 'NOT YET', "I'M NOT SURE YET - I WOULD LIKE TO DISCUSS FIRST"]);
  header('WHEN WILL YOU BE AVAILABLE FOR A SITE VISIT?');
  text('Preferred Date', false);
  text('Preferred Time', false);
  text('Contact Person', true);
  date('Alternative Date incase team is unavailable', false);
  header("LET'S SCHEDULE YOUR INITIAL CONSULTATION");
  multipleChoice('HOW WOULD YOU PREFER TO MEET?', true, ['ONLINE MEETING', 'FACE-TO-FACE MEETING AT PROJECT SITE', 'FACE-TO-FACE MEETING SOMEWHERE', 'EITHER IS FINE']);
  date('PREFERRED DATE', true);
  date('ALTERNATIVE DATE', true);
  time('PREFERRED TIME', true);
  time('ALTERNATE TIME', true);
  paragraph("ANYTHING YOU'D LIKE US TO KNOW BEFORE THE MEETING?", false);

  // Page 8
  page('PROJECT FILES');
  checkboxes('DO YOU ALREADY HAVE PROJECT DOCUMENTS YOU CAN SHARE WITH US?', true, ['ARCHITECTURAL PLANS', 'RENDERS', 'EXISTING FLOOR PLANS', 'SITE DEVELOPMENT PLAN', 'PHOTOS/VIDEOS OF EXISTING PROPERTY', 'PREVIOUS QUOTATION', 'BOQ', 'BUILDING PERMIT/ DOCUMENTS', 'NONE YET']);

  // Page 9
  page('PROJECT TEAM');
  checkboxes('WHO WILL BE INVOLVED IN APPROVING THE PROJECT?', true, ['PROPERTY OWNER', 'SPOUSE/ PARTNER', 'FAMILY MEMBERS', 'BUSINESS PARTNERS', 'COMPANY MANAGEMENT'], true);
  text('PRIMARY DECISION MAKER', true);
  text('OTHER PEOPLE WHO SHOULD BE INCLUDED IN MAJOR PROJECT DECISIONS.', true);

  // Collect responses in a sheet next to the form.
  var sheet = SpreadsheetApp.create('CLIENT INQUIRY FORM (website TEST copy) responses');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('Respondent link: ' + form.getPublishedUrl());
  Logger.log('Edit link: ' + form.getEditUrl());
  Logger.log('Responses sheet: ' + sheet.getUrl());
}
