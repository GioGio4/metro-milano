// Schematic SVG positions for the Milan metro map
// Base formula: x = (lon - 9.08) × 1895 + 40 | y = (45.56 - lat) × 2706 + 30
// Manual overrides applied for schematic clarity and label readability.

export type LabelSide = "left" | "right" | "top" | "bottom";

export interface StationLayout {
  x: number;
  y: number;
  labelSide: LabelSide;
}

export const VIEW_W = 760;
export const VIEW_H = 500;

export const stationLayouts: Record<string, StationLayout> = {
  // ── M1 Rho branch (NW arm) ──────────────────────────────────────────────────
  "rho-fieramilano":         { x: 53,  y: 139, labelSide: "right" },
  "pero":                    { x: 51,  y: 169, labelSide: "right" },
  "molino-dorino":           { x: 65,  y: 178, labelSide: "right" },
  "san-leonardo":            { x: 81,  y: 189, labelSide: "right" },
  "bonola":                  { x: 97,  y: 200, labelSide: "right" },
  "uruguay":                 { x: 117, y: 209, labelSide: "right" },
  "lampugnano":              { x: 130, y: 221, labelSide: "right" },
  "qt8":                     { x: 148, y: 230, labelSide: "top"   },
  "amendola":                { x: 174, y: 264, labelSide: "bottom"},
  "buonarroti":              { x: 183, y: 271, labelSide: "bottom"},
  // lotto is M1+M5 interchange — defined in interchange section

  // ── M1 Bisceglie branch (W arm) ─────────────────────────────────────────────
  "bisceglie":               { x: 102, y: 316, labelSide: "left"  },
  "inganni":                 { x: 120, y: 307, labelSide: "left"  },
  "primaticcio":             { x: 133, y: 302, labelSide: "left"  },
  "bande-nere":              { x: 147, y: 297, labelSide: "bottom"},
  "gambara":                 { x: 159, y: 290, labelSide: "bottom"},
  "de-angeli":               { x: 172, y: 283, labelSide: "bottom"},
  "wagner":                  { x: 184, y: 279, labelSide: "top"   },
  "pagano":                  { x: 194, y: 278, labelSide: "top"   },  // M1 branch junction

  // ── M1 shared trunk (Pagano → Sesto) ─────────────────────────────────────────
  "conciliazione":           { x: 204, y: 280, labelSide: "top"   },
  // cadorna-fn is M1+M2 interchange — defined below
  "cairoli":                 { x: 233, y: 278, labelSide: "top"   },
  "cordusio":                { x: 241, y: 285, labelSide: "top"   },
  // duomo is M1+M3 interchange — defined below
  // san-babila is M1+M4 interchange — defined below
  "palestro":                { x: 271, y: 270, labelSide: "top"   },
  "porta-venezia":           { x: 277, y: 262, labelSide: "top"   },
  "lima":                    { x: 288, y: 246, labelSide: "top"   },
  // loreto is M1+M2 interchange — defined below
  "pasteur":                 { x: 302, y: 217, labelSide: "right" },
  "rovereto":                { x: 304, y: 204, labelSide: "right" },
  "turro":                   { x: 307, y: 191, labelSide: "right" },
  "gorla":                   { x: 310, y: 174, labelSide: "right" },
  "precotto":                { x: 314, y: 160, labelSide: "right" },
  "villa-san-giovanni":      { x: 317, y: 145, labelSide: "right" },
  "sesto-marelli":           { x: 320, y: 129, labelSide: "right" },
  "sesto-rondo":             { x: 327, y: 100, labelSide: "right" },
  "sesto-1-maggio-fs":       { x: 340, y: 80,  labelSide: "right" },

  // ── M2 SW (Abbiategrasso branch) ─────────────────────────────────────────────
  "abbiategrasso":           { x: 234, y: 387, labelSide: "right" },
  // famagosta is shared with Assago branch — defined below
  "assago-milanofiori-nord": { x: 158, y: 438, labelSide: "right" },
  "assago-milanofiori-forum":{ x: 142, y: 462, labelSide: "right" },

  // ── M2 SW shared section (up to Cadorna) ─────────────────────────────────────
  "famagosta":               { x: 210, y: 367, labelSide: "right" },
  "romolo":                  { x: 210, y: 349, labelSide: "right" },
  "porta-genova-fs":         { x: 215, y: 328, labelSide: "right" },
  "sant-agostino":           { x: 215, y: 311, labelSide: "right" },
  // sant-ambrogio is M2+M4 interchange — defined below
  // cadorna-fn is M1+M2 interchange — defined below
  "lanza":                   { x: 234, y: 268, labelSide: "left"  },
  "moscova":                 { x: 238, y: 253, labelSide: "left"  },
  // garibaldi-fs is M2+M5 interchange — defined below
  "gioia":                   { x: 258, y: 233, labelSide: "right" },
  // centrale-fs is M2+M3 interchange — defined below
  "caiazzo":                 { x: 285, y: 232, labelSide: "right" },
  // loreto is M1+M2 interchange — defined below
  "piola":                   { x: 317, y: 243, labelSide: "bottom"},
  "lambrate-fs":             { x: 333, y: 235, labelSide: "right" },
  "udine":                   { x: 338, y: 216, labelSide: "right" },
  "cimiano":                 { x: 346, y: 192, labelSide: "right" },
  "crescenzago":             { x: 359, y: 178, labelSide: "right" },
  "cascina-gobba":           { x: 382, y: 161, labelSide: "bottom"},  // M2 branch point

  // ── M2 E Gessate branch ───────────────────────────────────────────────────────
  "vimodrone":               { x: 430, y: 155, labelSide: "right" },
  "cascina-burrona":         { x: 453, y: 150, labelSide: "right" },
  "cernusco-sul-naviglio":   { x: 516, y: 140, labelSide: "right" },
  "villa-fiorita":           { x: 544, y: 136, labelSide: "right" },
  "cassina-de-pecchi":       { x: 577, y: 133, labelSide: "right" },
  "bussero":                 { x: 601, y: 124, labelSide: "right" },
  "villa-pompea":            { x: 618, y: 117, labelSide: "right" },
  "gorgonzola":              { x: 653, y: 93,  labelSide: "right" },
  "cascina-antonietta":      { x: 693, y: 78,  labelSide: "left"  },
  "gessate":                 { x: 716, y: 68,  labelSide: "left"  },

  // ── M2 E Cologno Nord branch ─────────────────────────────────────────────────
  "cologno-sud":             { x: 409, y: 123, labelSide: "left"  },
  "cologno-centro":          { x: 425, y: 103, labelSide: "left"  },
  "cologno-nord":            { x: 440, y: 86,  labelSide: "left"  },

  // ── M3 (N→S, roughly vertical) ───────────────────────────────────────────────
  "comasina":                { x: 218, y: 116, labelSide: "right" },
  "affori-fn":               { x: 218, y: 132, labelSide: "right" },
  "affori-centro":           { x: 218, y: 150, labelSide: "right" },
  "dergano":                 { x: 229, y: 172, labelSide: "right" },
  "maciachini":              { x: 239, y: 194, labelSide: "right" },
  // zara is M3+M5 interchange — defined below
  "sondrio":                 { x: 260, y: 218, labelSide: "right" },
  // centrale-fs is M2+M3 interchange — defined below
  "repubblica":              { x: 263, y: 247, labelSide: "right" },
  "turati":                  { x: 258, y: 260, labelSide: "right" },
  "montenapoleone":          { x: 254, y: 274, labelSide: "right" },
  // duomo is M1+M3 interchange — defined below
  "missori":                 { x: 247, y: 300, labelSide: "left"  },
  "crocetta":                { x: 258, y: 312, labelSide: "right" },
  "porta-romana":            { x: 274, y: 328, labelSide: "right" },
  "lodi-tibb":               { x: 288, y: 344, labelSide: "right" },
  "brenta":                  { x: 302, y: 356, labelSide: "right" },
  "corvetto":                { x: 312, y: 366, labelSide: "right" },
  "porto-di-mare":           { x: 325, y: 376, labelSide: "right" },
  "rogoredo-fs":             { x: 340, y: 385, labelSide: "right" },
  "san-donato":              { x: 374, y: 395, labelSide: "right" },

  // ── M4 (W→E, slight diagonal) ────────────────────────────────────────────────
  // Western arm shifted left ~20px from raw to separate from M2 SW
  "san-cristoforo":          { x: 112, y: 355, labelSide: "left"  },
  "segneri":                 { x: 120, y: 345, labelSide: "left"  },
  "gelsomini":               { x: 130, y: 336, labelSide: "left"  },
  "frattini":                { x: 142, y: 329, labelSide: "left"  },
  "tolstoj":                 { x: 154, y: 322, labelSide: "left"  },
  "bolivar":                 { x: 165, y: 318, labelSide: "left"  },
  "california":              { x: 178, y: 313, labelSide: "left"  },
  "coni-zugna":              { x: 190, y: 308, labelSide: "left"  },
  // sant-ambrogio is M2+M4 interchange — defined below
  // M4 east of Sant'Ambrogio: pushed down slightly from raw to separate from M3
  "de-amicis":               { x: 226, y: 313, labelSide: "left"  },
  "vetra":                   { x: 235, y: 319, labelSide: "left"  },
  "santa-sofia":             { x: 247, y: 322, labelSide: "left"  },
  "sforza-policlinico":      { x: 260, y: 308, labelSide: "left"  },
  // san-babila is M1+M4 interchange — defined below
  "tricolore":               { x: 282, y: 279, labelSide: "bottom"},
  "dateo":                   { x: 302, y: 279, labelSide: "bottom"},
  "susa":                    { x: 315, y: 279, labelSide: "top"   },
  "argonne":                 { x: 328, y: 279, labelSide: "top"   },
  "stazione-forlanini":      { x: 336, y: 289, labelSide: "bottom"},
  "repetti":                 { x: 344, y: 295, labelSide: "bottom"},
  "linate-aeroporto":        { x: 415, y: 295, labelSide: "right" },

  // ── M5 (San Siro → Bignami, diagonal SW→NE) ───────────────────────────────────
  "san-siro-stadio":         { x: 113, y: 262, labelSide: "left"  },
  "san-siro-ippodromo":      { x: 133, y: 261, labelSide: "bottom"},
  "segesta":                 { x: 150, y: 258, labelSide: "bottom"},
  // lotto is M1+M5 interchange — defined below
  "portello":                { x: 175, y: 244, labelSide: "bottom"},
  "tre-torri":               { x: 185, y: 252, labelSide: "bottom"},
  "domodossola":             { x: 196, y: 242, labelSide: "top"   },
  "gerusalemme":             { x: 205, y: 240, labelSide: "top"   },
  "cenisio":                 { x: 214, y: 232, labelSide: "top"   },
  "monumentale":             { x: 229, y: 240, labelSide: "top"   },
  // garibaldi-fs is M2+M5 interchange — defined below
  "isola":                   { x: 251, y: 228, labelSide: "right" },
  // zara is M3+M5 interchange — defined below
  "marche":                  { x: 258, y: 204, labelSide: "right" },
  "istria":                  { x: 263, y: 188, labelSide: "right" },
  "ca-granda":               { x: 270, y: 174, labelSide: "right" },
  "bicocca":                 { x: 278, y: 152, labelSide: "right" },
  "ponale":                  { x: 285, y: 133, labelSide: "right" },
  "bignami-parco-nord":      { x: 291, y: 117, labelSide: "right" },

  // ── Interchanges (canonical position, used by both lines) ────────────────────
  "lotto":                   { x: 161, y: 248, labelSide: "top"   },   // M1 + M5
  "cadorna-fn":              { x: 219, y: 281, labelSide: "left"  },   // M1 + M2
  "duomo":                   { x: 250, y: 295, labelSide: "bottom"},   // M1 + M3
  "san-babila":              { x: 269, y: 286, labelSide: "right" },   // M1 + M4
  "loreto":                  { x: 304, y: 228, labelSide: "top"   },   // M1 + M2
  "sant-ambrogio":           { x: 212, y: 302, labelSide: "left"  },   // M2 + M4
  "garibaldi-fs":            { x: 239, y: 233, labelSide: "top"   },   // M2 + M5
  "centrale-fs":             { x: 279, y: 232, labelSide: "right" },   // M2 + M3
  "zara":                    { x: 255, y: 206, labelSide: "right" },   // M3 + M5
};
