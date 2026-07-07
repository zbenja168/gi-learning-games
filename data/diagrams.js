/* Original schematic anatomy diagrams (inline SVG) for the "Label the Diagram" game.
   Each diagram: { title, viewBox, art (SVG markup), labels:[{text,x,y}] }.
   (x,y) is the target point (in viewBox units) the correct label must be dropped on.
   Diagrams are original schematic line-art — not reproductions of any source figure. */
(function () {
  var S = {}; // diagram definitions

  /* ---------------- Digestive tract overview ---------------- */
  S.tract = {
    title: "The Digestive Tract",
    viewBox: "0 0 720 650",
    art: `
      <rect x="0" y="0" width="720" height="650" fill="none"/>
      <!-- oral cavity -->
      <ellipse cx="360" cy="46" rx="34" ry="22" fill="#2a3a4b" stroke="#cdd9e6" stroke-width="2.5"/>
      <!-- esophagus -->
      <path d="M360 68 L360 206" stroke="#e08a5b" stroke-width="17" fill="none" stroke-linecap="round"/>
      <!-- liver -->
      <path d="M432 150 Q 560 118 652 172 Q 660 220 588 246 Q 498 258 446 226 Q 424 192 432 150 Z" fill="#6b3f36" stroke="#cdd9e6" stroke-width="2.5"/>
      <!-- gallbladder -->
      <ellipse cx="472" cy="262" rx="15" ry="21" fill="#3f7d4f" stroke="#cdd9e6" stroke-width="2.5"/>
      <!-- stomach -->
      <path d="M360 206 C 300 206 282 250 300 288 C 314 322 362 328 396 304 C 372 300 342 288 342 256 C 342 230 352 216 360 206 Z" fill="#8a4a3f" stroke="#cdd9e6" stroke-width="2.5"/>
      <!-- pancreas -->
      <path d="M300 322 Q 380 300 466 320 Q 430 336 360 332 Q 326 330 300 322 Z" fill="#c9a24a" stroke="#cdd9e6" stroke-width="2.5"/>
      <!-- large intestine frame -->
      <path d="M300 522 L262 502 L256 352 L496 346 L490 502 L470 514" fill="none" stroke="#d3b24b" stroke-width="22" stroke-linejoin="round" stroke-linecap="round" opacity="0.92"/>
      <!-- cecum -->
      <circle cx="486" cy="516" r="16" fill="#d3b24b" stroke="#cdd9e6" stroke-width="2"/>
      <!-- small intestine coil -->
      <path d="M362 356 C 300 366 300 404 362 404 C 424 404 424 442 362 442 C 300 442 300 480 362 480 C 408 480 420 470 424 462" fill="none" stroke="#e0a24d" stroke-width="15" stroke-linecap="round"/>
      <!-- rectum -->
      <path d="M322 522 L346 606" stroke="#8a4a3f" stroke-width="18" fill="none" stroke-linecap="round"/>
    `,
    labels: [
      { text: "Esophagus", x: 360, y: 150 },
      { text: "Liver", x: 558, y: 190 },
      { text: "Stomach", x: 312, y: 262 },
      { text: "Gallbladder", x: 472, y: 262 },
      { text: "Pancreas", x: 400, y: 322 },
      { text: "Small intestine", x: 362, y: 422 },
      { text: "Large intestine", x: 268, y: 420 },
      { text: "Rectum", x: 336, y: 566 }
    ]
  };

  /* ---------------- GI wall layers (histology) ---------------- */
  S.wall = {
    title: "Layers of the GI Tract Wall",
    viewBox: "0 0 640 430",
    art: `
      <!-- lumen -->
      <rect x="80" y="34" width="470" height="52" fill="#12202c" stroke="#33465a" stroke-width="2"/>
      <!-- villi on mucosa -->
      <g fill="#c76b7a" stroke="#e39aa6" stroke-width="1">
        <path d="M95 86 q10 -30 20 0 z"/><path d="M120 86 q10 -30 20 0 z"/><path d="M145 86 q10 -30 20 0 z"/>
        <path d="M170 86 q10 -30 20 0 z"/><path d="M195 86 q10 -30 20 0 z"/><path d="M220 86 q10 -30 20 0 z"/>
        <path d="M245 86 q10 -30 20 0 z"/><path d="M270 86 q10 -30 20 0 z"/><path d="M295 86 q10 -30 20 0 z"/>
        <path d="M320 86 q10 -30 20 0 z"/><path d="M345 86 q10 -30 20 0 z"/><path d="M370 86 q10 -30 20 0 z"/>
        <path d="M395 86 q10 -30 20 0 z"/><path d="M420 86 q10 -30 20 0 z"/><path d="M445 86 q10 -30 20 0 z"/>
        <path d="M470 86 q10 -30 20 0 z"/><path d="M495 86 q10 -30 20 0 z"/><path d="M520 86 q10 -30 20 0 z"/>
      </g>
      <rect x="80" y="86" width="470" height="30" fill="#b0596a"/>            <!-- mucosa base -->
      <rect x="80" y="116" width="470" height="46" fill="#caa06a"/>           <!-- submucosa -->
      <rect x="80" y="162" width="470" height="40" fill="#a35a4f"/>           <!-- inner circular muscle -->
      <rect x="80" y="202" width="470" height="40" fill="#8f4a41"/>           <!-- outer longitudinal muscle -->
      <rect x="80" y="242" width="470" height="20" fill="#5a6b7a"/>           <!-- serosa -->
      <!-- plexus nodes -->
      <circle cx="300" cy="139" r="8" fill="#9b7bea" stroke="#fff" stroke-width="1.5"/>  <!-- submucosal -->
      <circle cx="300" cy="202" r="8" fill="#35c9df" stroke="#fff" stroke-width="1.5"/>  <!-- myenteric -->
      <line x1="80" y1="116" x2="550" y2="116" stroke="#1a2733" stroke-width="1"/>
      <line x1="80" y1="162" x2="550" y2="162" stroke="#1a2733" stroke-width="1"/>
      <line x1="80" y1="242" x2="550" y2="242" stroke="#1a2733" stroke-width="1"/>
    `,
    labels: [
      { text: "Lumen", x: 315, y: 58 },
      { text: "Mucosa", x: 315, y: 100 },
      { text: "Submucosa", x: 430, y: 139 },
      { text: "Muscularis externa", x: 430, y: 202 },
      { text: "Serosa", x: 430, y: 252 },
      { text: "Submucosal (Meissner) plexus", x: 300, y: 139 },
      { text: "Myenteric (Auerbach) plexus", x: 300, y: 202 }
    ]
  };

  /* ---------------- Arterial supply (foregut/midgut/hindgut) ---------------- */
  S.arteries = {
    title: "Arterial Supply of the Gut",
    viewBox: "0 0 640 540",
    art: `
      <!-- aorta -->
      <line x1="140" y1="50" x2="140" y2="470" stroke="#e5484d" stroke-width="20" stroke-linecap="round"/>
      <!-- branches -->
      <path d="M140 140 H 330" stroke="#e5484d" stroke-width="9" fill="none"/>
      <path d="M140 260 H 330" stroke="#e5484d" stroke-width="9" fill="none"/>
      <path d="M140 380 H 330" stroke="#e5484d" stroke-width="9" fill="none"/>
      <!-- gut regions -->
      <rect x="360" y="86"  width="220" height="108" rx="14" fill="#f26722" opacity="0.85" stroke="#ffd0b3" stroke-width="2"/>
      <rect x="360" y="210" width="220" height="108" rx="14" fill="#35c9df" opacity="0.80" stroke="#bfe8ef" stroke-width="2"/>
      <rect x="360" y="334" width="220" height="108" rx="14" fill="#9b7bea" opacity="0.82" stroke="#d9c8ff" stroke-width="2"/>
      <text x="470" y="128" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#301608">stomach · liver</text>
      <text x="470" y="150" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#301608">spleen · duodenum</text>
      <text x="470" y="252" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#08303a">small intestine to</text>
      <text x="470" y="274" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#08303a">proximal 2/3 colon</text>
      <text x="470" y="378" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#1c1233">distal 1/3 colon</text>
      <text x="470" y="400" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#1c1233">to rectum</text>
    `,
    labels: [
      { text: "Abdominal aorta", x: 140, y: 300 },
      { text: "Celiac trunk", x: 250, y: 140 },
      { text: "Superior mesenteric artery", x: 250, y: 260 },
      { text: "Inferior mesenteric artery", x: 250, y: 380 },
      { text: "Foregut", x: 400, y: 110 },
      { text: "Midgut", x: 400, y: 234 },
      { text: "Hindgut", x: 400, y: 358 }
    ]
  };

  /* ---------------- Liver lobule ---------------- */
  S.lobule = {
    title: "The Hepatic Lobule",
    viewBox: "0 0 560 560",
    art: `
      <!-- hexagon lobule -->
      <polygon points="280,90 445,185 445,375 280,470 115,375 115,185"
        fill="#4a2b26" stroke="#cdd9e6" stroke-width="3"/>
      <!-- sinusoid lines from vertices to center -->
      <g stroke="#c98" stroke-width="2" opacity="0.6">
        <line x1="280" y1="90" x2="280" y2="280"/><line x1="445" y1="185" x2="280" y2="280"/>
        <line x1="445" y1="375" x2="280" y2="280"/><line x1="280" y1="470" x2="280" y2="280"/>
        <line x1="115" y1="375" x2="280" y2="280"/><line x1="115" y1="185" x2="280" y2="280"/>
      </g>
      <!-- hepatocyte hint plates -->
      <g stroke="#7a4a40" stroke-width="1.5" opacity="0.7">
        <circle cx="210" cy="230" r="0"/>
      </g>
      <!-- central vein -->
      <circle cx="280" cy="280" r="18" fill="#3aa0ff" stroke="#fff" stroke-width="2"/>
      <!-- portal triads at 6 vertices (artery=red, vein=blue, bile=green) -->
      <g stroke="#fff" stroke-width="1.2">
        <!-- enlarged top triad (spread for labeling) -->
        <line x1="238" y1="104" x2="322" y2="104" stroke="#cdd9e6" stroke-width="1" opacity="0.4"/>
        <circle cx="238" cy="104" r="9" fill="#e5484d"/>
        <circle cx="280" cy="80" r="9" fill="#3a6fff"/>
        <circle cx="322" cy="104" r="9" fill="#2fbf71"/>
        <!-- other 5 triads (small clusters) -->
        <g>
          <circle cx="438" cy="178" r="5" fill="#e5484d"/><circle cx="452" cy="182" r="5" fill="#3a6fff"/><circle cx="445" cy="194" r="5" fill="#2fbf71"/>
          <circle cx="438" cy="368" r="5" fill="#e5484d"/><circle cx="452" cy="372" r="5" fill="#3a6fff"/><circle cx="445" cy="384" r="5" fill="#2fbf71"/>
          <circle cx="273" cy="470" r="5" fill="#e5484d"/><circle cx="287" cy="470" r="5" fill="#3a6fff"/><circle cx="280" cy="482" r="5" fill="#2fbf71"/>
          <circle cx="108" cy="368" r="5" fill="#e5484d"/><circle cx="122" cy="372" r="5" fill="#3a6fff"/><circle cx="115" cy="384" r="5" fill="#2fbf71"/>
          <circle cx="108" cy="178" r="5" fill="#e5484d"/><circle cx="122" cy="182" r="5" fill="#3a6fff"/><circle cx="115" cy="194" r="5" fill="#2fbf71"/>
        </g>
      </g>
    `,
    labels: [
      { text: "Central vein", x: 280, y: 280 },
      { text: "Portal triad", x: 445, y: 185 },
      { text: "Hepatic artery (branch)", x: 238, y: 104 },
      { text: "Portal vein (branch)", x: 280, y: 80 },
      { text: "Bile duct", x: 322, y: 104 },
      { text: "Sinusoid", x: 360, y: 232 },
      { text: "Hepatocytes", x: 200, y: 330 }
    ]
  };

  /* ---------------- Biliary tree ---------------- */
  S.biliary = {
    title: "The Biliary Tree",
    viewBox: "0 0 620 560",
    art: `
      <!-- liver lobes -->
      <path d="M120 60 Q 330 30 500 66 Q 520 120 430 140 Q 300 152 190 138 Q 120 120 120 60 Z" fill="#6b3f36" stroke="#cdd9e6" stroke-width="2.5"/>
      <line x1="315" y1="60" x2="315" y2="140" stroke="#4a2b26" stroke-width="3"/>
      <!-- hepatic ducts -->
      <path d="M250 140 L300 210" stroke="#3f9d5f" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M380 140 L300 210" stroke="#3f9d5f" stroke-width="8" fill="none" stroke-linecap="round"/>
      <!-- common hepatic duct -->
      <path d="M300 210 L300 262" stroke="#3f9d5f" stroke-width="9" fill="none" stroke-linecap="round"/>
      <!-- cystic duct + gallbladder -->
      <path d="M300 250 Q 360 236 402 250" stroke="#3f9d5f" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M402 250 q 40 6 40 46 q 0 40 -34 46 q -30 -4 -30 -46 q 0 -34 24 -46 Z" fill="#3f7d4f" stroke="#cdd9e6" stroke-width="2.5"/>
      <!-- common bile duct -->
      <path d="M300 262 L300 420" stroke="#3f9d5f" stroke-width="9" fill="none" stroke-linecap="round"/>
      <!-- pancreas + duct -->
      <path d="M360 372 Q 470 360 540 396 Q 500 420 430 414 Q 384 408 360 396 Z" fill="#c9a24a" stroke="#cdd9e6" stroke-width="2.5"/>
      <path d="M470 398 Q 380 402 312 420" stroke="#d0803a" stroke-width="6" fill="none" stroke-linecap="round"/>
      <!-- duodenum C-loop -->
      <path d="M300 420 Q 250 430 250 480 Q 250 526 316 528" fill="none" stroke="#8a4a3f" stroke-width="20" stroke-linecap="round"/>
      <!-- ampulla -->
      <circle cx="300" cy="424" r="9" fill="#f5b545" stroke="#fff" stroke-width="1.5"/>
    `,
    labels: [
      { text: "Right hepatic duct", x: 366, y: 158 },
      { text: "Left hepatic duct", x: 262, y: 158 },
      { text: "Common hepatic duct", x: 300, y: 226 },
      { text: "Cystic duct", x: 360, y: 240 },
      { text: "Gallbladder", x: 424, y: 292 },
      { text: "Common bile duct", x: 300, y: 350 },
      { text: "Pancreatic duct", x: 440, y: 398 },
      { text: "Ampulla of Vater", x: 300, y: 424 },
      { text: "Duodenum", x: 262, y: 486 }
    ]
  };

  /* ---------------- Embryonic gut tube ---------------- */
  S.guttube = {
    title: "The Primitive Gut Tube",
    viewBox: "0 0 680 440",
    art: `
      <!-- foregut (vertical, orange) -->
      <path d="M150 60 L150 210" stroke="#f26722" stroke-width="26" fill="none" stroke-linecap="round"/>
      <!-- stomach dilation -->
      <path d="M150 130 q 44 -6 40 34 q -4 30 -40 26 Z" fill="#f26722" stroke="#ffd0b3" stroke-width="2"/>
      <!-- midgut loop (cyan) -->
      <path d="M150 210 Q 150 320 300 330 Q 470 340 470 210" stroke="#35c9df" stroke-width="26" fill="none" stroke-linecap="round"/>
      <!-- vitelline duct at apex -->
      <line x1="300" y1="332" x2="300" y2="404" stroke="#35c9df" stroke-width="9" stroke-dasharray="7 6"/>
      <circle cx="300" cy="404" r="10" fill="#12202c" stroke="#35c9df" stroke-width="3"/>
      <!-- hindgut (purple) -->
      <path d="M470 210 L470 90 Q 470 60 520 60 L600 60" stroke="#9b7bea" stroke-width="26" fill="none" stroke-linecap="round"/>
      <!-- cloaca end -->
      <circle cx="600" cy="60" r="14" fill="#9b7bea" stroke="#d9c8ff" stroke-width="2"/>
    `,
    labels: [
      { text: "Foregut", x: 150, y: 90 },
      { text: "Stomach", x: 190, y: 150 },
      { text: "Midgut", x: 300, y: 328 },
      { text: "Vitelline duct", x: 300, y: 380 },
      { text: "Hindgut", x: 470, y: 140 }
    ]
  };

  /* ---------------- topic → diagram mapping ---------------- */
  window.GI_DIAGRAMS = {
    tab_1:  S.tract,
    tab_5:  S.tract,
    tab_2:  S.wall,
    tab_4:  S.arteries,
    tab_16: S.lobule,
    tab_14: S.biliary,
    tab_6:  S.guttube
  };
})();
