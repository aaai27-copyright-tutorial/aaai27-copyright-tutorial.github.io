// Source comparison in the hero: highlights the words ROUGE-L counts as
// matched (longest common subsequence) and shows the F1 score.
(function () {
  "use strict";

  var CASES = {
    copied: {
      text: "It is a truth universally acknowledged, that a single man in possession of a good fortune must want a wife.",
      note: "Long overlap. Strong evidence of reuse."
    },
    reworded: {
      text: "Everybody agrees that a rich bachelor needs a bride.",
      note: "Same idea, low score. Easy to miss."
    },
    independent: {
      text: "In Regency England, a man of good fortune was a desirable match.",
      note: "Not derived from the source, yet it outscores the reworded copy."
    }
  };

  var srcEl = document.getElementById("src");
  var outEl = document.getElementById("out");
  var rougeEl = document.getElementById("rouge");
  var noteEl = document.getElementById("note");
  var tabs = document.querySelector(".tabs");
  if (!srcEl || !outEl || !tabs) return;

  function tokenize(text) {
    var re = /[A-Za-z]+/g, out = [], m;
    while ((m = re.exec(text))) {
      out.push({ word: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length });
    }
    return out;
  }

  function compare(a, b) {
    var lcs = [], i, j;
    for (i = 0; i <= a.length; i++) lcs.push(new Array(b.length + 1).fill(0));
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        lcs[i][j] = a[i - 1].word === b[j - 1].word
          ? lcs[i - 1][j - 1] + 1
          : Math.max(lcs[i - 1][j], lcs[i][j - 1]);
      }
    }
    var hitA = {}, hitB = {};
    i = a.length;
    j = b.length;
    while (i > 0 && j > 0) {
      if (a[i - 1].word === b[j - 1].word) { hitA[--i] = true; hitB[--j] = true; }
      else if (lcs[i - 1][j] >= lcs[i][j - 1]) i--;
      else j--;
    }
    return { f1: (2 * lcs[a.length][b.length]) / (a.length + b.length), hitA: hitA, hitB: hitB };
  }

  function render(el, text, tokens, hits) {
    el.textContent = "";
    var pos = 0, i = 0;
    while (i < tokens.length) {
      if (!hits[i]) { i++; continue; }
      var first = i;
      while (hits[i + 1]) i++;
      el.appendChild(document.createTextNode(text.slice(pos, tokens[first].start)));
      var mark = document.createElement("mark");
      mark.textContent = text.slice(tokens[first].start, tokens[i].end);
      el.appendChild(mark);
      pos = tokens[i].end;
      i++;
    }
    el.appendChild(document.createTextNode(text.slice(pos)));
  }

  var srcText = srcEl.textContent.trim();
  var srcTokens = tokenize(srcText);

  function show(name) {
    var c = CASES[name];
    var tokens = tokenize(c.text);
    var r = compare(srcTokens, tokens);
    render(srcEl, srcText, srcTokens, r.hitA);
    render(outEl, c.text, tokens, r.hitB);
    rougeEl.textContent = r.f1.toFixed(2);
    noteEl.textContent = c.note;
    tabs.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.case === name));
    });
  }

  tabs.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-case]");
    if (b) show(b.dataset.case);
  });

  tabs.hidden = false;
  show("copied");
})();
