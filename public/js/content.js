// Everything that changes on the website lives here.
// "bit" is how an event is stored in personal links: never reuse or change one after links are sent.
window.WEDDING = {
  year: 2027,
  // The guest's own side is named first on their invite.
  sides: {
    g: { label: "Groom's side", name: "Mehul", parents: "s/o Dr. Seema and Dr. Rajnish Gupta", from: "From the groom's side", grand: "Beloved grandson of\nSmt. Mithlesh Gupta and Late Shri M.S. Gupta" },
    b: { label: "Bride's side", name: "Mrinali", parents: "d/o Mrs. Megha and Mr. Sanjeev Gupta", from: "From the bride's side", grand: "Beloved granddaughter of\nLate Smt. Veena and Late Shri S.K. Gupta" }
  },
  thanks: {
    lead: "The celebrations wouldn't be complete without you!",
    text: "Come for the love, stay for the laughter, dance, endless pictures and memories we'll cherish forever.",
    signOff: "Lots of love,",
    signers: { g: "Sabhya, Tarang & Arvikk", b: "Gupta Family" }
  },
  // places: start and end are used for the calendar entry (end times are estimates)
  // card: the picture and animation exported from Canva
  // the draw-in speed is built into each video, so all cards finish together in about 3.6 seconds
  // once: plays through once, then rests on the finished card. music: the card has a soundtrack.
  // bit 2 is retired
  events: [
    {
      id: "haldi", venue: "Poolside Area, Welcomhotel by ITC Hotels", bit: 0, title: "Haldi Carnival", date: "2027-01-25", time: "11 AM onwards",
      card: { still: "img/haldi.webp?v=20", video: "img/haldi.mp4?v=20", once: true },
      text: "Monday, 25 January 2027, 11:00 AM onwards. A splash of sunshine, a sprinkle of traditions and a whole lot of fun! Poolside Area, 3rd Floor, Welcomhotel by ITC Hotels, Dwarka, New Delhi. Bride's Squad: shades of blue. Groom's Squad: shades of pink.",
      places: [{ q: "Welcomhotel by ITC Hotels, Dwarka, New Delhi", start: "110000", end: "150000" }]
    },
    {
      id: "sagan", venue: "Viceroy Banquet, Welcomhotel by ITC Hotels", bit: 5, title: "Sagan & Engagement", date: "2027-01-25", time: "6 PM onwards",
      card: { still: "img/sagan.webp?v=20", video: "img/sagan.mp4?v=20", once: true },
      text: "Monday, 25 January 2027, 6:00 PM onwards. A little sparkle, a little magic and a promise of forever! Viceroy Banquet, Welcomhotel by ITC Hotels, Dwarka, New Delhi. Dress code: Glitter & Sparkle.",
      places: [{ q: "Welcomhotel by ITC Hotels, Dwarka, New Delhi", start: "180000", end: "220000" }]
    },
    {
      id: "baraat", venue: "Welcomhotel by ITC Hotels, then Veda Farms", bit: 1, title: "Band Baaja Baraat", date: "2027-01-26", time: "Ghud Chadi 12 PM\nChaddat 2 PM",
      card: { still: "img/baraat.webp?v=20", video: "img/baraat.mp4?v=20", once: true },
      text: "Tuesday, 26 January 2027. Ghud Chadi, 12:00 PM, Welcomhotel by ITC Hotels, Dwarka, New Delhi. Chaddat, 2:00 PM, Magnolia Lawns, Veda Farms & Banquet, 54, Main Road, Kapas Hera Extension, New Delhi.",
      places: [
        { label: "Ghud Chadi", q: "Welcomhotel by ITC Hotels, Dwarka, New Delhi", start: "120000", end: "130000" },
        { label: "Chaddat", q: "Veda Farms & Banquet, 54 Main Road, Kapas Hera Extension, New Delhi 110061", start: "140000", end: "160000" }
      ]
    },
    {
      id: "phere", venue: "Magnolia Lawns, Veda Farms", bit: 3, title: "The Sacred Vows - Phere", date: "2027-01-26", time: "4 PM onwards",
      card: { still: "img/phere.webp?v=20", video: "img/phere.mp4?v=20", once: true },
      text: "A sunset to forever. Tuesday, 26 January 2027, 4:00 PM onwards. Magnolia Lawns, Veda Farms & Banquet, 54, Main Road, Kapas Hera Extension, New Delhi 110061. Followed by Wedding Reception and Dinner.",
      places: [{ q: "Veda Farms & Banquet, 54 Main Road, Kapas Hera Extension, New Delhi 110061", start: "160000", end: "190000" }]
    },
    {
      id: "reception", venue: "Magnolia Lawns, Veda Farms", bit: 4, title: "Wedding Reception", date: "2027-01-26", time: "7 PM onwards",
      card: { still: "img/reception.webp?v=20", video: "img/reception.mp4?v=20", once: true },
      text: "And the celebrations continue. Tuesday, 26 January 2027, 7:00 PM onwards. Magnolia Lawns, Veda Farms & Banquet, 54, Main Road, Kapas Hera Extension, New Delhi.",
      places: [{ q: "Veda Farms & Banquet, 54 Main Road, Kapas Hera Extension, New Delhi 110061", start: "190000", end: "230000" }]
    }
  ],
};
WEDDING.order = side => side === "b" ? ["b", "g"] : ["g", "b"];
WEDDING.couple = side => WEDDING.order(side).map(s => WEDDING.sides[s].name).join(" & ");
