const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const ld = (k, d) => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  sv = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  };
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const CATS = [
  "Crochet Bags",
  "Crochet Flowers",
  "Keychains",
  "Plushies",
  "Accessories",
  "Home Decor",
  "Kanha Ji Dresses",
  "Customized Gifts",
];
const S = (id, name, cat, price, stock, em, vs, d, ph) => ({
  id,
  name,
  cat,
  price,
  stock,
  em,
  vs,
  d,
  ph,
});
const SEED = [
  S(
    "k1",
    "Red Bow Pearl Keychain",
    "Keychains",
    249,
    15,
    "🎀",
    ["Standard"],
    "A fuzzy crochet bow with a dangling pearl strand and a gold-tone ring.",
    ["bow"],
  ),
  S(
    "g3",
    "Kanha Ji Woolen Peacock Dress",
    "Kanha Ji Dresses",
    799,
    4,
    "🦚",
    ["Standard"],
    "Blue and green woolen dress with peacock-feather motifs, gold bead trim, matching crown and base mat.",
    ["kpeacock"],
  ),
  S(
    "k2",
    "Pink Turtle Keychain",
    "Keychains",
    199,
    12,
    "🐢",
    ["Standard"],
    "A tiny amigurumi turtle with a striped shell on a gold-tone chain.",
    ["turtle"],
  ),
  S(
    "d1",
    "Diwali Shubh Decoration",
    "Home Decor",
    449,
    8,
    "🪔",
    ["Standard"],
    "Festive crochet hanging with a Shubh emblem, flowers, pearl strands and brass bells.",
    ["shubh"],
  ),
  S(
    "k3",
    "Brown Bear Keychain",
    "Keychains",
    179,
    14,
    "🐻",
    ["Standard"],
    "A cuddly crochet bear face on a gold-tone chain.",
    ["bear"],
  ),
  S(
    "b1",
    "Rose Pouch Bag",
    "Crochet Bags",
    549,
    6,
    "👛",
    ["Standard"],
    "Hand-crocheted drawstring pouch finished with red roses and gold beads.",
    ["pouch"],
  ),
  S(
    "k6",
    "Daisy Keychain",
    "Keychains",
    199,
    11,
    "🌼",
    ["Standard"],
    "A cheerful crochet daisy with a little green leaf.",
    ["daisy"],
  ),
  S(
    "g1",
    "Kanha Ji Woolen Yellow Dress",
    "Kanha Ji Dresses",
    649,
    7,
    "🧶",
    ["Standard"],
    "Warm yellow and red woolen dress with a matching crown and flower-petal base mat.",
    ["kyellow"],
  ),
  S(
    "k5",
    "Smiley Keychain",
    "Keychains",
    179,
    18,
    "😊",
    ["Standard"],
    "A happy yellow smiley, crocheted in soft yarn.",
    ["smiley"],
  ),
  S(
    "d2",
    "Diwali Labh Decoration",
    "Home Decor",
    449,
    9,
    "🪔",
    ["Standard"],
    "Festive crochet hanging with a Labh emblem, flowers, pearl strands and brass bells.",
    ["labh"],
  ),
  S(
    "k4",
    "Blue & White Loop Keychain",
    "Keychains",
    199,
    10,
    "🧶",
    ["Standard"],
    "Interlocking crochet loops in blue and white.",
    ["loop"],
  ),
  S(
    "g5",
    "Kanha Ji Yellow-Red Dress",
    "Kanha Ji Dresses",
    699,
    3,
    "🧶",
    ["Standard"],
    "Soft cream dress with a red rose-border base mat, pearls and a matching crown.",
    ["kred"],
  ),
  S(
    "k7",
    "Lion Keychain",
    "Keychains",
    199,
    9,
    "🦁",
    ["Standard"],
    "A bright crochet lion with a scalloped mane on a gold-tone chain.",
    ["lion"],
  ),
  S(
    "g2",
    "Kanha Ji Winter White-Red Dress",
    "Kanha Ji Dresses",
    749,
    5,
    "❄️",
    ["Standard"],
    "Fluffy white and red winter dress with pearl and stone detailing, crown and base mat.",
    ["kwinter"],
  ),
  S(
    "g4",
    "Kanha Ji White-Green Dress",
    "Kanha Ji Dresses",
    599,
    6,
    "🧶",
    ["Standard"],
    "Fresh green and white petal-style base mat with a matching dress and crown.",
    ["kgreen"],
  ),
  S(
    "k8",
    "Green Turtle Keychain",
    "Keychains",
    199,
    12,
    "🐢",
    ["Standard"],
    "A little green amigurumi turtle with a white-striped shell on a gold-tone chain.",
    ["gturtle"],
  ),
  S(
    "k9",
    "Evil Eye Keychain",
    "Keychains",
    199,
    14,
    "🧿",
    ["Standard"],
    "A round crochet evil eye in blue, teal and white on a gold-tone chain.",
    ["evileye"],
  ),
  S(
    "k10",
    "Football Keychain",
    "Keychains",
    199,
    10,
    "⚽",
    ["Standard"],
    "A classic black-and-white crochet football on a gold-tone chain.",
    ["football"],
  ),
  S(
    "k11",
    "Girly Keychain",
    "Keychains",
    199,
    11,
    "💙",
    ["Standard"],
    "A plump crochet ball in blue, teal and white on a gold-tone chain.",
    ["girly"],
  ),
  S(
    "h1",
    "Lemon Hanging Home Decor",
    "Home Decor",
    349,
    8,
    "🍋",
    ["Standard"],
    "Two plump crochet lemons with leaves and a white blossom on a hanging loop. A cheerful touch for your home.",
    ["lemons"],
  ),
];
let P = ld("ll_p3", SEED),
  O = ld("ll_o", []),
  C = ld("ll_c", []),
  adm = false,
  cat = "All",
  tab = "dash";
const sp = () => sv("ll_p3", P),
  so = () => sv("ll_o", O),
  sc = () => {
    sv("ll_c", C);
    $("#cn").textContent = C.reduce((a, i) => a + i.qty, 0);
  };
const pr = (id) => P.find((p) => p.id == id);
C = C.filter((i) => pr(i.pid));
const hue = (id) => (parseInt(String(id).replace(/\D/g, "") || "1") * 47) % 360;
/* shop */
function chips() {
  $("#chips").innerHTML = ["All", ...CATS]
    .map(
      (c) =>
        `<button class="chip ${c == cat ? "on" : ""}" onclick="cat='${c}';chips();grid()">${c}</button>`,
    )
    .join("");
}
function grid() {
  let q = $("#q").value.toLowerCase(),
    s = $("#so").value,
    l = P.filter(
      (p) =>
        (cat == "All" || p.cat == cat) &&
        (p.name + p.cat).toLowerCase().includes(q),
    );
  if (s == "lo") l.sort((a, b) => a.price - b.price);
  if (s == "hi") l.sort((a, b) => b.price - a.price);
  if (s == "new") l.reverse();
  $("#grid").innerHTML =
    l
      .map(
        (p) =>
          `<div class="pc" tabindex="0" onclick="prodM('${p.id}')" onkeydown="if(event.key=='Enter')prodM('${p.id}')"><div class="im" style="background:hsl(${hue(p.id)} 60% 88%)">${esc(p.em)}</div><div class="b"><h3>${esc(p.name)}</h3><div class="m">${esc(p.cat)}</div><div class="price">${inr(p.price)}</div>${p.stock < 1 ? '<div class="low">Sold out</div>' : p.stock < 5 ? `<div class="low">Only ${p.stock} left</div>` : ""}</div></div>`,
      )
      .join("") ||
    '<p class="m">Nothing matches that search. Try another word or category.</p>';
}
function openM(h, c) {
  $("#mb").className = c ? "c" : "";
  $("#mb").innerHTML =
    `<button class="x" onclick="closeM()" aria-label="Close">×</button>` + h;
  $("#ov").classList.add("on");
}
function closeM() {
  $("#ov").classList.remove("on");
}
$("#ov").addEventListener("click", (e) => {
  if (e.target.id == "ov") closeM();
});
function prodM(id) {
  const p = pr(id);
  openM(`<div class="f"><div class="im">${pic(p)}</div><h2 style="margin-top:12px">${esc(p.name)}</h2><p class="m">${esc(p.cat)}</p><p>${esc(p.d)}</p><p class="price">${inr(p.price)}</p>
<label>Variant</label><select id="mv">${p.vs.map((v) => `<option>${esc(v)}</option>`).join("")}</select>
<label>Quantity</label><input id="mq" type="number" min="1" max="${p.stock}" value="1">
${p.cat == "Customized Gifts" ? '<label>Personalisation note (name, message, colours)</label><textarea id="mn" rows="2"></textarea>' : ""}
<p>${p.stock < 1 ? '<span class="low">Sold out</span>' : `<button class="btn" onclick="add('${p.id}')">Add to cart</button>`}</p></div>`);
}
function add(id) {
  const p = pr(id),
    v = $("#mv").value,
    q = Math.max(1, parseInt($("#mq").value) || 1),
    n = $("#mn") ? $("#mn").value.trim() : "";
  const ex = C.find((i) => i.pid == id && i.v == v && i.n == n),
    have = (ex ? ex.qty : 0) + q;
  if (have > p.stock) {
    alert(`Only ${p.stock} in stock for ${p.name}.`);
    return;
  }
  ex ? (ex.qty = have) : C.push({ pid: id, v, qty: q, n });
  sc();
  cartM();
}
function totals() {
  const sub = C.reduce(
      (a, i) => a + (pr(i.pid) ? pr(i.pid).price * i.qty : 0),
      0,
    ),
    ship = sub == 0 || sub >= 999 ? 0 : 60;
  return { sub, ship, tot: sub + ship };
}
function cartM() {
  const t = totals();
  openM(
    `<h2>Your cart</h2>` +
      (C.length
        ? C.map((i, k) => {
            const p = pr(i.pid);
            if (!p) return "";
            return `<div class="row"><span style="font-size:30px">${esc(p.em)}</span><div class="g"><b>${esc(p.name)}</b><div class="m">${esc(i.v)}${i.n ? " – “" + esc(i.n) + "”" : ""}</div><div>${inr(p.price)}</div></div><button class="btn alt sm" onclick="qty(${k},-1)">−</button>${i.qty}<button class="btn alt sm" onclick="qty(${k},1)">+</button></div>`;
          }).join("") +
          `<div class="tot" style="margin-top:12px"><div><span>Subtotal</span><span>${inr(t.sub)}</span></div><div><span>Shipping</span><span>${t.ship ? inr(t.ship) : "Free"}</span></div><div class="t"><span>Total</span><span>${inr(t.tot)}</span></div></div><p><button class="btn" onclick="checkoutM()" style="width:100%">Checkout</button></p>`
        : '<p class="m">Your cart is empty. Pick something soft from the shop.</p>'),
  );
}
function qty(k, d) {
  const i = C[k],
    p = pr(i.pid);
  i.qty += d;
  if (i.qty > p.stock) i.qty = p.stock;
  if (i.qty < 1) C.splice(k, 1);
  sc();
  cartM();
}
function checkoutM() {
  if (!C.length) return;
  const t = totals();
  openM(`<h2>Checkout</h2><div class="f"><label>Full name</label><input id="cn1" autocomplete="name"><label>Phone (10 digits)</label><input id="cp" inputmode="numeric" autocomplete="tel"><label>Address</label><textarea id="ca" rows="2" autocomplete="street-address"></textarea><label>Pincode</label><input id="cz" inputmode="numeric"><label>Payment</label><select id="cm"><option value="COD">Cash on Delivery</option><option value="Razorpay">Pay online (UPI / card via Razorpay)</option></select>
<p class="m">Guest checkout – no account needed. Total: <b>${inr(t.tot)}</b></p><button class="btn" onclick="place()" style="width:100%">Place order</button></div>`);
}
function place() {
  const n = $("#cn1").value.trim(),
    ph = $("#cp").value.trim(),
    a = $("#ca").value.trim(),
    z = $("#cz").value.trim(),
    m = $("#cm").value;
  if (!n || !a) return alert("Please enter your name and address.");
  if (!/^\d{10}$/.test(ph)) return alert("Enter a 10-digit phone number.");
  if (!/^\d{6}$/.test(z)) return alert("Enter a 6-digit pincode.");
  for (const i of C) {
    const p = pr(i.pid);
    if (!p || p.stock < i.qty)
      return alert(
        `${p ? p.name : "An item"} is no longer available in that quantity.`,
      );
  }
  const t = totals(),
    items = C.map((i) => {
      const p = pr(i.pid);
      p.stock -= i.qty;
      return {
        pid: p.id,
        name: p.name,
        cat: p.cat,
        v: i.v,
        n: i.n,
        qty: i.qty,
        price: p.price,
      };
    });
  const o = {
    id: "LL-" + Math.floor(1000 + Math.random() * 9000),
    date: new Date().toISOString(),
    name: n,
    phone: ph,
    addr: a + " – " + z,
    pay: m,
    paid: false,
    status: "Placed",
    items,
    ...t,
  };
  O.push(o);
  C = [];
  sp();
  so();
  sc();
  grid();
  openM(
    `<h2>Thank you, ${esc(n)}!</h2><p>Your order <b>${o.id}</b> is placed. Use it with your phone number to track delivery.</p>${m == "Razorpay" ? '<p class="m">Demo note: online payment is simulated here. The live site verifies the Razorpay signature on the server before marking an order paid.</p>' : '<p class="m">Pay in cash when your parcel arrives.</p>'}<button class="btn" onclick="closeM();location.hash=\'track\'">Track order</button>`,
    1,
  );
}
/* track */
const STEPS = ["Placed", "Packed", "Shipped", "Delivered"];
function track() {
  const id = $("#tid").value.trim().toUpperCase(),
    ph = $("#tph").value.trim(),
    o = O.find((o) => o.id == id && o.phone == ph);
  $("#tr").innerHTML = !o
    ? '<p class="m">No order found. Check the order ID and phone number.</p>'
    : `<h3>${o.id} – ${inr(o.tot)} (${esc(o.pay)})</h3>` +
      (o.status == "Cancelled"
        ? '<p class="low">This order was cancelled.</p>'
        : `<div class="tl">${STEPS.map((s, i) => `<span class="${i <= STEPS.indexOf(o.status) ? "on" : ""}">${s}</span>`).join("")}</div>`) +
      o.items
        .map(
          (i) =>
            `<div class="row"><div class="g">${esc(i.name)} (${esc(i.v)}) × ${i.qty}</div></div>`,
        )
        .join("");
}
/* admin */
function admin() {
  const v = $("#v-admin");
  if (!adm) {
    v.innerHTML = `<h2>Admin sign in</h2><div class="f" style="max-width:340px"><label>Password</label><input id="ap" type="password"><p><button class="btn" onclick="login()">Sign in</button></p><p class="m">Demo password: loop123. The full version uses JWT and bcrypt on the server.</p></div>`;
    return;
  }
  const live = O.filter((o) => o.status != "Cancelled"),
    rev = live.reduce((a, o) => a + o.tot, 0),
    pend = O.filter((o) => o.status == "Placed").length,
    low = P.filter((p) => p.stock < 5);
  let h = `<div class="tabs">${[
    ["dash", "Dashboard"],
    ["prod", "Products"],
    ["ord", "Orders"],
  ]
    .map(
      ([k, l]) =>
        `<button class="chip ${tab == k ? "on" : ""}" onclick="tab='${k}';admin()">${l}</button>`,
    )
    .join(
      "",
    )}<button class="chip" onclick="adm=false;admin()">Sign out</button></div>`;
  if (tab == "dash") {
    const bc = {};
    CATS.forEach((c) => (bc[c] = 0));
    live.forEach((o) =>
      o.items.forEach((i) => (bc[i.cat] = (bc[i.cat] || 0) + i.price * i.qty)),
    );
    const mx = Math.max(1, ...Object.values(bc));
    h += `<div class="stats"><div class="st"><b>${inr(rev)}</b>Revenue</div><div class="st"><b>${O.length}</b>Orders</div><div class="st"><b>${pend}</b>Awaiting packing</div><div class="st"><b>${low.length}</b>Low-stock items</div></div>
<h3>Sales by category</h3>${CATS.map((c) => `<div class="hb"><span style="width:130px" class="m">${c}</span><i style="width:${Math.round((bc[c] / mx) * 60)}%;min-width:2px"></i><span>${inr(bc[c])}</span></div>`).join("")}
<h3 style="margin-top:18px">Restock soon</h3>${low.length ? low.map((p) => `<div class="row"><div class="g">${esc(p.em)} ${esc(p.name)}</div><span class="low">${p.stock} left</span></div>`).join("") : '<p class="m">All products are well stocked.</p>'}
<p><button class="btn alt sm" onclick="if(confirm('Reset all demo products and orders?')){P=SEED;O=[];C=[];sp();so();sc();grid();admin()}">Reset demo data</button></p>`;
  }
  if (tab == "prod")
    h += `<p><button class="btn" onclick="formM()">Add product</button></p><div class="sc"><table><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>${P.map((p) => `<tr><td>${esc(p.em)} ${esc(p.name)}</td><td>${esc(p.cat)}</td><td>${inr(p.price)}</td><td>${p.stock < 5 ? `<span class="low">${p.stock}</span>` : p.stock}</td><td><button class="btn alt sm" onclick="formM('${p.id}')">Edit</button> <button class="btn del sm" onclick="delP('${p.id}')">Delete</button></td></tr>`).join("")}</table></div>`;
  if (tab == "ord")
    h += `<div class="sc"><table><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr>${
      O.slice()
        .reverse()
        .map(
          (o) =>
            `<tr><td><b>${o.id}</b><div class="m">${new Date(o.date).toLocaleDateString("en-IN")}</div></td><td>${esc(o.name)}<div class="m">${esc(o.phone)}<br>${esc(o.addr)}</div></td><td>${o.items.map((i) => `${esc(i.name)} (${esc(i.v)}) × ${i.qty}${i.n ? " – “" + esc(i.n) + "”" : ""}`).join("<br>")}</td><td>${inr(o.tot)}<div class="m">${esc(o.pay)}${o.paid ? " · paid" : ""}</div></td><td><select ${o.status == "Cancelled" ? "disabled" : ""} onchange="setS('${o.id}',this.value)">${[...STEPS, "Cancelled"].map((s) => `<option ${s == o.status ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`,
        )
        .join("") ||
      '<tr><td colspan="5" class="m">No orders yet. They appear here as soon as a customer checks out.</td></tr>'
    }</table></div>`;
  v.innerHTML = h;
}
function login() {
  if ($("#ap").value == "loop123") {
    adm = true;
    admin();
  } else alert("Wrong password.");
}
function setS(id, s) {
  const o = O.find((o) => o.id == id);
  if (s == "Cancelled") {
    if (!confirm("Cancel this order and return items to stock?"))
      return admin();
    o.items.forEach((i) => {
      const p = pr(i.pid);
      if (p) p.stock += i.qty;
    });
    sp();
  }
  o.status = s;
  if (s == "Delivered" && o.pay == "COD") o.paid = true;
  so();
  admin();
}
function delP(id) {
  if (confirm("Delete this product?")) {
    P = P.filter((p) => p.id != id);
    sp();
    grid();
    admin();
  }
}
function formM(id) {
  const p = id
    ? pr(id)
    : {
        name: "",
        cat: CATS[0],
        price: "",
        stock: "",
        em: "🧶",
        vs: ["Standard"],
        d: "",
      };
  openM(
    `<h2>${id ? "Edit" : "Add"} product</h2><div class="f"><label>Name</label><input id="fn" value="${esc(p.name)}"><label>Category</label><select id="fc">${CATS.map((c) => `<option ${c == p.cat ? "selected" : ""}>${c}</option>`).join("")}</select><label>Price (₹)</label><input id="fp" type="number" min="0" value="${p.price}"><label>Stock</label><input id="fs" type="number" min="0" value="${p.stock}"><label>Emoji image</label><input id="fe" value="${esc(p.em)}"><label>Variants (comma separated)</label><input id="fv" value="${esc(p.vs.join(", "))}"><label>Description</label><textarea id="fd" rows="2">${esc(p.d)}</textarea><p><button class="btn" onclick="saveP('${id || ""}')">Save product</button></p></div>`,
  );
}
function saveP(id) {
  const n = $("#fn").value.trim(),
    pc = Number($("#fp").value),
    st = parseInt($("#fs").value);
  if (!n || !(pc >= 0) || !(st >= 0))
    return alert("Enter a name, a price and a stock count.");
  const d = {
    name: n,
    cat: $("#fc").value,
    price: pc,
    stock: st,
    em: $("#fe").value || "🧶",
    vs: $("#fv")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    d: $("#fd").value.trim(),
  };
  if (!d.vs.length) d.vs = ["Standard"];
  if (id) Object.assign(pr(id), d);
  else P.push({ id: "p" + Date.now(), ...d });
  sp();
  grid();
  closeM();
  admin();
}
/* v2 storefront */
let pmax = 1500,
  stk = false;
const dn = (n) => $("#grid").style.setProperty("--n", n);
const HUE = {
    k1: 355,
    k2: 330,
    k3: 18,
    k4: 225,
    k5: 48,
    k6: 50,
    k7: 32,
    b1: 350,
    d1: 5,
    d2: 5,
    g1: 48,
    g2: 350,
    g3: 215,
    g4: 120,
    g5: 350,
    k8: 100,
    k9: 215,
    k10: 210,
    k11: 195,
    h1: 50,
  },
  FB = { "Home Decor": "h1", "Customized Gifts": "d1" };
const WA = "918218874448",
  MAIL = "rajputjay2509@gmail.com",
  cgHTML = () =>
    `<div class="box cg"><h3>Personalised gifts, made on order</h3><p>Tell us who it’s for, the occasion, your colours and any name or message you’d like, and we’ll crochet it just for you. Message us to share your idea and get a price.</p><p class="cgb"><a class="btn" href="https://wa.me/${WA}?text=${encodeURIComponent("Hi Loop Loving! I would like to order a personalised gift.")}" target="_blank" rel="noopener">Chat on WhatsApp</a><a class="btn alt" href="mailto:${MAIL}?subject=${encodeURIComponent("Personalised gift enquiry")}">Email us</a></p><p class="m">WhatsApp +91 82188 74448 &middot; ${MAIL}</p></div>`;
const mrp = (p) =>
  p.mrp === undefined ? Math.ceil((p.price * 1.2) / 50) * 50 : p.mrp;
function art(p) {
  const h = HUE[p.id] ?? hue(p.id),
    k = "a" + String(p.id).replace(/\W/g, ""),
    n = p.name,
    c = p.cat,
    col = `hsl(${h} 58% 62%)`,
    lt = `hsl(${h} 65% 76%)`,
    dk = `hsl(${h} 55% 38%)`,
    pt = (i, a, b, d) =>
      `<pattern id="${k}${i}" width="9" height="7" patternUnits="userSpaceOnUse"><rect width="9" height="7" fill="${a}"/><path d="M0 0L4.5 6.5L9 0" stroke="${b}" stroke-width="2.4" fill="none"/><path d="M0 1.5L4.5 8L9 1.5" stroke="${d}" stroke-width="1.1" fill="none" opacity=".55"/></pattern>`,
    S = (t, a, f) =>
      `<${t} ${a} fill="url(#${k}${f || "m"})"/><${t} ${a} fill="url(#sh)"/>`;
  let b = "";
  if (c == "Crochet Flowers") {
    const np = /sunflower/i.test(n) ? 14 : /tulip/i.test(n) ? 3 : 6,
      [rx, ry, of] =
        np == 14 ? [7, 19, -21] : np == 3 ? [13, 28, -16] : [15, 24, -20],
      H = [
        [150, 92, 1.1],
        [92, 128, 0.85],
        [208, 124, 0.85],
      ];
    H.forEach(
      ([x, y]) =>
        (b += `<path d="M${x} ${y}Q${(x + 150) / 2} 200 150 258" stroke="hsl(115 40% 32%)" stroke-width="5" fill="none"/>`),
    );
    b +=
      S(
        "ellipse",
        'cx="125" cy="215" rx="22" ry="9" transform="rotate(-25 125 215)"',
        "g",
      ) +
      S(
        "ellipse",
        'cx="176" cy="205" rx="22" ry="9" transform="rotate(25 176 205)"',
        "g",
      );
    H.forEach(([x, y, s]) => {
      for (let i = 0; i < np; i++)
        b += S(
          "ellipse",
          `rx="${rx}" ry="${ry}" transform="translate(${x} ${y}) rotate(${np == 3 ? (i - 1) * 26 : (i * 360) / np}) scale(${s}) translate(0 ${of})"`,
        );
      if (np != 3)
        b += S(
          "circle",
          `cx="${x}" cy="${y}" r="${(np == 14 ? 15 : 9) * s}"`,
          np == 14 ? "d" : "c",
        );
    });
    b +=
      '<path d="M116 205Q110 252 124 264H176Q190 252 184 205Z" fill="#dff1f4" fill-opacity=".4" stroke="#fff" stroke-opacity=".8" stroke-width="2"/>';
  } else if (c == "Crochet Bags")
    b =
      `<path d="M105 130C100 36 200 36 195 130" fill="none" stroke="${lt}" stroke-width="13" stroke-linecap="round"/>` +
      S("path", 'd="M66 125H234L250 248Q252 266 232 266H68Q48 266 50 248Z"') +
      `<path d="M62 160H238" stroke="${dk}" stroke-opacity=".45" stroke-width="3"/>` +
      S("circle", 'cx="150" cy="160" r="9"', "c");
  else if (c == "Keychains") {
    const bee = /bee/i.test(n);
    b =
      '<circle cx="150" cy="36" r="20" fill="none" stroke="#b9bcc2" stroke-width="5"/><path d="M150 56V90" stroke="#b9bcc2" stroke-width="4"/>' +
      S("ellipse", 'cx="150" cy="170" rx="62" ry="72"') +
      (bee
        ? S("rect", 'x="92" y="148" width="116" height="16"', "d") +
          S("rect", 'x="92" y="184" width="116" height="16"', "d")
        : [0, 1, 2]
            .map((i) =>
              S(
                "ellipse",
                `cx="${122 + i * 28}" cy="100" rx="16" ry="9" transform="rotate(${(i - 1) * 35} ${122 + i * 28} 100)"`,
                "g",
              ),
            )
            .join("") +
          [
            [120, 150],
            [150, 140],
            [180, 150],
            [135, 185],
            [165, 185],
            [150, 215],
            [118, 200],
            [182, 200],
          ]
            .map(
              ([x, y]) =>
                `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="5" fill="#f6e08a"/>`,
            )
            .join(""));
  } else if (c == "Plushies") {
    const bn = /bunny/i.test(n);
    b =
      (bn
        ? S("ellipse", 'cx="118" cy="66" rx="15" ry="44"') +
          S("ellipse", 'cx="182" cy="66" rx="15" ry="44"')
        : S("circle", 'cx="102" cy="104" r="22"') +
          S("circle", 'cx="198" cy="104" r="22"')) +
      S("ellipse", 'cx="150" cy="218" rx="60" ry="50"') +
      S("circle", 'cx="150" cy="140" r="56"') +
      '<circle cx="131" cy="136" r="5.5" fill="#222"/><circle cx="169" cy="136" r="5.5" fill="#222"/><ellipse cx="150" cy="152" rx="9" ry="6.5" fill="#3b2a24"/><ellipse cx="116" cy="152" rx="9" ry="6" fill="#f08a8a" opacity=".5"/><ellipse cx="184" cy="152" rx="9" ry="6" fill="#f08a8a" opacity=".5"/>';
  } else if (c == "Accessories")
    b = /scrunch/i.test(n)
      ? S("ellipse", 'cx="150" cy="182" rx="100" ry="58"') +
        '<ellipse cx="150" cy="186" rx="46" ry="20" fill="#2b1d14" opacity=".55"/>'
      : S("rect", 'x="112" y="36" width="76" height="196" rx="6"') +
        [0, 1, 2, 3, 4, 5]
          .map(
            (i) =>
              `<path d="M${120 + i * 12} 232V262" stroke="${col}" stroke-width="4"/>`,
          )
          .join("") +
        S("circle", 'cx="150" cy="70" r="14"', "c");
  else
    b =
      S("rect", 'x="70" y="150" width="160" height="106" rx="8"') +
      S("rect", 'x="62" y="128" width="176" height="34" rx="8"', "c") +
      '<rect x="139" y="128" width="22" height="128" fill="#fff" opacity=".85"/>' +
      S(
        "ellipse",
        'cx="124" cy="116" rx="28" ry="15" transform="rotate(-20 124 116)"',
        "d",
      ) +
      S(
        "ellipse",
        'cx="176" cy="116" rx="28" ry="15" transform="rotate(20 176 116)"',
        "d",
      ) +
      S("circle", 'cx="150" cy="122" r="11"', "d");
  return `<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(n)}"><defs>${pt("m", col, lt, dk)}${pt("g", "hsl(118 40% 38%)", "hsl(110 45% 54%)", "hsl(120 40% 22%)")}${pt("c", "hsl(45 90% 60%)", "hsl(48 95% 76%)", "hsl(35 70% 38%)")}${pt("d", "hsl(25 40% 26%)", "hsl(25 40% 40%)", "hsl(25 40% 12%)")}<linearGradient id="${k}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h} 28% 84%)"/><stop offset="1" stop-color="hsl(${h} 22% 66%)"/></linearGradient></defs><rect width="300" height="300" fill="url(#${k}w)"/><rect y="252" width="300" height="48" fill="#a98159"/><path d="M0 264H300M0 282H300" stroke="#7d5c3b" stroke-opacity=".35"/><ellipse cx="150" cy="266" rx="92" ry="9" fill="#000" opacity=".22"/><g filter="url(#fz)">${b}</g><rect width="300" height="300" filter="url(#gr)"/></svg>`;
}
const phx = (k, n) => {
    const m = PHM[k];
    return m
      ? `<span class="ph" style="background:${m.c}">${m.m == "b" ? `<img class="pb" data-k="${k}" alt="" aria-hidden="true">` : ""}<img data-k="${k}" alt="${esc(n)}"></span>`
      : "";
  },
  gc = (p) => (p.img || !p.ph ? 3 : p.ph.length);
const pic = (p) =>
  p.img
    ? `<img src="${p.img}" alt="${esc(p.name)}">`
    : p.ph
      ? phx(p.ph[0], p.name)
      : art(p);
function chips() {
  const n = (c) => P.filter((p) => p.cat == c).length;
  $("#flt").innerHTML =
    `<h2>Filters</h2><h3>Product type</h3>` +
    CATS.filter((c) => n(c) > 0 || c == cat || c == "Customized Gifts")
      .map(
        (c) =>
          `<label class="ck"><input type="checkbox" ${cat == c ? "checked" : ""} onchange="cat=this.checked?'${c}':'All';chips();grid()"> ${c}${c == "Customized Gifts" ? "" : ` (${n(c)})`}</label>`,
      )
      .join("") +
    `<h3>Max price: <span id="pv">${inr(pmax)}</span></h3><input type="range" min="100" max="1500" step="50" value="${pmax}" aria-label="Max price" oninput="pmax=+this.value;$('#pv').textContent=inr(pmax);grid()" style="width:100%"><label class="ck"><input type="checkbox" ${stk ? "checked" : ""} onchange="stk=this.checked;grid()"> In stock only</label>`;
}
function grid() {
  const q = $("#q").value.toLowerCase(),
    s = $("#so").value;
  let l = P.filter(
    (p) =>
      (cat == "All" || p.cat == cat) &&
      p.price <= pmax &&
      (!stk || p.stock > 0) &&
      (p.name + p.cat).toLowerCase().includes(q),
  );
  if (s == "lo") l.sort((a, b) => a.price - b.price);
  if (s == "hi") l.sort((a, b) => b.price - a.price);
  $("#ct").textContent = (cat == "All" ? "Crochet" : cat) + " Collection";
  $("#cd").textContent =
    `Add a touch of handmade charm with our ${cat == "All" ? "crochet pieces" : cat.toLowerCase()}. Each one is lovingly crocheted to order with soft, premium yarn – perfect for gifting or treating yourself.`;
  $("#grid").innerHTML =
    l
      .map((p) => {
        const m = mrp(p),
          v = p.vs.length,
          h = HUE[p.id] ?? hue(p.id);
        return `<div class="pc" tabindex="0" onclick="prodM('${p.id}')" onkeydown="if(event.key=='Enter')prodM('${p.id}')"><div class="im">${pic(p)}</div><div class="sw">${p.vs
          .slice(0, 3)
          .map(
            (x, i) =>
              `<i style="background:hsl(${(h + i * 55) % 360} 55% 70%)"></i>`,
          )
          .join(
            "",
          )}</div><span class="pill">${v > 1 ? "View " + v + " Options" : "View details"}</span><div class="nm">${esc(p.name)} – Handcrafted Crochet</div><div><span class="pr">${inr(p.price)}</span>${m > p.price ? ` MRP <s class="m">${inr(m)}</s>` : ""}</div>${p.stock < 1 ? '<div class="low">Sold out</div>' : p.stock < 5 ? `<div class="low">Only ${p.stock} left</div>` : ""}</div>`;
      })
      .join("") ||
    '<p class="m">Nothing matches those filters. Clear a filter or try another search.</p>';
}
function formM(id) {
  const p = id
    ? pr(id)
    : { name: "", cat: CATS[0], price: "", stock: "", vs: ["Standard"], d: "" };
  openM(
    `<h2>${id ? "Edit" : "Add"} product</h2><div class="f"><label>Name</label><input id="fn" value="${esc(p.name)}"><label>Category</label><select id="fc">${CATS.map((c) => `<option ${c == p.cat ? "selected" : ""}>${c}</option>`).join("")}</select><label>Price (₹)</label><input id="fp" type="number" min="0" value="${p.price}"><label>MRP (₹, optional)</label><input id="fm" type="number" min="0" value="${p.mrp ?? ""}"><label>Stock</label><input id="fs" type="number" min="0" value="${p.stock}"><label>Product photo</label><input id="fi" type="file" accept="image/*"><label>Variants (comma separated)</label><input id="fv" value="${esc(p.vs.join(", "))}"><label>Description</label><textarea id="fd" rows="2">${esc(p.d)}</textarea><p><button class="btn" onclick="saveP('${id || ""}')">Save product</button></p></div>`,
  );
}
function saveP(id) {
  const n = $("#fn").value.trim(),
    pc = Number($("#fp").value),
    st = parseInt($("#fs").value);
  if (!n || !(pc >= 0) || !(st >= 0))
    return alert("Enter a name, a price and a stock count.");
  const d = {
    name: n,
    cat: $("#fc").value,
    price: pc,
    mrp: $("#fm").value === "" ? undefined : Number($("#fm").value),
    stock: st,
    vs: $("#fv")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    d: $("#fd").value.trim(),
  };
  if (!d.vs.length) d.vs = ["Standard"];
  const fin = () => {
      if (id) Object.assign(pr(id), d);
      else P.push({ id: "p" + Date.now(), em: "🧶", ...d });
      sp();
      chips();
      grid();
      closeM();
      admin();
    },
    f = $("#fi").files[0];
  if (!f) return fin();
  const im = new Image();
  im.onload = () => {
    const s = Math.min(1, 700 / Math.max(im.width, im.height)),
      c = document.createElement("canvas");
    c.width = im.width * s;
    c.height = im.height * s;
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    d.img = c.toDataURL("image/jpeg", 0.8);
    fin();
  };
  im.onerror = () => alert("Could not read that image.");
  im.src = URL.createObjectURL(f);
}
/* routing */
function route() {
  const v = ["shop", "track", "admin"].includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : "shop";
  ["shop", "track", "admin"].forEach((k) => {
    $("#v-" + k).classList.toggle("hide", k != v);
  });
  document
    .querySelectorAll(".nav")
    .forEach((b) => b.classList.toggle("on", b.dataset.v == v));
  if (v == "admin") admin();
  closeM();
}
addEventListener("hashchange", route);
$("#q").addEventListener("input", grid);
$("#so").addEventListener("change", grid);
/* v3 customer features */
let curV = "",
  curP = "",
  curQ = 1,
  pg = 1,
  lastSig = "",
  DR = null,
  U = ld("ll_users", []),
  me = ld("ll_me", null);
const PS = 8,
  VB = ["0 0 300 300", "50 40 200 200", "85 120 160 160"];
const hs = async (s) =>
    [
      ...new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
      ),
    ]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join(""),
  cu = () => U.find((u) => u.email == me);
function pv(p, v) {
  if (!p.img && p.ph) return phx(p.ph[v] || p.ph[0], p.name);
  return p.img
    ? `<img src="${p.img}" alt="${esc(p.name)}" style="transform:scale(${v ? 1.7 : 1});transform-origin:${v == 1 ? "30% 30%" : "70% 70%"}">`
    : art(p).replace('viewBox="0 0 300 300"', `viewBox="${VB[v]}"`);
}
function card(p) {
  const m = mrp(p),
    v = p.vs.length,
    h = HUE[p.id] ?? hue(p.id);
  return `<div class="pc" tabindex="0" onclick="prodM('${p.id}')" onkeydown="if(event.key=='Enter')prodM('${p.id}')"><div class="im">${pic(p)}</div><div class="sw">${p.vs
    .slice(0, 3)
    .map(
      (x, i) => `<i style="background:hsl(${(h + i * 55) % 360} 55% 70%)"></i>`,
    )
    .join(
      "",
    )}</div><span class="pill">${v > 1 ? "View " + v + " Options" : "View details"}</span><div class="nm">${esc(p.name)} – Handcrafted Crochet</div><div><span class="pr">${inr(p.price)}</span>${m > p.price ? ` MRP <s class="m">${inr(m)}</s>` : ""}</div>${p.stock < 1 ? '<div class="low">Sold out</div>' : p.stock < 5 ? `<div class="low">Only ${p.stock} left</div>` : ""}</div>`;
}
function grid() {
  const q = $("#q").value.toLowerCase(),
    s = $("#so").value,
    sig = [cat, q, s, pmax, stk].join("|");
  if (sig != lastSig) {
    pg = 1;
    lastSig = sig;
  }
  let l = P.filter(
    (p) =>
      (cat == "All" || p.cat == cat) &&
      p.price <= pmax &&
      (!stk || p.stock > 0) &&
      (p.name + p.cat).toLowerCase().includes(q),
  );
  if (s == "lo") l.sort((a, b) => a.price - b.price);
  if (s == "hi") l.sort((a, b) => b.price - a.price);
  const N = Math.max(1, Math.ceil(l.length / PS));
  if (pg > N) pg = N;
  $("#cg").innerHTML = cat == "Customized Gifts" ? cgHTML() : "";
  $("#ct").textContent = (cat == "All" ? "Crochet" : cat) + " Collection";
  $("#cd").textContent =
    `Add a touch of handmade charm with our ${cat == "All" ? "crochet pieces" : cat.toLowerCase()}. Each one is lovingly crocheted to order with soft, premium yarn – perfect for gifting or treating yourself.`;
  $("#grid").innerHTML =
    l
      .slice((pg - 1) * PS, pg * PS)
      .map((p) => card(p))
      .join("") ||
    (cat == "Customized Gifts" && !l.length
      ? ""
      : '<p class="m">Nothing matches those filters. Clear a filter or try another search.</p>');
  $("#pgr").innerHTML =
    N > 1
      ? Array.from(
          { length: N },
          (_, i) =>
            `<button class="chip ${i + 1 == pg ? "on" : ""}" onclick="pg=${i + 1};grid();scrollTo({top:0,behavior:'smooth'})">${i + 1}</button>`,
        ).join("")
      : "";
}
function go(c) {
  cat = c;
  chips();
  grid();
  location.hash == "#shop" ? route() : (location.hash = "shop");
}
function home() {
  const sold = {},
    ix = (id) => {
      const i = ["b1", "g3", "k1", "g1", "k2", "d1"].indexOf(id);
      return i < 0 ? 99 : i;
    };
  O.forEach(
    (o) =>
      o.status != "Cancelled" &&
      o.items.forEach((i) => (sold[i.pid] = (sold[i.pid] || 0) + i.qty)),
  );
  const bs = [...P]
      .sort(
        (a, b) => (sold[b.id] || 0) - (sold[a.id] || 0) || ix(a.id) - ix(b.id),
      )
      .slice(0, 4),
    na = [...P].reverse().slice(0, 4),
    hd = (t) =>
      `<div class="sh"><h2>${t}</h2><button class="btn alt sm" onclick="go('All')">View all</button></div>`,
    bk = P.find((p) => p.id == "k3") || P[0];
  $("#v-home").innerHTML =
    `<div class="hero2"><div class="hx"><h1>Soft things, crocheted slowly.</h1><p>Bags, blooms and small companions, stitched by hand and made to order for the people you love.</p><button class="btn" onclick="go('All')">Shop the collection</button> <button class="btn alt" onclick="go('Customized Gifts')">Custom gifts</button></div><div class="hc"><div class="h1i">${phx("kpeacock", "Kanha Ji Woolen Peacock Dress")}</div><div class="h2i">${phx("turtle", "Pink Turtle Keychain")}</div></div></div>
<section class="sec"><div class="sh"><h2>Shop by collection</h2></div><div class="cols">${CATS.filter(
      (c) => P.some((p) => p.cat == c) || c == "Customized Gifts",
    )
      .map((c) => {
        const p = pr(FB[c]) || P.find((x) => x.cat == c);
        return `<div class="col" tabindex="0" onclick="go('${c}')" onkeydown="if(event.key=='Enter')go('${c}')"><div class="im">${p ? pic(p) : ""}</div><div class="cn">${c}</div></div>`;
      })
      .join("")}</div></section>
<section class="sec">${hd("Bestsellers")}<div class="grid">${bs.map((p) => card(p)).join("")}</div></section><section class="sec">${hd("New arrivals")}<div class="grid">${na.map((p) => card(p)).join("")}</div></section>
<section class="story"><div><h2>Made by hand, made for you.</h2><p>Every Loop Loving piece is crocheted one stitch at a time in soft yarn chosen for its colour and feel. Because each item is made to order, no two are exactly alike, and gifts can be personalised with names, colours and messages.</p><button class="btn" onclick="go('Customized Gifts')">Personalise a gift</button></div><div class="im">${pic(bk)}</div></section>`;
}
function prodM(id) {
  const p = pr(id),
    m = mrp(p);
  curP = id;
  curV = p.vs[0];
  curQ = 1;
  openM(`<div class="f"><div class="im" id="gm">${pv(p, 0)}</div>${gc(p) > 1 ? `<div class="gt">${Array.from({ length: gc(p) }, (_, v) => `<button class="${v ? "" : "on"}" onclick="gal('${id}',${v},this)" aria-label="Photo ${v + 1}">${pv(p, v)}</button>`).join("")}</div>` : ""}<h2>${esc(p.name)}</h2><p class="m">${esc(p.cat)}</p><p>${esc(p.d)}</p><p><span class="price" style="font-size:22px">${inr(p.price)}</span>${m > p.price ? ` <s class="m">${inr(m)}</s>` : ""}</p><p>${p.stock < 1 ? '<span class="low">Sold out</span>' : p.stock < 5 ? `<span class="low">Only ${p.stock} left</span>` : "In stock"}</p>
${p.vs.length > 1 ? `<label>Choose a variant</label><div class="tabs">${p.vs.map((v, i) => `<button class="chip vc ${i ? "" : "on"}" onclick="selV(this,${i})">${esc(v)}</button>`).join("")}</div>` : ""}
${p.stock < 1 ? "" : `<label>Quantity</label><div class="qs"><button class="btn alt sm" onclick="qs(-1)" aria-label="Less">−</button><b id="qv">1</b><button class="btn alt sm" onclick="qs(1)" aria-label="More">+</button></div>${p.cat == "Customized Gifts" ? '<label>Personalisation note (name, message, colours)</label><textarea id="mn" rows="2"></textarea>' : ""}<p><button class="btn" onclick="add('${id}')" style="width:100%">Add to cart</button></p>`}</div>`);
}
function gal(id, v, b) {
  $("#gm").innerHTML = pv(pr(id), v);
  b.parentNode
    .querySelectorAll("button")
    .forEach((x) => x.classList.toggle("on", x == b));
}
function selV(b, i) {
  curV = pr(curP).vs[i];
  b.parentNode
    .querySelectorAll("button")
    .forEach((x) => x.classList.toggle("on", x == b));
}
function qs(d) {
  curQ = Math.min(pr(curP).stock, Math.max(1, curQ + d));
  $("#qv").textContent = curQ;
}
function add(id) {
  const p = pr(id),
    n = $("#mn") ? $("#mn").value.trim() : "",
    ex = C.find((i) => i.pid == id && i.v == curV && i.n == n),
    have = (ex ? ex.qty : 0) + curQ;
  if (have > p.stock) return alert(`Only ${p.stock} in stock for ${p.name}.`);
  ex ? (ex.qty = have) : C.push({ pid: id, v: curV, qty: curQ, n });
  sc();
  cartM();
}
function rm(k) {
  C.splice(k, 1);
  sc();
  cartM();
}
function cartM() {
  const t = totals();
  openM(
    `<h2>Your cart</h2>` +
      (C.length
        ? C.map((i, k) => {
            const p = pr(i.pid);
            if (!p) return "";
            return `<div class="row"><div class="im" style="width:64px;flex:none">${pic(p)}</div><div class="g"><b>${esc(p.name)}</b><div class="m">${esc(i.v)}${i.n ? " – “" + esc(i.n) + "”" : ""}</div><div>${inr(p.price)} × ${i.qty} = <b>${inr(p.price * i.qty)}</b></div><button class="btn alt sm" onclick="rm(${k})">Remove</button></div><button class="btn alt sm" onclick="qty(${k},-1)" aria-label="Less">−</button>${i.qty}<button class="btn alt sm" onclick="qty(${k},1)" aria-label="More">+</button></div>`;
          }).join("") +
          `<div class="tot" style="margin-top:12px"><div><span>Subtotal</span><span>${inr(t.sub)}</span></div><div><span>Shipping</span><span>${t.ship ? inr(t.ship) : "Free"}</span></div><div class="t"><span>Total</span><span>${inr(t.tot)}</span></div></div><p><button class="btn" onclick="checkoutM()" style="width:100%">Checkout</button></p>`
        : '<p class="m">Your cart is empty. Pick something soft from the shop.</p>'),
  );
}
function checkoutM() {
  if (!C.length) return;
  const t = totals(),
    u = cu();
  openM(
    `<h2>Checkout</h2><div class="f">${u ? `<p class="m">Signed in as ${esc(u.email)}</p>${u.addrs.length ? `<label>Saved addresses</label><select id="sa" onchange="useA(this.value)"><option value="">Choose…</option>${u.addrs.map((a, i) => `<option value="${i}">${esc(a.label)} – ${esc(a.addr)}</option>`).join("")}</select>` : ""}` : `<p class="m">Checking out as a guest. <a href="#account" onclick="closeM()">Sign in</a> for saved addresses and order history.</p>`}<label>Full name</label><input id="cn1" value="${u ? esc(u.name) : ""}" autocomplete="name"><label>Phone (10 digits)</label><input id="cp" value="${u ? esc(u.phone || "") : ""}" inputmode="numeric" autocomplete="tel"><label>Address</label><textarea id="ca" rows="2"></textarea><label>Pincode</label><input id="cz" inputmode="numeric">${u ? '<label class="ck"><input type="checkbox" id="sv"> Save this address</label>' : ""}<label>Payment</label><select id="cm"><option value="COD">Cash on Delivery</option><option value="Razorpay">Pay online (UPI, card, net banking via Razorpay)</option></select><p class="m">Total: <b>${inr(t.tot)}</b></p><button class="btn" onclick="place()" style="width:100%">Place order</button></div>`,
  );
}
function useA(i) {
  const a = i === "" ? null : cu().addrs[i];
  if (a) {
    $("#ca").value = a.addr;
    $("#cz").value = a.pin;
  }
}
function place() {
  const n = $("#cn1").value.trim(),
    ph = $("#cp").value.trim(),
    a = $("#ca").value.trim(),
    z = $("#cz").value.trim(),
    m = $("#cm").value,
    u = cu();
  if (!n || !a) return alert("Please enter your name and address.");
  if (!/^\d{10}$/.test(ph)) return alert("Enter a 10-digit phone number.");
  if (!/^\d{6}$/.test(z)) return alert("Enter a 6-digit pincode.");
  for (const i of C) {
    const p = pr(i.pid);
    if (!p || p.stock < i.qty)
      return alert(
        `${p ? p.name : "An item"} is no longer available in that quantity.`,
      );
  }
  if (u && $("#sv") && $("#sv").checked) {
    u.addrs.push({ label: "Address " + (u.addrs.length + 1), addr: a, pin: z });
    sv("ll_users", U);
  }
  const t = totals(),
    now = new Date().toISOString(),
    o = {
      id: "LL-" + Math.floor(1000 + Math.random() * 9000),
      date: now,
      name: n,
      phone: ph,
      addr: a + " – " + z,
      pay: m,
      paid: false,
      status: "Placed",
      items: C.map((i) => {
        const p = pr(i.pid);
        return {
          pid: p.id,
          name: p.name,
          cat: p.cat,
          v: i.v,
          n: i.n,
          qty: i.qty,
          price: p.price,
        };
      }),
      ...t,
      email: u ? u.email : "",
      hist: [{ s: "Placed", t: now }],
    };
  m == "Razorpay" ? payM(o) : fin(o);
}
function payM(o) {
  DR = o;
  openM(
    `<h2>Razorpay payment</h2><p class="m">Test-mode simulation. On the live site this opens Razorpay Checkout, and the server verifies the payment signature before the order is marked paid.</p><div class="f"><label>Pay with</label><select id="pm"><option>UPI</option><option>Card</option><option>Net banking</option></select></div><p><button class="btn" onclick="payOk()">Pay ${inr(o.tot)}</button> <button class="btn alt" onclick="checkoutM()">Back</button></p>`,
    1,
  );
}
function payOk() {
  DR.paid = true;
  DR.payId = "pay_" + Math.random().toString(36).slice(2, 12);
  DR.pay = "Razorpay (" + $("#pm").value + ")";
  fin(DR);
}
function fin(o) {
  for (const i of o.items) {
    const p = pr(i.pid);
    if (!p || p.stock < i.qty)
      return alert(
        `${i.name} just went out of stock. Please update your cart.`,
      );
  }
  o.items.forEach((i) => (pr(i.pid).stock -= i.qty));
  O.push(o);
  C = [];
  sp();
  so();
  sc();
  grid();
  openM(
    `<h2>Thank you, ${esc(o.name)}!</h2><p>Your order <b>${o.id}</b> is confirmed for ${inr(o.tot)}.</p><p class="m">${o.paid ? "Payment received (" + o.payId + ")." : "Pay in cash when your parcel arrives."}</p><button class="btn" onclick="trk('${o.id}','${o.phone}')">Track order</button> ${o.email ? '<button class="btn alt" onclick="location.hash=\'account\'">Order history</button>' : ""}`,
    1,
  );
}
function trk(id, ph) {
  $("#tid").value = id;
  $("#tph").value = ph;
  location.hash == "#track" ? route() : (location.hash = "track");
  track();
}
function track() {
  const id = $("#tid").value.trim().toUpperCase(),
    ph = $("#tph").value.trim(),
    o = O.find((o) => o.id == id && o.phone == ph);
  $("#tr").innerHTML = !o
    ? '<p class="m">No order found. Check the order ID and phone number.</p>'
    : `<h3>${o.id} – ${inr(o.tot)} (${esc(o.pay)})</h3>` +
      (o.status == "Cancelled"
        ? '<p class="low">This order was cancelled.</p>'
        : `<div class="tl">${STEPS.map((s, i) => {
            const h = (o.hist || []).find((x) => x.s == s);
            return `<span class="${i <= STEPS.indexOf(o.status) ? "on" : ""}">${s}<div style="font-weight:400;font-size:12px">${h ? new Date(h.t).toLocaleDateString("en-IN") : " "}</div></span>`;
          }).join("")}</div>`) +
      o.items
        .map(
          (i) =>
            `<div class="row"><div class="g">${esc(i.name)} (${esc(i.v)}) × ${i.qty}</div></div>`,
        )
        .join("");
}
function setS(id, s) {
  const o = O.find((o) => o.id == id);
  if (s == "Cancelled") {
    if (!confirm("Cancel this order and return items to stock?"))
      return admin();
    o.items.forEach((i) => {
      const p = pr(i.pid);
      if (p) p.stock += i.qty;
    });
    sp();
  }
  o.status = s;
  (o.hist = o.hist || []).push({ s, t: new Date().toISOString() });
  if (s == "Delivered" && o.pay == "COD") o.paid = true;
  so();
  admin();
}
async function reg() {
  const n = $("#rn").value.trim(),
    e = $("#re").value.trim().toLowerCase(),
    ph = $("#rp").value.trim(),
    pw = $("#rw").value;
  if (!n || !/^\S+@\S+\.\S+$/.test(e))
    return alert("Enter your name and a valid email.");
  if (pw.length < 6) return alert("Password must be at least 6 characters.");
  if (U.find((u) => u.email == e))
    return alert("That email is already registered. Please sign in.");
  U.push({ name: n, email: e, phone: ph, pw: await hs(pw), addrs: [] });
  me = e;
  sv("ll_users", U);
  sv("ll_me", me);
  route();
}
async function logn() {
  const e = $("#le").value.trim().toLowerCase(),
    u = U.find((u) => u.email == e);
  if (!u || u.pw != (await hs($("#lw").value)))
    return alert("Email or password is incorrect.");
  me = e;
  sv("ll_me", me);
  route();
}
function logout() {
  me = null;
  sv("ll_me", null);
  route();
}
function saveU() {
  const u = cu();
  u.name = $("#pn").value.trim() || u.name;
  u.phone = $("#pp").value.trim();
  sv("ll_users", U);
  route();
}
function addA() {
  const u = cu(),
    a = $("#aa").value.trim(),
    z = $("#az").value.trim();
  if (!a || !/^\d{6}$/.test(z))
    return alert("Enter an address and a 6-digit pincode.");
  u.addrs.push({
    label: $("#al").value.trim() || "Address " + (u.addrs.length + 1),
    addr: a,
    pin: z,
  });
  sv("ll_users", U);
  acct();
}
function delA(i) {
  cu().addrs.splice(i, 1);
  sv("ll_users", U);
  acct();
}
function acct() {
  const v = $("#v-account"),
    u = cu();
  if (!u) {
    v.innerHTML = `<h2>Your account</h2><div class="two"><div class="box f"><h3>Sign in</h3><label>Email</label><input id="le" type="email" autocomplete="email"><label>Password</label><input id="lw" type="password" autocomplete="current-password"><p><button class="btn" onclick="logn()">Sign in</button></p></div><div class="box f"><h3>Create account</h3><label>Full name</label><input id="rn" autocomplete="name"><label>Email</label><input id="re" type="email" autocomplete="email"><label>Phone</label><input id="rp" inputmode="numeric"><label>Password (6+ characters)</label><input id="rw" type="password" autocomplete="new-password"><p><button class="btn" onclick="reg()">Create account</button></p></div></div><p class="m">Demo accounts live in this browser only. The live site stores them in MongoDB with bcrypt-hashed passwords and JWT sessions.</p>`;
    return;
  }
  const my = O.filter((o) => o.email == u.email).reverse();
  v.innerHTML =
    `<div class="sh"><h2>Hello, ${esc(u.name)}</h2><button class="btn alt" onclick="logout()">Log out</button></div><div class="two"><div class="box f"><h3>Profile</h3><label>Name</label><input id="pn" value="${esc(u.name)}"><label>Email</label><input value="${esc(u.email)}" disabled><label>Phone</label><input id="pp" value="${esc(u.phone || "")}"><p><button class="btn" onclick="saveU()">Save profile</button></p></div><div class="box f"><h3>Saved addresses</h3>${u.addrs.map((a, i) => `<div class="row"><div class="g"><b>${esc(a.label)}</b><div class="m">${esc(a.addr)} – ${esc(a.pin)}</div></div><button class="btn alt sm" onclick="delA(${i})">Delete</button></div>`).join("") || '<p class="m">No saved addresses yet.</p>'}<label>Label (Home, Work…)</label><input id="al"><label>Address</label><input id="aa"><label>Pincode</label><input id="az" inputmode="numeric"><p><button class="btn" onclick="addA()">Save address</button></p></div></div><h3 style="margin-top:28px">Order history</h3>` +
    (my
      .map(
        (o) =>
          `<div class="box" style="margin:10px 0"><div class="row" style="border:0"><div class="g"><b>${o.id}</b> <span class="tag">${o.status}</span><div class="m">${new Date(o.date).toLocaleDateString("en-IN")} – ${inr(o.tot)} – ${esc(o.pay)}</div><div>${o.items.map((i) => `${esc(i.name)} (${esc(i.v)}) × ${i.qty}`).join(", ")}</div></div><button class="btn alt sm" onclick="trk('${o.id}','${o.phone}')">Track</button></div></div>`,
      )
      .join("") ||
      '<p class="m">No orders yet. They will appear here after checkout.</p>');
}
function route() {
  const V = ["home", "shop", "track", "account", "admin"],
    v = V.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  V.forEach((k) => $("#v-" + k).classList.toggle("hide", k != v));
  document
    .querySelectorAll(".nav")
    .forEach((b) => b.classList.toggle("on", b.dataset.v == v));
  if (v == "admin") admin();
  if (v == "home") home();
  if (v == "account") acct();
  const u = cu();
  $("#acb").textContent = u ? u.name.split(" ")[0] : "Sign in";
  document.body.classList.remove("mo");
  closeM();
  scrollTo(0, 0);
}
chips();
grid();
sc();
route();
$("#h1i").innerHTML = phx("kpeacock", "Kanha Ji Woolen Peacock Dress");
$("#h2i").innerHTML = phx("turtle", "Pink Turtle Keychain");
