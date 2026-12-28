  // ----------------------------------------------- bring it from Windows --
  // Lootnest on Linux (core/fromwindows.go): the data folder Lootnest made on
  // Windows is only read. A copy, made for this PC, takes the place of
  // Lootnest's own at the next start; what was here is kept beside it.
  const WIN_SHOWN = 60;
  async function openWinBring() {
    const D = S.dialog = { kind: "winbring", found: [], dir: "", plan: null, loading: true, error: "", busy: false, missing: false };
    renderOverlay(); focusOverlay();
    try { D.found = (await api.winFind()).found || []; } catch (e) { D.error = errText(e); }
    if (S.dialog !== D) return;
    if (D.found.length) winPreview(D, D.found[0].dir); else { D.loading = false; renderOverlay(); }
  }
  function winPreview(D, dir) {
    D.dir = dir; D.loading = true; D.plan = null; D.error = ""; D.req = dir;
    renderOverlay();
    api.winPlan(dir).catch((e) => { D.loading = false; D.error = errText(e); if (S.dialog === D) renderOverlay(); });
  }
  function viewWinBring() {
    const D = S.dialog, P = D.plan;
    const btn = (attrs, label, cls = "ln-button--secondary") => `<button class="ln-button ${cls} ln-button--sm" ${attrs}>${label}</button>`;
    const others = D.found.filter((w) => w.dir !== D.dir);
    const when = (w) => new Date(w.changed).toLocaleDateString(undefined, { dateStyle: "medium" });
    const where = `<div class="gpage-sub lo-sec">${gpHead("Lootnest's folder from Windows")}
      <div class="lo-pick"><span class="${D.dir ? "selectable" : "gpage-hint"}">${esc(D.dir || "Not found on the drives mounted here")}</span>${btn('data-action="win-dir"', D.dir ? "Choose another" : "Choose the folder", D.dir ? "ln-button--ghost" : undefined)}</div>
      ${others.length ? `<ul class="lo-list">${others.map((w) => `<li class="lo-item"><div class="lo-main"><b class="selectable">${esc(w.dir)}</b>
        <span class="gpage-hint">${w.profiles} ${w.profiles === 1 ? "profile" : "profiles"}, changed ${esc(when(w))}</span></div>${btn(`data-action="win-pick" data-dir="${esc(w.dir)}"`, "Use this one", "ln-button--ghost")}</li>`).join("")}</ul>` : ""}
      ${D.dir ? "" : `<p class="gpage-hint">On Windows it's in AppData\\Local\\Lootnest. Mount the Windows drive in your file manager, or copy the folder here.</p>`}</div>`;
    let body = where;
    if (D.loading) body += lnInline("", "Reading Lootnest's folder");
    else if (P) {
      const games = P.games || [], missing = P.missing || [];
      const drives = Object.entries(P.drives || {}).sort();
      body += `<div class="gpage-sub lo-sec">${gpHead("What comes")}
        <p>${P.profiles} ${P.profiles === 1 ? "profile" : "profiles"} with their runs, saves, save points and time played${P.library ? `, and the history of ${P.library} Library ${P.library === 1 ? "game" : "games"} found here` : ""}.</p>
        ${games.length ? `<ul class="lo-list">${games.slice(0, WIN_SHOWN).map((g) => `<li class="lo-item"><span class="ln-lamp${g.found ? " ln-lamp--on" : " ln-lamp--warn"}" aria-hidden="true"></span>
          <div class="lo-main"><b>${esc(g.name)}</b><span class="gpage-hint">${g.found ? `Installed here${g.where ? ", " + esc(g.where) : ""}` : "Not installed here yet. Its profiles come along and are used once it is."}</span></div>
          ${g.saves ? `<span class="ln-tag">${g.saves} ${g.saves === 1 ? "profile" : "profiles"}</span>` : ""}</li>`).join("")}</ul>` : ""}
        ${missing.length ? `<p class="gpage-hint">${missing.length} ${missing.length === 1 ? "game isn't" : "games aren't"} on this PC yet. Install ${missing.length === 1 ? "it" : "them"} here later and Lootnest finds ${missing.length === 1 ? "it" : "them"} with ${missing.length === 1 ? "its" : "their"} profiles at the next scan.
          <button class="gpage-link" data-action="win-missing" aria-expanded="${D.missing}">${D.missing ? "Hide" : "Show"}</button></p>
          ${D.missing ? `<ul class="set-folders">${missing.slice(0, WIN_SHOWN).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}` : ""}</div>`;
      body += `<div class="gpage-sub lo-sec">${gpHead("Drives")}
        ${drives.length ? `<ul class="set-folders">${drives.map(([l, m]) => `<li><b>${esc(l)}:</b> <span class="selectable">${esc(m)}</span></li>`).join("")}</ul>` : `<p class="gpage-hint">None of Windows' drives were found here.</p>`}
        ${(P.noDrive || []).length ? `<p class="gpage-hint">Not on this PC: ${esc(P.noDrive.join(", "))}. Games and folders there are left out.</p>` : ""}</div>`;
      if ((P.secrets || []).length || (P.left || []).length) {
        body += `<div class="gpage-sub lo-sec">${gpHead("To set again here")}<ul class="set-folders">
          ${(P.secrets || []).map((x) => `<li>Your ${esc(x)}: Windows kept it encrypted for its own account.</li>`).join("")}
          ${(P.left || []).map((x) => `<li>${esc(x[0].toUpperCase() + x.slice(1))}.</li>`).join("")}</ul></div>`;
      }
      if (P.here) body += `<div class="gpage-sub lo-sec">${gpHead("Lootnest here")}<p class="gpage-hint">It has profiles or games of its own. They aren't mixed in: they're kept whole in a folder beside the new one.</p></div>`;
      if (P.blocked) body += lnInline("error", esc(P.blocked));
    }
    if (D.error) body += lnInline("error", esc(D.error));
    const can = P && !P.blocked && !D.loading && !D.busy;
    return drawer({ label: "Bring Lootnest from Windows", title: "Bring Lootnest from Windows", sub: "Windows' folder is only read. Lootnest starts again with the copy.", body,
      foot: `<span class="grow"></span><button class="ln-button ln-button--ghost ln-button--sm" data-action="dialog-cancel" ${D.busy ? "disabled" : ""}>Cancel</button>
        <button class="ln-button ln-button--primary ln-button--sm" data-action="win-go" ${can ? "" : "disabled"}>${D.busy ? "Copying" : "Bring it here"}</button>` });
  }
  function winEvent(ev) {
    const D = S.dialog && S.dialog.kind === "winbring" ? S.dialog : null;
    if (ev.type === "winPlan") {
      if (!D || ev.req !== D.req) return;
      D.loading = false; D.error = ev.error || ""; D.plan = ev.plan || null;
      renderOverlay();
      return;
    }
    if (ev.error) {
      if (D) { D.busy = false; D.error = ev.error; renderOverlay(); } else toast(ev.error, "error");
      return;
    }
    if (D) closeDialog(true);
    toast("Copied. Lootnest starts again with your profiles from Windows.");
  }
