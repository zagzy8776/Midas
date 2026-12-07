/* MIDAS design package — shared renderer.
   In production these become React components; here they keep every prototype
   page in sync with one component library, exactly like Figma components. */

const IMG = (id, w = 900) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

/* ── Photography (verified Unsplash editorial/product shots) ───────────────── */
const P = {
  heroMain: IMG("photo-1490481651871-ab68de25d43d", 1800),
  heroCoat: IMG("photo-1515886657613-9f3515b0c78f", 900),
  heroBags: IMG("photo-1547949003-9792a18a2601", 900),
  editorial: IMG("photo-1441984904996-e0b6ba687e04", 1200),
  street: IMG("photo-1558769132-cb1aea458c5e", 900),
  men: IMG("photo-1624222247344-550fb60583b8", 900),
  menSuit: IMG("photo-1507003211169-0a1dd7228f2d", 700),
  menTee: IMG("photo-1552374196-c4e7ffc6e126", 700),
  womenCoat: IMG("photo-1434389677669-e08b4cac3105", 800),
  womenShirt: IMG("photo-1495105787522-5334e3ffa0ef", 800),
  sneakerRed: IMG("photo-1549298916-b41d501d3772", 900),
  sneakerWhite: IMG("photo-1560769629-975ec94e6a86", 900),
  sneakerAir: IMG("photo-1548036328-c9fa89d128fa", 900),
  sneakersFeet: IMG("photo-1595950653106-6c9ebd614d3a", 900),
  bagTan: IMG("photo-1591561954557-26941169b49e", 900),
  bagStreet: IMG("photo-1547949003-9792a18a2601", 900),
  bagStudio: IMG("photo-1584670747926-e65f0f3fc6c5", 900),
  bagChic: IMG("photo-1559563458-527698bf5295", 900),
  wigBeauty: IMG("photo-1595475207225-428b62bda831", 900),
  hairBack: IMG("photo-1522337660859-02fbefca4702", 900),
  hairSalon: IMG("photo-1562322140-8baeececf3df", 900),
  braids: IMG("photo-1527799820374-dcf8d9d30996", 900),
  makeupFlat: IMG("photo-1512496015851-a90fb38ba796", 900),
  makeupPalette: IMG("photo-1596462502278-27bfdc403348", 900),
  brushes: IMG("photo-1522335789203-aabd1fc54bc9", 900),
  beautyFace: IMG("photo-1508214751196-bcfd4ca60f91", 700),
  serum: IMG("photo-1556228720-195a672e8a03", 900),
  skincarePink: IMG("photo-1571781926291-c477ebfd024b", 900),
  skincareBeige: IMG("photo-1608248543803-ba4f8c70ae0b", 900),
  towel: IMG("photo-1586495777744-4413f21062fa", 900),
  perfumeGrey: IMG("photo-1541643600914-78b084683601", 900),
  perfumeRose: IMG("photo-1594035910387-fea47794261f", 900),
  watchGreen: IMG("photo-1523275335684-37898b6baf30", 900),
  watchWrist: IMG("photo-1524592094714-0f0654e20314", 900),
  watchClose: IMG("photo-1543163521-1bf539c55dd2", 900),
  jewelryGold: IMG("photo-1584917865442-de89df76afd3", 900),
  jewelryNeck: IMG("photo-1611652022419-a9419f74343d", 900),
  sunglasses: IMG("photo-1511499767150-a48a237f0083", 900),
  sunglassesYellow: IMG("photo-1572635196237-14b3f281503f", 900),
  headphones: IMG("photo-1505740420928-5e560c06d30e", 900),
  headphonesPink: IMG("photo-1546435770-a3e426bf472b", 900),
  laptop: IMG("photo-1517336714731-489689fd1ca8", 900),
  desk: IMG("photo-1498049794561-7780e7231661", 900),
  shopping: IMG("photo-1483985988355-763728e1935b", 900),
  store: IMG("photo-1441986300917-64674bd600d8", 900),
  tshirts: IMG("photo-1523381210434-271e8be1f52b", 900),
  jeans: IMG("photo-1542272604-787c3835535d", 900),
};

/* ── Departments (12 official shopping departments) ────────────────────────── */
const DEPARTMENTS = [
  { label: "Women's Fashion", slug: "womens-fashion", img: P.womenCoat },
  { label: "Men's Fashion", slug: "mens-fashion", img: P.men },
  { label: "Shoes & Sneakers", slug: "shoes-sneakers", img: P.sneakerWhite },
  { label: "Bags & Handbags", slug: "bags-handbags", img: P.bagTan },
  { label: "Wigs & Hair", slug: "wigs-hair", img: P.wigBeauty },
  { label: "Hair Extensions", slug: "hair-extensions", img: P.braids },
  { label: "Cosmetics & Makeup", slug: "cosmetics-makeup", img: P.makeupPalette },
  { label: "Skincare & Beauty", slug: "skincare-beauty", img: P.serum },
  { label: "Perfumes & Fragrance", slug: "perfumes-fragrance", img: P.perfumeGrey },
  { label: "Watches & Jewellery", slug: "watches-jewellery", img: P.watchGreen },
  { label: "Caps & Accessories", slug: "caps-accessories", img: P.sunglassesYellow },
  { label: "Electronics & Lifestyle", slug: "electronics-lifestyle", img: P.headphones },
];

/* ── Sample catalogue (realistic, category-relevant products) ─────────────── */
const PRODUCTS = {
  trendDress:  { name: "Silk Column Midi Dress", brand: "Maison Aurelle", price: "$189", was: "$240", cat: "Women's Fashion", img: P.womenCoat, img2: P.womenShirt, badge: "sale", rating: [4.7, 128], colors: ["#1b1b1f", "#7a4a3a", "#d9c7a7"] },
  coat:        { name: "Camel Wool Overcoat", brand: "Atelier Nord", price: "$329", cat: "Women's Fashion", img: P.street, img2: P.womenCoat, badge: "new", rating: [4.8, 64] },
  bag1:        { name: "Structured Leather Tote", brand: "Marchesa Blu", price: "$248", was: "$310", cat: "Bags & Handbags", img: P.bagTan, img2: P.bagStudio, badge: "sale", rating: [4.6, 312], colors: ["#6b4a2f", "#1b1b1f", "#b59d7a"] },
  bag2:        { name: "Quilted Chain Shoulder Bag", brand: "Casa Milano", price: "$215", cat: "Bags & Handbags", img: P.bagChic, img2: P.bagStreet, rating: [4.9, 204] },
  sneaker1:    { name: "Retro Court Sneakers", brand: "Velocità", price: "$132", was: "$165", cat: "Shoes & Sneakers", img: P.sneakerWhite, img2: P.sneakersFeet, badge: "sale", rating: [4.5, 522], colors: ["#f2f0ec", "#1b1b1f", "#a8292e"] },
  sneaker2:    { name: "Air Runner Low", brand: "Velocità", price: "$148", cat: "Shoes & Sneakers", img: P.sneakerRed, img2: P.sneakerAir, badge: "top", rating: [4.8, 911] },
  wig1:        { name: "HD Lace Frontal Wig — Body Wave 20″", brand: "Luxe Mane", price: "$289", was: "$350", cat: "Wigs & Hair", img: P.wigBeauty, img2: P.hairBack, badge: "sale", rating: [4.8, 486], hair: ["Body wave", "20″ length", "HD lace", "180% density"] },
  bundles:     { name: "Brazilian Straight 3× Bundle Deal", brand: "Luxe Mane", price: "$199", cat: "Hair Extensions", img: P.braids, img2: P.hairSalon, badge: "bestseller", rating: [4.7, 833], hair: ["Straight", "12-14-16″", "100% human"] },
  closure:     { name: "Deep Wave Closure Bundle Set", brand: "Crown Collective", price: "$254", cat: "Hair Extensions", img: P.hairBack, img2: P.braids, rating: [4.6, 271], hair: ["Deep wave", "4×4 closure", "200% density"] },
  wig2:        { name: "Glueless 360 Lace Wig — Kinky Straight", brand: "Crown Collective", price: "$312", cat: "Wigs & Hair", img: P.hairSalon, img2: P.wigBeauty, badge: "new", rating: [4.9, 158], hair: ["Kinky straight", "24″ length", "360 lace"] },
  palette:     { name: "Velvet Matte Eyeshadow Palette", brand: "Rouge Atelier", price: "$46", was: "$58", cat: "Cosmetics & Makeup", img: P.makeupPalette, img2: P.makeupFlat, badge: "sale", rating: [4.5, 764] },
  brushes:     { name: "12-Piece Vegan Brush Set", brand: "Rouge Atelier", price: "$38", cat: "Cosmetics & Makeup", img: P.brushes, img2: P.makeupPalette, rating: [4.7, 402] },
  serum:       { name: "Vitamin C Glow Serum 30ml", brand: "Dew Theory", price: "$54", cat: "Skincare & Beauty", img: P.serum, img2: P.skincareBeige, badge: "top", rating: [4.8, 1,246] },
  skincareSet: { name: "Hydration Ritual Duo", brand: "Dew Theory", price: "$78", was: "$96", cat: "Skincare & Beauty", img: P.skincarePink, img2: P.towel, badge: "sale", rating: [4.6, 388] },
  perfume:     { name: "Ambre Nuit Eau de Parfum 50ml", brand: "Maison Sillages", price: "$124", cat: "Perfumes & Fragrance", img: P.perfumeGrey, img2: P.perfumeRose, badge: "new", rating: [4.9, 317] },
  perfume2:    { name: "Rose Extase Eau de Parfum 30ml", brand: "Maison Sillages", price: "$89", was: "$110", cat: "Perfumes & Fragrance", img: P.perfumeRose, img2: P.perfumeGrey, badge: "sale", rating: [4.7, 512] },
  watch1:      { name: "Minimalist Automatic Watch", brand: "Meridian & Co", price: "$298", cat: "Watches & Jewellery", img: P.watchGreen, img2: P.watchWrist, rating: [4.8, 645] },
  watch2:      { name: "Chronograph Steel 40mm", brand: "Meridian & Co", price: "$385", was: "$450", cat: "Watches & Jewellery", img: P.watchClose, img2: P.watchGreen, badge: "sale", rating: [4.6, 289] },
  jewelry1:    { name: "18k Gold-Plated Chain Necklace", brand: "Aurum Nine", price: "$96", cat: "Watches & Jewellery", img: P.jewelryGold, img2: P.jewelryNeck, badge: "new", rating: [4.7, 431] },
  sunglasses1: { name: "Rounded Acetate Sunglasses", brand: "Solaire", price: "$89", cat: "Caps & Accessories", img: P.sunglasses, img2: P.sunglassesYellow, rating: [4.5, 267] },
  cap1:        { name: "Structured Wool Cap", brand: "Solaire", price: "$42", was: "$55", cat: "Caps & Accessories", img: P.sunglassesYellow, img2: P.sunglasses, badge: "sale", rating: [4.4, 198] },
  headphones1: { name: "Studio Over-Ear Headphones", brand: "Auralis", price: "$199", was: "$249", cat: "Electronics & Lifestyle", img: P.headphones, img2: P.headphonesPink, badge: "sale", rating: [4.7, 3,014] },
  headphones2: { name: "Wireless ANC Headphones", brand: "Auralis", price: "$279", cat: "Electronics & Lifestyle", img: P.headphonesPink, img2: P.headphones, rating: [4.8, 1,876] },
  menJacket:   { name: "Heritage Denim Jacket", brand: "Atelier Nord", price: "$158", cat: "Men's Fashion", img: P.men, img2: P.menTee, badge: "new", rating: [4.6, 344] },
  menTee:      { name: "Heavyweight Cotton Tee", brand: "Basics Society", price: "$38", cat: "Men's Fashion", img: P.menTee, img2: P.men, rating: [4.5, 810], colors: ["#f2f0ec", "#1b1b1f", "#5c6b7a"] },
};

/* ── Product card component ────────────────────────────────────────────────── */
function stars(r) {
  const full = Math.round(r[0]);
  let s = "";
  for (let i = 1; i <= 5; i++) s += `<span class="${i <= full ? "" : "off"}">★</span>`;
  return `<span class="stars">${s}</span>`;
}
function priceBlock(p) {
  const was = p.was ? `<del>${p.was}</del>` : "";
  const now = p.was ? `<span class="now">${p.price}</span>` : p.price;
  const save = p.was ? `<span class="save">Save ${savePct(p)}</span>` : "";
  return `<span class="price">${now} ${was} ${save}</span>`;
}
function savePct(p) {
  const n = (s) => parseFloat(s.replace(/[$,]/g, ""));
  return Math.round((1 - n(p.price) / n(p.was)) * 100) + "%";
}
function badge(b) {
  const map = {
    new: ["New", "badge--new"], sale: ["Sale", "badge--sale"],
    top: ["Top rated", "badge--top"], bestseller: ["Bestseller", "badge--top"],
    almost: ["Almost gone", "badge--almost"], sold: ["Sold out", "badge--sold"],
  };
  if (!b || !map[b]) return "";
  const [label, cls] = map[b];
  return `<span class="badge ${cls}">${label}</span>`;
}
function swatches(n) {
  if (!n) return "";
  return `<div class="swatch-row">${n.map((c, i) => `<span class="swatch ${i === 0 ? "is-active" : ""}" style="background:${c}" title="Colour ${i + 1}"></span>`).join("")}</div>`;
}
function productCard(key, opts = {}) {
  const p = PRODUCTS[key];
  if (!p) return "";
  const hair = p.hair ? `<div class="hair-attrs">${p.hair.map((h) => `<span class="hair-attr">${h}</span>`).join("")}</div>` : "";
  return `
  <article class="card" data-key="${key}">
    <a class="card-media" href="#" onclick="return false;">
      <div class="badges">${badge(p.badge)}</div>
      <button class="wish-btn" aria-label="Add ${p.name} to wishlist" onclick="this.classList.toggle('is-active'); return false;">♥</button>
      <img class="img-a" src="${p.img}" alt="${p.name}" loading="lazy" onerror="imgFallback(this)">
      <img class="img-b" src="${p.img2}" alt="" loading="lazy" onerror="imgFallback(this)">
      <div class="card-fallback">${p.brand}</div>
      ${opts.sold ? `<span class="badge badge--sold">Sold out</span>` : ""}
      ${opts.noQuick ? "" : `<button class="quick-add" onclick="return false;">Quick add</button>`}
    </a>
    <div class="card-body">
      <span class="cat">${p.brand}</span>
      <h3><a href="#" onclick="return false;">${p.name}</a></h3>
      ${stars(p.rating)} <span class="small muted">${p.rating[0]} (${p.rating[1].toLocaleString()})</span>
      ${priceBlock(p)}
      ${swatches(p.colors)}
      ${hair}
    </div>
  </article>`;
}
function productGrid(keys, cls = "grid-products", opts = {}) {
  return `<div class="${cls}">${keys.map((k) => productCard(k, opts)).join("")}</div>`;
}
function imgFallback(el) {
  const media = el.closest(".card-media") || el.parentElement;
  if (media) media.classList.add("is-fallback");
  el.style.display = "none";
}

/* ── Header & footer (shared chrome) ──────────────────────────────────────── */
const MEGA = {
  hair: `
  <div class="mega" role="menu">
    <div><h5>Wigs</h5><ul>
      <li><a href="#">Lace front wigs</a></li><li><a href="#">360 lace wigs</a></li>
      <li><a href="#">Full lace wigs</a></li><li><a href="#">Closure wigs</a></li>
      <li><a href="#">Glueless wigs</a></li><li><a href="#">Shop all wigs</a></li>
    </ul></div>
    <div><h5>Extensions & Bundles</h5><ul>
      <li><a href="#">Bundle deals</a></li><li><a href="#">Closures & frontals</a></li>
      <li><a href="#">Tape-in extensions</a></li><li><a href="#">Clip-in extensions</a></li>
      <li><a href="#">I-tip / U-tip</a></li><li><a href="#">Shop all extensions</a></li>
    </ul></div>
    <div><h5>Shop by Texture</h5>
      <div class="chip-row" style="margin-bottom:18px">
        <span class="chip">Straight</span><span class="chip">Body wave</span>
        <span class="chip">Deep wave</span><span class="chip">Loose deep</span>
        <span class="chip">Kinky curly</span><span class="chip">Kinky straight</span><span class="chip">Yaki</span>
      </div>
      <h5>Shop by Length</h5>
      <div class="chip-row">
        <span class="chip">10″–14″</span><span class="chip">16″–20″</span>
        <span class="chip">22″–26″</span><span class="chip">28″+</span>
      </div>
    </div>
    <div class="mega-feature">
      <figure class="tile"><img src="${P.wigBeauty}" alt="The Hair Bar editorial" loading="lazy">
        <figcaption><span class="text-label">The Hair Bar</span><strong>HD Lace, undetectable partings</strong></figcaption>
      </figure>
    </div>
  </div>`,
  women: `
  <div class="mega">
    <div><h5>New In</h5><ul><li><a href="#">New arrivals</a></li><li><a href="#">Back in stock</a></li><li><a href="#">Trending now</a></li><li><a href="#">The Winter Edit</a></li></ul>
      <h5 style="margin-top:26px">Clothing</h5><ul><li><a href="#">Dresses</a></li><li><a href="#">Coats & jackets</a></li><li><a href="#">Knitwear</a></li><li><a href="#">Denim</a></li><li><a href="#">Loungewear</a></li></ul></div>
    <div><h5>Shoes</h5><ul><li><a href="#">Sneakers</a></li><li><a href="#">Heels</a></li><li><a href="#">Boots</a></li><li><a href="#">Flats</a></li></ul>
      <h5 style="margin-top:26px">Bags</h5><ul><li><a href="#">Shoulder bags</a></li><li><a href="#">Totes</a></li><li><a href="#">Crossbody</a></li><li><a href="#">Clutches</a></li></ul></div>
    <div><h5>Accessories</h5><ul><li><a href="#">Jewellery</a></li><li><a href="#">Sunglasses</a></li><li><a href="#">Scarves & wraps</a></li><li><a href="#">Hats & caps</a></li></ul>
      <h5 style="margin-top:26px">Editorial</h5><ul><li><a href="#">Styled by Midas</a></li><li><a href="#">Gilded Evenings</a></li></ul></div>
    <div class="mega-feature">
      <figure class="tile"><img src="${P.womenCoat}" alt="Women's editorial" loading="lazy">
        <figcaption><span class="text-label">Featured</span><strong>The Winter Edit</strong></figcaption>
      </figure>
    </div>
  </div>`,
};

function renderHeader(activeNav) {
  const navItems = [
    ["New In", "#", ""], ["Women", "#", ""], ["Men", "#", ""],
    ["Shoes", "#", ""], ["Bags", "#", ""],
    ["Hair", "#", "has-mega"], ["Beauty", "#", ""], ["Fragrance", "#", ""],
    ["Watches", "#", ""], ["Accessories", "#", ""], ["Tech", "#", ""],
    ["Sale", "#", "is-sale"],
  ].map(([label, href, extra]) => {
    const isOpen = activeNav && label.toLowerCase().startsWith(activeNav.toLowerCase().slice(0, 4));
    return `<a class="nav-link ${extra} ${isOpen ? "is-open" : ""}" href="#">${label}
      ${extra === "has-mega" ? '<span class="nav-caret">▾</span>' : ""}</a>`;
  }).join("");

  return `
  <div class="announce">
    <span>Worldwide express shipping to <b>40+ countries</b></span><span class="dot">◆</span>
    <span>30-day free returns</span><span class="dot">◆</span>
    <a href="#" style="text-decoration:underline;text-underline-offset:3px"><b>Autumn Event — up to 40% off</b></a>
  </div>
  <div class="topbar">
    <div class="topbar-inner">
      <div class="topbar-group">
        <a href="#">🇺🇸 United States · USD $</a>
        <a href="#">Help Centre</a>
      </div>
      <div class="topbar-group">
        <a href="#">Track order</a>
        <a href="#">Sell on Midas</a>
        <a href="#">Sign in</a>
      </div>
    </div>
  </div>
  <header class="header">
    <div class="header-inner">
      <div class="header-side">
        <button class="icon-btn" aria-label="Open menu">☰</button>
        <a href="#" class="wordmark" aria-label="Midas home">
          <span class="mark">MIDAS</span><span class="tag">Marketplace</span>
        </a>
      </div>
      <button class="search-pill">🔍 Search 12,400+ products — brands, categories, textures…</button>
      <div class="header-side header-side--right">
        <button class="icon-btn" aria-label="English">🌐</button>
        <button class="icon-btn" aria-label="Wishlist">♡<span class="count">4</span></button>
        <button class="icon-btn" aria-label="Account">◍</button>
        <button class="icon-btn" aria-label="Shopping bag">👛<span class="count">2</span></button>
      </div>
    </div>
    <nav class="nav-row" aria-label="Departments">
      <div class="nav-inner">${navItems}</div>
      ${activeNav === "hair" ? MEGA.hair : activeNav === "women" ? MEGA.women : ""}
    </nav>
  </header>`;
}

function renderFooter() {
  return `
  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-top">
        <div>
          <a href="#" class="wordmark"><span class="mark">MIDAS</span><span class="tag">Marketplace</span></a>
          <p class="footer-about">Midas is an independent premium marketplace — fashion, hair, beauty, fragrance, watches and lifestyle, curated for the world. Shipping to 40+ countries from our US and UK hubs.</p>
          <div class="footer-social footer-social mt-6">
            <a href="#" aria-label="Instagram">Instagram</a><a href="#" aria-label="Pinterest">Pinterest</a><a href="#" aria-label="TikTok">TikTok</a><a href="#" aria-label="YouTube">YouTube</a>
          </div>
        </div>
        <div><h5>Shop</h5><ul>
          <li><a href="#">New arrivals</a></li><li><a href="#">Women's fashion</a></li><li><a href="#">Men's fashion</a></li>
          <li><a href="#">Shoes & sneakers</a></li><li><a href="#">Bags & handbags</a></li>
          <li><a href="#">Wigs & hair</a></li><li><a href="#">Hair extensions</a></li>
        </ul></div>
        <div><h5>Beauty & More</h5><ul>
          <li><a href="#">Cosmetics & makeup</a></li><li><a href="#">Skincare</a></li>
          <li><a href="#">Fragrance</a></li><li><a href="#">Watches & jewellery</a></li>
          <li><a href="#">Caps & accessories</a></li><li><a href="#">Electronics & lifestyle</a></li>
          <li><a href="#">Gift cards</a></li>
        </ul></div>
        <div><h5>Customer Care</h5><ul>
          <li><a href="#">Track my order</a></li><li><a href="#">Shipping & delivery</a></li>
          <li><a href="#">Returns & refunds</a></li><li><a href="#">Hair care guide</a></li>
          <li><a href="#">Size guides</a></li><li><a href="#">Contact us</a></li>
        </ul></div>
        <div><h5>Company</h5><ul>
          <li><a href="#">About Midas</a></li><li><a href="#">Sell on Midas</a></li>
          <li><a href="#">Careers</a></li><li><a href="#">Privacy policy</a></li>
          <li><a href="#">Terms & conditions</a></li><li><a href="#">Cookie settings</a></li>
        </ul></div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 Midas Marketplace Ltd. All rights reserved.</span>
        <div class="pay-icons">
          <span>VISA</span><span>MASTERCARD</span><span>AMEX</span><span>PAYPAL</span><span>APPLE&nbsp;PAY</span><span>G&nbsp;PAY</span><span>KLARNA</span>
        </div>
        <span>🇺🇸 🇬🇧 🇪🇺 Ships worldwide</span>
      </div>
    </div>
  </footer>`;
}

function mountChrome(activeNav) {
  document.addEventListener("DOMContentLoaded", () => {
    const h = document.getElementById("midas-header");
    if (h) h.innerHTML = renderHeader(activeNav);
    const f = document.getElementById("midas-footer");
    if (f) f.innerHTML = renderFooter();
  });
}
