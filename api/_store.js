// Replies and the admin password live in this project's private Vercel Blob store.
const { put, get, list, del } = require("@vercel/blob");
const opts = { access: "private" };
const write = (path, value, overwrite = true) =>
  put(path, JSON.stringify(value), { ...opts, contentType: "application/json", addRandomSuffix: false, allowOverwrite: overwrite });
const read = async path => {
  const r = await get(path, { ...opts, useCache: false });
  return r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : null;
};
const paths = async prefix => {
  const all = []; let cursor;
  do { const r = await list({ prefix, cursor, limit: 1000 }); all.push(...r.blobs.map(b => b.pathname)); cursor = r.hasMore ? r.cursor : null; } while (cursor);
  return all;
};
module.exports = { write, read, paths, remove: path => del(path) };
