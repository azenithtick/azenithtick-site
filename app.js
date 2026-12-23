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

  // Deterministic live monochrome L3 order book ticker visualization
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

    if (!prefersReduced) {
      window.setInterval(function () {
        seq += 1;
        const target = nextRand() < 0.5 ? asks : bids;
        const idx = Math.floor(nextRand() * target.length);
        const delta = Math.round((nextRand() - 0.48) * 50);
        target[idx].qty = Math.max(15, Math.min(260, target[idx].qty + delta));
        if (seq % 11 === 0) {
          mid += nextRand() < 0.5 ? 1 : -1;
        }
        renderBook();
      }, 650);
    }
  }

  // Copy CLI button
  const copyBtn = document.getElementById("copyBtn");
  const cliCmd = document.getElementById("cliCmd");
  if (copyBtn && cliCmd && navigator.clipboard) {
    copyBtn.addEventListener("click", function () {
      navigator.clipboard.writeText(cliCmd.textContent.trim()).then(function () {
        copyBtn.textContent = "COPIED";
        window.setTimeout(function () {
          copyBtn.textContent = "COPY";
        }, 1400);
      });
    });
  }
})();
