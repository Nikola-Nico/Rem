// Sets the last word of every sentence in a heading (h1, h2) in the script
// face (.lux), unless the sentence is a single word. Runs on load and again whenever a heading's text is replaced
// by a script (apartment title, dialogs, the investor's name...).
const SEL = 'h1, h2, .h1, .h2';
const WORD = /[\p{L}\p{N}’'&-]*\p{L}[\p{L}\p{N}’'-]*/gu;
const ABBR = /^(sv|st|mr|mrs|ms|dr|no|nr|ul|bul|e\.g|i\.e|etc)$/i; // a dot after these doesn't end a sentence
const ACRONYM = /^\p{Lu}{2,}$/u; // REM, EN… stay in the heading face

function luxify(el) {
  if (!el || el.querySelector('.lux') || el.closest('[data-no-lux]') || !el.textContent.trim()) return;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest('svg, script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  // every word, in order, remembering whether a sentence ends right after it
  const words = [];
  nodes.forEach((node) => {
    const text = node.nodeValue;
    for (const m of text.matchAll(WORD)) {
      const after = text.slice(m.index + m[0].length);
      words.push({ node, start: m.index, len: m[0].length, ends: /^\s*[.!?…]/.test(after) && !ABBR.test(m[0]) });
    }
  });
  if (!words.length) return;
  words[words.length - 1].ends = true; // a heading's last word always closes it
  // a one-word sentence ("Projects.") stays in the heading face
  let count = 0;
  for (const w of words) { count += 1; if (w.ends) { w.solo = count === 1; count = 0; } }
  const picks = words.filter((w) => w.ends && !w.solo && !ACRONYM.test(w.node.nodeValue.substr(w.start, w.len)));
  // wrap from the end so earlier offsets in the same text node stay valid
  for (const w of picks.reverse()) {
    const r = document.createRange();
    r.setStart(w.node, w.start);
    r.setEnd(w.node, w.start + w.len);
    const span = document.createElement('span');
    span.className = 'lux';
    r.surroundContents(span);
  }
}

export function initLux(root = document) {
  root.querySelectorAll(SEL).forEach(luxify);
  let queued = false;
  new MutationObserver((list) => {
    if (queued) return;
    if (!list.some((m) => (m.target.nodeType === 1 ? m.target : m.target.parentElement)?.closest?.(SEL) || [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches(SEL) || n.querySelector?.(SEL))))) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; document.querySelectorAll(SEL).forEach(luxify); });
  }).observe(document.body, { childList: true, characterData: true, subtree: true });
}
