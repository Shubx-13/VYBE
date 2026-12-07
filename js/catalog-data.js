/* VYBE Wardrobe Catalog — 5 occasions x Women (5 items) & Men (4 items) = 45 pieces */
window.VYBE_OCCASIONS = [
    { id: "dinner-date", label: "dinner date ?", color: "#FF3274", tagline: "we have your back for your premium drip !" },
    { id: "concert", label: "concert ?", color: "#6739C0", tagline: "just have the perfect attire!" },
    { id: "party", label: "party ?", color: "#FF7649", tagline: "one night. one killer look" },
    { id: "long-trip", label: "long trip?", color: "#2c38c6", tagline: "comfortable. cool. always on the go." },
    { id: "night-out", label: "night out?", color: "#B757C2", tagline: "sharp. statement. unforgettable." }
];

window.VYBE_CATALOG = [
    // ================= 01 · DINNER DATE (WOMEN: 5) =================
    {
        id: "w-dd-kit",
        name: "candlelight satin slip kit",
        occasion: "dinner-date",
        gender: "women",
        category: "full-kits",
        price: 3200,
        image: "images/poster/cutout-dinner.webp",
        accent: "#FF3274",
        isCutout: true,
        desc: "slit black satin dress, delicate pendant, metallic clutch & minimalist heels."
    },
    {
        id: "w-dd-upper",
        name: "noir silk cowl corset top",
        occasion: "dinner-date",
        gender: "women",
        category: "uppers",
        price: 1350,
        art: "corset",
        accent: "#FF3274",
        desc: "structured boning with a fluid silk drape tailored for evening dining."
    },
    {
        id: "w-dd-lower",
        name: "bias-cut midnight slit skirt",
        occasion: "dinner-date",
        gender: "women",
        category: "lowers",
        price: 1150,
        art: "skirt",
        accent: "#FF3274",
        desc: "ankle-grazing satin silhouette with clean side slit movement."
    },
    {
        id: "w-dd-belt",
        name: "gilded slim waist chain belt",
        occasion: "dinner-date",
        gender: "women",
        category: "belts",
        price: 499,
        art: "belt-chain",
        accent: "#FF7649",
        desc: "adjustable fine-link waist accent for slip dresses and high-waist skirts."
    },
    {
        id: "w-dd-acc",
        name: "sculpted pearl drop & micro clutch",
        occasion: "dinner-date",
        gender: "women",
        category: "accessories",
        price: 699,
        art: "clutch",
        accent: "#FF3274",
        desc: "freshwater-finish drop earrings paired with a structured evening clutch."
    },

    // ================= 01 · DINNER DATE (MEN: 4) =================
    {
        id: "m-dd-kit",
        name: "charcoal tailored dinner kit",
        occasion: "dinner-date",
        gender: "men",
        category: "full-kits",
        price: 2950,
        art: "suit-kit",
        accent: "#FF3274",
        desc: "single-breasted noir blazer, fine mock-neck knit, pleated trousers & dress belt."
    },
    {
        id: "m-dd-upper",
        name: "matte obsidian dinner blazer",
        occasion: "dinner-date",
        gender: "men",
        category: "uppers",
        price: 1650,
        art: "blazer",
        accent: "#FF7649",
        desc: "clean sharp lapels with breathable lining for candlelit evenings."
    },
    {
        id: "m-dd-lower",
        name: "slim pleated wool-blend trousers",
        occasion: "dinner-date",
        gender: "men",
        category: "lowers",
        price: 1100,
        art: "trousers",
        accent: "#6739C0",
        desc: "tapered ankle drape with crisp front pleats."
    },
    {
        id: "m-dd-acc",
        name: "full-grain buckle belt & minimal watch",
        occasion: "dinner-date",
        gender: "men",
        category: "belts",
        price: 650,
        art: "belt-leather",
        accent: "#FF7649",
        desc: "brushed steel buckle leather belt paired with a slate dial watch."
    },

    // ================= 02 · CONCERT (WOMEN: 5) =================
    {
        id: "w-co-kit",
        name: "backstage moto & cargo kit",
        occasion: "concert",
        gender: "women",
        category: "full-kits",
        price: 3600,
        image: "images/poster/cutout-concert.webp",
        accent: "#6739C0",
        isCutout: true,
        desc: "embroidered moto leather jacket, cropped rib tank, chained cargo shorts & boots."
    },
    {
        id: "w-co-upper",
        name: "embroidered punk leather jacket",
        occasion: "concert",
        gender: "women",
        category: "uppers",
        price: 1850,
        art: "biker",
        accent: "#6739C0",
        desc: "heavyweight faux-leather biker shell with statement floral-rock patches."
    },
    {
        id: "w-co-lower",
        name: "utility chain cargo shorts",
        occasion: "concert",
        gender: "women",
        category: "lowers",
        price: 1200,
        art: "cargos",
        accent: "#B757C2",
        desc: "relaxed mid-thigh cargos with detachable metal pocket chains."
    },
    {
        id: "w-co-belt",
        name: "double-grommet studded belt",
        occasion: "concert",
        gender: "women",
        category: "belts",
        price: 550,
        art: "belt-leather",
        accent: "#6739C0",
        desc: "silver eyelet strap with heavy carabiner keyring drop."
    },
    {
        id: "w-co-acc",
        name: "stage oval shades & layered chains",
        occasion: "concert",
        gender: "women",
        category: "accessories",
        price: 699,
        art: "shades",
        accent: "#B757C2",
        desc: "UV-tinted 90s oval frames with triple-tier silver curb chains."
    },

    // ================= 02 · CONCERT (MEN: 4) =================
    {
        id: "m-co-kit",
        name: "mainstage leather & cargo kit",
        occasion: "concert",
        gender: "men",
        category: "full-kits",
        price: 3150,
        art: "biker",
        accent: "#6739C0",
        desc: "distressed moto jacket, washed graphic tee, relaxed utility cargos & chain."
    },
    {
        id: "m-co-upper",
        name: "washed distressed biker jacket",
        occasion: "concert",
        gender: "men",
        category: "uppers",
        price: 1750,
        art: "biker",
        accent: "#B757C2",
        desc: "structured shoulder cut with asymmetrical zip hardware."
    },
    {
        id: "m-co-lower",
        name: "wide-leg slate utility cargos",
        occasion: "concert",
        gender: "men",
        category: "lowers",
        price: 1150,
        art: "cargos",
        accent: "#6739C0",
        desc: "multi-pocket cotton ripstop cargos built for standing-room energy."
    },
    {
        id: "m-co-acc",
        name: "heavy wallet chain & tinted shades",
        occasion: "concert",
        gender: "men",
        category: "accessories",
        price: 599,
        art: "shades",
        accent: "#6739C0",
        desc: "steel trousers chain + smoke-lens rectangle frames."
    },

    // ================= 03 · PARTY (WOMEN: 5) =================
    {
        id: "w-pa-kit",
        name: "flamingo sequin spotlight kit",
        occasion: "party",
        gender: "women",
        category: "full-kits",
        price: 3400,
        image: "images/poster/cutout-party.webp",
        accent: "#FF7649",
        isCutout: true,
        desc: "shimmering rose-pink sequin mini dress, crystal hoops & metallic clutch."
    },
    {
        id: "w-pa-upper",
        name: "rose prism sequin halter top",
        occasion: "party",
        gender: "women",
        category: "uppers",
        price: 1450,
        art: "sequin-top",
        accent: "#FF7649",
        desc: "light-catching micro sequins lined in soft breathable jersey."
    },
    {
        id: "w-pa-lower",
        name: "high-rise liquid satin mini skirt",
        occasion: "party",
        gender: "women",
        category: "lowers",
        price: 1100,
        art: "skirt",
        accent: "#FF7649",
        desc: "contoured high waist with clean wrap-front movement."
    },
    {
        id: "w-pa-belt",
        name: "crystal mesh sash waist belt",
        occasion: "party",
        gender: "women",
        category: "belts",
        price: 599,
        art: "belt-chain",
        accent: "#FF3274",
        desc: "draped rhinestone belt that catches strobe light on the floor."
    },
    {
        id: "w-pa-acc",
        name: "disco mirror micro bag & hoops",
        occasion: "party",
        gender: "women",
        category: "accessories",
        price: 750,
        art: "clutch",
        accent: "#FF7649",
        desc: "sparkling mini top-handle bag with lightweight statement hoops."
    },

    // ================= 03 · PARTY (MEN: 4) =================
    {
        id: "m-pa-kit",
        name: "midnight shimmer camp-collar kit",
        occasion: "party",
        gender: "men",
        category: "full-kits",
        price: 2750,
        art: "shirt-kit",
        accent: "#FF7649",
        desc: "burgundy-noir sheen camp shirt, relaxed black slacks, belt & steel pendant."
    },
    {
        id: "m-pa-upper",
        name: "crimson-noir satin party shirt",
        occasion: "party",
        gender: "men",
        category: "uppers",
        price: 1300,
        art: "shirt",
        accent: "#FF7649",
        desc: "fluid Cuban-collar drape with subtle tonal sheen."
    },
    {
        id: "m-pa-lower",
        name: "relaxed draped black party slacks",
        occasion: "party",
        gender: "men",
        category: "lowers",
        price: 1050,
        art: "trousers",
        accent: "#FF3274",
        desc: "comfortable mid-rise fit with clean straight-leg silhouette."
    },
    {
        id: "m-pa-acc",
        name: "brushed buckle belt & layered chain",
        occasion: "party",
        gender: "men",
        category: "belts",
        price: 599,
        art: "belt-leather",
        accent: "#FF7649",
        desc: "sleek monochrome belt paired with a fine curb necklace."
    },

    // ================= 04 · LONG TRIP (WOMEN: 5) =================
    {
        id: "w-lt-kit",
        name: "jetsetter cargo & linen kit",
        occasion: "long-trip",
        gender: "women",
        category: "full-kits",
        price: 2600,
        image: "images/poster/cutout-trip.webp",
        accent: "#2c38c6",
        isCutout: true,
        desc: "sand linen overshirt, crisp tee, utility cargos, travel backpack & aviators."
    },
    {
        id: "w-lt-upper",
        name: "oatmeal utility linen overshirt",
        occasion: "long-trip",
        gender: "women",
        category: "uppers",
        price: 1100,
        art: "overshirt",
        accent: "#2c38c6",
        desc: "wrinkle-resistant cotton-linen shacket with twin chest pockets."
    },
    {
        id: "w-lt-lower",
        name: "khaki relaxed travel cargos",
        occasion: "long-trip",
        gender: "women",
        category: "lowers",
        price: 1050,
        art: "cargos",
        accent: "#2c38c6",
        desc: "airy twill trousers with deep passport-ready side pockets."
    },
    {
        id: "w-lt-belt",
        name: "woven tan explorer belt",
        occasion: "long-trip",
        gender: "women",
        category: "belts",
        price: 450,
        art: "belt-leather",
        accent: "#FF7649",
        desc: "micro-adjustable braided webbing belt built for long transit days."
    },
    {
        id: "w-lt-acc",
        name: "matte travel pack & polarized shades",
        occasion: "long-trip",
        gender: "women",
        category: "accessories",
        price: 799,
        art: "backpack",
        accent: "#2c38c6",
        desc: "lightweight carry-on rucksack paired with polarized sun frames."
    },

    // ================= 04 · LONG TRIP (MEN: 4) =================
    {
        id: "m-lt-kit",
        name: "coastal transit linen kit",
        occasion: "long-trip",
        gender: "men",
        category: "full-kits",
        price: 2450,
        art: "overshirt",
        accent: "#2c38c6",
        desc: "sand overshirt, heavyweight cotton tee, tan cargos, braided belt & duffle."
    },
    {
        id: "m-lt-upper",
        name: "sandstone relaxed overshirt",
        occasion: "long-trip",
        gender: "men",
        category: "uppers",
        price: 1150,
        art: "overshirt",
        accent: "#2c38c6",
        desc: "breathable travel layer crafted for flights and coastal walks."
    },
    {
        id: "m-lt-lower",
        name: "stretch khaki tapered cargos",
        occasion: "long-trip",
        gender: "men",
        category: "lowers",
        price: 1000,
        art: "cargos",
        accent: "#2c38c6",
        desc: "articulated knees and soft waistband for all-day transit comfort."
    },
    {
        id: "m-lt-acc",
        name: "cabin weekender duffle & shades",
        occasion: "long-trip",
        gender: "men",
        category: "accessories",
        price: 750,
        art: "backpack",
        accent: "#FF7649",
        desc: "overhead-bin sized canvas duffle with polarized frames."
    },

    // ================= 05 · NIGHT OUT (WOMEN: 5) =================
    {
        id: "w-no-kit",
        name: "skyline leather & blazer kit",
        occasion: "night-out",
        gender: "women",
        category: "full-kits",
        price: 3900,
        image: "images/poster/cutout-night.webp",
        accent: "#B757C2",
        isCutout: true,
        desc: "sharp noir blazer, hook-eye corset, glossy faux-leather pants & chain bag."
    },
    {
        id: "w-no-upper",
        name: "structured noir power blazer + corset",
        occasion: "night-out",
        gender: "women",
        category: "uppers",
        price: 1950,
        art: "blazer",
        accent: "#FF3274",
        desc: "tailored sharp shoulders paired with a sculpted satin corset."
    },
    {
        id: "w-no-lower",
        name: "high-gloss midnight leather pants",
        occasion: "night-out",
        gender: "women",
        category: "lowers",
        price: 1550,
        art: "trousers",
        accent: "#6739C0",
        desc: "sleek straight-cut vegan leather trousers with high-shine finish."
    },
    {
        id: "w-no-belt",
        name: "chrome-buckle corset waist belt",
        occasion: "night-out",
        gender: "women",
        category: "belts",
        price: 599,
        art: "belt-leather",
        accent: "#FF3274",
        desc: "wide sculpted belt with polished silver D-ring buckle."
    },
    {
        id: "w-no-acc",
        name: "gold-chain crossbody & cuff watch",
        occasion: "night-out",
        gender: "women",
        category: "accessories",
        price: 850,
        art: "clutch",
        accent: "#6739C0",
        desc: "quilted micro crossbody with heavy link strap & silver cuff."
    },

    // ================= 05 · NIGHT OUT (MEN: 4) =================
    {
        id: "m-no-kit",
        name: "midnight skyline trench kit",
        occasion: "night-out",
        gender: "men",
        category: "full-kits",
        price: 3500,
        art: "suit-kit",
        accent: "#6739C0",
        desc: "tailored black overcoat, fitted knit tee, coated slim denim & steel chain."
    },
    {
        id: "m-no-upper",
        name: "tailored noir statement overcoat",
        occasion: "night-out",
        gender: "men",
        category: "uppers",
        price: 1850,
        art: "blazer",
        accent: "#6739C0",
        desc: "sharp city silhouette with matte buttons and clean drape."
    },
    {
        id: "m-no-lower",
        name: "waxed midnight slim denim",
        occasion: "night-out",
        gender: "men",
        category: "lowers",
        price: 1300,
        art: "trousers",
        accent: "#FF3274",
        desc: "subtle coated sheen tailored for rooftop and late-night looks."
    },
    {
        id: "m-no-acc",
        name: "monochrome buckle belt & steel ring set",
        occasion: "night-out",
        gender: "men",
        category: "accessories",
        price: 650,
        art: "belt-chain",
        accent: "#6739C0",
        desc: "matte black hardware belt with brushed steel curb chain."
    }
];

/* Crisp custom editorial SVG garment art for items without separate photography */
window.renderGarmentSvg = function (artType, accent) {
    const c = accent || "#FF7649";
    const shapes = {
        blazer: `<path d="M46 42 L74 28 L100 48 L126 28 L154 42 L170 92 L148 98 L142 66 L140 164 L60 164 L58 66 L52 98 L30 92 Z" fill="#18181c" stroke="${c}" stroke-width="2.5"/><path d="M84 34 L100 84 L116 34" fill="none" stroke="#f6f0e6" stroke-width="2"/>`,
        "suit-kit": `<path d="M44 38 L74 24 L100 44 L126 24 L156 38 L168 88 L148 92 L142 62 L140 130 L60 130 L58 62 L52 92 L32 88 Z" fill="#17171b" stroke="${c}" stroke-width="2.5"/><path d="M64 132 L136 132 L132 178 L104 178 L100 148 L96 178 L68 178 Z" fill="#23232a" stroke="#f6f0e6" stroke-width="1.6"/>`,
        biker: `<path d="M44 40 L76 26 L100 42 L124 26 L156 40 L172 96 L148 102 L142 66 L142 158 L58 158 L58 66 L52 102 L28 96 Z" fill="#131316" stroke="${c}" stroke-width="2.8"/><line x1="90" y1="42" x2="112" y2="156" stroke="${c}" stroke-width="2.2"/><circle cx="72" cy="78" r="7" fill="#FF7649" opacity="0.85"/><circle cx="128" cy="96" r="6" fill="#FF3274" opacity="0.85"/>`,
        corset: `<path d="M64 46 Q82 62 100 50 Q118 62 136 46 L142 132 Q100 154 58 132 Z" fill="#16161a" stroke="${c}" stroke-width="2.6"/><line x1="100" y1="52" x2="100" y2="142" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 4"/><line x1="70" y1="30" x2="72" y2="48" stroke="#16161a" stroke-width="3"/><line x1="130" y1="30" x2="128" y2="48" stroke="#16161a" stroke-width="3"/>`,
        "sequin-top": `<path d="M66 44 Q100 62 134 44 L144 138 L56 138 Z" fill="#FF3274" stroke="#16161a" stroke-width="2.2"/><circle cx="82" cy="80" r="3" fill="#fff"/><circle cx="110" cy="92" r="3" fill="#fff"/><circle cx="94" cy="112" r="3.5" fill="#fff"/><circle cx="122" cy="74" r="2.5" fill="#fff"/>`,
        overshirt: `<path d="M44 42 L78 28 L100 40 L122 28 L156 42 L170 98 L148 104 L142 68 L142 162 L58 162 L58 68 L52 104 L30 98 Z" fill="#dfd2be" stroke="#222" stroke-width="2.2"/><rect x="68" y="66" width="22" height="24" rx="3" fill="none" stroke="${c}" stroke-width="1.8"/><rect x="110" y="66" width="22" height="24" rx="3" fill="none" stroke="${c}" stroke-width="1.8"/>`,
        shirt: `<path d="M48 42 L78 28 L100 46 L122 28 L152 42 L168 88 L146 94 L140 66 L140 160 L60 160 L60 66 L54 94 L32 88 Z" fill="#2a1620" stroke="${c}" stroke-width="2.4"/><line x1="100" y1="46" x2="100" y2="160" stroke="${c}" stroke-width="1.6"/>`,
        "shirt-kit": `<path d="M48 38 L78 26 L100 42 L122 26 L152 38 L166 84 L144 90 L140 62 L140 124 L60 124 L60 62 L56 90 L34 84 Z" fill="#2b141f" stroke="${c}" stroke-width="2.4"/><path d="M64 128 L136 128 L132 178 L104 178 L100 146 L96 178 L68 178 Z" fill="#17171b" stroke="#222" stroke-width="1.8"/>`,
        skirt: `<path d="M66 36 L134 36 L152 164 L106 164 L104 114 L92 164 L48 164 Z" fill="#16161a" stroke="${c}" stroke-width="2.5"/><rect x="66" y="36" width="68" height="12" fill="${c}" opacity="0.85"/>`,
        trousers: `<path d="M62 28 L138 28 L146 174 L106 174 L100 84 L94 174 L54 174 Z" fill="#19191f" stroke="${c}" stroke-width="2.4"/><line x1="62" y1="42" x2="138" y2="42" stroke="${c}" stroke-width="1.8"/>`,
        cargos: `<path d="M60 28 L140 28 L148 172 L106 172 L100 86 L94 172 L52 172 Z" fill="#cab89c" stroke="#1c1c20" stroke-width="2.2"/><rect x="48" y="88" width="18" height="34" rx="4" fill="#b7a385" stroke="${c}" stroke-width="1.8"/><rect x="134" y="88" width="18" height="34" rx="4" fill="#b7a385" stroke="${c}" stroke-width="1.8"/>`,
        "belt-leather": `<ellipse cx="100" cy="100" rx="64" ry="30" fill="none" stroke="#18181c" stroke-width="14"/><ellipse cx="100" cy="100" rx="64" ry="30" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="10 6"/><rect x="148" y="84" width="24" height="32" rx="5" fill="#d8d4ce" stroke="#18181c" stroke-width="2.5"/>`,
        "belt-chain": `<ellipse cx="100" cy="96" rx="62" ry="26" fill="none" stroke="${c}" stroke-width="5" stroke-dasharray="8 5"/><path d="M138 110 Q158 140 132 162" fill="none" stroke="#18181c" stroke-width="4" stroke-dasharray="6 4"/><circle cx="132" cy="162" r="6" fill="${c}"/>`,
        clutch: `<rect x="44" y="76" width="112" height="72" rx="14" fill="#17171b" stroke="${c}" stroke-width="2.6"/><path d="M44 90 L100 120 L156 90" fill="none" stroke="${c}" stroke-width="2.2"/><path d="M72 76 Q100 32 128 76" fill="none" stroke="#17171b" stroke-width="4" stroke-dasharray="6 4"/>`,
        shades: `<rect x="34" y="80" width="56" height="38" rx="16" fill="#141418" stroke="${c}" stroke-width="2.8"/><rect x="110" y="80" width="56" height="38" rx="16" fill="#141418" stroke="${c}" stroke-width="2.8"/><path d="M90 94 Q100 86 110 94" fill="none" stroke="${c}" stroke-width="3"/><path d="M38 140 Q100 176 162 140" fill="none" stroke="#18181c" stroke-width="4" stroke-dasharray="7 5"/>`,
        backpack: `<rect x="56" y="54" width="88" height="110" rx="22" fill="#1f2026" stroke="${c}" stroke-width="2.5"/><path d="M82 54 Q100 30 118 54" fill="none" stroke="#1f2026" stroke-width="5"/><rect x="70" y="106" width="60" height="40" rx="10" fill="#2d2f38" stroke="${c}" stroke-width="1.8"/>`
    };
    const body = shapes[artType] || shapes.blazer;
    return `<svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true">${body}</svg>`;
};
