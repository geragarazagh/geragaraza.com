// Pixlift, live: every number of the block, once, with its source. pixlift-live.js reads it and hands the CSS what it
// needs as --pl-* properties. Sources: rec = his recording of Apple's area selection (`screencapture -i`, macOS 27),
// 2026-12-02, measured in ~/.local/share/live-blocks/pixlift/rec-2026-12-02/spec.md (§ and frame time, 1x frames, 2 px
// per pt); fit = measured here against that recording (v1/NOTES.md, «Numbers»); src = Pixlift's source
// ~/.local/share/pixlift/; unmeasured = nothing better yet. Opus 5.5, 2026-12-02 (round 2).
window.PIXLIFT_SPEC = {
  plate: {
    src: 'a/daguerre.jpg', w: 2104, h: 1512,   // Daguerre, Boulevard du Temple, 1838 (app-pictures SOURCES.md)
    scale: 2,                                          // 2 of its px per pt: a Retina Mac (rec: the plate shown 1:1 at 2 px per pt; cap 16-48-33 = its px 760,110 exactly)
  },
  gutter: 16,                                          // the site's phone edge (site.css main), each side
  // narrower than the plate: the whole block (plate, crosshair, readout, selection) is the Mac's screen seen smaller,
  // one uniform scale = column / plate width; points and captures stay the plate's own (his word 2026-12-02: «чтобы это
  // всё и на iPhone, и на MacBook… одинаково смотрелось, работало»); never larger than 1
  // The crosshair mode ends with Esc or a capture (on a Mac `screencapture -i` ends both ways: rec §5) and comes back by
  // itself this long after, as if ⌥⌘7 were pressed again: Copia's departure (copia/variants/NOTES.md «Departures»: a copy
  // sends the panel away, back by itself 2.5 s later), his number, his wish 2026-12-02 for Pixlift the same
  away: 2500,
  dpi: 144,                                            // Pixlift's PNGs (rec: the six caps, 144 dpi; capture.md)
  name: 'yyyy-MM-dd HH-mm-ss',                         // src capture.swift nameFormat, local time

  // Apple's crosshair cursor, drawn per device px. Coordinates in pt from the middle of the centre square (the pointer's
  // own screen point). rec §1 (alpha and colour solved from black 43.312 + sky 57.920, crops/cursor-solved-rgba-52px).
  cross: {
    size: 25, hot: 12,                                 // rec §1: image 50 x 50 px = 25 pt; the centre square is the image's pt 12
    bar: { half: 11.5, half_w: 0.5, grey: 0, a: 0.76 },          // rec §1: 1 pt thick, 23 pt long, black a 0.76 (over black 0; sky 0.75-0.77)
    halo: { half: 12.5, half_w: 1.5, grey: 255, a: 0.18 },       // rec §1: 1 pt white a 0.18 all round the bars, ends included
    // where the halo crosses the disc the solve gives alpha = 0.18 + 0.80 * disc's (plain «over») but premultiplied
    // grey 41.5 + 0.28 * disc's, not 46 + 0.82 * disc's: the disc reads darker under the halo (fit: least squares over the
    // 2x solve's halo-and-disc px, tools/crosscmp.py's mask; plain «over» left 25 levels of error there)
    haloOverDisc: { p0: 41.5, k: 0.28 },
    centre: { half: 0.5, grey: 43, a: 0.25 },                    // rec §1: the 1 x 1 pt square where the bars cross
    // rec §1, tools/ring.py: the disc's alpha and premultiplied grey by radius (pt; bin middles of 0.25 pt), flat
    // inside, the ring ~1 pt, nothing beyond 6.875; between the stops linear
    disc: {
      r: [5.125, 5.375, 5.625, 5.875, 6.125, 6.375, 6.625, 6.875],
      a: [0.134, 0.219, 0.443, 0.475, 0.471, 0.316, 0.082, 0],
      p: [4.1, 12.0, 31.0, 32.6, 32.2, 21.7, 4.7, 0],
    },
  },

  // The readout beside the crosshair. Inter stands in for SF 9 Regular (rec §2): Inter 9.2 px at weight 500 gives SF's
  // ink best (fit: the «994 / 255» ink of 57.920, fontmatch over Inter 8.0-9.6 x 400-550, Chromium and WebKit; the
  // pen and the baselines then fall where SF's do: +13 px, +19 px from the centre edge).
  read: {
    size: 9.2, weight: 500,                            // fit (Chromium best 9.1/500, WebKit 9.2/550; 9.2/500 best of both)
    // set k times larger and drawn at 1/k: a browser's minimum font size must not touch it (his Safari has «Never use
    // font sizes smaller than 12», WebKitMinimumFontSize 12: in his recording of the published block, 2026-12-02,
    // rec-2026-12-02-site/spec.md, the 9.2 px readout came out at 12 px; settings go up to 24); opsz kept at Inter's 14,
    // what 9.2 px gives (optical sizing at the larger size would pick other glyph shapes)
    k: 4, opsz: 14,
    color: '#000',                                     // rec §2: black a 1
    shadow: { dx: 1, dy: 1, a: 0.65 },                 // rec §2: white a 0.65, +1 pt right and down, unblurred
    penX: 6.5,                                         // rec §2: right side, pen x from the centre edge (ink +14 px)
    inkR: -8,                                          // rec §2: left side, both lines' ink ends -16 px from the centre edge
    rsb: 122 / 2048,                                   // Inter's digits' right side bearing (em; 1: 180, 7: 98, the rest 118-146)
    below: [9.5, 18.5],                                // rec §2: baselines from the centre edge, below (pitch 9)
    above: [-13.5, -3.5],                              // rec §2: above (pitch 10, four frames)
    // which side: away from the anchor, «equal» goes right / below (rec §2); at the plate's edges it goes to the other
    // side so it stays readable: unmeasured on macOS (no 1x frame near a screen edge)
  },

  // The selection while dragging (rec §3: 102.645 green, 75.470 sky).
  sel: {
    line: 1, lineColor: '#fff',                        // rec §3: white, opaque, 1 pt on the outermost point ring inside
    fill: [192, 192, 192, 0.43],                       // rec §3: tools/fillfit.py over the sky, rms 4.5
    // size inclusive: |p - a| + 1 pt each way (rec §3, 102.645 582 x 336); the capture is the outline's outer box
    // (rec §3, cap 16-48-33 = the outline at 75.470); nothing outside dimmed, square corners, no animation (rec §3, §4)
  },
};
