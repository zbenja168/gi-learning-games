/* ============================================================
   GI Learning Games — core engine + games
   Pure vanilla JS. Works from file:// and GitHub Pages.
   Data is injected via window.GI_INDEX and window.GI_TOPICS.
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- tiny helpers ---------------- */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  function el(tag, cls, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function qs(name) {
    return new URLSearchParams(location.search).get(name);
  }

  /* ---------------- progress storage ---------------- */
  const Store = {
    key: "gi_progress_v1",
    read() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { return {}; } },
    write(o) { try { localStorage.setItem(this.key, JSON.stringify(o)); } catch (e) {} },
    setGame(topic, game, pct) {
      const o = this.read();
      o[topic] = o[topic] || {};
      o[topic][game] = Math.max(o[topic][game] || 0, Math.round(pct));
      this.write(o);
    },
    topicPct(topic, gameCount) {
      const o = this.read()[topic] || {};
      const vals = Object.values(o);
      if (!vals.length) return 0;
      const sum = vals.reduce((a, b) => a + b, 0);
      return Math.round(sum / gameCount);
    },
    gamePct(topic, game) {
      const o = this.read()[topic] || {};
      return o[game] || 0;
    }
  };

  /* ---------------- toast + confetti ---------------- */
  let toastTimer;
  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = el("div", "toast"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1900);
  }

  function confetti() {
    let cv = $("#confetti");
    if (!cv) { cv = el("canvas"); cv.id = "confetti"; document.body.appendChild(cv); }
    const ctx = cv.getContext("2d");
    const W = cv.width = innerWidth, H = cv.height = innerHeight;
    const colors = ["#f26722", "#ff7d3b", "#35c9df", "#2fbf71", "#f5b545", "#9b7bea", "#3aa0ff"];
    const N = 140;
    const parts = Array.from({ length: N }, () => ({
      x: Math.random() * W, y: -20 - Math.random() * H * 0.4,
      r: 4 + Math.random() * 7, c: colors[Math.floor(Math.random() * colors.length)],
      vy: 2 + Math.random() * 4, vx: -2 + Math.random() * 4,
      rot: Math.random() * 6, vr: -0.2 + Math.random() * 0.4
    }));
    let frame = 0;
    (function tick() {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.04;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6);
        ctx.restore();
      });
      frame++;
      if (frame < 160) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, W, H);
    })();
  }

  /* ---------------- pointer drag utility ----------------
     onDrop(dragEl, targetEl) — targetEl found via elementFromPoint match on selector
  --------------------------------------------------------- */
  function makeDraggable(handleEl, opts) {
    // opts: { dropSelector, onEnter, onLeave, onDrop, onClickThreshold }
    handleEl.style.touchAction = "none";
    let startX, startY, dragging = false, clone = null, curTarget = null;

    handleEl.addEventListener("pointerdown", down);

    function down(e) {
      if (e.button != null && e.button !== 0) return;
      startX = e.clientX; startY = e.clientY; dragging = false;
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    }
    function move(e) {
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (!dragging) {
        if (Math.hypot(dx, dy) < 6) return;
        dragging = true;
        const r = handleEl.getBoundingClientRect();
        clone = handleEl.cloneNode(true);
        clone.classList.add("lifted");
        Object.assign(clone.style, {
          position: "fixed", left: r.left + "px", top: r.top + "px",
          width: r.width + "px", margin: 0, zIndex: 9999, pointerEvents: "none"
        });
        clone._ox = e.clientX - r.left; clone._oy = e.clientY - r.top;
        document.body.appendChild(clone);
        handleEl.classList.add("dragging");
      }
      clone.style.left = (e.clientX - clone._ox) + "px";
      clone.style.top = (e.clientY - clone._oy) + "px";
      clone.style.visibility = "hidden";
      const under = document.elementFromPoint(e.clientX, e.clientY);
      clone.style.visibility = "visible";
      const target = under ? under.closest(opts.dropSelector) : null;
      if (target !== curTarget) {
        if (curTarget && opts.onLeave) opts.onLeave(curTarget);
        curTarget = target;
        if (curTarget && opts.onEnter) opts.onEnter(curTarget);
      }
    }
    function up(e) {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      handleEl.classList.remove("dragging");
      if (clone) { clone.remove(); clone = null; }
      if (curTarget && opts.onLeave) opts.onLeave(curTarget);
      if (dragging) {
        if (curTarget && opts.onDrop) opts.onDrop(handleEl, curTarget, e);
      } else if (opts.onClick) {
        opts.onClick(handleEl);
      }
      curTarget = null; dragging = false;
    }
  }

  /* ============================================================
     GAME 1 — DRAG & DROP (category sort)
     ============================================================ */
  function gameDragDrop(mount, data, done) {
    const cats = data.categories || [];
    mount.innerHTML = "";
    const head = el("div", "game-head");
    head.appendChild(el("h2", null, "🧲 Sort It Out"));
    head.appendChild(el("div", "desc", "Drag each item into the category where it belongs, then check your work."));
    const scorebox = el("div", "scorebox");
    const btnCheck = el("button", "btn btn-primary", "Check answers");
    const btnReset = el("button", "btn btn-ghost", "Reset");
    scorebox.append(btnReset, btnCheck);
    head.appendChild(scorebox);
    mount.appendChild(head);

    const wrap = el("div", "dd-wrap");
    const bank = el("div", "dd-bank");
    const bins = el("div", "dd-bins");
    wrap.append(bank, bins);
    mount.appendChild(wrap);

    // build tokens
    let items = [];
    cats.forEach((c, ci) => {
      (c.items || []).forEach(it => items.push({ text: it, cat: ci }));
    });
    items = shuffle(items);

    function makeToken(item) {
      const t = el("div", "token", esc(item.text));
      t.dataset.cat = item.cat;
      makeDraggable(t, {
        dropSelector: ".drop, .dd-bank",
        onEnter: tg => tg.closest(".dd-bin,.dd-bank").classList.add("over"),
        onLeave: tg => tg.closest(".dd-bin,.dd-bank").classList.remove("over"),
        onDrop: (node, tg) => {
          const dropZone = tg.matches(".dd-bank") ? tg : tg.querySelector ? tg : tg;
          (tg.matches(".dd-bank") ? bank : tg).appendChild(node);
          node.classList.remove("correct", "wrong");
        }
      });
      return t;
    }

    items.forEach(it => bank.appendChild(makeToken(it)));

    cats.forEach((c, ci) => {
      const bin = el("div", "dd-bin");
      bin.dataset.cat = ci;
      bin.appendChild(el("h4", null, esc(c.name)));
      const drop = el("div", "drop");
      bin.appendChild(drop);
      bins.appendChild(bin);
    });

    btnCheck.addEventListener("click", () => {
      let correct = 0, placed = 0;
      $$(".dd-bin", bins).forEach(bin => {
        $$(".token", bin).forEach(tok => {
          placed++;
          tok.classList.remove("correct", "wrong");
          if (tok.dataset.cat === bin.dataset.cat) { tok.classList.add("correct"); correct++; }
          else tok.classList.add("wrong");
        });
      });
      const inBank = $$(".token", bank).length;
      if (placed === 0) { toast("Drag some items into the bins first!"); return; }
      const pct = Math.round((correct / items.length) * 100);
      Store.setGame(data.tab, "dragdrop", pct);
      if (correct === items.length) {
        confetti(); toast("Perfect sort! 🎉");
        showComplete(mount, "🧲", "Sorted!", `You placed all ${items.length} items correctly.`, () => gameDragDrop(mount, data, done));
        done && done("dragdrop", pct);
      } else {
        toast(`${correct}/${items.length} correct — green are right, red need moving.`);
        if (inBank) toast(`${correct}/${items.length} correct • ${inBank} still in the bank`);
      }
    });
    btnReset.addEventListener("click", () => gameDragDrop(mount, data, done));
  }

  /* ============================================================
     GAME 2 — MATCHING (term ↔ definition)
     ============================================================ */
  function gameMatch(mount, data, done) {
    let terms = (data.keyTerms || []).slice();
    // cap to keep the board playable
    if (terms.length > 8) terms = shuffle(terms).slice(0, 8);
    mount.innerHTML = "";
    const head = el("div", "game-head");
    head.appendChild(el("h2", null, "🔗 Match the Pairs"));
    head.appendChild(el("div", "desc", "Click a term, then click its matching definition."));
    const scorebox = el("div", "scorebox");
    const pill = el("div", "score-pill", "Matched <b>0</b>/" + terms.length);
    const btnReset = el("button", "btn btn-ghost", "Shuffle");
    scorebox.append(pill, btnReset);
    head.appendChild(scorebox);
    mount.appendChild(head);

    const grid = el("div", "match-grid");
    const colT = el("div", "match-col"); colT.appendChild(el("h4", null, "Terms"));
    const colD = el("div", "match-col"); colD.appendChild(el("h4", null, "Definitions"));
    const listT = el("div", "match-list"); const listD = el("div", "match-list");
    colT.appendChild(listT); colD.appendChild(listD);
    grid.append(colT, colD);
    mount.appendChild(grid);

    const idT = shuffle(terms.map((_, i) => i));
    const idD = shuffle(terms.map((_, i) => i));
    idT.forEach(i => {
      const n = el("div", "match-item term", esc(terms[i].term));
      n.dataset.i = i; listT.appendChild(n);
    });
    idD.forEach(i => {
      const n = el("div", "match-item def", esc(terms[i].definition));
      n.dataset.i = i; listD.appendChild(n);
    });

    let selT = null, selD = null, matched = 0;
    function clearSel() {
      if (selT) selT.classList.remove("sel");
      if (selD) selD.classList.remove("sel");
      selT = selD = null;
    }
    function tryMatch() {
      if (!selT || !selD) return;
      const a = selT, b = selD;
      if (a.dataset.i === b.dataset.i) {
        a.classList.add("done"); b.classList.add("done");
        clearSel(); matched++;
        pill.innerHTML = "Matched <b>" + matched + "</b>/" + terms.length;
        if (matched === terms.length) {
          const pct = 100; Store.setGame(data.tab, "match", pct);
          confetti(); toast("All matched! 🎉");
          showComplete(mount, "🔗", "All matched!", `You linked all ${terms.length} pairs.`, () => gameMatch(mount, data, done));
          done && done("match", pct);
        }
      } else {
        a.classList.add("badmatch"); b.classList.add("badmatch");
        setTimeout(() => { a.classList.remove("badmatch", "sel"); b.classList.remove("badmatch", "sel"); selT = selD = null; }, 400);
      }
    }
    listT.addEventListener("click", e => {
      const it = e.target.closest(".match-item"); if (!it || it.classList.contains("done")) return;
      if (selT) selT.classList.remove("sel");
      selT = it; it.classList.add("sel"); tryMatch();
    });
    listD.addEventListener("click", e => {
      const it = e.target.closest(".match-item"); if (!it || it.classList.contains("done")) return;
      if (selD) selD.classList.remove("sel");
      selD = it; it.classList.add("sel"); tryMatch();
    });
    btnReset.addEventListener("click", () => gameMatch(mount, data, done));
  }

  /* ============================================================
     GAME 3 — QUIZ (MCQ)
     ============================================================ */
  function gameQuiz(mount, data, done) {
    const questions = (data.quizQuestions || []).slice();
    let idx = 0, score = 0, answered = false;
    mount.innerHTML = "";
    const head = el("div", "game-head");
    head.appendChild(el("h2", null, "📝 Practice Quiz"));
    head.appendChild(el("div", "desc", "Choose the best answer. Read the explanation after each one."));
    const pill = el("div", "score-pill", "Score <b>0</b>");
    const sb = el("div", "scorebox"); sb.appendChild(pill);
    head.appendChild(sb);
    mount.appendChild(head);

    const bar = el("div", "pbar", "<i></i>");
    mount.appendChild(bar);
    const body = el("div"); mount.appendChild(body);

    function render() {
      answered = false;
      const q = questions[idx];
      bar.firstChild.style.width = ((idx) / questions.length * 100) + "%";
      body.innerHTML = "";
      body.appendChild(el("div", "muted", `Question ${idx + 1} of ${questions.length}`));
      body.appendChild(el("div", "quiz-q", esc(q.q)));
      const opts = el("div", "quiz-opts");
      const order = q._order || (q._order = shuffle(q.options.map((_, i) => i)));
      order.forEach((oi, n) => {
        const o = el("div", "opt");
        o.appendChild(el("span", "key", String.fromCharCode(65 + n)));
        o.appendChild(el("span", null, esc(q.options[oi])));
        o.dataset.oi = oi;
        o.addEventListener("click", () => choose(o, oi, q, opts));
        opts.appendChild(o);
      });
      body.appendChild(opts);
    }
    function choose(node, oi, q, opts) {
      if (answered) return;
      answered = true;
      $$(".opt", opts).forEach(o => o.classList.add("locked"));
      const correct = oi === q.answer;
      if (correct) { node.classList.add("correct"); score++; pill.innerHTML = "Score <b>" + score + "</b>"; }
      else {
        node.classList.add("wrong");
        const right = $$(".opt", opts).find(o => +o.dataset.oi === q.answer);
        if (right) right.classList.add("correct");
      }
      const ex = el("div", "explain", "<b>" + (correct ? "Correct! " : "Not quite. ") + "</b>" + esc(q.explanation || ""));
      body.appendChild(ex);
      const foot = el("div", "quiz-foot");
      foot.appendChild(el("span", "muted", correct ? "Nice." : "Correct answer highlighted in green."));
      const nextBtn = el("button", "btn btn-primary", idx < questions.length - 1 ? "Next question →" : "See results");
      nextBtn.addEventListener("click", next);
      foot.appendChild(nextBtn);
      body.appendChild(foot);
    }
    function next() {
      idx++;
      if (idx < questions.length) render();
      else finish();
    }
    function finish() {
      const pct = Math.round(score / questions.length * 100);
      bar.firstChild.style.width = "100%";
      Store.setGame(data.tab, "quiz", pct);
      done && done("quiz", pct);
      if (pct >= 80) confetti();
      const medal = pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📚";
      const msg = pct >= 80 ? "Excellent command of this material!" : pct >= 60 ? "Solid — review the misses and try again." : "Keep studying — replay to lock it in.";
      showComplete(mount, medal, `${score}/${questions.length} correct (${pct}%)`, msg, () => gameQuiz(mount, data, done));
    }
    render();
  }

  /* ============================================================
     GAME 4a — SEQUENCE (order the steps)
     ============================================================ */
  function gameSequence(mount, data, done) {
    const seqs = (data.sequences || []).filter(s => s.steps && s.steps.length >= 3);
    let si = 0;
    mount.innerHTML = "";
    const head = el("div", "game-head");
    head.appendChild(el("h2", null, "🔀 Put It In Order"));
    head.appendChild(el("div", "desc", "Drag the steps into the correct sequence, then check."));
    const btnCheck = el("button", "btn btn-primary", "Check order");
    const btnReset = el("button", "btn btn-ghost", "Shuffle");
    const sb = el("div", "scorebox"); sb.append(btnReset, btnCheck);
    head.appendChild(sb);
    mount.appendChild(head);

    const info = el("div", "seq-intro");
    mount.appendChild(info);
    const list = el("div", "seq-list");
    mount.appendChild(list);

    function build() {
      const seq = seqs[si];
      info.innerHTML = `<b style="color:#fff">${esc(seq.name)}</b> — ${seqs.length > 1 ? `sequence ${si + 1} of ${seqs.length}` : "arrange from first to last"}`;
      list.innerHTML = "";
      let order = shuffle(seq.steps.map((_, i) => i));
      // avoid a shuffle that is already in the correct order
      let guard = 0;
      while (seq.steps.length > 1 && order.every((v, i) => v === i) && guard++ < 8)
        order = shuffle(seq.steps.map((_, i) => i));
      order.forEach((correctIdx, pos) => {
        const item = el("div", "seq-item");
        item.dataset.correct = correctIdx;
        item.appendChild(el("span", "pos", pos + 1));
        item.appendChild(el("span", "grip", "⋮⋮"));
        item.appendChild(el("span", null, esc(seq.steps[correctIdx])));
        enableReorder(item);
        list.appendChild(item);
      });
      renumber();
    }
    function renumber() {
      $$(".seq-item", list).forEach((it, i) => { it.querySelector(".pos").textContent = i + 1; it.classList.remove("correct", "wrong"); });
    }
    function enableReorder(item) {
      makeDraggable(item, {
        dropSelector: ".seq-item",
        onEnter: t => { if (t !== item) t.classList.add("seq-over"); },
        onLeave: t => t.classList.remove("seq-over"),
        onDrop: (node, target, e) => {
          target.classList.remove("seq-over");
          if (target === node) return;
          const r = target.getBoundingClientRect();
          const after = e.clientY > r.top + r.height / 2;
          target.parentNode.insertBefore(node, after ? target.nextSibling : target);
          renumber();
        }
      });
    }
    btnCheck.addEventListener("click", () => {
      const items = $$(".seq-item", list);
      let ok = 0;
      items.forEach((it, i) => {
        if (+it.dataset.correct === i) { it.classList.add("correct"); ok++; }
        else it.classList.add("wrong");
      });
      const pct = Math.round(ok / items.length * 100);
      if (ok === items.length) {
        Store.setGame(data.tab, "bonus", 100);
        confetti(); toast("Perfect order! 🎉");
        if (si < seqs.length - 1) {
          setTimeout(() => { si++; build(); }, 900);
        } else {
          done && done("bonus", 100);
          showComplete(mount, "🔀", "Sequenced!", "You ordered every step correctly.", () => { si = 0; gameSequence(mount, data, done); });
        }
      } else {
        toast(`${ok}/${items.length} in the right spot — keep rearranging.`);
        setTimeout(renumber, 900);
      }
    });
    btnReset.addEventListener("click", build);
    build();
  }

  /* ============================================================
     GAME 4b — TRUE / FALSE rapid fire
     ============================================================ */
  function gameTrueFalse(mount, data, done) {
    const items = shuffle((data.trueFalse || []).slice());
    let idx = 0, score = 0;
    mount.innerHTML = "";
    const head = el("div", "game-head");
    head.appendChild(el("h2", null, "⚖️ True or False?"));
    head.appendChild(el("div", "desc", "Decide fast — is each statement true or false?"));
    const pill = el("div", "score-pill", "Score <b>0</b>");
    const sb = el("div", "scorebox"); sb.appendChild(pill);
    head.appendChild(sb);
    mount.appendChild(head);
    const bar = el("div", "pbar", "<i></i>"); mount.appendChild(bar);

    const card = el("div", "tf-card");
    const statement = el("div", "tf-statement");
    const btns = el("div", "tf-btns");
    const bT = el("button", "btn btn-true", "✓ True");
    const bF = el("button", "btn btn-false", "✗ False");
    btns.append(bT, bF);
    const fb = el("div", "tf-feedback");
    card.append(statement, btns, fb);
    mount.appendChild(card);

    function render() {
      const it = items[idx];
      bar.firstChild.style.width = (idx / items.length * 100) + "%";
      statement.textContent = it.statement;
      fb.className = "tf-feedback"; fb.textContent = "";
      bT.disabled = bF.disabled = false;
    }
    function answer(val) {
      const it = items[idx];
      bT.disabled = bF.disabled = true;
      const correct = (val === it.isTrue);
      if (correct) { score++; pill.innerHTML = "Score <b>" + score + "</b>"; fb.className = "tf-feedback ok"; fb.textContent = "✓ Correct. " + (it.explanation || ""); }
      else { fb.className = "tf-feedback no"; fb.textContent = "✗ Actually " + (it.isTrue ? "TRUE" : "FALSE") + ". " + (it.explanation || ""); }
      setTimeout(nextQ, 1400);
    }
    function nextQ() {
      idx++;
      if (idx < items.length) render();
      else {
        const pct = Math.round(score / items.length * 100);
        bar.firstChild.style.width = "100%";
        Store.setGame(data.tab, "bonus", pct);
        done && done("bonus", pct);
        if (pct >= 80) confetti();
        showComplete(mount, pct >= 80 ? "🏆" : "⚖️", `${score}/${items.length} correct (${pct}%)`,
          pct >= 80 ? "Sharp instincts!" : "Replay to catch the tricky ones.", () => gameTrueFalse(mount, data, done));
      }
    }
    bT.addEventListener("click", () => answer(true));
    bF.addEventListener("click", () => answer(false));
    render();
  }

  /* ============================================================
     GAME 4c — FLASHCARDS
     ============================================================ */
  function gameFlashcards(mount, data, done) {
    const cards = shuffle((data.keyTerms || []).slice());
    let idx = 0, known = 0, reviewed = new Set();
    mount.innerHTML = "";
    const head = el("div", "game-head");
    head.appendChild(el("h2", null, "🃏 Flashcards"));
    head.appendChild(el("div", "desc", "Tap the card to flip. Mark whether you knew it."));
    const pill = el("div", "score-pill", "Card <b>1</b>/" + cards.length);
    const sb = el("div", "scorebox"); sb.appendChild(pill);
    head.appendChild(sb);
    mount.appendChild(head);

    const stage = el("div", "fc-stage");
    const fc = el("div", "flashcard");
    fc.innerHTML =
      '<div class="inner">' +
        '<div class="face front"><div class="term"></div><div class="hint">click to flip</div></div>' +
        '<div class="face back"><div class="def"></div></div>' +
      '</div>';
    const controls = el("div", "fc-controls");
    const bPrev = el("button", "btn btn-ghost", "← Prev");
    const rate = el("div", "fc-rate");
    const bNo = el("button", "btn btn-ghost", "Still learning");
    const bYes = el("button", "btn btn-primary", "I knew it ✓");
    rate.append(bNo, bYes);
    const bNext = el("button", "btn btn-ghost", "Next →");
    controls.append(bPrev, rate, bNext);
    stage.append(fc, controls);
    mount.appendChild(stage);

    function render() {
      fc.classList.remove("flipped");
      const c = cards[idx];
      fc.querySelector(".term").textContent = c.term;
      fc.querySelector(".def").textContent = c.definition;
      pill.innerHTML = "Card <b>" + (idx + 1) + "</b>/" + cards.length;
    }
    fc.addEventListener("click", () => fc.classList.toggle("flipped"));
    bPrev.addEventListener("click", () => { idx = (idx - 1 + cards.length) % cards.length; render(); });
    bNext.addEventListener("click", advance);
    function mark(good) { reviewed.add(idx); if (good) known++; advance(); }
    bYes.addEventListener("click", () => mark(true));
    bNo.addEventListener("click", () => mark(false));
    function advance() {
      reviewed.add(idx);
      if (reviewed.size >= cards.length) return finish();
      idx = (idx + 1) % cards.length; render();
    }
    function finish() {
      const pct = Math.round(known / cards.length * 100);
      Store.setGame(data.tab, "bonus", Math.max(pct, 60));
      done && done("bonus", Math.max(pct, 60));
      confetti();
      showComplete(mount, "🃏", "Deck complete!", `You marked ${known}/${cards.length} as known.`, () => gameFlashcards(mount, data, done));
    }
    render();
  }

  /* ============================================================
     GAME 5 — LABEL THE DIAGRAM (anatomy topics only)
     ============================================================ */
  function gameLabel(mount, data, done) {
    const diag = (window.GI_DIAGRAMS || {})[data.tab];
    if (!diag) { mount.innerHTML = "<p class='muted'>No diagram for this topic.</p>"; return; }
    const labels = diag.labels;
    mount.innerHTML = "";
    const head = el("div", "game-head");
    head.appendChild(el("h2", null, "🏷️ Label the Diagram"));
    head.appendChild(el("div", "desc", "Drag each label onto the matching numbered marker — or tap a label, then tap a marker."));
    const pill = el("div", "score-pill", "Placed <b>0</b>/" + labels.length);
    const btnReset = el("button", "btn btn-ghost", "Reset");
    const sb = el("div", "scorebox"); sb.append(pill, btnReset);
    head.appendChild(sb);
    mount.appendChild(head);

    const wrap = el("div", "label-wrap");
    const box = el("div", "diagram-box");
    // build svg
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", diag.viewBox);
    svg.innerHTML = diag.art;
    // pins + hotspots
    labels.forEach((l, i) => {
      const g = document.createElementNS(svgNS, "g");
      g.setAttribute("class", "pin"); g.dataset.i = i;
      const ring = document.createElementNS(svgNS, "circle");
      ring.setAttribute("cx", l.x); ring.setAttribute("cy", l.y); ring.setAttribute("r", 12);
      ring.setAttribute("class", "pin-ring");
      const num = document.createElementNS(svgNS, "text");
      num.setAttribute("x", l.x); num.setAttribute("y", l.y + 4);
      num.setAttribute("text-anchor", "middle"); num.setAttribute("class", "pin-num");
      num.textContent = i + 1;
      g.append(ring, num); svg.appendChild(g);
    });
    labels.forEach((l, i) => {
      const hit = document.createElementNS(svgNS, "circle");
      hit.setAttribute("cx", l.x); hit.setAttribute("cy", l.y); hit.setAttribute("r", 26);
      hit.setAttribute("fill", "transparent"); hit.setAttribute("class", "hit"); hit.dataset.i = i;
      svg.appendChild(hit);
    });
    box.appendChild(svg);
    wrap.appendChild(box);

    const lower = el("div", "label-lower");
    const bank = el("div", "lbl-bank"); bank.appendChild(el("h4", null, "Labels"));
    const key = el("div", "lbl-key"); key.appendChild(el("h4", null, "Key"));
    const ol = el("ol");
    labels.forEach((l, i) => {
      const li = el("li"); li.dataset.i = i;
      li.appendChild(el("span", "kn", i + 1));
      li.appendChild(el("span", "kt", "＿＿＿＿"));
      ol.appendChild(li);
    });
    key.appendChild(ol);
    lower.append(bank, key);
    wrap.appendChild(lower);
    mount.appendChild(wrap);

    let matched = 0, sel = null;
    function pinEl(i) { return svg.querySelector('.pin[data-i="' + i + '"]'); }
    function solve(chipEl, pinI) {
      const chipI = +chipEl.dataset.i;
      if (chipI === pinI) {
        const p = pinEl(pinI); p.classList.add("solved");
        const li = ol.querySelector('li[data-i="' + pinI + '"]');
        li.classList.add("solved"); li.querySelector(".kt").textContent = labels[pinI].text;
        chipEl.remove(); matched++;
        pill.innerHTML = "Placed <b>" + matched + "</b>/" + labels.length;
        sel = null;
        if (matched === labels.length) {
          Store.setGame(data.tab, "label", 100);
          confetti(); toast("Diagram complete! 🎉");
          done && done("label", 100);
          showComplete(mount, "🏷️", "Fully labeled!", `You correctly placed all ${labels.length} labels.`, () => gameLabel(mount, data, done));
        }
        return true;
      } else {
        const p = pinEl(pinI); p.classList.add("flash");
        setTimeout(() => p.classList.remove("flash"), 400);
        chipEl.classList.add("dragging");
        setTimeout(() => chipEl.classList.remove("dragging"), 300);
        return false;
      }
    }
    function makeChip(l, i) {
      const c = el("div", "lbl-chip", esc(l.text)); c.dataset.i = i;
      makeDraggable(c, {
        dropSelector: ".hit",
        onEnter: t => { const p = pinEl(+t.dataset.i); if (p) p.classList.add("hover"); },
        onLeave: t => { const p = pinEl(+t.dataset.i); if (p) p.classList.remove("hover"); },
        onDrop: (node, tg) => solve(node, +tg.dataset.i),
        onClick: node => {
          if (sel === node) { node.classList.remove("sel"); sel = null; }
          else { if (sel) sel.classList.remove("sel"); sel = node; node.classList.add("sel"); }
        }
      });
      return c;
    }
    shuffle(labels.map((l, i) => ({ l, i }))).forEach(o => bank.appendChild(makeChip(o.l, o.i)));

    // click-to-place: click a hotspot with a chip selected
    svg.querySelectorAll(".hit").forEach(hit => {
      hit.addEventListener("click", () => { if (sel) solve(sel, +hit.dataset.i); });
    });

    btnReset.addEventListener("click", () => gameLabel(mount, data, done));
  }

  /* ---------------- completion banner ---------------- */
  function showComplete(mount, medal, title, msg, again) {
    const c = el("div", "complete");
    c.innerHTML = `<div class="medal">${medal}</div><h3>${esc(title)}</h3><p>${esc(msg)}</p>`;
    const btn = el("button", "btn btn-primary again", "Play again");
    btn.addEventListener("click", () => again());
    c.appendChild(btn);
    mount.appendChild(c);
    c.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ============================================================
     PAGE: TOPIC / PLAYER
     ============================================================ */
  const BONUS = {
    sequence:  { label: "Sequence",   icon: "🔀", fn: gameSequence,  need: d => (d.sequences || []).filter(s => (s.steps||[]).length >= 3).length > 0 },
    truefalse: { label: "True/False", icon: "⚖️", fn: gameTrueFalse, need: d => (d.trueFalse || []).length >= 4 },
    flashcards:{ label: "Flashcards", icon: "🃏", fn: gameFlashcards, need: d => (d.keyTerms || []).length >= 4 }
  };

  function pickBonus(data) {
    const want = data.recommendedBonus;
    if (want && BONUS[want] && BONUS[want].need(data)) return want;
    for (const k of ["sequence", "truefalse", "flashcards"]) if (BONUS[k].need(data)) return k;
    return "flashcards";
  }

  function initTopic() {
    const id = qs("topic");
    const data = (window.GI_TOPICS || {})[id];
    if (!data) { $("#topicRoot").innerHTML = "<p class='muted'>Topic not found. <a href='index.html'>Back to library</a></p>"; return; }
    document.title = data.title + " — GI Games";

    $("#tTitle").textContent = data.title;
    $("#tSub").textContent = data.subtitle || "";
    if (data.readTimeMin) $("#tMeta").textContent = data.readTimeMin + " min source read";

    // learning objectives
    if (data.learningObjectives && data.learningObjectives.length) {
      const box = $("#loBox");
      box.classList.remove("hidden");
      const ol = $("#loList");
      data.learningObjectives.forEach(lo => ol.appendChild(el("li", null, esc(lo))));
    }

    const bonusKey = pickBonus(data);
    const bonus = BONUS[bonusKey];

    const hasDiagram = !!(window.GI_DIAGRAMS || {})[id];
    const defs = [
      { key: "dragdrop", label: "Drag & Drop", icon: "🧲", fn: gameDragDrop, ok: (data.categories || []).length >= 2 },
      { key: "match",    label: "Matching",    icon: "🔗", fn: gameMatch,    ok: (data.keyTerms || []).length >= 3 },
      { key: "bonus",    label: bonus.label,   icon: bonus.icon, fn: bonus.fn, ok: true },
      { key: "label",    label: "Label Diagram", icon: "🏷️", fn: gameLabel,  ok: hasDiagram },
      { key: "quiz",     label: "Quiz",        icon: "📝", fn: gameQuiz,     ok: (data.quizQuestions || []).length >= 1 }
    ].filter(g => g.ok);

    const tabsEl = $("#gametabs");
    const mount = $("#gameMount");
    let active = null;

    function activate(g) {
      active = g.key;
      $$(".gametab", tabsEl).forEach(t => t.classList.toggle("active", t.dataset.k === g.key));
      g.fn(mount, data, onGameDone);
    }
    function onGameDone(key, pct) {
      const tab = $$(".gametab", tabsEl).find(t => t.dataset.k === key);
      if (tab && pct >= 60 && !tab.querySelector(".done")) tab.appendChild(el("span", "done", "✓"));
    }

    defs.forEach(g => {
      const t = el("div", "gametab");
      t.dataset.k = g.key;
      t.innerHTML = `<span class="ic">${g.icon}</span> ${g.label}`;
      if (Store.gamePct(id, g.key) >= 60) t.appendChild(el("span", "done", "✓"));
      t.addEventListener("click", () => activate(g));
      tabsEl.appendChild(t);
    });

    if (defs.length) activate(defs[0]);
  }

  /* ============================================================
     PAGE: HUB / LIBRARY
     ============================================================ */
  function initHub() {
    const list = window.GI_INDEX || [];
    const grid = $("#grid");
    const note = $("#countNote");
    const search = $("#searchInput");

    const diagrams = window.GI_DIAGRAMS || {};
    function cardFor(t) {
      const a = el("a", "card");
      a.href = "topic.html?topic=" + encodeURIComponent(t.tab);
      const hasDiagram = !!diagrams[t.tab];
      const pct = Store.topicPct(t.tab, hasDiagram ? 5 : 4);
      a.innerHTML =
        `<span class="num">${t.n}</span>` +
        `<span class="kicker">Brick ${t.n}</span>` +
        `<h3>${esc(t.title)}</h3>` +
        `<p class="sub">${esc(t.subtitle || "")}</p>` +
        `<div class="meta">${t.readTimeMin ? "⏱ " + t.readTimeMin + " min" : ""}</div>` +
        `<div class="chips">` +
          `<span class="chip dd">🧲 Sort</span>` +
          `<span class="chip mt">🔗 Match</span>` +
          `<span class="chip bonus">${esc(t.bonusIcon || "🎯")} ${esc(t.bonusLabel || "Bonus")}</span>` +
          (hasDiagram ? `<span class="chip lbl">🏷️ Diagram</span>` : "") +
          `<span class="chip qz">📝 Quiz</span>` +
        `</div>` +
        `<span class="go">Study & play →</span>` +
        (pct > 0 ? `<span class="progress-tag">${pct}% done</span>` : "");
      return a;
    }

    function draw(items) {
      grid.innerHTML = "";
      items.forEach(t => grid.appendChild(cardFor(t)));
      note.textContent = items.length + " of " + list.length + " topics";
    }
    draw(list);

    if (search) {
      search.addEventListener("input", () => {
        const q = search.value.trim().toLowerCase();
        draw(list.filter(t =>
          (t.title + " " + (t.subtitle || "")).toLowerCase().includes(q)));
      });
    }
    // stats
    const nDiagrams = Object.keys(window.GI_DIAGRAMS || {}).length;
    const st = $("#statTopics"); if (st) st.textContent = list.length;
    const sg = $("#statGames"); if (sg) sg.textContent = list.length * 4 + nDiagrams;
  }

  /* ---------------- boot ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    if (document.body.dataset.page === "topic") initTopic();
    else if (document.body.dataset.page === "hub") initHub();
  });

  window.GI = { toast, confetti };
})();
