"use strict";

/* =========================================================
   Mode CHRONO (contre-la-montre)
   À charger APRÈS js/online.js (aucune modification de script.js / game.js nécessaire).

   - un seul pilote, aucun bot, pneus identiques pour tous (adhérence fixe : pneus/DRS/pénalités désactivés)
   - tours illimités jusqu'à ce que tu termines la session (pause > « Terminer la session »)
   - départ lancé : la voiture démarre quelques mètres avant la ligne, déjà en vitesse
   - sortir de la piste (herbe, gravier, mur) = le tour en cours est invalidé
   - meilleur temps sauvegardé localement (par circuit + ambiance + niveau d'aide au virage)
   - aide au virage : le temps est marqué ; classement « Sans aide » mis en avant, classement « Avec aides » à part
   - en fin de session : saisie d'un prénom et envoi au classement (serveur : /api/leaderboard)
   ========================================================= */
(function () {
    const $ = (s) => document.querySelector(s);
    const btn = $("#chronoBtn");
    if (!btn) return;                                      // index.html sans le mode chrono

    const NAME_KEY = "divebomb.chronoName", AUTO_CH = "divebomb.autoChrono";
    const FLY_MAX = 1500 * PX_PER_M;                       // recherche du dernier virage : au plus 1,5 km avant la ligne

    const ch = { active: false, launching: false, armed: false, valid: true, laps: 0, validLaps: 0, best: null, pb: null, ended: false, assist: 0 };

    const ASSIST_SHORT = [L("No assist", "Sans aide"), L("Partial", "Partielle"), L("Full", "Complète")];
    const assistOf = (e) => (e && (e.assist === 1 || e.assist === 2) ? e.assist : 0);
    // Record perso : lu dans le classement du serveur (Upstash), pas dans le navigateur.
    // Meilleur temps du prénom enregistré pour ce niveau d'aide (null si absent du classement)
    const serverBest = (data, name, a) => {
        if (!data || !name) return null;
        const t = (a ? data.assisted : data.entries).filter((e) => e.name === name && assistOf(e) === a).map((e) => e.time);
        return t.length ? Math.min(...t) : null;
    };
    const cleanName = (s) => String(s || "").replace(/[^\wÀ-ÿ \-]/g, "").trim().slice(0, 12) || L("Anonymous", "Anonyme");
    const setTxt = (sel, txt) => { const e = $(sel); if (e && e.textContent !== txt) e.textContent = txt; };

    /* ---------------------------------------------------------
       Classement (serveur)
       --------------------------------------------------------- */
    const servedByHttp = /^https?:$/.test(location.protocol);
    function apiBase() {
        if (servedByHttp) return "";
        const srv = $("#netServer");                         // ouvert depuis un fichier : on utilise l'adresse du champ « Serveur »
        const v = ((srv && srv.value) || "").trim() || "localhost:3000";
        return "http://" + v.replace(/^[a-z]+:\/\//i, "");
    }
    async function fetchBoard(c, w) {
        const r = await fetch(apiBase() + "/api/leaderboard?circuit=" + encodeURIComponent(c) + "&weather=" + encodeURIComponent(w));
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json();
        return { entries: j.entries || [], assisted: j.assisted || [] };
    }
    async function postScore(c, w, name, time, assist) {
        const r = await fetch(apiBase() + "/api/leaderboard", {
            method: "POST",
            headers: { "Content-Type": "text/plain" },         // (évite la requête de pré-vérification CORS)
            body: JSON.stringify({ circuit: c, weather: w, name, time, assist })
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(serverMsgL(j.error) || "HTTP " + r.status);
        return j;
    }

    function lbTable(entries, me, withAssist) {
        const t = document.createElement("table");
        t.className = "lbTable" + (withAssist ? " assisted" : "");
        const head = t.createTHead().insertRow();
        for (const h of withAssist ? ["Pos.", L("Name", "Prénom"), L("Assist", "Aide"), L("Time", "Temps"), L("Gap", "Écart")] : ["Pos.", L("Name", "Prénom"), L("Time", "Temps"), L("Gap", "Écart")]) {
            const th = document.createElement("th");
            th.textContent = h;
            head.appendChild(th);
        }
        const body = t.createTBody();
        entries.forEach((e, i) => {
            const tr = body.insertRow();
            if (me && e.name === me) tr.className = "me";
            const cells = [i + 1, e.name, fmt(e.time), i === 0 ? "" : "+" + ((e.time - entries[0].time) / 1000).toFixed(3)];
            if (withAssist) cells.splice(2, 0, ASSIST_SHORT[assistOf(e)]);
            cells.forEach((v) => { tr.insertCell().textContent = v; });
        });
        return t;
    }
    const textP = (txt) => { const p = document.createElement("p"); p.className = "help"; p.textContent = txt; return p; };

    // Deux classements : « Sans aide » (le vrai classement, mis en avant) puis « Avec aides » (à part, plus discret)
    function boards(data, me, max) {
        const out = document.createElement("div");
        const h1 = document.createElement("h3");
        h1.className = "lbHead pure";
        h1.textContent = L("No assist", "Sans aide");
        out.append(h1, data.entries.length ? lbTable(data.entries.slice(0, max), me, false) : textP(L("Nobody on the no-assist leaderboard yet.", "Personne n'est encore au classement sans aide.")));
        const h2 = document.createElement("h4");
        h2.className = "lbHead aided";
        h2.textContent = L("With steering assist", "Avec aides au virage");
        out.append(h2, data.assisted.length ? lbTable(data.assisted.slice(0, max), me, true) : textP(L("No times with assist.", "Aucun temps avec aides.")));
        return out;
    }

    /* ---------------------------------------------------------
       Menu : classement du circuit / de l'ambiance choisis
       --------------------------------------------------------- */
    const boardBox = $("#chronoBoard");
    let boardSeq = 0;
    async function refreshMenuBoard() {
        if (!boardBox) return;
        const c = circuitSelect.value, w = weatherSelect.value, seq = ++boardSeq;
        const a = readAssist(), me = storeGet(NAME_KEY, "");
        const name = CIRCUITS[c] ? CIRCUITS[c].name : c;
        const head = (mine) => textP(name + " · " + WEATHER_LABEL[w] + " · " + ASSIST_LABELS[a] +
            (mine ? L(" · your best time: ", " · ton meilleur temps : ") + fmt(mine) : L(" · no time yet", " · pas encore de temps")));
        boardBox.replaceChildren(textP(name + " · " + WEATHER_LABEL[w] + " · " + ASSIST_LABELS[a]),
            textP(L("Loading the leaderboard… (the server may take up to a minute to wake up)", "Chargement du classement… (le serveur peut mettre jusqu'à une minute à se réveiller)")));
        try {
            const data = await fetchBoard(c, w);
            if (seq !== boardSeq) return;
            boardBox.replaceChildren(head(serverBest(data, me, a)), boards(data, me, 10));
        } catch (e) {
            if (seq === boardSeq) boardBox.lastChild.replaceWith(textP(L("Leaderboard unavailable (start the game with “npm start”).", "Classement indisponible (lance le jeu avec « npm start »).")));
        }
    }
    const box = $("#chronoBox");
    if (box) {
        box.addEventListener("toggle", () => { if (box.open) refreshMenuBoard(); });
        for (const s of [circuitSelect, weatherSelect, assistSelect]) if (s) s.addEventListener("change", () => { if (box.open) refreshMenuBoard(); });
    }

    /* ---------------------------------------------------------
       Panneau chrono (à droite, en jeu)
       --------------------------------------------------------- */
    const bar = document.createElement("div");
    bar.id = "chronoBar";
    bar.className = "hud hudRight";
    bar.hidden = true;
    bar.innerHTML = `
    <div class="hudHead"><h2>${L("TIME TRIAL", "CHRONO")}</h2><span class="pos" id="chStatus">${L("OUT LAP", "LANCEMENT")}</span></div>
    <div class="row">${L("Valid laps", "Tours valides")} <b id="chLaps">0 / 0</b></div>
    <div class="row">${L("Session best", "Meilleur session")} <b id="chBest">---</b></div>
    <div class="row">${L("Personal best", "Record perso")} <b id="chPb">---</b></div>
    <div class="row">${L("Steering assist", "Aide au virage")} <b id="chAssist">---</b></div>
    <p class="tip">${L("Off track = lap invalidated.<br />R / △: restart the flying lap<br />Esc: pause / end the session", "Sortie de piste = tour invalidé.<br />R / △ : recommencer le tour lancé<br />Échap : pause / terminer la session")}</p>`;
    const gameEl = document.querySelector("#game");
    if (!gameEl) return;                 // pas de conteneur de jeu dans index.html
    gameEl.appendChild(bar);

    function updateBar() {
        setTxt("#chStatus", !ch.armed ? L("OUT LAP", "LANCEMENT") : ch.valid ? L("VALID", "VALIDE") : L("INVALID", "INVALIDE"));
        const cls = "pos" + (!ch.armed ? "" : ch.valid ? " ok" : " bad");
        const st = $("#chStatus");
        if (st && st.className !== cls) st.className = cls;
        setTxt("#chLaps", ch.validLaps + " / " + ch.laps);
        setTxt("#chBest", fmt(ch.best));
        setTxt("#chPb", fmt(ch.pb));
        setTxt("#chAssist", ASSIST_SHORT[ch.assist]);
        const ae = $("#chAssist");
        if (ae && ae.className !== (ch.assist ? "aided" : "pure")) ae.className = ch.assist ? "aided" : "pure";
    }

    /* ---------------------------------------------------------
       Branchement sur le jeu (on enveloppe les fonctions existantes)
       --------------------------------------------------------- */
    const o = { startGame, readOptions, saveSettings, createField, countdown, handleSectors, trackLimits, renderHud };
    if (typeof readLaps === "function") o.readLaps = readLaps;

    startGame = function (count) {
        if (!ch.launching) ch.active = false;                // un autre mode est lancé
        ch.launching = false;
        bar.hidden = !ch.active;
        const end = $("#chronoEndBtn");
        if (end) end.hidden = !ch.active;
        if (ch.active) { const r = $("#restartBtn"); if (r) r.hidden = true; }
        return o.startGame(count);
    };
    // Réglages forcés : adhérence identique pour tous (pas d'usure / de gomme), pas de DRS, de pénalités ni de collisions
    readOptions = function () {
        o.readOptions();
        if (ch.active) Object.assign(OPT, { tyres: false, drs: false, penalties: false, collisions: false, ghost: false, board: false });
    };
    if (o.readLaps) readLaps = function () { return ch.active ? 9999 : o.readLaps(); };   // tours illimités
    saveSettings = function () { if (!ch.active) o.saveSettings(); };                   // les réglages forcés ne remplacent pas les tiens

    createField = function (n, b, d) {
        if (!ch.active) return o.createField(n, b, d);
        o.createField(1, 0, "normal");                       // un seul pilote, aucun bot
        placeFlying(cars[0]);
    };

    // Départ lancé : on se place avant la ligne, dans une portion droite, déjà en vitesse
    // On remonte la piste depuis la ligne jusqu'au point le plus lent du dernier virage (sommet), d'après le profil
    // de vitesse des bots : on y apparaît à la vitesse de ce virage, et on arrive sur la ligne à la vitesse réelle
    // du circuit (lente à Monaco, très rapide sur une longue ligne droite).
    function placeFlying(p) {
        const N = track.N, prof = speedProfile;
        let dist;
        let v;
        if (prof) {
            const maxN = Math.min(Math.floor(N / 3), Math.round(FLY_MAX / DS));
            let best = 1;
            for (let n = 2; n <= maxN; n++) {
                const s = prof[(N - n) % N];
                if (s < prof[(N - best) % N]) best = n;
                else if (s > prof[(N - best) % N] + 0.6) break;   // on est repassé dans le freinage du virage précédent
            }
            dist = Math.max(60, best * DS);
            v = prof[(N - best) % N] * 0.95;
        } else {                                            // (secours) ancienne méthode : portion droite avant la ligne
            let n = 1;
            while (n < 450 / DS && Math.abs(track.k[(N - n) % N]) < 0.0006) n++;
            dist = Math.max(60, Math.min(450, n * DS - 40));
            v = Math.min(3, 1 + dist / 150);
        }
        const spot = gridSpot(-dist, 0);
        p.x = p.px = spot.x; p.y = p.py = spot.y;
        p.angle = p.pa = spot.angle; p.ti = spot.i;
        p.vx = Math.cos(spot.angle) * v; p.vy = Math.sin(spot.angle) * v; p.velocity = v;
        p.comp = p.nextComp = 1; p.tyreGrip = 1; p.rpm = 0.6;
    }

    // Recommencer le tour lancé : retour au point de départ lancé, le tour en cours est abandonné (non compté)
    function restartLap() {
        if (!ch.active || ch.ended || !started || paused || raceOver || !player1) return;
        const p = player1;
        Object.assign(p, { steer: 0, yawRate: 0, skid: 0, lastSkid: null, zone: 0, shake: 0, gear: 1, thr: 0, brk: 0,
            sector: 0, sectorTimes: [0, 0, 0], lapStart: gameTime, wasOff: false });
        placeFlying(p);
        ch.armed = false; ch.valid = true;
        for (let i = 1; i <= 3; i++) { const e = $("#p1_s" + i); if (e) { e.textContent = "S" + i + " --"; e.className = ""; } }
        if (typeof stopRumble === "function") stopRumble();
        toast(L("Lap restarted: cross the line to start the timer", "Tour recommencé : franchis la ligne pour lancer le chrono"), "info", 2000);
    }
    window.addEventListener("keydown", (e) => {
        const typing = e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
        if (!e.repeat && e.code === "KeyR" && !typing) restartLap();
    });
    let triPrev = false;                                    // manette : Triangle (bouton 3, mapping standard)
    (function padRestartLoop() {
        const pads = typeof getPads === "function" ? getPads() : [];
        const down = !!(pads[0] && pads[0].buttons[3] && pads[0].buttons[3].pressed);
        if (down && !triPrev) restartLap();
        triPrev = down;
        requestAnimationFrame(padRestartLoop);
    })();

    countdown = async function () {
        if (!ch.active) return o.countdown();
        render(1);
        toast(L("Flying start: cross the line to start the timer", "Départ lancé : franchis la ligne pour lancer le chrono"), "good", 3000);
        await sleep(1500);
    };

    // Instant précis (ms) où la voiture franchit la porte pendant ce pas de simulation, ou -1
    function gateT(p, g) {
        const dx = p.x - p.px, dy = p.y - p.py;
        if (dx * g.tx + dy * g.ty <= 0) return -1;
        const s1 = (p.px - g.x) * g.tx + (p.py - g.y) * g.ty;
        const s2 = (p.x - g.x) * g.tx + (p.y - g.y) * g.ty;
        if (!(s1 < 0 && s2 >= 0)) return -1;
        const f = s1 / (s1 - s2);
        const cx = p.px + dx * f, cy = p.py + dy * f;
        if (Math.abs((cx - g.x) * g.nx + (cy - g.y) * g.ny) >= g.hw) return -1;
        return gameTime - (1 - f) * STEP * 1000;
    }

    function startLap(p, t) {
        p.sector = 0; p.sectorTimes = [0, 0, 0]; p.lapStart = t; ch.valid = true;
        for (let i = 1; i <= 3; i++) { const e = $("#p1_s" + i); if (e) { e.textContent = "S" + i + " --"; e.className = ""; } }
    }
    function sectorDone(p, idx, time) {
        if (ch.valid) return setSector("p1", idx, time, p);
        const e = $("#p1_s" + (idx + 1));
        if (e) { e.textContent = "S" + (idx + 1) + " ×"; e.className = ""; }
    }

    function finishLap(p, tEnd) {
        const lapTime = Math.round(tEnd - p.lapStart);
        p.sectorTimes[2] = tEnd - p.lapStart - p.sectorTimes[0] - p.sectorTimes[1];
        sectorDone(p, 2, p.sectorTimes[2]);
        p.lap++; ch.laps++;
        if (ch.valid) {
            ch.validLaps++;
            p.lastLap = lapTime;
            const prev = p.bestLap;
            const isBest = prev === null || lapTime < prev;
            if (isBest) { p.bestLap = lapTime; ch.best = lapTime; }
            const d = prev === null ? "" : `  (${lapTime >= prev ? "+" : "−"}${(Math.abs(lapTime - prev) / 1000).toFixed(2)})`;
            toast(`${L("Lap", "Tour")} ${p.lap}${L(":", " :")} ${fmt(lapTime)}${d}${isBest ? L(" · best lap", " · meilleur tour") : ""}`, isBest ? "purple" : "info", 3200);
            Sound.radio(isBest);
            if (ch.pb === null || lapTime < ch.pb) {             // record perso (enregistré au classement en fin de session)
                const had = ch.pb !== null;
                ch.pb = lapTime;
                if (had) setTimeout(() => toast(L("New personal best!", "Nouveau record personnel !"), "purple", 3000), 1000);
            }
        } else {
            toast(L(`Lap ${p.lap} invalidated (off track)`, `Tour ${p.lap} invalidé (sortie de piste)`), "warn", 3000);
        }
        startLap(p, tEnd);
    }

    handleSectors = function (p, prefix) {
        if (!ch.active) return o.handleSectors(p, prefix);
        const g = track.gates;
        if (!ch.armed) {                                     // tour de lancement : le chrono démarre à la ligne
            const t = gateT(p, g[2]);
            if (t >= 0) { ch.armed = true; startLap(p, t); toast(L("Timer started!", "Chrono lancé !"), "good", 1500); }
            return;
        }
        let t;
        if (p.sector === 0 && (t = gateT(p, g[0])) >= 0) {
            p.sector = 1; p.sectorTimes[0] = t - p.lapStart;
            sectorDone(p, 0, p.sectorTimes[0]);
        }
        if (p.sector === 1 && (t = gateT(p, g[1])) >= 0) {
            p.sector = 2; p.sectorTimes[1] = t - p.lapStart - p.sectorTimes[0];
            sectorDone(p, 1, p.sectorTimes[1]);
        }
        if (p.sector === 2 && (t = gateT(p, g[2])) >= 0) finishLap(p, t);
    };

    // Sortie de piste (gravier, herbe, mur) : le tour en cours est invalidé
    trackLimits = function (p) {
        if (!ch.active) return o.trackLimits(p);
        if (ch.armed && ch.valid && p.zone >= 2) {
            ch.valid = false;
            toast(L("Lap invalidated: off track", "Tour invalidé : sortie de piste"), "warn", 2600);
        }
    };

    renderHud = function () {
        o.renderHud();
        if (!ch.active || !player1) return;
        const p = player1;
        setTxt("#p1_pos", L("TT", "CH"));
        setTxt("#p1_lap", ch.armed ? L("Lap ", "Tour ") + (p.lap + 1) : L("Out lap", "Tour de lancement"));
        const cur = $("#p1_cur");
        if (cur) {
            cur.textContent = ch.armed ? fmt(gameTime - p.lapStart) : "-:--.---";
            cur.style.color = ch.armed && !ch.valid ? "#ff6b6b" : "";
        }
        updateBar();
    };

    /* ---------------------------------------------------------
       Fin de session : prénom + classement
       --------------------------------------------------------- */
    function endSession() {
        if (ch.ended) return;
        ch.ended = true;
        raceOver = true;                                     // neutralise pause / blur
        cancelAnimationFrame(loopID);
        if (Sound.ac) Sound.master.gain.setTargetAtTime(0, Sound.ac.currentTime, 0.05);
        const gameEl2 = document.querySelector("#game");
        if (gameEl2) gameEl2.hidden = true;
        pauseOverlay.hidden = true;
        showSummary();
    }

    function showBoard(data, me, note) {
        const host = $("#chTable");
        host.replaceChildren();
        if (note) { host.textContent = note; return; }
        host.appendChild(boards(data, me, 20));
    }

    function showSummary() {
        const c = circuit.id, w = weather;
        results.innerHTML = `
      <h1>${L("Time trial session", "Session chrono")}</h1>
      <h2 id="chTitle"></h2>
      <p class="help" id="chStats"></p>
      <div class="chSubmit" id="chSubmit">
        <input id="chName" type="text" maxlength="12" autocomplete="off" placeholder="${L("Your name", "Ton prénom")}" />
        <button class="btn" id="chSend">${L("Submit to leaderboard", "Enregistrer au classement")}</button>
      </div>
      <p class="help" id="chMsg"></p>
      <div class="tableWrap" id="chTable"></div>
      <button class="btn" id="chAgain">${L("Another time trial", "Rejouer en chrono")}</button>
      <button class="btn ghostBtn" id="chMenu">Menu</button>`;
        results.hidden = false;
        $("#chTitle").textContent = ch.best === null ? L("No valid lap", "Aucun tour valide") : L("Best lap: ", "Meilleur tour : ") + fmt(ch.best) + (ch.assist ? " (" + ASSIST_LABELS[ch.assist].toLowerCase() + ")" : "");
        $("#chStats").textContent = `${circuit.name} · ${WEATHER_LABEL[w]} · ${ASSIST_LABELS[ch.assist]} · ${L(`${ch.validLaps} valid lap(s) out of ${ch.laps}`, `${ch.validLaps} tour(s) valide(s) sur ${ch.laps}`)}`;
        if (ch.assist && ch.best !== null) $("#chSend").textContent = L("Submit (assisted leaderboard)", "Enregistrer (classement avec aides)");

        const input = $("#chName"), send = $("#chSend"), msg = $("#chMsg");
        if (ch.best === null) $("#chSubmit").hidden = true;
        input.value = storeGet(NAME_KEY, "");
        for (const type of ["keydown", "keyup"]) input.addEventListener(type, (e) => e.stopPropagation());   // pas de raccourcis du jeu en tapant
        input.addEventListener("keydown", (e) => { if (e.key === "Enter") send.click(); });

        send.addEventListener("click", async () => {
            const name = cleanName(input.value);
            input.value = name;
            storeSet(NAME_KEY, name);
            send.disabled = true;
            msg.style.color = "";
            msg.textContent = L("Sending…", "Envoi…");
            try {
                const r = await postScore(c, w, name, ch.best, ch.assist);
                const which = ch.assist ? L("assisted leaderboard", "classement avec aides") : L("no-assist leaderboard", "classement sans aide");
                msg.textContent = !r.rank ? L(`Not fast enough to make the top 50 (${which}).`, `Pas assez rapide pour entrer dans le top 50 (${which}).`)
                    : r.improved ? L(`Saved! You're #${r.rank} on the ${which}.`, `Enregistré ! Tu es n°${r.rank} au ${which}.`)
                        : L(`You already have a better time with this name (#${r.rank} on the ${which}).`, `Tu as déjà un meilleur temps avec ce prénom (n°${r.rank} au ${which}).`);
                input.disabled = true;
                showBoard({ entries: r.entries || [], assisted: r.assisted || [] }, name);
            } catch (e) {
                msg.style.color = "#ff6b6b";
                msg.textContent = L("Couldn't send: ", "Envoi impossible : ") + e.message;
                send.disabled = false;
            }
        });

        $("#chAgain").addEventListener("click", () => {
            try { sessionStorage.setItem(AUTO_CH, "1"); } catch (e) { /* ignore */ }
            location.reload();
        });
        $("#chMenu").addEventListener("click", () => location.reload());

        fetchBoard(c, w).then((d) => showBoard(d, null))
            .catch(() => showBoard(null, null, L("Leaderboard unavailable (start the game with “npm start”).", "Classement indisponible (lance le jeu avec « npm start »).")));
        if (ch.best !== null) input.focus(); else $("#chAgain").focus();
    }

    /* ---------------------------------------------------------
       Lancement
       --------------------------------------------------------- */
    function launchChrono() {
        Object.assign(ch, { active: true, launching: true, armed: false, valid: true, laps: 0, validLaps: 0, best: null, ended: false, assist: readAssist() });
        ch.pb = null;
        const c = circuitSelect.value, w = weatherSelect.value, a = ch.assist, me = storeGet(NAME_KEY, "");
        fetchBoard(c, w).then((data) => {                      // record perso depuis le classement du serveur
            const pb = serverBest(data, me, a);
            if (ch.active && pb !== null && (ch.pb === null || pb < ch.pb)) ch.pb = pb;
        }).catch(() => { /* serveur indisponible : pas de record perso affiché */ });
        startGame(1);
    }

    btn.addEventListener("click", launchChrono);
    const endBtn = $("#chronoEndBtn");
    if (endBtn) endBtn.addEventListener("click", endSession);

    try {
        if (sessionStorage.getItem(AUTO_CH)) { sessionStorage.removeItem(AUTO_CH); launchChrono(); }
    } catch (e) { /* ignore */ }
})();