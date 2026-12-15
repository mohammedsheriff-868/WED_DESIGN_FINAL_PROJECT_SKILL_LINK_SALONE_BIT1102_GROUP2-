/* ==========================================================================
   SkillLink Salone - shared behaviour for every page (plain JavaScript)

   Contents, in the order they run:
     1. helpers            small utility functions
     2. saved artisans      localStorage list of favourite artisan ids
     3. artisan cards       one HTML template used everywhere
     4. header              mobile menu + active link highlighting
     5. footer / UX bits    year, back-to-top, scroll-reveal animation
     6. find-artisan page   live search with service and district filters
     7. artisan profile     fill the single profile template from ?id=
     8. forms               validation + Netlify Forms submit + Thank You
     9. FAQ accordion       open/close one question at a time
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- 1. Helpers ---------- */
  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var body = document.body;
  var page = body.getAttribute("data-page") || "";      /* set on each <body> */
  var params = new URLSearchParams(location.search);    /* query string values */

  /* ---------- 2. Saved artisans (localStorage) ---------- */
  var STORE = "skilllink-saved";
  function savedIds() {
    try { return JSON.parse(localStorage.getItem(STORE)) || []; }
    catch (e) { return []; }
  }
  function writeIds(list) {
    try { localStorage.setItem(STORE, JSON.stringify(list)); } catch (e) {}
  }
  function isSaved(id) { return savedIds().indexOf(id) > -1; }
  function toggleSave(id) {
    var list = savedIds();
    var i = list.indexOf(id);
    if (i > -1) { list.splice(i, 1); } else { list.push(id); }
    writeIds(list);
    paintSaveButtons();               /* keep every card on the page in sync */
    if (page === "saved") { renderSaved(); }  /* the saved list refreshes itself */
  }

  /* ---------- 3. One artisan card template used on every page ---------- */
  function artisanCard(a) {
    var svc = SERVICES[a.service];
    var initials = a.name.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2);
    var saved = isSaved(a.id);
    return '' +
      '<article class="card artisan-card reveal" style="--svc:' + svc.acc + '">' +
        '<div class="avatar">' + initials + "</div>" +
        '<h3><a href="profile.html?id=' + a.id + '">' + a.name + "</a></h3>" +
        '<p class="muted"><img class="svc-badge" src="' + svc.icon + '" alt="" width="22" height="22">' + svc.name + " &middot; " + a.town + ", " + a.district + "</p>" +
        '<ul class="chips">' + a.skills.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul>" +
        '<p><strong>' + a.years + " yrs experience</strong> &middot; " + a.rate + " <span class=\u0022sample-note\u0022>sample</span></p>" +
        '<div class="row">' +
          '<a class="btn btn-sm" href="profile.html?id=' + a.id + '">View profile</a>' +
          '<button type="button" class="btn btn-sm btn-ghost save-btn" data-save="' + a.id + '" aria-pressed="' + saved + '">' +
            (saved ? "\u2661 Saved" : "\u2661 Save") +
          "</button>" +
        "</div>" +
      "</article>";
  }

  /* Render into any container that names what it wants:
     data-artisans="featured" | a service key | "related:KEY" (2 shown) */
  function renderCards() {
    $$("[data-artisans]").forEach(function (box) {
      var want = box.getAttribute("data-artisans");
      var list;
      if (want === "featured") {
        list = ARTISANS.filter(function (a) { return a.featured; });
      } else if (want.indexOf("related:") === 0) {
        var key = want.split(":")[1];
        list = ARTISANS.filter(function (a) { return a.service === key; }).slice(0, 2);
      } else {
        list = ARTISANS.filter(function (a) { return a.service === want; });
      }
      box.innerHTML = list.map(artisanCard).join("");
    });
    window.dispatchEvent(new Event("rendered")); /* let the reveal watcher see the new cards */
  }

  /* Any element with data-save toggles the favourites list. */
  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-save]");
    if (btn) { toggleSave(btn.getAttribute("data-save")); }
  });

  /* Refresh the heart labels after a change. */
  function paintSaveButtons() {
    $$(".save-btn").forEach(function (btn) {
      var on = isSaved(btn.getAttribute("data-save"));
      btn.setAttribute("aria-pressed", String(on));
      btn.textContent = on ? "\u2661 Saved" : "\u2661 Save";
    });
  }

  /* ---------- 4. Header: mobile menu + active link ---------- */
  var burger = $("#menuBtn"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    /* Close with Escape, or when a link inside is chosen. */
    menu.addEventListener("click", function (ev) { if (ev.target.tagName === "A") closeMenu(); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeMenu(); });
    function closeMenu() {
      menu.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    }
  }

  /* Active menu highlighting: body[data-page] is compared to data-nav. */
  $$(".site-nav a[data-nav]").forEach(function (a) {
    if (a.getAttribute("data-nav") === page) a.classList.add("active");
  });

  /* ---------- 5. Footer year, back-to-top, scroll reveal ---------- */
  var year = $("#year"); if (year) year.textContent = new Date().getFullYear();

  var toTop = $("#toTop");
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("show", window.scrollY > 400);
    }, { passive: true });
  }

  /* Gentle reveal animation. CSS also disables it for reduced motion. */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    function watchReveals() { $$(".reveal:not(.in)").forEach(function (el) { io.observe(el); }); }
    watchReveals();
    window.addEventListener("rendered", watchReveals); /* cards added later */
  } else {
    /* Very old browser: show everything instead of hiding it. */
    body.classList.add("no-io");
  }

  /* ---------- 6. Find-an-Artisan page: live search + filters ---------- */
  function initFindPage() {
    var input = $("#q"), svcSel = $("#fService"), dstSel = $("#fDistrict");
    var grid = $("#results"), count = $("#count"), empty = $("#noResults"), reset = $("#clearFilters");
    if (!grid) return;

    /* Build the two filter selects from the data file so lists stay in sync. */
    svcSel.innerHTML = '<option value="all">All services</option>' +
      Object.keys(SERVICES).map(function (k) {
        return '<option value="' + k + '">' + SERVICES[k].name + "</option>";
      }).join("");
    dstSel.innerHTML = '<option value="all">All districts</option>' +
      DISTRICTS.map(function (d) { return '<option value="' + d + '">' + d + "</option>"; }).join("");

    /* Landing with ?service=plumbing&district=Bo (hero search, service pages). */
    if (params.get("service")) svcSel.value = params.get("service");
    if (params.get("district")) dstSel.value = params.get("district");
    if (params.get("q")) input.value = params.get("q");

    function apply() {
      var q = input.value.trim().toLowerCase();
      var svc = svcSel.value, dst = dstSel.value;
      var list = ARTISANS.filter(function (a) {
        var hay = (a.name + " " + a.town + " " + a.district + " " + a.skills.join(" ")).toLowerCase();
        return (!q || hay.indexOf(q) > -1) &&
               (svc === "all" || a.service === svc) &&
               (dst === "all" || a.district === dst);
      });
      grid.innerHTML = list.map(artisanCard).join("");
      paintSaveButtons();
      count.textContent = list.length + " sample artisan" + (list.length === 1 ? "" : "s") + " found";
      empty.hidden = list.length > 0;
      window.dispatchEvent(new Event("rendered"));
    }

    ["input", "change"].forEach(function (evName) {
      [input, svcSel, dstSel].forEach(function (el) { el.addEventListener(evName, apply); });
    });
    if (reset) reset.addEventListener("click", function () {
      input.value = ""; svcSel.value = "all"; dstSel.value = "all"; apply(); input.focus();
    });
    apply();
  }

  /* ---------- 7. Artisan profile: fill the single template ---------- */
  function initProfilePage() {
    var nameEl = $("#pName"); if (!nameEl) return;      /* not on this page */
    var a = getArtisan(params.get("id") || "a1");
    var svc = SERVICES[a.service];

    nameEl.textContent = a.name;
    document.title = a.name + " - SkillLink Salone";
    $("#pService").innerHTML =
      '<img class="svc-badge" src="' + svc.icon + '" alt="" width="22" height="22">' + svc.name;
    $("#pPlace").textContent  = a.town + ", " + a.district;
    $("#pYears").textContent  = a.years + " years of experience";
    $("#pRate").textContent   = a.rate;
    $("#pPhone").textContent  = a.phone;
    $("#pBio").textContent    = a.bio;
    $("#pSkills").innerHTML   = a.skills.map(function (s) { return "<li>" + s + "</li>"; }).join("");
    $("#pHeading").textContent = a.name;
    $("#pCrumbs").textContent = a.name;

    /* Work gallery: the three sample photos kept in /images. */
    var shots = ["images/header-" + a.service + ".jpg", "images/header-about.jpg", "images/hero.jpg"];
    $("#pGallery").innerHTML = shots.map(function (src, i) {
      return '<img src="' + src + '" alt="Sample work photo ' + (i + 1) + " for " + a.name +
             '" loading="lazy" decoding="async">';
    }).join("");

    /* WhatsApp button uses the marked sample number (no real contact data). */
    var wa = $("#waBtn");
    if (wa) wa.href = "https://wa.me/2327600000" + a.id.replace("a", "") +
      "?text=" + encodeURIComponent("Hello " + a.name + ", I found you on SkillLink Salone (sample message).");

    /* The static save button on this template must follow the artisan shown. */
    var saveBtn = $(".save-btn[data-save]");
    if (saveBtn) saveBtn.setAttribute("data-save", a.id);

    /* Prefill the request form for this artisan, including the editable summary. */
    var svcField = $("#reqService"); if (svcField) svcField.value = a.service;
    var artField = $("#reqArtisan"); if (artField) artField.value = a.name;
    var summary = $("#reqSummary");
    if (summary) summary.value =
      "Please contact me about " + svc.name.toLowerCase() + " work. " +
      "Artisan: " + a.name + " (" + a.town + ", " + a.district + "). ";
  }

  /* ---------- 8. Forms: validation, editable summary, Netlify submit ---------- */

  /* Sierra Leone phone: optional +232 then 8 more digits, spaces/dashes allowed. */
  var SL_PHONE = /^(?:\+?232[\s-]?)?\d{2}[\s-]?\d{3}[\s-]?\d{3}$/;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function showError(input, msg) {
    var slot = $("#" + input.id + "-error");
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (slot) slot.textContent = msg || "";
  }

  /* Validate one field using its data-* hints; returns true when fine. */
  function checkField(input) {
    var v = input.value.trim();
    var label = input.getAttribute("data-label") || "This field";
    if (input.required && !v) { showError(input, label + " is required."); return false; }
    if (v && input.type === "email" && !EMAIL.test(v)) {
      showError(input, "Enter a valid email address, for example name@example.com."); return false;
    }
    if (v && input.getAttribute("data-phone") === "sl" && !SL_PHONE.test(v)) {
      showError(input, "Enter a Sierra Leone number such as +232 76 123456."); return false;
    }
    var min = parseInt(input.getAttribute("data-min") || "0", 10);
    var max = parseInt(input.getAttribute("data-max") || "0", 10);
    if (v && min && v.length < min) { showError(input, label + " must be at least " + min + " characters."); return false; }
    if (v && max && v.length > max) { showError(input, label + " must be " + max + " characters or fewer."); return false; }
    showError(input, "");
    return true;
  }

  /* Netlify Forms: POST the fields to the site root, then show Thank You.
     The fetch is wrapped in try/catch so the local preview still redirects. */
  function submitNetlify(form) {
    var data = new URLSearchParams(new FormData(form)).toString();
    fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: data })
      .catch(function () {})
      .finally(function () { location.href = "thank-you.html"; });
  }

  $$("form[data-validate]").forEach(function (form) {
    var fields = $$("input, select, textarea", form).filter(function (f) { return f.name && f.type !== "hidden"; });

    /* Clear an error as soon as the visitor starts fixing the field. */
    fields.forEach(function (f) {
      f.addEventListener("input", function () { showError(f, ""); });
    });

    /* Keep the editable request summary up to date until it is edited. */
    var summary = $("textarea#reqSummary", form);

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var ok = fields.map(checkField).every(function (passed) { return passed; });
      if (!ok) {
        var firstBad = $("input[aria-invalid='true'], textarea[aria-invalid='true']", form);
        if (firstBad) firstBad.focus();
        return;
      }
      submitNetlify(form);
    });

    /* Choosing a service refreshes the summary text unless it was typed in. */
    var svcSel = $("select#reqService", form);
    if (svcSel && summary) {
      var edited = false;
      summary.addEventListener("input", function () { edited = true; });
      svcSel.addEventListener("change", function () {
        if (!edited) {
          summary.value = "Please contact me about " +
            (SERVICES[svcSel.value] ? SERVICES[svcSel.value].name.toLowerCase() : "repair") +
            " work. Artisan: " + ($("#reqArtisan") ? $("#reqArtisan").value : "any available") + ". ";
        }
      });
    }
  });

  /* ---------- 9. FAQ accordion ---------- */
  $$(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var answer = btn.nextElementSibling;
      var open = btn.getAttribute("aria-expanded") === "true";
      /* Close every other question first, so only one is open at a time. */
      $$(".faq-q").forEach(function (other) {
        other.setAttribute("aria-expanded", "false");
        other.nextElementSibling.hidden = true;
      });
      if (!open) {
        btn.setAttribute("aria-expanded", "true");
        answer.hidden = false;
      }
    });
  });

  /* ---------- Saved Artisans page render ---------- */
  function renderSaved() {
    var grid = $("#savedGrid"); if (!grid) return;
    var list = savedIds().map(getArtisan).filter(Boolean);
    grid.innerHTML = list.map(artisanCard).join("");
    paintSaveButtons();
    $("#savedEmpty").hidden = list.length > 0;
    $("#savedCount").textContent = list.length + " saved artisan" + (list.length === 1 ? "" : "s");
    window.dispatchEvent(new Event("rendered"));
  }

  /* ---------- Start everything ---------- */
  renderCards();
  paintSaveButtons();
  initFindPage();
  initProfilePage();
  renderSaved();
})();
