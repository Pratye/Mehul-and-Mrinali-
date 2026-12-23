const store = require("./_store");
const { randomBytes, scryptSync, timingSafeEqual } = require("crypto");
const AUTH = "admin/password.json";
const hash = (value, salt) => scryptSync(value, salt, 32);
module.exports = async (req, res) => {
  res.setHeader("cache-control", "no-store");
  const key = String(req.headers["x-admin-key"] || "").slice(0, 200);
  try {
    let auth = await store.read(AUTH);
    // First visit: whoever opens the tracker chooses the password.
    if (!auth) {
      if (req.method !== "PUT") return res.status(409).json({ setup: true });
      if (key.length < 8) return res.status(400).json({ error: "Use at least 8 characters" });
      const salt = randomBytes(16).toString("hex");
      await store.write(AUTH, { salt, hash: hash(key, salt).toString("hex") }, false);
      return res.status(200).json({ ok: true });
    }
    if (!key || !timingSafeEqual(hash(key, auth.salt), Buffer.from(auth.hash, "hex"))) return res.status(401).json({ error: "Wrong password" });
    if (req.method === "DELETE") {
      const id = String(req.query.id);
      if (/^[a-f0-9]{24}$/.test(id)) await store.remove("rsvps/" + id + ".json");
      return res.status(200).json({ ok: true });
    }
    const replies = [], all = await store.paths("rsvps/");
    for (let i = 0; i < all.length; i += 20)
      replies.push(...await Promise.all(all.slice(i, i + 20).map(async p => {
        const r = await store.read(p); return r && { id: p.slice(6, -5), ...r };
      })));
    res.status(200).json({ replies: replies.filter(Boolean) });
  } catch (e) { console.error(e); res.status(500).json({ error: "Storage is not connected yet" }); }
};
