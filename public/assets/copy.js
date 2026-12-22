// Command lines and texts to copy (.cmdline): the copy icon at the right copies the code or text of its block and
// turns into a check mark for 1.5 s, the only sign, as Google, Gemini, ChatGPT and GitHub do (his examples,
// 2026-11-11). A screen reader hears «Copied» from a line nobody sees. If the clipboard is refused, the text is selected instead, ready for Command-C.
const said = document.createElement('p');
said.setAttribute('role', 'status'); said.className = 'said';
document.body.append(said);
for (const b of document.querySelectorAll('.cmdline .copy')) {
  b.addEventListener('click', async () => {
    const t = b.parentNode.querySelector('code,pre');
    try { await navigator.clipboard.writeText(t.textContent); } catch { getSelection().selectAllChildren(t); return; }
    said.textContent = ''; setTimeout(() => { said.textContent = 'Copied'; }, 50);   // emptied first: the same word twice is not said twice
    b.classList.add('done'); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove('done'), 1500);
  });
}
