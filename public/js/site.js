{
  const $ = id => document.getElementById(id), W = WEDDING;
  const day = iso => { const [y, m, d] = iso.split("-"); return new Date(y, m - 1, d); };
  const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  let guest, events, state, key, opener = null;

  // whose invite is this?
  function greet() {
    guest = Invite.decode(location.hash);
    // bride-side links wear the sister's own style: blush paper, flower garland, leaf-green lettering
    document.body.classList.toggle("bride", guest?.side === "b");
    events = guest ? W.events.filter(e => guest.events.includes(e.id)) : [];
    // bride-side invites name the hotel in full, as the sister wrote it
    if (guest?.side === "b") events = events.map(e => ({ ...e, venue: e.venue.replace("Welcomhotel, Dwarka", "Welcomhotel by ITC Hotels") }));
    $("names").replaceChildren(...W.order(guest?.side).flatMap((k, i) => [...(i ? [make("i", { textContent: guest?.side === "b" ? "&" : "and" })] : []),
      make("b", { textContent: W.sides[k].name }), make("small", { textContent: W.sides[k].parents }),
      ...(guest?.side === "b" ? [make("em", { textContent: W.sides[k].grand })] : [])]));
    $("rest").hidden = !guest;
    $("ask").textContent = guest ? guest.side === "b" ? "cordially invite you to their wedding" : "invite you to celebrate their wedding" : "Please open the personal link you were sent to see your invitation.";
    if (guest?.side === "b") {
      document.querySelectorAll("#cover img.scene").forEach(i => i.src = "img/cover-bride.webp?v=16");
      document.body.append(document.querySelector("#hero .rain") || document.querySelector("body > .rain")); // petals fall over the whole page
      $("tune").hidden = false;
    }
    const days = [...new Set(events.map(e => day(e.date).getDate()))];
    $("dates").textContent = days.length ? `${days.join(" and ")} ${day(events[0].date).toLocaleDateString("en-IN", { month: "long" })} ${W.year}` : "";
  }
  $("stage").inert = true;
  const ease = "cubic-bezier(.45,.05,.25,1)";
  const SPEED = 2.2; // raise to make the opening and scrolls faster
  const move = (el, frames, duration, delay = 0, easing = ease) => el.animate(frames, { duration: duration / SPEED, delay: delay / SPEED, easing, fill: "both" });
  // seal pops, flap lifts, letter rises, then the couple arrives line by line
  const song = new Audio("audio/theme.mp3");
  song.loop = true; song.preload = "none"; song.volume = .7;
  let wanted = true, started = false;
  const music = on => { if (started && on && wanted && !document.hidden) song.play().catch(() => {}); else song.pause(); };
  $("tune").onclick = () => {
    wanted = !wanted;
    $("tune").classList.toggle("off", !wanted); $("tune").ariaLabel = wanted ? "Turn music off" : "Turn music on";
    if (wanted && current) film.muted = true;
    music(wanted);
  };
  document.addEventListener("visibilitychange", () => music(!document.hidden && film.muted !== false));

  $("open").onclick = async () => {
    if (guest) { started = true; music(true); $("tune").hidden = false; }
    const q = s => document.querySelector(s), flap = q(".flap");
    $("open").onclick = null;
    await move(q(".medal"), [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.5)", opacity: 0 }], 450).finished;
    await move(flap, [{ transform: "rotateX(0)" }, { transform: "rotateX(180deg)" }], 900).finished;
    flap.style.zIndex = 1;
    const letter = q(".letter");
    await move(letter, [{ transform: "translateY(0)" }, { transform: "translateY(-64%)" }], 1100).finished;

    // the same arch leaves the envelope and grows into the names section
    const from = letter.getBoundingClientRect(), to = q(".arch").getBoundingClientRect();
    const card = letter.cloneNode(true);
    card.className = "flyer";
    const box = r => ({ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    Object.assign(card.style, box(from));
    $("cover").append(card);
    letter.style.visibility = "hidden";
    move(q(".arch"), [{ opacity: 0 }, { opacity: 1 }], 1, 1200);
    const lines = [...document.querySelectorAll(".arch .in > *")];
    lines.forEach((el, i) => move(el, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], 800, 1500 + i * 260));
    for (const el of [q("#open .env"), q(".tap"), q(".lead"), ...document.querySelectorAll("#cover .say")])
      move(el, [{ opacity: 1 }, { opacity: 0 }], 450);
    move(q("#cover .bg"), [{ opacity: 1 }, { opacity: 0 }], 900, 250);
    // the letter grows and melts into the arch already painted in the garden
    move(card, [{ opacity: 1 }, { opacity: 0 }], 1100, 150);
    await move(card, [box(from), box(to)], 1300).finished;
    $("cover").hidden = true;
    document.body.classList.replace("closed", "opened");
    $("stage").inert = false;
    if (guest?.side === "b") pager(); else glide();
  };

  // bride-side: a "Scroll down" button that shrinks to an arrow and leaves at the end
  function pager() {
    const down = $("down"), see = () => {
      down.hidden = scrollY + innerHeight > document.documentElement.scrollHeight - 40;
      down.classList.toggle("small", scrollY > 40);
    };
    down.onclick = () => scrollBy({ top: innerHeight * .8, behavior: "smooth" });
    addEventListener("scroll", see, { passive: true }); see();
  }

  // drift down to the scrolls after the names have been read; any touch hands control back
  function glide() {
    const stops = ["touchstart", "wheel", "pointerdown", "keydown"];
    let stopped = false, frame;
    const stop = () => { stopped = true; clearTimeout(wait); cancelAnimationFrame(frame); stops.forEach(t => removeEventListener(t, stop)); };
    stops.forEach(t => addEventListener(t, stop, { passive: true }));
    const wait = setTimeout(() => {
      const from = scrollY, to = from + $("days").closest("section").getBoundingClientRect().top, began = performance.now();
      const step = now => {
        if (stopped) return;
        const p = Math.min((now - began) / 3200, 1);
        scrollTo({ top: from + (to - from) * (.5 - Math.cos(Math.PI * p) / 2), behavior: "instant" });
        if (p < 1) frame = requestAnimationFrame(step); else stop();
      };
      frame = requestAnimationFrame(step);
    }, 3200);
  }

  // countdown to the pheras (or the guest's first event), in India time wherever the guest is
  function tick() {
    const target = events.find(e => e.id === "phere") || events[0];
    if (!target) return;
    const [place] = target.places, d = target.date.replaceAll("-", "");
    const at = Date.parse(`${target.date}T${place.start.slice(0, 2)}:${place.start.slice(2, 4)}:00+05:30`);
    const left = Math.max(0, Math.floor((at - Date.now()) / 1000));
    $("cdLabel").textContent = !left ? "The celebrations have begun!" : "Counting down to " + (target.id === "phere" ? "the pheras" : target.title);
    $("cdWhen").textContent = day(target.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) + " · " + target.time.replace(" onwards", "") + (guest.side === "b" ? "" : "\n" + target.venue);
    $("cdSave").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: `${target.title}: ${W.couple(guest.side)}'s wedding`, dates: `${d}T${place.start}/${d}T${place.end}`, ctz: "Asia/Kolkata", location: place.q });
    $("clock").hidden = !left;
    for (const [k, value] of [["D", Math.floor(left / 86400)], ["H", Math.floor(left / 3600) % 24], ["M", Math.floor(left / 60) % 60], ["S", left % 60]]) {
      const n = $("cd" + k), text = String(value).padStart(2, "0");
      if (n.textContent !== text) { n.textContent = text; n.animate([{ opacity: .35 }, { opacity: 1 }], 500); }
    }
  }
  setInterval(tick, 1000);

  // one video player, moved into whichever scroll is open, so repeated taps never pile up videos
  const film = make("video", { muted: true, playsInline: true, preload: "auto" });
  film.setAttribute("aria-hidden", "true");
  const still = make("img", { alt: "" });
  let current = null, busy = false, timer, drops = [];
  const CARD_SPEED = 2.5; // how fast each card draws itself
  // fetch the card animations ahead of time, one by one, so a tapped scroll starts at once
  const ready = new Map();
  setTimeout(preload); // start as soon as the page is up
  async function preload() {
    if (navigator.connection?.saveData) return;
    for (const e of events) {
      try { const r = await fetch(e.card.video); if (r.ok) ready.set(e.card.video, URL.createObjectURL(await r.blob())); } catch {}
    }
  }

  // timeline: a small rolled scroll for each event, left and right, with date and time across the line
  function list() {
    $("days").replaceChildren(...events.map(e => {
      const d = day(e.date);
      const b = make("button", { type: "button", className: "invite", ariaLabel: "Open the " + e.title + " invitation" },
        make("span", { className: "scroll" },
          make("i", { className: "rod" }),
          make("span", { className: "paper" }, make("span", { className: "screen" },
            make("img", { className: "face", src: e.card.still, alt: "" }))),
          make("i", { className: "rod" })));
      b.setAttribute("aria-expanded", "false");
      const li = make("li", {}, b, make("div", { className: "when" },
        make("b", { textContent: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) }),
        make("span", { className: "dow", textContent: d.toLocaleDateString("en-IN", { weekday: "long" }) }),
        make("strong", { textContent: e.title }),
        make("span", { className: "time", textContent: e.time }),
        make("span", { className: "venue", textContent: e.venue })));
      if (e === events[0]) b.append(make("span", { className: "guide", ariaHidden: "true" }, make("b"), make("span", { textContent: "Tap to open" })));
      b.onclick = () => { document.querySelector(".guide")?.remove(); toggle(e, li); };
      return li;
    }));
  }

  // tap to open where it is, tap again to close; opening another closes the first
  async function toggle(e, li) {
    if (busy) return;
    busy = true;
    const was = current;
    try {
      if (was) await roll(was);
      if (was?.li !== li) await unroll(e, li);
    } catch {} finally { busy = false; }
  }

  async function unroll(e, li) {
    current = { e, li };
    const btn = li.querySelector(".invite"), scroll = li.querySelector(".scroll"), screen = li.querySelector(".screen");
    const a = scroll.getBoundingClientRect(), closed = screen.offsetHeight;
    btn.setAttribute("aria-expanded", "true"); btn.ariaLabel = "Close the " + e.title + " invitation";
    screen.style.height = closed + "px";
    li.classList.add("open");
    const z = scroll.getBoundingClientRect(), full = Math.round(screen.clientWidth * 16 / 9), tall = z.height - closed + full;
    scrollTo({ top: scrollY + z.top - Math.max(10, (innerHeight - tall) / 2), behavior: "smooth" });
    const fly = move(scroll, [{ transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px, ${a.top + a.height / 2 - z.top - z.height / 2}px) scale(${a.width / z.width})` }, { transform: "none" }], 700);
    await fly.finished; fly.cancel();
    film.classList.remove("on"); still.remove();
    film.muted = true; film.src = ready.get(e.card.video) || e.card.video; film.defaultPlaybackRate = film.playbackRate = CARD_SPEED; // her animation is the only thing that draws the card
    screen.append(film);
    const fallback = () => { if (current?.li !== li) return; still.src = e.card.still; still.alt = e.title + " invitation"; screen.append(still); };
    film.onplaying = () => { still.remove(); film.classList.add("on"); };
    film.onerror = () => { if (film.getAttribute("src")) fallback(); };
    film.play().catch(err => { if (err.name === "NotAllowedError") fallback(); });
    shower(li);
    const grow = move(screen, [{ height: closed + "px" }, { height: full + "px" }], 1800, 0, "cubic-bezier(.4,0,.2,1)");
    await grow.finished;
    screen.style.height = full + "px"; grow.cancel();
    li.append(links(e));
  }

  async function roll({ e, li }) {
    const btn = li.querySelector(".invite"), scroll = li.querySelector(".scroll"), screen = li.querySelector(".screen");
    li.querySelector(".links")?.remove(); clearPetals(li); film.pause(); film.muted = true; film.onended = null; music(true);
    const top = li.getBoundingClientRect().top;
    const shrink = move(screen, [{ height: screen.offsetHeight + "px" }, { height: "110px" }], 800);
    await shrink.finished;
    const a = scroll.getBoundingClientRect();
    film.onplaying = film.onerror = null; film.removeAttribute("src"); film.load(); film.remove(); still.remove();
    li.classList.remove("open"); screen.style.height = ""; shrink.cancel();
    if (top < 0) scrollBy({ top: li.getBoundingClientRect().top - 90, behavior: "instant" });
    const z = scroll.getBoundingClientRect();
    const back = move(scroll, [{ transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px, ${(top < 0 ? 0 : a.top + a.height / 2 - z.top - z.height / 2)}px) scale(${a.width / z.width})` }, { transform: "none" }], 600);
    await back.finished; back.cancel();
    btn.setAttribute("aria-expanded", "false"); btn.ariaLabel = "Open the " + e.title + " invitation";
    current = null;
  }

  function links(e) {
    const d = e.date.replaceAll("-", "");
    const box = make("div", { className: "links" }, make("p", { className: "sr", textContent: e.title + ". " + e.text }));
    if (e.card.music) {
      const m = make("button", { type: "button", textContent: "Play music" });
      m.onclick = () => {
        film.muted = !film.muted; film.playbackRate = film.muted ? CARD_SPEED : 1; m.textContent = film.muted ? "Play music" : "Music off";
        music(film.muted); // the card's own song takes over from the background music
        if (!film.muted) { film.currentTime = 0; film.play().catch(() => {}); }
      };
      film.onended = () => { film.muted = true; m.textContent = "Play music"; music(true); };
      box.append(m);
    }
    for (const p of e.places) box.append(
      make("a", { textContent: p.label ? "Map: " + p.label : "Directions", target: "_blank", rel: "noopener", href: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.q) }),
      make("a", { textContent: p.label ? "Save: " + p.label : "Add to calendar", target: "_blank", rel: "noopener", href: "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: `${p.label || e.title}: ${W.couple(guest.side)}'s wedding`, dates: `${d}T${p.start}/${d}T${p.end}`, ctz: "Asia/Kolkata", location: p.q }) }));
    return box;
  }

  // rose petals shake loose from the top rod and settle on the lower one
  function clearPetals(li) { drops.forEach(clearTimeout); drops = []; li?.querySelector(".petals")?.remove(); }
  function shower(li) {
    clearPetals(li);
    const petals = make("div", { className: "petals", ariaHidden: "true" });
    li.append(petals);
    const R = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 40; i++) drops.push(setTimeout(() => {
      const box = petals.getBoundingClientRect(), [top, bottom] = [...li.querySelectorAll(".rod")].map(r => r.getBoundingClientRect());
      const scroll = li.querySelector(".scroll"), p = make("i"), size = R(13, 21), sway = R(8, 22), turn = R(-60, 60), phase = R(0, 6.3);
      const from = top.bottom - box.top - size * .7;
      // the lower rod is still travelling while the scroll opens, so aim for where it will stop
      const screen = li.querySelector(".screen"), end = top.bottom - box.top + screen.clientWidth * 16 / 9 + (scroll.offsetHeight - screen.offsetHeight - 2 * top.height) + R(-4, 12);
      p.style.cssText = `width:${size}px;height:${size * 1.1}px;left:${top.left - box.left + R(8, top.width - 30)}px;top:${from}px`;
      petals.append(p);
      p.animate(Array.from({ length: 13 }, (_, k) => {
        const t = k / 12, swing = (Math.sin(phase + t * 9) - Math.sin(phase)) * sway * (1 - t * .6);
        return { opacity: k ? 1 : 0, transform: `translate(${swing}px, ${(end - from) * t}px) rotate(${turn + swing * 2}deg) scaleY(${k === 12 ? .6 : .55 + .45 * Math.abs(Math.cos(phase + t * 7))})` };
      }), { duration: R(3000, 4600), easing: "cubic-bezier(.35,.05,.6,1)", fill: "both" });
    }, 500 + i * 90));
  }

  function reset() { film.muted = true; clearPetals(current?.li); film.pause(); film.removeAttribute("src"); film.remove(); still.remove(); current = null; busy = false; }
  addEventListener("keydown", ev => { if (ev.key === "Escape" && current) toggle(current.e, current.li); });

  // reply: saved straight to the couple's tracker
  const keep = () => { try { localStorage.setItem(key, JSON.stringify(state)); } catch {} };
  const count = by => {
    state.count = Math.min(Math.max((state.count | 0) + by, 1), 20);
    $("count").textContent = state.count; $("less").disabled = state.count <= 1; $("more").disabled = state.count >= 20; keep();
  };
  const showYes = () => $("extras").hidden = !$("attend-yes").checked;
  function reply() {
    if (!guest) return;
    const T = W.thanks;
    const curly = t => guest.side === "b" ? t.replaceAll("'", "’") : t;
    $("lead").textContent = curly(T.lead); $("thankText").textContent = curly(T.text); $("signOff").textContent = T.signOff;
    $("signers").textContent = guest.side === "b" ? "Gupta Family" : T.signers[guest.side];
    $("thankFrom").textContent = W.sides[guest.side].from;
    key = "rsvp:" + Invite.encode(guest);
    state = { name: "", attend: "yes", count: 1, note: "", id: "", sentAs: "" };
    try { state = { ...state, ...JSON.parse(localStorage.getItem(key)) }; } catch {}
    $("rsvpName").value = state.name; $("note").value = state.note; $("attend-" + state.attend).checked = true;
    $("said").textContent = ""; count(0); showYes();
  }
  $("less").onclick = () => count(-1); $("more").onclick = () => count(1);
  $("rsvpName").oninput = () => { state.name = $("rsvpName").value; keep(); };
  $("note").oninput = () => { state.note = $("note").value; keep(); };
  for (const v of ["yes", "no"]) $("attend-" + v).onchange = () => { state.attend = v; keep(); showYes(); };
  $("form").onsubmit = async ev => {
    ev.preventDefault();
    const name = state.name.trim();
    if (!name) { $("said").textContent = "Please enter your name."; return; }
    // the same person sending again updates their reply; a different name is a new one
    if (!state.id || state.sentAs !== name.toLowerCase()) state.id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join("");
    state.sentAs = name.toLowerCase(); keep();
    $("send").disabled = true; $("said").textContent = "Sending…";
    try {
      const res = await fetch("/api/rsvp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: state.id, side: guest.side, events: guest.events, name, attend: state.attend, count: state.count, note: state.note.trim() }) });
      if (!res.ok) throw new Error();
      $("said").textContent = state.attend === "yes" ? "Thank you! Your RSVP is in. We can't wait to see you." : "Thank you for letting us know.";
    } catch { $("said").textContent = "That didn't send. Please check your internet and tap Send RSVP again."; }
    $("send").disabled = false;
  };
  const build = () => { reset(); greet(); tick(); list(); reply(); };
  build();
  addEventListener("hashchange", build);
}
