const store = require("./_store");
const EVENTS = ["haldi", "sagan", "baraat", "phere", "reception"];
const text = (v, max) => String(v ?? "").trim().slice(0, max);
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const b = req.body || {};
  const events = Array.isArray(b.events) ? EVENTS.filter(e => b.events.includes(e)) : [];
  const name = text(b.name, 80);
  if (!/^[a-f0-9]{24}$/.test(b.id) || !["b", "g"].includes(b.side) || !["yes", "no"].includes(b.attend) || !name || !events.length)
    return res.status(400).json({ error: "Incomplete reply" });
  const reply = { name, side: b.side, events, attend: b.attend, count: b.attend === "yes" ? Math.min(Math.max(b.count | 0, 1), 20) : 0, note: text(b.note, 400), at: new Date().toISOString() };
  try {
    const path = "rsvps/" + b.id + ".json", all = await store.paths("rsvps/");
    if (all.length >= 1500 && !all.includes(path)) return res.status(429).json({ error: "Full" });
    await store.write(path, reply);
    res.status(200).json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Could not save" }); }
};
