import type { GuideChunk } from '../types';
import { splitSentences } from '../lib/text';

interface GuideSeed {
  id: string;
  guideId: string;
  title: string;
  category: string;
  description: string;
  text: string;
}

const GUIDE_SEEDS: GuideSeed[] = [
  {
    id: 'g104',
    guideId: '104',
    title: 'Off-Campus Database & EZProxy Access',
    category: 'Access & Discovery',
    description: 'JSTOR, PubMed, VPN, EZProxy troubleshooting, and NetID login help.',
    text:
      'Off-campus access to JSTOR, PubMed, and all licensed databases requires authentication through EZProxy. Start at the library homepage and click the database link; you will be prompted for your university NetID and password. Do not search for JSTOR directly in Google, because direct vendor links cannot verify your campus affiliation. ' +
      'If a database asks for payment or shows a paywall, the EZProxy rewrite has probably failed. Clear your browser cache and cookies, then retry the link from the A-Z Databases list. The EZProxy prefix should appear in the address bar as login.lib.university.edu/login?url=. ' +
      'VPN access is supported but is not required for most resources. If you are using the university VPN, disconnect it before troubleshooting EZProxy, since running both at once can cause login loops. Contact the IT Service Desk if your NetID works in email but fails in EZProxy. ' +
      'PubMed access through EZProxy includes full-text links to subscribed journals. JSTOR access is limited to participating collections and does not include the entire JSTOR platform.',
  },
  {
    id: 'g219',
    guideId: '219',
    title: 'APA 7th & MLA 9th Citation Rules & Zotero Setup',
    category: 'Citations & Research',
    description: 'Author-date and author-page citations, reference lists, and Zotero configuration.',
    text:
      'APA 7th edition requires in-text citations in author-date format, such as (Smith, 2023, p. 14). The reference list is alphabetized by author surname and uses a hanging indent. For a journal article, include the author, year, article title, journal title in italics, volume, issue, page range, and DOI. ' +
      'MLA 9th edition uses author-page in-text citations, such as (Smith 14), and a Works Cited list alphabetized by author. Book titles and journal titles are italicized, while article titles are placed in quotation marks. ' +
      'Zotero is available to all students at no cost. Install the Zotero desktop app and the browser connector, then use the Zotero Connector to save a database record with one click. Always verify that Zotero captured the correct item type, DOI, and page range before generating a bibliography. ' +
      'To add APA or MLA style to Zotero, open the Zotero preferences, select Cite, and install the style from the Zotero Style Repository. The citation style guide is maintained by the library at libguides.university.edu/219.',
  },
  {
    id: 'g305',
    guideId: '305',
    title: 'LibCal Study Room Policies & Quiet Floors',
    category: 'Spaces & Booking',
    description: '2-hour reservations, 24-hour advance booking, quiet floors 3-4, and LibCal rules.',
    text:
      'Study rooms may be reserved through LibCal for a maximum of 2 hours per person per day. Bookings open 24 hours in advance and close 15 minutes before the reservation start time. ' +
      'Quiet floors are located on floors 3 and 4; group conversation is permitted only in the floor 2 collaboration zone. Rooms 3A, 3B, 4A, and 4C are designated quiet study rooms and include a whiteboard and power outlets. ' +
      "You can book tomorrow's study room online through the LibCal room reservation widget. A confirmation email is sent to your university address, and you may cancel up to 1 hour before the start time without a penalty. " +
      'Study rooms are not available during final exam week, when all seating becomes first-come, first-served. Unattended rooms are released after 15 minutes.',
  },
  {
    id: 'g412',
    guideId: '412',
    title: 'Interlibrary Loan (ILLiad) Turnaround Times',
    category: 'Resource Sharing',
    description: '3-5 business days for articles and PDFs, up to 10 days for print books.',
    text:
      'Interlibrary Loan requests are submitted through ILLiad using your NetID. Articles and book chapters are delivered electronically as PDFs and usually take 3-5 business days. ' +
      'Physical books and other returnable items often take up to 10 days to arrive and are held at the Circulation Desk for 7 days after delivery. You will receive an email from ILLiad when each request is available. ' +
      'How long an item takes depends on the format and the lending library. Loan periods for physical ILL items are set by the lending library and average 3 weeks. Renewals are requested through ILLiad and are not guaranteed. ' +
      'There is no charge for standard ILL requests. Rush requests and international loans may incur fees, which must be approved before processing.',
  },
  {
    id: 'g508',
    guideId: '508',
    title: 'Special Collections & Rare Books',
    category: 'Special Collections',
    description: 'Appointments, pencils-only reading room, secure lockers, and handling rules.',
    text:
      'Special Collections and Rare Books are available by appointment only. Request materials at least 2 business days in advance through the Special Collections request form. ' +
      'Visitors must store bags, coats, and umbrellas in the secure lockers provided at the reading room entrance. Only pencils, laptops, and loose paper are permitted at the reading tables; pens, highlighters, and sticky notes are prohibited. ' +
      'Readers must wear gloves when handling photographs and unbound manuscripts. Food and drink are not allowed in the reading room, including covered beverages. ' +
      'Digital photography is allowed for most items without a flash. A staff member will page materials and will explain handling requirements for each collection.',
  },
];

function buildChunk(seed: GuideSeed): GuideChunk {
  return {
    ...seed,
    sentences: splitSentences(seed.text, seed.id),
  };
}

export const INITIAL_GUIDES: GuideChunk[] = GUIDE_SEEDS.map(buildChunk);

export const GUIDE_CATEGORIES = [
  'Access & Discovery',
  'Citations & Research',
  'Spaces & Booking',
  'Resource Sharing',
  'Special Collections',
  'Custom',
];
