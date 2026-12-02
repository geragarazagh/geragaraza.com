// Copia's history in the live block: fourteen copies of one story, every kind Copia keeps. Each is real; sources and
// licences in NOTES.md («The history»). min: minutes before the page opened; app: the copying app's icon (a/<app>-2x.png).
// The four Loeb lines are the README picture's (app-pictures/apps/Copia/src/fill), copied out of order from Preview two
// minutes apart: picked in reading order they paste the page break back, «…qui do-» / «lorem ipsum…».
// Opus 5.5, 2026-12-02.
window.COPIA_HISTORY = [
  // the archive.org item of the Loeb volume, copied from Safari's address bar; its page title as the link's title
  { min: 140, app: 'safari', text: 'https://archive.org/details/cicero-in-28-volumes.-vol.-17-loeb-40',
    title: 'Cicero in twenty eight volumes. Vol.17: De finibus bonorum et malorum [Loeb 40] : Cicero, Marcus Tulius (106-43 BCE) : Free Download, Borrow, and Streaming : Internet Archive' },
  // p. 36 of the scan, its running head and first four lines, copied as a picture from Preview
  { min: 120, app: 'preview', kind: 'image', img: { src: 'h/loeb-p36-lines.png', thumb: 'h/thumb-loeb-p36-lines.png', w: 1266, h: 358, bytes: 129585 } },
  // the two spreads as a PDF, copied in Finder
  { min: 100, app: 'finder', kind: 'files', file: { name: 'De finibus, Loeb 1914.pdf', src: 'h/loeb-1914.pdf', bytes: 692340, icon: 'pdf',
    pages: ['h/pdf-p1.jpg', 'h/pdf-p2.jpg'] } },
  // the modern placeholder, copied from Safari (the README picture's)
  { min: 95, app: 'safari', text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.' },
  // Wikipedia, «Lorem ipsum» (rev. 1388847825), copied from Safari with its links and italics: rich text
  { min: 60, app: 'safari',
    text: 'It is typically a corrupted version of De finibus bonorum et malorum, a 1st-century BC text by the Roman statesman and philosopher Cicero, with words altered, added, and removed to make it nonsensical and improper Latin. The first two words are the truncation of dolorem ipsum ("pain itself").',
    html: 'It is typically a corrupted version of <i lang="la"><a href="https://en.wikipedia.org/wiki/De_finibus_bonorum_et_malorum">De finibus bonorum et malorum</a></i>, a 1st-century BC text by the <a href="https://en.wikipedia.org/wiki/Roman_Republic">Roman</a> statesman and philosopher <a href="https://en.wikipedia.org/wiki/Cicero">Cicero</a>, with words altered, added, and removed to make it nonsensical and improper <a href="https://en.wikipedia.org/wiki/Latin">Latin</a>. The first two words are the <a href="https://en.wikipedia.org/wiki/Clipping_(morphology)">truncation</a> of <i lang="la">dolorem ipsum</i> ("pain itself").' },
  // Cicero's sentence whole, The Latin Library (fin1.shtml, §32), copied from Safari
  { min: 45, app: 'safari', text: 'neque porro quisquam est, qui dolorem ipsum, quia dolor sit, amet, consectetur, adipisci velit, sed quia non numquam eius modi tempora incidunt, ut labore et dolore magnam aliquam quaerat voluptatem.' },
  // Rackham's English of the same sentence, the Loeb's full text on archive.org, copied from Safari
  { min: 30, app: 'safari', text: 'Nor again is there anyone who loves or pursues or desires to obtain pain of itself, because it is pain, but because occasionally circumstances occur in which toil and pain can procure him some great pleasure.' },
  // Wikipedia, «Lorem ipsum»: the placeholder in PageMaker, whose maker took its name from the Venetian printer
  { min: 20, app: 'safari', text: "In 1985, the Aldus Corporation's first version of the publishing layout software PageMaker included lorem ipsum as a feature." },
  // Aldus Manutius's dolphin and anchor, Bembo's Gli Asolani, Venice 1505 (Commons), the downloaded file copied in Finder
  { min: 15, app: 'finder', kind: 'files', file: { name: 'Bembo - Gli Asolani, Aldo, 1505 (page 202 crop).jpg', src: 'h/aldine.jpg', png: 'h/aldine.png',
    bytes: 166717, w: 1427, h: 1579, thumb: { src: 'h/aldine.jpg', thumb: 'h/thumb-aldine.png', w: 1427, h: 1579 } } },
  // the paper of a Letraset «Body Type» sheet set in lorem ipsum (Commons, c. 1970), picked with #HEX
  { min: 10, app: 'hex', text: '#F6F0DC' },
  { min: 7, app: 'preview', text: 'velit, sed quia nonnumquam eiusmodi tempora incidunt' },
  { min: 5, app: 'preview', text: 'Neque porro quisquam est qui do-' },
  { min: 3, app: 'preview', text: 'ut labore et dolore magnam aliquam quaerat volupta-\ntem.' },
  { min: 1, app: 'preview', text: 'lorem ipsum quia dolor sit amet, consectetur, adipisci' },
];
