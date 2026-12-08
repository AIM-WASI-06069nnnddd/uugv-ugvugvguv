// SAMPLE DATA for the hackathon demo.
// Course names, times and past prices are made up — they are not real HSG data.
// `pastPrices` = the points needed to get a seat in the last three semesters
// (0 means the course was not full, so any bid got in).

const POINT_BUDGET = 1000; // sample budget per student

const COURSES = [
  { id: "c01", title: "Corporate Finance",            area: "Finance",          ects: 6, day: "Mon", start: "08:15", end: "10:00", lang: "EN", pastPrices: [180, 220, 250] },
  { id: "c02", title: "Behavioural Finance",          area: "Finance",          ects: 4, day: "Tue", start: "14:15", end: "16:00", lang: "EN", pastPrices: [320, 410, 380] },
  { id: "c03", title: "Venture Capital & Startups",   area: "Entrepreneurship", ects: 4, day: "Wed", start: "10:15", end: "12:00", lang: "EN", pastPrices: [450, 520, 600] },
  { id: "c04", title: "Digital Marketing Strategy",   area: "Marketing",        ects: 4, day: "Thu", start: "10:15", end: "12:00", lang: "EN", pastPrices: [150, 90, 200] },
  { id: "c05", title: "Brand Management",             area: "Marketing",        ects: 3, day: "Fri", start: "08:15", end: "10:00", lang: "DE", pastPrices: [0, 40, 60] },
  { id: "c06", title: "Machine Learning for Business",area: "Data Science",     ects: 6, day: "Mon", start: "14:15", end: "18:00", lang: "EN", pastPrices: [380, 350, 420] },
  { id: "c07", title: "Python for Economists",        area: "Data Science",     ects: 4, day: "Tue", start: "08:15", end: "10:00", lang: "EN", pastPrices: [60, 110, 90] },
  { id: "c08", title: "Sustainable Finance",          area: "Sustainability",   ects: 4, day: "Wed", start: "14:15", end: "16:00", lang: "EN", pastPrices: [210, 260, 300] },
  { id: "c09", title: "Circular Economy",             area: "Sustainability",   ects: 3, day: "Fri", start: "10:15", end: "12:00", lang: "EN", pastPrices: [0, 0, 20] },
  { id: "c10", title: "Game Theory",                  area: "Economics",        ects: 4, day: "Thu", start: "14:15", end: "16:00", lang: "EN", pastPrices: [80, 70, 100] },
  { id: "c11", title: "Macroeconomic Policy",         area: "Economics",        ects: 6, day: "Mon", start: "10:15", end: "12:00", lang: "DE", pastPrices: [30, 0, 50] },
  { id: "c12", title: "Negotiation Skills",           area: "Leadership",       ects: 3, day: "Fri", start: "14:15", end: "18:00", lang: "EN", pastPrices: [500, 560, 610] },
  { id: "c13", title: "Leadership & Ethics",          area: "Leadership",       ects: 3, day: "Wed", start: "08:15", end: "10:00", lang: "DE", pastPrices: [20, 50, 30] },
  { id: "c14", title: "Contract Law Basics",          area: "Law",              ects: 4, day: "Tue", start: "10:15", end: "12:00", lang: "DE", pastPrices: [0, 10, 0] },
  { id: "c15", title: "Tech Law & AI Regulation",     area: "Law",              ects: 3, day: "Thu", start: "16:15", end: "18:00", lang: "EN", pastPrices: [140, 190, 230] },
  { id: "c16", title: "Startup Lab",                  area: "Entrepreneurship", ects: 6, day: "Thu", start: "08:15", end: "12:00", lang: "EN", pastPrices: [280, 300, 340] },
  { id: "c17", title: "Strategic Management",         area: "Strategy",         ects: 6, day: "Tue", start: "14:15", end: "16:00", lang: "EN", pastPrices: [100, 120, 90] },
  { id: "c18", title: "Consulting Case Workshop",     area: "Strategy",         ects: 3, day: "Wed", start: "16:15", end: "18:00", lang: "EN", pastPrices: [400, 470, 520] },
  { id: "c19", title: "Data Visualisation",           area: "Data Science",     ects: 3, day: "Fri", start: "08:15", end: "10:00", lang: "EN", pastPrices: [50, 30, 80] },
  { id: "c20", title: "Family Business",              area: "Entrepreneurship", ects: 3, day: "Mon", start: "16:15", end: "18:00", lang: "DE", pastPrices: [10, 0, 0] },
];
