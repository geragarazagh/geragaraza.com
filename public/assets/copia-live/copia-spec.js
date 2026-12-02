// Copia, live: every number of the block, once, with its source. CSS reads the colours as --cl-* properties set from
// here. Sources: src = Copia at 94e69b7 (file); rec = his recording of the real Copia 2026-12-02, measured in
// ~/.local/share/live-blocks/copia/rec-2026-12-02/spec.md (§ and frame time); pic = the README picture scene-dark.png
// (his Mac at 2x); ak = AppKit Dark; unmeasured = nothing better yet. Where rec and pic differ, rec wins: it is the
// panel over the black desktop, as on this page. Opus 5.5, 2026-12-02.
window.COPIA_SPEC = {
  panel: {
    w: 640, max: 546,                            // src panelSize; rec §1 (70.000, 200.000): 640, 546 when the list scrolls
    corner: 20,                                  // rec §1 (70.000): circle fit r 20.0 (src panelCorner says 22)
    field: 56, facts: 36, rowH: 56, head: 29, kindH: 40, gap: 2, inset: 8, bottom: 8,   // src; rec §1: field 56, pitch 58, first row at 89, footer 36 + 1
    mag: [21, 19, 18.5, 18.5],                   // rec §1 and pic: magnifier ink 21..39.5 x 19..37.5
    input: { x: 52, right: 20, base: 35, size: 20, h: 26 },   // src field x 50 (+2), 20 pt; rec §1 «Search» ink from 53, baseline 35.5 (pic 35)
    token: { x: 50, y: 14, h: 28, icon: [8, 6, 18, 16], titleX: 30, base: 19.5, size: 15, padR: 9, gap: 6 },   // src rows.swift KindToken; never recorded
    // rows: picture 18..54 x 10..46 (rec §1, pic); text ink from 66.5 (rec, pic 67); title baseline 25.25, meta 42.25
    // (rec §1: SF 15 and 13 by cap height; Inter 14 and 12 give the same ink boxes as the picture's, checked with
    // STT's inkcmp.py, so Inter keeps the source's sizes); number right edge 616.5, baseline 33.5 (rec §1, 200.000)
    row: { pic: [18, 10, 36], textX: 66, textR: 588, titleBase: 25.25, titleSize: 14, metaBase: 42.25, metaSize: 12,
      numR: 617, numBase: 33.5, app: [600, 18, 20], pillR: 8 },   // pill corner: rec §1 r 8 (src 10)
    headRow: { x: 22, base: 24.2, size: 12 },     // rec §1: «Today» ink from 22.5, baseline 81.2 (list from 57)
    kindRow: { icon: [24, 10, 24, 20], textX: 62, base: 25 },   // src KindCell; never recorded
    footBase: 21.75, footSize: 12.5,              // rec §1: baseline 21.75 into the footer; src 12.5 pt
  },
  // Inter's weights for SF's (SF regular 13 -> Inter 550 in STT's fit by ink; taken in the same proportion here).
  weight: { regular: 540, medium: 610, semibold: 680, bold: 720 },
  // px; fitted to the picture's ink widths (STT's tools/inkcmp.py): «Search», «Today», a meta line; facts take the
  // meta's; the menu's: unmeasured (0)
  ls: { title: -0.1, meta: -0.14, search: -0.9, head: -0.4, facts: -0.14, menu: 0, menuKey: 0 },
  colors: {
    glass: 'rgb(31,31,31)',                      // rec §1 (70.000): the body over the black desktop, field, list and footer alike
    rimHi: 'rgba(255,255,255,.25)',              // rec §1: a 0.5 pt line of 87 at the top and bottom over 31
    rimSide: 'rgba(255,255,255,.013)',           // rec §1: the sides 34 over 31
    sep: 'rgba(255,255,255,.107)',               // rec §1: the field's and the footer's lines 55 over 31
    label: 'rgb(238,238,238)',                   // rec §1: titles 238 (p99)
    meta: 'rgb(110,110,110)',                    // rec §1: the meta lines 108-112
    metaSel: 'rgb(208,224,255)',                 // rec §1: the meta line on the blue pill
    head: 'rgb(113,113,113)',                    // rec §1: «Today»
    secondary: 'rgb(158,158,158)',               // rec §1: the facts line's parts and dots
    note: 'rgb(108,108,108)',                    // rec §5 (109.700): the deletion note
    factsHead: 'rgb(255,255,255)',               // rec §1: the facts line's kind word
    tertiary: 'rgb(88,88,88)',                   // rec §1: «Search»
    mag: 'rgb(155,155,155)',                     // rec §1: the magnifier
    accentSel: 'rgb(0,88,209)',                  // rec §1 (70.000); ak selectedContentBackgroundColor 0,89,209
    unfocused: 'rgb(70,70,70)',                  // ak unemphasizedSelectedContentBackgroundColor (rec: never seen)
    caret: 'rgb(0,122,255)',                     // ak controlAccentColor
    textSel: 'rgb(63,99,139)',                   // ak selectedTextBackgroundColor
    link: 'rgb(65,156,255)',                     // ak linkColor: links in the rich text's preview (never recorded)
    pvGlass: 'rgba(48,48,48,.82)',               // rec §2 (36.717): the preview's body 39-40 in the footer, ~45 over the rows, the rows a blur under it; the blur radius unmeasured
    pvText: 'rgb(225,225,225)',                  // rec §2: the preview's text
    pvFacts: 'rgb(161,161,161)',                 // rec §2: its facts
    pvOutline: 'rgb(14,14,14)',                  // rec §2: a dark 1 px outline around it
    revertBg: 'rgb(55,63,79)', revertText: 'rgb(229,229,229)',   // rec §2 (48.008, zoomed): «Revert to Original»
    menuBg: 'rgba(57,57,57,.58)',                // rec §3: out ≈ 0.42 · behind + 33 (33 over black, 46-50 over the panel, 37,71,127 over the blue pill)
    menuHl: 'rgb(0,121,255)',                    // rec §3 (184.620)
    menuText: 'rgb(226,226,226)',                // rec §3
    menuKey: 'rgb(98,98,98)',                    // rec §3: key glyphs, enabled items too
    menuOff: 'rgb(98,98,98)',                    // unmeasured: a dimmed item (Copy as Plain Text on a picture), taken as the keys' grey
    menuSep: 'rgba(255,255,255,.18)',            // rec §3: 72-74 over the menu's 33
    menuOutline: 'rgb(8,8,8)',                   // rec §3: a 1 px dark line outside
  },
  // the Space preview: src preview.swift (640 wide over the panel, centred on it; heights by content: text within
  // 140..560, a picture (640 - 24) wide + 24 + 36 within 200..560, Quick Look's 420 otherwise) and rec §2: flush with
  // the panel, centred on its middle, corner ~20; text 15 pt in lines 18 apart, first baseline 27, ink from 19.5; footer
  // 35 + 1 line, facts from 19.5 at baseline 20; «Revert to Original» ~110 x 20 at x 515.5..626, 7 into the footer; a
  // picture file in Quick Look's 420 fills the 384 above the footer, aspect kept, no inset. Opens: p = 1 - e^(-t/48.8 ms)
  // (rec, three takes, rms .004) drawn to 250 ms; closes: ease-in-out 135 ms (rec, rms .019).
  preview: { w: 640, foot: 36, maxH: 560, minText: 140, fileH: 420, inset: [14, 12], size: 15, line: 18, factsX: 19, factsBase: 20,
    picInset: 12, revert: { w: 110, h: 20, right: 14, top: 7 }, corner: 20,
    open: { ms: 250, ease: 'linear(0, 0.186, 0.338, 0.462, 0.563, 0.645, 0.712, 0.766, 0.811, 0.847, 0.876, 0.9, 0.92, 0.936, 0.949, 0.959, 0.968, 0.975, 0.981, 0.985, 0.989, 0.992, 0.995, 0.997, 0.999, 1)' },
    close: { ms: 135, ease: 'cubic-bezier(.42,0,.58,1)' } },
  // the item menu, rec §3 (150.000, 183.503, 184.620): 220 wide; 5 above and below; items 24; separators 11 with a 1 pt
  // line from 16.5 to 203.5; corner 10.5; text SF 13 (cap 9.5) with its ink from 17; keys right-aligned to 200;
  // highlight inset 5, corner 5; its top left 1.5 right of and 3.5 above the pointer's tip; shown in one frame; after a
  // choice the highlight goes off 67 ms, then the menu fades ~185 ms cubic-bezier(.25,0,.4,1) from ~35 ms later; without
  // a choice the same fade at once
  menu: { w: 220, rowH: 24, padTop: 5, padBottom: 5, sepH: 11, sepX: 16.5, hlInset: 5, hlR: 5, corner: 10.5, size: 13, base: 16.75,
    textX: 16.5, keyRight: 20, at: [1.5, -3.5], minUp: 250,
    blink: { off: 67, after: 35 },
    fade: { ms: 185, ease: 'cubic-bezier(.25,0,.4,1)' } },
  motion: {
    // src hide(), animateOut(): 85 ms ease-in, the window's alpha 1 -> 0, blur 0 -> 10 pt, 3 % growth from the centre;
    // rec §6 (rec2.mp4 27.667: opacity .94 at 8 ms, .75 at 41, .54 at 58, .23 at 75, gone at 91; blur 6 px at 41 and 12 px
    // at 58 (2 px = 1 pt); scale 1.01 -> 1.02; 10.55 the same within a frame): the source's numbers hold
    hide: 85, hideEase: 'cubic-bezier(.42,0,1,1)', hideBlur: 10, hideScale: 1.03,
    // src show(): alpha 0 -> 1 in 2/60 s, linear; rec §6 (rec2.mp4 12.733: .63, 12.745: 1.0, 12 ms later = .37 of 33 ms)
    appear: 1000 * 2 / 60,
    // his number (2026-12-02): after a copy the panel comes back by itself 2.5 s later (Copia waits for ⌥⌘C)
    reappear: 2500,
    height: 200, ease: 'cubic-bezier(.25,.1,.25,1)',   // src fitHeight() 200 ms Curve.ease; rec §5: a deletion's bottom edge 175-200 ms, same shape
    digits: 200,                                 // src flagsChanged(): ⌘ still held from the hot key waits 0.2 s
    note: 4000,                                  // src note(): 4 s
    poll: 250,                                   // src capture: changeCount polled every 0.25 s
  },
  touch: { hold: 500, slop: 8, doubleTap: 400 },  // reference §3.6: a 500 ms hold stands in for the right click (iOS has none)
  queryLimit: 1000,                              // src panel.swift queryLimit
  scene: { w: 640, h: 546 },                     // the panel's own room on the page: its widest and tallest (src panelSize)
};
