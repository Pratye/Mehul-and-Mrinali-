// A link carries only the side and the events, e.g. #b-31. Never change an event's "bit" once links are sent.
window.Invite = {
  encode: ({ side, events }) => side + "-" + WEDDING.events.reduce((m, e) => events.includes(e.id) ? m | 1 << e.bit : m, 0),
  decode(hash) {
    const m = /^#?([bg])-(\d{1,3})$/.exec(hash || "");
    if (!m) return null;
    const events = WEDDING.events.filter(e => +m[2] & 1 << e.bit).map(e => e.id);
    return events.length ? { side: m[1], events } : null;
  }
};
