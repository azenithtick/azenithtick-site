(function () {
  const curtain = document.getElementById("introCurtain");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealPage() {
    if (curtain) curtain.classList.add("is-done");
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-ready");
  }

  if (prefersReduced) {
    revealPage();
  } else {
    window.addEventListener("load", function () {
      window.setTimeout(revealPage, 880);
    });
    // Safety fallback if load fires late
    window.setTimeout(revealPage, 1400);
  }

  // Scroll-reveal observer
  const revealNodes = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealNodes.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealNodes.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Synthetic depth animation for illustration only
  const asksEl = document.getElementById("lobAsks");
  const bidsEl = document.getElementById("lobBids");
  const spreadEl = document.getElementById("lobSpreadVal");
  const seqEl = document.getElementById("lobSeqVal");

  if (asksEl && bidsEl) {
    let seed = 42;
    let seq = 4980;
    let mid = 100000;

    function nextRand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    const asks = [
      { offset: 4, qty: 185 },
      { offset: 3, qty: 140 },
      { offset: 2, qty: 95 },
      { offset: 1, qty: 60 },
    ];
    const bids = [
      { offset: 0, qty: 75 },
      { offset: -1, qty: 130 },
      { offset: -2, qty: 165 },
      { offset: -3, qty: 210 },
    ];

    function buildRows(container, levels, isAsk) {
      container.innerHTML = "";
      levels.forEach(function (lvl) {
        const row = document.createElement("div");
        row.className = "lob-row" + (isAsk ? " is-ask" : "");
        row.innerHTML =
          '<span class="lob-price"></span>' +
          '<div class="lob-bar-track"><div class="lob-bar-fill"></div></div>' +
          '<span class="lob-qty"></span>';
        container.appendChild(row);
      });
    }

    function renderBook() {
      const maxQty = Math.max(
        240,
        ...asks.map(function (l) { return l.qty; }),
        ...bids.map(function (l) { return l.qty; })
      );

      Array.from(asksEl.children).forEach(function (row, i) {
        const lvl = asks[i];
        row.querySelector(".lob-price").textContent = String(mid + lvl.offset);
        row.querySelector(".lob-qty").textContent = String(lvl.qty);
        row.querySelector(".lob-bar-fill").style.width =
          Math.max(8, Math.round((lvl.qty / maxQty) * 100)) + "%";
      });

      Array.from(bidsEl.children).forEach(function (row, i) {
        const lvl = bids[i];
        row.querySelector(".lob-price").textContent = String(mid + lvl.offset);
        row.querySelector(".lob-qty").textContent = String(lvl.qty);
        row.querySelector(".lob-bar-fill").style.width =
          Math.max(8, Math.round((lvl.qty / maxQty) * 100)) + "%";
      });

      if (spreadEl) {
        const sp = asks[asks.length - 1].offset - bids[0].offset;
        spreadEl.textContent = sp + (sp === 1 ? " TICK" : " TICKS");
      }
      if (seqEl) {
        seqEl.textContent = "SEQ " + String(seq).padStart(6, "0");
      }
    }

    buildRows(asksEl, asks, true);
    buildRows(bidsEl, bids, false);
    renderBook();

    const pauseButton = document.getElementById('pauseDepth');
    const widget = document.querySelector('.lob-widget');
    let paused = prefersReduced;
    function setPause(value) {
      paused = value;
      pauseButton.textContent = paused ? 'PLAY' : 'PAUSE';
      widget.classList.toggle('paused', paused);
    }
    setPause(paused);
    pauseButton.addEventListener('click', () => setPause(!paused));
    function updateDepth() {
        if (paused || document.hidden || widget.getBoundingClientRect().bottom < 0) return;
        seq += 1;
        const target = nextRand() < 0.5 ? asks : bids;
        const idx = Math.floor(nextRand() * target.length);
        const delta = Math.round((nextRand() - 0.48) * 50);
        target[idx].qty = Math.max(15, Math.min(260, target[idx].qty + delta));
        if (seq % 11 === 0) {
          mid += nextRand() < 0.5 ? 1 : -1;
        }
        renderBook();
    }
    window.setInterval(updateDepth, 650);
  }

  const navButton = document.querySelector('#menuToggle');
  const nav = document.querySelector('#primary');
  function toggleNav(open) {
    navButton.setAttribute('aria-expanded', String(open));
    navButton.textContent = open ? 'CLOSE' : 'MENU';
    nav.classList.toggle('is-open', open);
  }
  navButton.addEventListener('click', () => toggleNav(!nav.classList.contains('is-open')));
  document.addEventListener('click', (event) => {
    if (event.target !== navButton && nav.classList.contains('is-open')) toggleNav(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      toggleNav(false);
      navButton.focus();
    }
  });

  // Two recorded continuations of the public priority-only regression fixture.
  const frames = {"cancel":[{"seq":11,"queues":[[[1,1]],[[1,1]]],"makers":[[],[]]},{"seq":14,"queues":[[[1,1],[2,1]],[[1,1],[2,1]]],"makers":[[],[]]},{"seq":23,"queues":[[[2,1],[1,2]],[[1,2],[2,1]]],"makers":[[],[]]},{"seq":51,"queues":[[[2,1]],[[2,1]]],"makers":[[],[]]}],"sell":[{"seq":11,"queues":[[[1,1]],[[1,1]]],"makers":[[],[]]},{"seq":14,"queues":[[[1,1],[2,1]],[[1,1],[2,1]]],"makers":[[],[]]},{"seq":23,"queues":[[[2,1],[1,2]],[[1,2],[2,1]]],"makers":[[],[]]},{"seq":51,"queues":[[[1,2]],[[1,1],[2,1]]],"makers":[[2],[1]]}]};
  const steps = [...document.querySelectorAll('[data-step]')];
  const endings = [...document.querySelectorAll('[data-end]')];
  const play = document.querySelector('#replayBtn');
  const finding = document.querySelector('#finding');
  const labels = ['', 'A', 'B'];
  let ending = 'cancel';
  let timer = null;

  function drawFrame(index) {
    const frame = frames[ending][index];
    const descriptions = [
      'A bids for one unit at 100 ticks.',
      'B joins A at the same price, one place behind.',
      'Queue order differs. Both books show three units.',
      ending === 'sell'
        ? 'The reference fills B. The faulty engine fills A.'
        : 'A is gone. The final books match despite the earlier error.'
    ];
    steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    endings.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.end === ending)));
    document.querySelector('#finalLabel').textContent = ending === 'sell' ? 'SELL 1' : 'CANCEL A';
    ['ref', 'bug'].forEach((side, i) => {
      const slot = document.getElementById(side + 'Queue');
      slot.replaceChildren();
      for (const [id, qty] of frame.queues[i]) {
        const node = document.createElement('b');
        node.textContent = labels[id] + ' × ' + qty;
        slot.appendChild(node);
      }
      document.getElementById(side + 'Fill').textContent = labels[frame.makers[i][0]] || '—';
    });
    finding.textContent = frame.seq + '  /  ' + descriptions[index];
  }
  function stopReplay() {
    window.clearInterval(timer);
    timer = null;
    play.textContent = '▷ REPLAY';
  }
  steps.forEach((b, i) => b.addEventListener('click', () => {
    stopReplay();
    drawFrame(i);
  }));
  endings.forEach((b) => b.addEventListener('click', () => {
    stopReplay();
    ending = b.dataset.end;
    drawFrame(3);
  }));
  play.addEventListener('click', () => {
    if (timer !== null) return stopReplay();
    let index = 0;
    drawFrame(index);
    play.textContent = 'Ⅱ PAUSE';
    timer = window.setInterval(() => {
      drawFrame(++index);
      if (index === 3) stopReplay();
    }, 1300);
  });
  drawFrame(2);

  // Keep the command selectable when a viewer blocks clipboard access.
  const copyBtn = document.getElementById('copyBtn');
  const cliCmd = document.getElementById('cliCmd');
  let resetCopy;
  copyBtn.addEventListener('click', async () => {
    const selectCommand = () => {
      const range = document.createRange();
      range.selectNodeContents(cliCmd);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    };
    let copied = false;
    try {
      await navigator.clipboard.writeText(cliCmd.textContent.trim());
      copied = true;
    } catch {
      selectCommand();
      try { copied = document.execCommand('copy'); } catch {}
      if (copied) window.getSelection().removeAllRanges();
    }
    copyBtn.textContent = copied ? 'COPIED' : 'SELECTED';
    clearTimeout(resetCopy);
    resetCopy = setTimeout(() => { copyBtn.textContent = 'COPY'; }, 1800);
  });
})();
