/* ===== Backend connection =====
   Set your deployed backend URL below (e.g. 'https://loop-loving-api.onrender.com').
   Left empty, the page keeps running as the browser-only demo (nothing real is charged or shipped). */
const LL_API_URL = "";
const API_BASE = (window.LL_API || LL_API_URL).replace(/\/+$/, ""),
  LIVE = !!API_BASE;
if (LIVE) {
  (() => {
    const api = async (path, body) => {
      let r;
      try {
        r = await fetch(API_BASE + path, {
          method: body ? "POST" : "GET",
          headers: body ? { "Content-Type": "application/json" } : {},
          body: body ? JSON.stringify(body) : undefined,
        });
      } catch (e) {
        throw new Error(
          "Cannot reach the shop server. Please check your connection and try again.",
        );
      }
      let d = {};
      try {
        d = await r.json();
      } catch (e) {}
      if (!r.ok)
        throw new Error(
          d.message || d.error || "Request failed (" + r.status + ")",
        );
      return d;
    };
    /* Real checkout replaces the demo admin (its password lived in this page and it only edited this browser's data). */
    document.querySelector('.nav[data-v="admin"]').classList.add("hide");
    window.admin = () => {};
    addEventListener("hashchange", () => {
      if (location.hash == "#admin") location.hash = "home";
    });
    if (location.hash == "#admin") location.hash = "home";
    window.sp = window.so =
      () => {}; /* never persist demo stock/orders while live */
    /* Catalogue: server is the source of truth for price + stock; photos stay local, matched by product id. */
    window.loadCatalogue = async () => {
      try {
        const d = await api("/api/products"),
          by = {};
        (d.products || d).forEach((x) => (by[x.id] = x));
        P = P.filter((p) => by[p.id]).map((p) => ({
          ...p,
          name: by[p.id].name ?? p.name,
          price: by[p.id].price,
          stock: by[p.id].stock,
          ...(by[p.id].mrp != null ? { mrp: by[p.id].mrp } : {}),
        }));
        C = C.filter((i) => pr(i.pid));
        sc();
        chips();
        grid();
        if (!$("#v-home").classList.contains("hide")) home();
      } catch (e) {
        console.warn("Catalogue not loaded from server:", e.message);
      }
    };
    const loadRzp = () =>
      window.Razorpay
        ? Promise.resolve()
        : new Promise((ok, no) => {
            const s = document.createElement("script");
            s.src = "https://checkout.razorpay.com/v1/checkout.js";
            s.onload = ok;
            s.onerror = () =>
              no(new Error("Could not load Razorpay. Please try again."));
            document.head.appendChild(s);
          });
    const done = (o) => {
      C = [];
      sc();
      loadCatalogue();
      openM(
        `<h2>Thank you, ${esc(o.customerName || "")}!</h2><p>Your order <b>${esc(o.id)}</b> is confirmed for ${inr(o.total)}.</p><p class="m">${o.paid ? "Payment received." : "Pay in cash when your parcel arrives."}</p><button class="btn" onclick="trk('${esc(o.id)}','${esc(o.phone || "")}')">Track order</button>`,
        1,
      );
    };
    const busy = (on) => {
      const b = document.querySelector("#mb .btn");
      if (b) {
        b.disabled = on;
        b.textContent = on ? "Please wait…" : "Place order";
      }
    };
    window.place = async function () {
      const n = $("#cn1").value.trim(),
        ph = $("#cp").value.trim(),
        a = $("#ca").value.trim(),
        z = $("#cz").value.trim(),
        m = $("#cm").value,
        u = cu();
      if (!n || !a) return alert("Please enter your name and address.");
      if (!/^\d{10}$/.test(ph)) return alert("Enter a 10-digit phone number.");
      if (!/^\d{6}$/.test(z)) return alert("Enter a 6-digit pincode.");
      if (u && $("#sv") && $("#sv").checked) {
        u.addrs.push({
          label: "Address " + (u.addrs.length + 1),
          addr: a,
          pin: z,
        });
        sv("ll_users", U);
      }
      busy(true);
      try {
        /* Only ids, variants and quantities are sent. Prices and totals are calculated by the server. */
        const r = await api("/api/orders", {
          customer: { name: n, phone: ph, email: u ? u.email : "" },
          address: a,
          pincode: z,
          paymentMethod: m == "Razorpay" ? "ONLINE" : "COD",
          items: C.map((i) => ({
            productId: i.pid,
            variant: i.v,
            note: i.n || "",
            quantity: i.qty,
          })),
        });
        if (m != "Razorpay") return done(r.order);
        await loadRzp();
        const rz = r.razorpay;
        new Razorpay({
          key: rz.keyId,
          order_id: rz.orderId,
          amount: rz.amount,
          currency: rz.currency || "INR",
          name: "Loop Loving",
          description: "Order " + r.order.id,
          prefill: { name: n, contact: ph, email: u ? u.email : "" },
          theme: { color: "#6b4a36" },
          handler: async (res) => {
            try {
              const v = await api("/api/payments/verify", {
                orderId: r.order.id,
                razorpay_order_id: res.razorpay_order_id,
                razorpay_payment_id: res.razorpay_payment_id,
                razorpay_signature: res.razorpay_signature,
              });
              done(v.order);
            } catch (e) {
              openM(
                `<h2>Payment received – confirming</h2><p>We couldn't confirm your payment automatically. <b>Do not pay again.</b> Your order <b>${esc(r.order.id)}</b> will be confirmed once Razorpay notifies us; you can check it under “Track order” with your phone number.</p><p class="m">${esc(e.message)}</p>`,
                1,
              );
            }
          },
          modal: {
            ondismiss: () => {
              busy(false);
              openM(
                `<h2>Payment not completed</h2><p>Your order <b>${esc(r.order.id)}</b> is saved but unpaid. Nothing was charged.</p><button class="btn" onclick="checkoutM()">Back to checkout</button>`,
                1,
              );
            },
          },
        }).open();
      } catch (e) {
        busy(false);
        alert(e.message);
      }
    };
    window.track = async function () {
      const id = $("#tid").value.trim().toUpperCase(),
        ph = $("#tph").value.trim(),
        el = $("#tr");
      if (!id || !ph) {
        el.innerHTML = '<p class="m">Enter your order ID and phone number.</p>';
        return;
      }
      el.innerHTML = '<p class="m">Looking up your order…</p>';
      try {
        const o = (
            await api(
              "/api/orders/track?id=" +
                encodeURIComponent(id) +
                "&phone=" +
                encodeURIComponent(ph),
            )
          ).order,
          sh = o.shipment,
          ev = (sh && sh.events) || [],
          H = o.history || [];
        const steps = STEPS,
          cur = steps.indexOf(o.status);
        el.innerHTML =
          `<h3>${esc(o.id)} – ${inr(o.total)} (${esc(o.paymentMethod === "COD" ? "Cash on Delivery" : "Paid online")})</h3>` +
          (o.status == "Cancelled"
            ? '<p class="low">This order was cancelled.</p>'
            : `<div class="tl">${steps
                .map((s, i) => {
                  const h = H.find((x) => x.status == s);
                  return `<span class="${i <= cur ? "on" : ""}">${s}<div style="font-weight:400;font-size:12px">${h ? new Date(h.at).toLocaleDateString("en-IN") : " "}</div></span>`;
                })
                .join("")}</div>`) +
          (sh && sh.awb
            ? `<p class="m">Courier: <b>${esc(sh.courier || "")}</b> · AWB <b>${esc(sh.awb)}</b>${sh.trackingUrl && /^https:\/\//.test(sh.trackingUrl) ? ` · <a href="${esc(sh.trackingUrl)}" target="_blank" rel="noopener">Courier tracking</a>` : ""}</p>`
            : "") +
          (ev.length
            ? `<div class="box" style="margin:10px 0">${ev.map((e) => `<div class="row"><div class="g">${esc(e.activity || e.status || "")}${e.location ? ` <span class="m">– ${esc(e.location)}</span>` : ""}</div><span class="m">${e.at ? new Date(e.at).toLocaleString("en-IN") : ""}</span></div>`).join("")}</div>`
            : "") +
          (o.items || [])
            .map(
              (i) =>
                `<div class="row"><div class="g">${esc(i.name)} (${esc(i.variant || "")}) × ${i.quantity}</div></div>`,
            )
            .join("");
      } catch (e) {
        el.innerHTML =
          '<p class="m">' +
          esc(
            e.message.includes("404") || /not found/i.test(e.message)
              ? "No order found. Check the order ID and phone number."
              : e.message,
          ) +
          "</p>";
      }
    };
    loadCatalogue();
  })();
}
