// Unwindow live block, round 4 (Gemini 4 Neon, 2026-12-05; from round 3 by Opus 5.5): every number of the block in one
// place. Sources, each with its frames: his = ../../round2/rec-2026-12-05/spec.json (his recording of Unwindow's window,
// 2026-12-05); vm = ../../round2/rec-vm2/spec.json (an empty NSWindow in the macOS 27 test machine); press = ../../rec-vm/spec.json
// (Unwindow's press and return, test machine); apps = CGWindowListCopyWindowInfo on clean macOS 27.2 (26B123, 1728x1117 pt,
// pxl-27 clone, 2026-12-05) + his apps measured in the same VM (Merum, STT, TTS, Retyper's plain-text TextEdit);
// src = ~/.local/share/unwindow/app/{main,window,yellow}.swift. Nothing here is from memory.
window.UW_SPEC = {
  // The scene in true macOS pt, scaled uniformly by ONE consistent factor K (both Unwindow's 340 x 251 settings panel and
  // every real app window in the pile): on desktop K = scale (0.60 -> 1440 px shows 2400 pt wide, his 1728 px MacBook Pro
  // shows 2880 pt wide); on narrow/phone screens the stage width floors at minW (1120 pt -> 393 px phone gets K = 0.351).
  // Height H = 1280 pt with spill [84, 50] pt: at K = 0.60, top spills 50 px (overlapping ~16 px of p.lead), bottom spills
  // 30 px (crowding right up to Download for Mac while leaving Download, brew copy and GitHub 100 % clickable on every seed).
  scene: { scale: 0.64, minW: 1080, maxW: 3000, H: 1220, spill: [80, 48] },
  // Real default new-window sizes [app, w, h] in pt measured on clean macOS 27.2 (1728 x 1117 pt):
  catalog: [
    ['Calendar',         1140, 598],
    ['Disk Utility',     1099, 518],
    ['Weather',          1048, 640],
    ['Clock',            1024, 768],
    ['Safari',           1024, 678],
    ['Notes',            1002, 660],
    ['Font Book',        1000, 650],
    ['Console',           992, 496],
    ['Activity Monitor',  960, 858],
    ['Merum',             926, 606],
    ['Finder',            920, 436],
    ['Terminal',          860, 499],
    ['STT',               780, 520],
    ['System Settings',   740, 625],
    ['Reminders',         736, 598],
    ['Dictionary',        690, 628],
    ['Contacts',          680, 620],
    ['TextEdit',          656, 422],   // stock plain-text (Retyper VM)
    ['TextEdit',          586, 488],   // default rich-text (pxl-27)
    ['TTS',               552, 420],
    ['Calculator',        230, 408],
  ],
  deal: {
    maxWRatio: 0.92, bleedR: 72, tries: 75, lightsPad: 6, free: 0.06, freeMin: 14000, spot: [68, 44], edge: 48,
  },

  // The empty standard window (vm look, appkit): title bar 32 (fill 49) with a 0.5 pt line 56 under it, content 41, 1 pt
  // rim white 0.10 inside, corner 16; the shadow is the measured alpha, 9-slice (vm shadow.pngs): 64 pt outside, 40 inside.
  stub: { bar: 32, barFill: 49, line: 56, fill: 41, rim: 0.10, radius: 16, shadow: { out: 64, inner: 40 } },

  // Unwindow's window (his window + rows; src window.swift build(), main.swift clickRow()). The rows the depth test and his
  // words remove are taken out (version 16 + Check for Updates… 32 above the Shortcut row: 48; Open at Login, the links and
  // Quit below the pop-up), the last bezel ending 16 pt above the bottom as Quit's does: 340 x 251. pt from the window's top.
  win: {
    w: 340, h: 251, bar: 32, fill: 28, rim: 0.097, radius: 16,                 // his: fill 28, rim 50, corner 16
    icon: { x: 138, y: 58, d: 64 },                                            // his icon_frame
    name: { text: 'Unwindow', inkTop: 131, inkL: 132.5, inkR: 208, size: 15, weight: 700, colour: 226 },   // his name ink (above the removed rows: not moved)
    shortcut: { label: 'Shortcut', labelInk: [22.5, 164], bezel: [160, 158, 160, 24], radius: 5.5, fill: 45, pressed: 66,
      on: [14, 124, 254], titleInkTop: 165.5, colour: 228, size: 13 },         // his shortcut_bezel, states; 206/213.5 - 48
    status: { x: 20, y: 188, w: 300, h: 14, size: 11, colour: 155 },           // src status frame (y 88 + up), his version style
    popup: { label: 'Minimize Button', labelInk: [23, 217], bezel: [160, 211, 160, 24], frameTop: 209, titleInk: [173, 218],
      chev: { x: 300, y: 214, d: 18 }, colour: 226, size: 13 },                // his popup_bezel; 259/266 - 48
  },

  // src main.swift clickChoices, in this order, then a separator and Off; ⌃⇧ the default (yellow.swift's head says why).
  clicks: [['⌃⇧', 'cs'], ['⌃⌘', 'cm'], ['⇧⌘', 'sm'], ['⌃⇧⌘', 'csm'], ['⌃', 'c'], ['⇧', 's'], ['⌘', 'm'], ['⌃⌥', 'ca'], ['⌥⇧', 'as'], ['⌥⌘', 'am']],
  clickDefault: 'cs',

  // The pop-up's menu (his popup_menu): 160 wide = the button's, left 12 pt left of it, the checked row's top on the button
  // frame's top; rows 24, pads 5 / 4, separator 11 (line from the text start to right - 16, rgb 72 over the glass), corner
  // 11, highlight inset 5 radius 6 (0,121,255), text 13 from 31 pt, ✓ mask at 7 pt. Glass: Merum's measured menu glass
  // (merum rec-his-2026-12-04 unified_formula), which gives 43.6 over the window's 28 (his 45).
  menu: { dx: -12, w: 160, pad: [5, 4], row: 24, sep: 11, sepLine: { x0: 30, x1: 16, y: 5, c: 72 }, radius: 11, hi: { inset: 5, radius: 6, c: [0, 121, 255] },
    textX: 31, textInkTop: 7, check: { x: 7, w: 21 }, colour: 230,
    glass: { sat: 1.249, k: 0.353, c: 33.7, blur: 15.7 },
    // choose: the row off 58 ms, on 42 ms, then the fade; its highlight drops 42 ms into the fade (his choose)
    blink: { off: 58, on: 42, hiDrop: 42 },
    fade: { t: [0, 17, 33, 50, 67, 83, 100, 117, 133, 150, 167, 183], a: [1, 0.943, 0.853, 0.730, 0.511, 0.387, 0.307, 0.178, 0.119, 0.059, 0.049, 0] } },

  TIMING: {
    // Unwindow's press (press.click / press.hotkey runs): each app's windows go in one frame, together; the apps one after
    // another at a measured run's spacing, the first (with Unwindow's own window) at the press itself (round 3: the measured
    // 33-116 ms before the first is dropped, his «не моментально»); one run replayed at random (A = TextEdit's, B = Calculator's, C = Preview's; a fourth app takes one of
    // the three). Unwindow's own window goes in the first frame of the hide (main.swift press(): orderOut before the clear;
    // its own frame unmeasured).
    runs: {
      click: [[53.5, 70.1, 70.1], [73.6, 90.2, 40.2], [32.8, 82.8, 32.8], [41.4, 74.7, 58.1], [82.8, 66.2, 32.8], [37.0, 70.3, 37.0], [46.8, 80.1, 63.4], [55.1, 55.1, 38.4], [41.1, 74.4, 41.1]],
      key: [[29.8, 79.8, 63.2], [116.0, 66.0, 32.7], [34.2, 84.2, 50.9], [43.8, 77.2, 60.5], [81.6, 81.6, 48.2], [35.8, 85.8, 52.4], [42.1, 75.5, 75.5], [54.1, 87.5, 54.1], [32.8, 66.2, 49.5]],
    },
    // Round 3 (his word 2026-12-05): a closed or hidden stub stays gone; only Unwindow's own window comes back, after 2 s
    back: 2000,
    // a plain click on yellow: real macOS starts the genie 87.3 ms after the mouse-up (press minimize_plain_click, median);
    // round 3 departure (his «не моментально»): the window goes at the release itself, in one frame (no Dock is drawn)
    minimize: 0,
    // the empty window's close by its red light (vm close_red_light): opacity table from its start; scale 1 - 0.029 (1 -
    // opacity). AppKit starts it ≈ 45 ms after the mouse-up; round 3 starts it at the release (his word: no lag)
    stubClose: { delay: 0, t: [0, 7, 13, 16, 24, 31, 35, 46, 52, 57, 63, 66, 79, 83, 90, 96, 101, 110], a: [1, 0.976, 0.878, 0.805, 0.683, 0.56, 0.513, 0.342, 0.293, 0.244, 0.195, 0.171, 0.098, 0.074, 0.049, 0.026, 0.024, 0], k: 0.029 },
    // Unwindow's window closed by its red light on his Mac (his panel_order.close_red_light), shrinking the same way
    panelClose: { delay: 0,      // his recording: 17 ms after the release; round 3: at the release
                  t: [0, 16.7, 33.3, 50, 66.7, 83.3], a: [1, 0.92, 0.42, 0.19, 0.08, 0], k: 0.031 },
    // a window ordered back in (vm return_order_front; his panel_order.appear): complete at once, scale .98 -> 1, overshoot
    orderIn: { t: [0, 16.7, 33.3, 50, 66.7, 83.3, 100, 116.7, 166.7], s: [0.980, 0.988, 0.993, 0.995, 0.998, 1.0, 1.002, 1.003, 1.0] },
  },

  // src window.swift: the hot key (default ⌃⌥Esc), recorded by the Shortcut button; the rules of record() and the names of
  // keyName(); macOS's own keys (vm symbolic_hotkeys, Carbon mods: ⌘ 256, ⇧ 512, ⌥ 2048, ⌃ 4096) for «Conflicts with macOS».
  shortcutDefault: { key: 53, mods: 4096 | 2048 },
  macKeys: [[0,0],[0,512],[1,0],[1,4352],[2,2304],[2,4352],[3,0],[3,768],[3,4096],[4,0],[8,0],[8,4096],[12,0],[12,6912],[15,4096],[20,768],[20,4864],[21,768],[21,2816],[21,4864],[22,768],[23,768],[23,4864],[26,768],[26,4864],[36,4096],[42,0],[42,256],[42,768],[42,2048],[44,768],[45,0],[46,0],[46,256],[46,2304],[48,256],[48,768],[49,256],[49,768],[49,2304],[49,4352],[50,0],[50,256],[50,512],[50,768],[50,2304],[53,256],[53,2048],[53,2304],[53,2816],[96,256],[96,2304],[96,4096],[97,4096],[98,4096],[99,4096],[100,4096],[101,4096],[102,0],[103,0],[103,512],[104,0],[107,0],[107,2048],[107,2560],[107,4096],[107,6656],[111,0],[111,512],[113,0],[113,2048],[113,2560],[113,4096],[113,6656],[114,0],[118,4096],[118,4608],[120,4096],[122,256],[122,4096],[123,0],[123,2048],[123,4096],[123,4608],[123,6656],[124,0],[124,2048],[124,4096],[124,4608],[124,6656],[125,0],[125,4096],[125,4608],[125,6656],[126,0],[126,4096],[126,4608],[126,6656],[127,0],[129,0],[129,2048],[130,0],[130,512],[130,2048],[131,0],[131,512],[144,0],[144,256],[144,2048],[144,2560],[144,4096],[144,6656],[145,0],[145,256],[145,2048],[145,2560],[145,4096],[145,6656],[160,0],[160,256],[160,512],[160,768],[160,2048],[160,2304],[160,4096],[160,4608],[160,6144],[176,0],[177,0],[178,0],[179,0]],
};
