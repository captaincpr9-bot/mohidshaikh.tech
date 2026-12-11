// ═══════════════════════════════════════════
// MOHID SHAIKH — PREMIUM PORTFOLIO ENGINE
// ═══════════════════════════════════════════

// ── UTILITIES ──────────────────────────────

function revealTospan() {
    document.querySelectorAll(".reveal")
        .forEach(function (elem) {
            var spanParent = document.createElement("span");
            var spanChild = document.createElement("span");

            spanParent.classList.add("parent");
            spanChild.classList.add("child");

            spanChild.innerHTML = elem.innerHTML;
            spanParent.appendChild(spanChild);

            elem.innerHTML = "";
            elem.appendChild(spanParent);
        })
}

function isWorkModeActive() {
    return !!(document.body && document.body.classList.contains("work-mode"));
}

// ── LOADING ANIMATION ─────────────────────
// RESPONSIVE/LOAD FIX (Dec 2026): the intro used to race a setInterval counter
// against a setTimeout. Under CPU load / slow network / a background tab the
// interval lagged, so its "80%" step faded #home to 0.3 AFTER the exit had
// already set it to 1, leaving the hero washed out until a refresh.
// Now: the counter is time-based, the 80% fade can never run after the exit
// starts, the intro waits for fonts (max 3s), and a watchdog forces the final
// state if anything stalls. Also guarded against double init and bfcache.
var introState = {
    started: false,
    exitStarted: false,
    done: false,
    counterInterval: null,
    loaderTl: null,
    homeTl: null,
    watchdog: null
};

function finishIntro() {
    if (introState.done) return;
    introState.done = true;
    clearTimeout(introState.watchdog);
    document.documentElement.classList.remove("intro-running");
}

function forceIntroFinalState() {
    if (isWorkModeActive()) return;
    introState.exitStarted = true;
    if (introState.counterInterval) clearInterval(introState.counterInterval);
    if (typeof gsap === "undefined") {
        // GSAP failed to load: show the page without animation
        var ld = document.getElementById("loader"); if (ld) ld.style.display = "none";
        var gr = document.getElementById("green"); if (gr) gr.style.display = "none";
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
        finishIntro();
        return;
    }
    if (introState.loaderTl) introState.loaderTl.kill();
    if (introState.homeTl) introState.homeTl.kill();
    gsap.killTweensOf("#home, #loader, #green, .hero-photo-wrap, .raw h1, .row .hero-h1b, .text h5, .hero-marquee, .hero-tagline .tagline-line-inner, #nav, #nav .nav-logo, #nav .menu-pill-btn");

    var counter = document.querySelector("#counter h2");
    if (counter) counter.textContent = "100%";
    gsap.set("#loader", { y: "-100%", autoAlpha: 0 });
    gsap.set("#green", { height: "0%", top: 0 });
    var home = document.querySelector("#home");
    if (home) home.style.position = "relative";
    gsap.set("#home", { autoAlpha: 1, top: 0 });
    gsap.set("#nav", { autoAlpha: 1 });
    gsap.set("#nav .nav-logo, #nav .menu-pill-btn", { clearProps: "opacity,transform,visibility" });
    gsap.set(".hero-photo-wrap", { opacity: 1 });
    gsap.set(".raw h1, .row .hero-h1b, .text h5", { clearProps: "opacity,transform" });
    gsap.set(".hero-marquee", { opacity: 1, clearProps: "transform" });
    gsap.set(".hero-tagline .tagline-line-inner", { yPercent: 0 });
    gsap.set("#social-bar", { opacity: 1 });
    gsap.set(".social-link", { clearProps: "opacity,transform" });

    document.documentElement.style.overflow = "auto";
    document.documentElement.style.overflowX = "hidden";
    document.body.style.overflow = "auto";
    document.body.style.overflowX = "hidden";
    if (lenis) { lenis.start(); lenis.resize(); }
    initHeroExit();
    if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
    finishIntro();
}

function loadingAnimation() {
    if (introState.started) return; // guard against double init
    introState.started = true;
    if (isWorkModeActive()) {
        document.documentElement.style.overflow = "auto";
        document.documentElement.style.overflowX = "hidden";
        document.body.style.overflow = "auto";
        document.body.style.overflowX = "hidden";
        gsap.set("#nav", { autoAlpha: 1, clearProps: "opacity,visibility" });
        if (lenis) {
            lenis.start();
            lenis.resize();
        }
        if (typeof ScrollTrigger !== "undefined") {
            ScrollTrigger.refresh();
        }
        return;
    }

    gsap.set("#home", { autoAlpha: 0 });
    gsap.set("#nav", { autoAlpha: 0 });
    gsap.set(".hero-photo-wrap", { opacity: 0 });
    gsap.set(".hero-marquee", { opacity: 0, y: 20 });
    gsap.set(".hero-tagline .tagline-line-inner", { yPercent: 108 });

    var progressBar = document.querySelector(".progress-bar");
    var counter = document.querySelector("#counter h2");
    var count = 0;

    /* ---------- GREETING CONFIG ---------- */
    var greetings = [
        { text: "\u0633\u0644\u0627\u0645", code: "ar", cls: "ar" },
        { text: "\u0928\u092E\u0938\u094D\u0924\u0947", code: "mr", cls: "mr" },
        { text: "Hola", code: "es", cls: "es" },
        { text: "Hello", code: "en", cls: "en" },
        { text: "Hallo", code: "de", cls: "de" },
        { text: "Bonjour", code: "fr", cls: "fr" }
    ];
    var SHOW_DURATION = 900; // ms each greeting stays visible

    var wrap = document.getElementById("greetingWrap");
    if (!wrap) return;

    var greetingEls = greetings.map(function (g) {
        var el = document.createElement("div");
        el.className = "greeting";
        el.innerHTML = '<span class="word ' + g.cls + '" lang="' + g.code + '">' + g.text + '</span>';
        wrap.appendChild(el);
        return el;
    });

    var totalGreetingTime = greetings.length * SHOW_DURATION;
    var counterStep = totalGreetingTime / 100;

    /* ---------- COUNTER & PROGRESS BAR (synchronized with greetings) ---------- */
    var homePeeked = false;
    var t0 = 0;
    function tickCounter() {
        if (introState.exitStarted) { clearInterval(introState.counterInterval); return; }
        // time-based so a lagging interval can never fall behind the exit
        count = Math.min(100, Math.floor((performance.now() - t0) / counterStep));
        if (counter) counter.textContent = count + "%";
        if (progressBar) progressBar.style.width = count + "%";

        if (count >= 80 && !homePeeked) {
            homePeeked = true;
            gsap.to("#home", {
                autoAlpha: 0.3,
                duration: 0.5,
                ease: "power2.out"
            });
        }

        if (count >= 100) {
            clearInterval(introState.counterInterval);
        }
    }

    function startSequence() {
    t0 = performance.now();
    introState.counterInterval = setInterval(tickCounter, counterStep);

    /* ---------- GREETING CYCLE ---------- */
    greetingEls.forEach(function (el, i) {
        var showAt = i * SHOW_DURATION;

        setTimeout(function () {
            if (i > 0) {
                greetingEls[i - 1].classList.remove("active");
                greetingEls[i - 1].classList.add("exit");
            }
            el.classList.remove("exit");
            el.classList.add("active");
        }, showAt);

        setTimeout(function () {
            if (i > 0) greetingEls[i - 1].classList.remove("exit");
        }, showAt + SHOW_DURATION);
    });

    /* ---------- EXISTING EXIT TIMELINE (unchanged) ---------- */
    setTimeout(function () {
        if (introState.done || introState.exitStarted) return;
        // Exit starts: the counter can no longer touch #home
        introState.exitStarted = true;
        clearInterval(introState.counterInterval);
        if (counter) counter.textContent = "100%";
        if (progressBar) progressBar.style.width = "100%";
        gsap.killTweensOf("#home", "opacity,visibility");

        // Exit last greeting
        if (greetingEls.length > 0) {
            greetingEls[greetingEls.length - 1].classList.remove("active");
            greetingEls[greetingEls.length - 1].classList.add("exit");
        }

        // Run the SAME GSAP exit sequence as before
        var tl = introState.loaderTl = gsap.timeline({
            onComplete: function () {
                document.documentElement.style.overflow = "auto";
                document.documentElement.style.overflowX = "hidden";
                document.body.style.overflow = "auto";
                document.body.style.overflowX = "hidden";
                document.querySelector("#home").style.position = "relative";
                gsap.set("#home", { autoAlpha: 1 });

                if (lenis) {
                    lenis.start();
                    lenis.resize();
                    if (typeof ScrollTrigger !== "undefined") {
                        ScrollTrigger.refresh();
                    }
                }

                // Trigger social bar entrance after loading completes
                animateSocialBar();
            }
        });

        tl.to("#loader", {
            y: "-100%",
            duration: 0.8,
            delay: 0,
            ease: "circ.easeInOut"
        });
        tl.to("#green", {
            height: "100%",
            top: 0,
            duration: 0.8,
            delay: -.7,
            ease: "circ.easeInOut",
            onComplete: AnimateHome
        });
    }, totalGreetingTime);
    } // end startSequence

    // Start once fonts are ready (max 3s wait), then arm a watchdog that
    // forces the final hero state if the intro hasn't finished in time.
    var sequenceStarted = false;
    function go() {
        if (sequenceStarted) return;
        sequenceStarted = true;
        startSequence();
        // greeting (5.4s) + loader exit + hero entrance (~5s) + 3s grace
        introState.watchdog = setTimeout(forceIntroFinalState, totalGreetingTime + 8000);
    }
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(go, go);
        setTimeout(go, 3000);
    } else {
        go();
    }
}

function AnimateHome() {
    if (introState.done) return;
    let timeline = introState.homeTl = gsap.timeline();

    // Make nav container visible before its children animate in
    gsap.set("#nav", { autoAlpha: 1 });

    timeline.to("#green", {
        height: "0%",
        duration: 0.8,
        ease: "circ.easeInOut",
    });
    timeline.to("#home", {
        top: 0,
        duration: 1.2,
        delay: -.3,
        ease: "circ.easeInOut",
    });
    timeline.to(".hero-photo-wrap", {
        opacity: 1,
        duration: 0.9,
        ease: "power2.out"
    }, "-=0.8");

    timeline.from("#nav .nav-logo, #nav .menu-pill-btn", {
        y: -30,
        opacity: 0,
        duration: 1.2,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "opacity,transform,visibility"
    }, "-=0.6");

    timeline.from(".raw h1, .row .hero-h1b, .text h5", {
        y: 80,
        opacity: 0,
        duration: 1.2,
        stagger: 0.12,
        delay: -0.3,
        ease: "expo.easeInOut",
        onComplete: function () {
            gsap.to(".hero-marquee", {
                opacity: 1,
                y: 0,
                duration: 0.8,
                delay: 0.25,
                ease: "power2.out",
                clearProps: "transform"
            });
            gsap.to(".hero-tagline .tagline-line-inner", {
                yPercent: 0,
                duration: 0.8,
                stagger: 0.14,
                delay: 0.4,
                ease: "power3.out",
                onComplete: function () {
                    initHeroExit();
                    finishIntro();
                }
            });
        }
    });
}

// ── HERO EXIT ON SCROLL (PINNED, FAST, STAGGERED, REVERSIBLE) ──

var heroExitInitialized = false;
window.__heroExiting = false;

function initHeroExit() {
    if (isWorkModeActive()) return;
    if (heroExitInitialized) return;
    heroExitInitialized = true;

    if (typeof ScrollTrigger === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    var homeEl = document.querySelector("#home");
    if (!homeEl) return;

    var exitTl = gsap.timeline({
        scrollTrigger: {
            trigger: homeEl,
            start: "top top",
            end: function () {
                return "+=" + Math.round(window.innerHeight * 0.48);
            },
            pin: true,
            pinSpacing: false,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 1,
            onUpdate: function (self) {
                window.__heroExiting = self.isActive && self.progress > 0.001 && self.progress < 0.999;
            },
            onLeave: function () {
                window.__heroExiting = false;
            },
            onLeaveBack: function () {
                window.__heroExiting = false;
            }
        }
    });

    // 1. Photo fades out first (opacity only, no blur animation)
    exitTl.to(".hero-photo-wrap", {
        opacity: 0,
        duration: 0.18,
        ease: "power1.inOut"
    }, 0);

    // 2. CREATIVE slides down and fades out
    exitTl.to(".raw h1", {
        y: 120,
        opacity: 0,
        duration: 0.20,
        ease: "power2.in"
    }, 0.12);

    // 3. DEVELOPER slides down and fades out
    exitTl.to(".row .hero-h1b", {
        y: 120,
        opacity: 0,
        duration: 0.20,
        ease: "power2.in"
    }, 0.22);

    // 4. Tagline and marquee below DEVELOPER slide down and fade out
    exitTl.to(".hero-tagline", {
        y: 90,
        opacity: 0,
        duration: 0.22,
        ease: "power2.in"
    }, 0.30);

    exitTl.to(".hero-marquee", {
        y: 90,
        opacity: 0,
        duration: 0.22,
        ease: "power2.in"
    }, 0.34);

    // 5. Remaining small hero texts and social links fade out (grid stays visible)
    exitTl.to(".raw .text h5", {
        y: 30,
        opacity: 0,
        duration: 0.22,
        stagger: 0.03,
        ease: "power2.in"
    }, 0.54);

    exitTl.to("#social-bar", {
        y: 24,
        autoAlpha: 0,
        duration: 0.28,
        ease: "power2.in"
    }, 0.72);

    ScrollTrigger.refresh();
}

// ── SOCIAL BAR ENTRANCE ANIMATION ─────────

function animateSocialBar() {
    var socialBar = document.querySelector("#social-bar");
    if (!socialBar) return;

    gsap.to(socialBar, {
        opacity: 1,
        duration: 0.6,
        ease: "power2.out"
    });

    gsap.from(".social-link", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        delay: 0.2
    });

    gsap.from(".social-line", {
        scaleY: 0,
        opacity: 0,
        transformOrigin: "top center",
        duration: 0.8,
        ease: "power2.out",
        delay: 0.7
    });
}

// ── CUSTOM CURSOR: 3-DISC CHAIN (BLACK -> WHITE -> RED) ──

function initCustomCursor(heroHalo) {
    if (window.cursorDestroy) {
        window.cursorDestroy();
    }

    var cursorContainer = document.querySelector("#custom-cursor");
    var discWrap = document.querySelector(".cursor-disc-wrap");
    var disc2El = document.querySelector(".cursor-disc-2");
    var disc3El = document.querySelector(".cursor-disc-3");

    if (!cursorContainer || !discWrap) return null;

    // Ensure pointer (hand) morph element exists inside the leading disc wrapper
    if (!discWrap.querySelector(".cursor-pointer-hand")) {
        var pointerHandEl = document.createElement("div");
        pointerHandEl.className = "cursor-pointer-hand";
        pointerHandEl.setAttribute("aria-hidden", "true");
        pointerHandEl.innerHTML =
            '<svg viewBox="0 0 32 32" width="34" height="34" fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M10 18.4V5a2 2 0 0 1 4 0v6.5a1.75 1.75 0 0 1 3.5 0v1a1.75 1.75 0 0 1 3.5 0V14a1.75 1.75 0 0 1 3.5 0v5.5c0 4-1.7 6.3-2.9 8H11.4c-1.8-2.3-4.2-5.7-6.2-8.7a1.84 1.84 0 0 1 2.6-2.6L10 18.4Z" fill="#ffffff" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' +
            '<path d="M10 18.4V5a2 2 0 0 1 4 0v6.5a1.75 1.75 0 0 1 3.5 0v1a1.75 1.75 0 0 1 3.5 0V14a1.75 1.75 0 0 1 3.5 0v5.5c0 4-1.7 6.3-2.9 8H11.4c-1.8-2.3-4.2-5.7-6.2-8.7a1.84 1.84 0 0 1 2.6-2.6L10 18.4Z" fill="#0b0b0b"/>' +
            '<path d="M14 11.5V15M17.5 12.5V15.5M21 14V16.5" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/>' +
            '</svg>';
        discWrap.appendChild(pointerHandEl);
    }

    // Remove any leftover trail dots if present
    cursorContainer.querySelectorAll(".cursor-trail-dot").forEach(function (el) {
        el.remove();
    });

    var coarseQuery = window.matchMedia("(pointer: coarse)");
    var mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    var discPos = { x: mouse.x, y: mouse.y };
    var disc2Pos = { x: mouse.x, y: mouse.y };
    var disc3Pos = { x: mouse.x, y: mouse.y };
    var cursorVisible = false;
    var rafId = null;
    var lastTime = 0;

    var DISC_1_LERP = 0.22; // Main black disc (~50px) toward pointer
    var DISC_2_LERP = 0.14; // White follower (~30px) toward disc 1
    var DISC_3_LERP = 0.10; // Red follower (~15px) toward disc 2

    // ── EXTRA COLOUR TRAIL (colours used nowhere else on the site) ──
    // Change colours / sizes here. Each disc follows the one before it.
    var CURSOR_TRAIL = [
        { color: "#7C3AED", size: 26, lerp: 0.085 }, // electric violet
        { color: "#00F5D4", size: 21, lerp: 0.075 }, // aqua mint
        { color: "#FF2EC4", size: 16, lerp: 0.065 }  // neon magenta
    ];
    cursorContainer.querySelectorAll(".cursor-disc-x").forEach(function (el) { el.remove(); });
    var trail = CURSOR_TRAIL.map(function (cfg) {
        var el = document.createElement("div");
        el.className = "cursor-disc-x";
        el.setAttribute("aria-hidden", "true");
        el.style.width = cfg.size + "px";
        el.style.height = cfg.size + "px";
        el.style.margin = (-cfg.size / 2) + "px 0 0 " + (-cfg.size / 2) + "px";
        el.style.backgroundColor = cfg.color;
        cursorContainer.insertBefore(el, cursorContainer.firstChild);
        return { el: el, lerp: cfg.lerp, x: mouse.x, y: mouse.y };
    });
    function syncTrail(x, y) {
        for (var t = 0; t < trail.length; t++) { trail[t].x = x; trail[t].y = y; }
    }

    function applyDiscTransforms() {
        discWrap.style.transform =
            "translate3d(" + discPos.x.toFixed(2) + "px, " + discPos.y.toFixed(2) + "px, 0)";
        if (disc2El) {
            disc2El.style.transform =
                "translate3d(" + disc2Pos.x.toFixed(2) + "px, " + disc2Pos.y.toFixed(2) + "px, 0)";
        }
        if (disc3El) {
            disc3El.style.transform =
                "translate3d(" + disc3Pos.x.toFixed(2) + "px, " + disc3Pos.y.toFixed(2) + "px, 0)";
        }
        for (var t = 0; t < trail.length; t++) {
            trail[t].el.style.transform =
                "translate3d(" + trail[t].x.toFixed(2) + "px, " + trail[t].y.toFixed(2) + "px, 0)";
        }
    }

    function tick(now) {
        var dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : (1 / 60);
        lastTime = now;

        var f1 = 1 - Math.pow(1 - DISC_1_LERP, dt * 60);
        var f2 = 1 - Math.pow(1 - DISC_2_LERP, dt * 60);
        var f3 = 1 - Math.pow(1 - DISC_3_LERP, dt * 60);

        discPos.x += (mouse.x - discPos.x) * f1;
        discPos.y += (mouse.y - discPos.y) * f1;

        disc2Pos.x += (discPos.x - disc2Pos.x) * f2;
        disc2Pos.y += (discPos.y - disc2Pos.y) * f2;

        disc3Pos.x += (disc2Pos.x - disc3Pos.x) * f3;
        disc3Pos.y += (disc2Pos.y - disc3Pos.y) * f3;

        var leader = disc3Pos;
        var trailRemaining = 0;
        for (var t = 0; t < trail.length; t++) {
            var ft = 1 - Math.pow(1 - trail[t].lerp, dt * 60);
            trail[t].x += (leader.x - trail[t].x) * ft;
            trail[t].y += (leader.y - trail[t].y) * ft;
            trailRemaining += Math.abs(leader.x - trail[t].x) + Math.abs(leader.y - trail[t].y);
            leader = trail[t];
        }

        applyDiscTransforms();

        if (heroHalo) {
            heroHalo.setPosition(discPos.x, discPos.y);
        }

        var remaining =
            Math.abs(mouse.x - discPos.x) + Math.abs(mouse.y - discPos.y) +
            Math.abs(discPos.x - disc2Pos.x) + Math.abs(discPos.y - disc2Pos.y) +
            Math.abs(disc2Pos.x - disc3Pos.x) + Math.abs(disc2Pos.y - disc3Pos.y) +
            trailRemaining;

        if (remaining < 0.2) {
            discPos.x = mouse.x;
            discPos.y = mouse.y;
            disc2Pos.x = discPos.x;
            disc2Pos.y = discPos.y;
            disc3Pos.x = disc2Pos.x;
            disc3Pos.y = disc2Pos.y;
            syncTrail(disc3Pos.x, disc3Pos.y);
            applyDiscTransforms();
            if (heroHalo) {
                heroHalo.setPosition(discPos.x, discPos.y);
            }
            rafId = null;
            lastTime = 0;
        } else {
            rafId = requestAnimationFrame(tick);
        }
    }

    function startRaf() {
        if (!rafId) {
            rafId = requestAnimationFrame(tick);
        }
    }

    function isTouchInput(e) {
        if (e.pointerType === "touch") return true;
        if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return true;
        return coarseQuery.matches;
    }

    function onMouseMove(e) {
        if (isTouchInput(e)) {
            if (cursorVisible) {
                cursorVisible = false;
                cursorContainer.classList.remove("is-visible");
            }
            if (heroHalo) heroHalo.deactivate();
            return;
        }

        if (typeof e.clientX !== "number" || typeof e.clientY !== "number") return;

        mouse.x = e.clientX;
        mouse.y = e.clientY;

        if (heroHalo) {
            heroHalo.notifyActivity();
        }

        if (!cursorVisible) {
            cursorVisible = true;
            discPos.x = mouse.x;
            discPos.y = mouse.y;
            disc2Pos.x = discPos.x;
            disc2Pos.y = discPos.y;
            disc3Pos.x = disc2Pos.x;
            disc3Pos.y = disc2Pos.y;
            syncTrail(disc3Pos.x, disc3Pos.y);
            applyDiscTransforms();
            if (heroHalo) {
                heroHalo.setPosition(discPos.x, discPos.y);
            }
            cursorContainer.classList.add("is-visible");
        }

        startRaf();
    }

    function onPointerReveal(e) {
        if (!cursorVisible && !isTouchInput(e)) {
            onMouseMove(e);
        }
    }

    function onMouseLeave() {
        cursorVisible = false;
        cursorContainer.classList.remove("is-visible");
        if (heroHalo) heroHalo.deactivate();
    }

    // UPDATE: fade the cursor out while you scroll without moving the mouse,
    // so it never sits on top of content (e.g. the How I work nodes).
    var lastMouseMove = 0;
    function markMouse() {
        lastMouseMove = Date.now();
        cursorContainer.classList.remove("is-idle");
    }
    function onScrollIdle() {
        if (cursorVisible && Date.now() - lastMouseMove > 800) {
            cursorContainer.classList.add("is-idle");
        }
    }
    window.addEventListener("mousemove", markMouse, { passive: true });
    window.addEventListener("scroll", onScrollIdle, { passive: true });

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("pointermove", onMouseMove, { passive: true });
    document.addEventListener("mouseover", onPointerReveal, { passive: true });
    document.addEventListener("pointerover", onPointerReveal, { passive: true });
    document.documentElement.addEventListener("mouseenter", onPointerReveal, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);

    function destroyCursor() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("pointermove", onMouseMove);
        window.removeEventListener("mousemove", markMouse);
        window.removeEventListener("scroll", onScrollIdle);
        document.removeEventListener("mouseover", onPointerReveal);
        document.removeEventListener("pointerover", onPointerReveal);
        document.documentElement.removeEventListener("mouseenter", onPointerReveal);
        document.documentElement.removeEventListener("mouseleave", onMouseLeave);
    }

    return { cursorContainer: cursorContainer, mouse: mouse, destroy: destroyCursor };
}

// ── SITE-WIDE '+' GRID: HERO GREEN + SECTION ADAPTIVE + MAGNETIC PULL ─────

function createPlusGrid(container, opts) {
    if (!container) return null;

    var baseLayer = container.querySelector(".hero-grid-base, .section-grid-base");
    var flareLayer = container.querySelector(".hero-grid-flare");
    if (baseLayer) baseLayer.style.display = "none";
    if (flareLayer) flareLayer.style.display = "none";

    var canvasClass = opts.canvasClass || "section-grid-canvas";
    var canvas = container.querySelector("." + canvasClass);
    if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.className = canvasClass;
        canvas.setAttribute("aria-hidden", "true");
        container.appendChild(canvas);
    }

    var ctx = canvas.getContext("2d");
    if (!ctx) return null;

    var coarseQuery = window.matchMedia("(pointer: coarse)");
    var GRID_STEP = 37;
    var PLUS_HALF = 6.5;       // 13px plus size
    var RADIUS = 240;
    var RADIUS_SQ = RADIUS * RADIUS;
    var MAX_PULL = 28;         // Max magnetic shift toward disc (px)
    var PULL_LERP = 0.18;
    var RETURN_LERP = 0.12;
    var BASE_WIDTH = 1.2;
    var HIGHLIGHT_WIDTH = 2.1;

    var baseRgb = opts.baseRgb;
    var highlightRgb = opts.highlightRgb;
    var BASE_ALPHA = opts.baseAlpha;
    var HIGHLIGHT_ALPHA = opts.highlightAlpha;

    var gridRect = container.getBoundingClientRect();
    var gridW = gridRect.width || window.innerWidth;
    var gridH = gridRect.height || window.innerHeight;
    var cells = [];
    var dpr = 1;
    var lastClientX = -999;
    var lastClientY = -999;
    var targetX = -999;
    var targetY = -999;
    var pointerActive = false;
    var hasRecentActivity = false;
    var rafId = null;
    var lastTime = 0;
    var isVisible = true;     // PERF: only visible grids animate
    var isSettled = true;     // PERF: skip redraws when nothing moves
    var rectDirty = true;     // PERF: read layout lazily, once per frame

    if ("IntersectionObserver" in window) {
        isVisible = false;
        var visObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                isVisible = entry.isIntersecting;
                rectDirty = true;
                if (!isVisible && !isSettled) {
                    // Snap everything back to rest while off screen
                    pointerActive = false;
                    for (var i = 0; i < cells.length; i++) {
                        cells[i].ox = 0; cells[i].oy = 0; cells[i].intensity = 0;
                    }
                    drawStaticOrCurrent();
                    isSettled = true;
                }
            });
        }, { rootMargin: "100px 0px" });
        visObserver.observe(container);
    }

    function buildGrid() {
        gridRect = container.getBoundingClientRect();
        // Dec 9 fix: use the layout size, not the on-screen (transformed) size. When a
        // section is scaled/animated at build time the rect is tiny, the canvas gets built
        // small and CSS stretches it, which drew a smeared vertical line on phones.
        gridW = Math.max(1, container.offsetWidth || gridRect.width || window.innerWidth);
        gridH = Math.max(1, container.offsetHeight || gridRect.height || window.innerHeight);
        // PERF: cap backing-store resolution (≤1.5 desktop, 1 on phones/touch)
        dpr = Math.min(window.devicePixelRatio || 1, (coarseQuery.matches || window.innerWidth < 768) ? 1 : 1.5);

        canvas.width = Math.round(gridW * dpr);
        canvas.height = Math.round(gridH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        cells = [];
        for (var y = GRID_STEP / 2; y < gridH + GRID_STEP / 2; y += GRID_STEP) {
            for (var x = GRID_STEP / 2; x < gridW + GRID_STEP / 2; x += GRID_STEP) {
                cells.push({
                    baseX: x,
                    baseY: y,
                    ox: 0,
                    oy: 0,
                    intensity: 0
                });
            }
        }
    }

    function drawStaticOrCurrent() {
        ctx.clearRect(0, 0, gridW, gridH);

        // Batch all undisturbed rest pluses in one fast path
        ctx.beginPath();
        ctx.strokeStyle = "rgba(" + baseRgb[0] + ", " + baseRgb[1] + ", " + baseRgb[2] + ", " + BASE_ALPHA + ")";
        ctx.lineWidth = BASE_WIDTH;
        ctx.lineCap = "square";

        var activeCells = [];
        for (var i = 0; i < cells.length; i++) {
            var c = cells[i];
            if (c.intensity <= 0.005 && Math.abs(c.ox) <= 0.02 && Math.abs(c.oy) <= 0.02) {
                ctx.moveTo(c.baseX, c.baseY - PLUS_HALF);
                ctx.lineTo(c.baseX, c.baseY + PLUS_HALF);
                ctx.moveTo(c.baseX - PLUS_HALF, c.baseY);
                ctx.lineTo(c.baseX + PLUS_HALF, c.baseY);
            } else {
                activeCells.push(c);
            }
        }
        ctx.stroke();

        // Draw highlighted / magnetically pulled pluses
        for (var j = 0; j < activeCells.length; j++) {
            var a = activeCells[j];
            var k = a.intensity;
            var r = Math.round(baseRgb[0] + (highlightRgb[0] - baseRgb[0]) * k);
            var g = Math.round(baseRgb[1] + (highlightRgb[1] - baseRgb[1]) * k);
            var b = Math.round(baseRgb[2] + (highlightRgb[2] - baseRgb[2]) * k);
            var alpha = BASE_ALPHA + (HIGHLIGHT_ALPHA - BASE_ALPHA) * k;
            var lw = BASE_WIDTH + (HIGHLIGHT_WIDTH - BASE_WIDTH) * k;
            var px = a.baseX + a.ox;
            var py = a.baseY + a.oy;

            ctx.beginPath();
            ctx.strokeStyle = "rgba(" + r + ", " + g + ", " + b + ", " + alpha.toFixed(3) + ")";
            ctx.lineWidth = lw;
            ctx.moveTo(px, py - PLUS_HALF);
            ctx.lineTo(px, py + PLUS_HALF);
            ctx.moveTo(px - PLUS_HALF, py);
            ctx.lineTo(px + PLUS_HALF, py);
            ctx.stroke();
        }
    }

    function tick(now) {
        var dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : (1 / 60);
        lastTime = now;

        var pullFactor = 1 - Math.pow(1 - PULL_LERP, dt * 60);
        var returnFactor = 1 - Math.pow(1 - RETURN_LERP, dt * 60);
        var needsAnotherFrame = false;

        for (var i = 0; i < cells.length; i++) {
            var c = cells[i];
            var tOx = 0;
            var tOy = 0;
            var tInt = 0;

            if (pointerActive) {
                var dx = targetX - c.baseX;
                var dy = targetY - c.baseY;
                var distSq = dx * dx + dy * dy;
                if (distSq < RADIUS_SQ) {
                    var dist = Math.sqrt(distSq);
                    var t = 1 - dist / RADIUS;
                    tInt = t * t * (3 - 2 * t);
                    if (dist > 0.5) {
                        var centerEase = dist < 18 ? (dist / 18) : 1;
                        var pull = MAX_PULL * t * centerEase;
                        tOx = (dx / dist) * pull;
                        tOy = (dy / dist) * pull;
                    }
                }
            }

            var f = (tInt > c.intensity) ? pullFactor : returnFactor;
            c.ox += (tOx - c.ox) * f;
            c.oy += (tOy - c.oy) * f;
            c.intensity += (tInt - c.intensity) * f;

            if (Math.abs(c.ox - tOx) > 0.02 || Math.abs(c.oy - tOy) > 0.02 || Math.abs(c.intensity - tInt) > 0.004) {
                needsAnotherFrame = true;
            } else {
                c.ox = tOx;
                c.oy = tOy;
                c.intensity = tInt;
            }
        }

        // PERF: only repaint while something is actually moving
        if (needsAnotherFrame || !isSettled) {
            drawStaticOrCurrent();
        }
        isSettled = !needsAnotherFrame;

        if (needsAnotherFrame) {
            rafId = requestAnimationFrame(tick);
        } else {
            rafId = null;
            lastTime = 0;
        }
    }

    function startRaf() {
        if (!isVisible) return;
        if (!rafId && !coarseQuery.matches) {
            rafId = requestAnimationFrame(tick);
        }
    }

    function refreshRect() {
        // only the on-screen position; canvas size stays the layout size (Dec 9 fix)
        gridRect = container.getBoundingClientRect();
    }

    function deactivate() {
        hasRecentActivity = false;
        pointerActive = false;
        startRaf();
    }

    function setPosition(clientX, clientY) {
        lastClientX = clientX;
        lastClientY = clientY;

        if (!isVisible) return; // PERF: off-screen grids do nothing

        if (window.__heroExiting || coarseQuery.matches) {
            if (pointerActive) { pointerActive = false; startRaf(); }
            return;
        }

        if (rectDirty) { refreshRect(); rectDirty = false; }
        var wasActive = pointerActive;

        var localX = clientX - gridRect.left;
        var localY = clientY - gridRect.top;

        if (hasRecentActivity && localX >= 0 && localX <= gridRect.width && localY >= 0 && localY <= gridRect.height) {
            targetX = localX;
            targetY = localY;
            pointerActive = true;
        } else {
            pointerActive = false;
        }
        if (pointerActive || wasActive) startRaf();
    }

    function notifyActivity() {
        if (coarseQuery.matches) {
            deactivate();
            return;
        }
        if (!hasRecentActivity) {
            rectDirty = true;
        }
        hasRecentActivity = true;
    }

    function onScroll() {
        // PERF: no layout reads on scroll; mark dirty, read on next pointer update
        rectDirty = true;
        if (!isVisible || window.__heroExiting) return;
        if (hasRecentActivity) {
            setPosition(lastClientX, lastClientY);
        }
    }

    function onResize() {
        rectDirty = true;
        // PERF: mobile URL-bar show/hide fires resize; skip the rebuild if the grid box did not change
        if (cells.length && Math.round(container.offsetWidth) === Math.round(gridW) && Math.round(container.offsetHeight) === Math.round(gridH)) return;
        buildGrid();
        drawStaticOrCurrent();
        if (hasRecentActivity) {
            setPosition(lastClientX, lastClientY);
        }
    }

    buildGrid();
    drawStaticOrCurrent();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    // Dec 9 fix: also rebuild when the section itself changes size (pins, mobile layout
    // swaps, late fonts) even if the window did not resize.
    var gridRO = null;
    if ("ResizeObserver" in window) {
        var roTimer = null;
        gridRO = new ResizeObserver(function () {
            clearTimeout(roTimer);
            roTimer = setTimeout(onResize, 80);
        });
        gridRO.observe(container);
    }

    function destroy() {
        if (gridRO) gridRO.disconnect();
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        if (typeof visObserver !== "undefined") visObserver.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
    }

    return {
        setPosition: setPosition,
        notifyActivity: notifyActivity,
        deactivate: deactivate,
        refresh: onResize,
        destroy: destroy
    };
}

function initHeroGridHalo() {
    if (window.heroHaloDestroy) {
        window.heroHaloDestroy();
    }

    var grids = [];
    var heroGrid = document.querySelector(".hero-grid");
    if (heroGrid) {
        var heroInstance = createPlusGrid(heroGrid, {
            canvasClass: "hero-grid-canvas",
            baseRgb: [4, 197, 20],
            highlightRgb: [2, 122, 12],
            baseAlpha: 0.24,
            highlightAlpha: 0.95
        });
        if (heroInstance) grids.push(heroInstance);
    }

    document.querySelectorAll(".section-grid").forEach(function (el) {
        var isDark = el.classList.contains("section-grid--dark");
        var instance = createPlusGrid(el, isDark
            ? {
                canvasClass: "section-grid-canvas",
                baseRgb: [255, 255, 255],
                highlightRgb: [255, 255, 255],
                baseAlpha: 0.09,
                highlightAlpha: 0.42
            }
            : {
                canvasClass: "section-grid-canvas",
                baseRgb: [232, 25, 44],
                highlightRgb: [232, 25, 44],
                baseAlpha: 0.15,
                highlightAlpha: 0.72
            });
        if (instance) grids.push(instance);
    });

    if (!grids.length) return null;

    var refreshTimer = null;
    function refreshAll() {
        grids.forEach(function (g) { g.refresh(); });
    }
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            refreshTimer = setTimeout(refreshAll, 50);
        });
    }

    function destroyAll() {
        if (refreshTimer) clearTimeout(refreshTimer);
        grids.forEach(function (g) { g.destroy(); });
    }

    window.heroHaloDestroy = destroyAll;
    window.siteGridsRefresh = refreshAll;

    return {
        setPosition: function (x, y) {
            for (var i = 0; i < grids.length; i++) grids[i].setPosition(x, y);
        },
        notifyActivity: function () {
            for (var i = 0; i < grids.length; i++) grids[i].notifyActivity();
        },
        deactivate: function () {
            for (var i = 0; i < grids.length; i++) grids[i].deactivate();
        },
        destroy: destroyAll
    };
}

// ── CURSOR STATE MANAGEMENT ───────────────

function initCursorStates(cursorContainer) {
    if (!cursorContainer) return;

    if (cursorContainer._pointerStateDestroy) {
        cursorContainer._pointerStateDestroy();
    }

    // Morph custom cursor to pointer (hand) ONLY on left social links, MENU pill, and MS logo
    var POINTER_SELECTOR = "#social-bar .social-link, #menu-open-btn, #nav .nav-logo";
    var coarseQuery = window.matchMedia("(pointer: coarse)");

    function syncPointerState(e) {
        if (coarseQuery.matches || (e && e.pointerType === "touch")) {
            cursorContainer.classList.remove("is-pointer");
            return;
        }
        var target = e && e.target;
        if (target && target.closest && target.closest(POINTER_SELECTOR)) {
            cursorContainer.classList.add("is-pointer");
        } else {
            cursorContainer.classList.remove("is-pointer");
        }
    }

    function clearPointerState() {
        cursorContainer.classList.remove("is-pointer");
    }

    function onMenuOpenClick() {
        cursorContainer.classList.remove("is-pointer");
        cursorContainer.classList.remove("hover-button");
    }

    document.addEventListener("mouseover", syncPointerState, { passive: true });
    document.addEventListener("pointerover", syncPointerState, { passive: true });
    document.documentElement.addEventListener("mouseleave", clearPointerState);

    var menuOpenBtn = document.getElementById("menu-open-btn");
    if (menuOpenBtn) {
        menuOpenBtn.addEventListener("click", onMenuOpenClick);
    }

    cursorContainer._pointerStateDestroy = function () {
        document.removeEventListener("mouseover", syncPointerState);
        document.removeEventListener("pointerover", syncPointerState);
        document.documentElement.removeEventListener("mouseleave", clearPointerState);
        if (menuOpenBtn) {
            menuOpenBtn.removeEventListener("click", onMenuOpenClick);
        }
        cursorContainer.classList.remove("is-pointer");
    };

    // Nav & Menu interactive links
    document.querySelectorAll("#nav a, #menu-open-btn, #menu-close-btn, .menu-link, .menu-footer-links a").forEach(function (el) {
        el.addEventListener("mouseenter", function () {
            if (el.classList.contains("menu-pill-btn") || el.classList.contains("menu-close-btn")) {
                cursorContainer.classList.add("hover-button");
            } else {
                cursorContainer.classList.add("hover-link");
            }
        });
        el.addEventListener("mouseleave", function () {
            cursorContainer.classList.remove("hover-link");
            cursorContainer.classList.remove("hover-button");
        });
    });

    // Arrow button
    var arrowBtn = document.querySelector(".arrow-icon");
    if (arrowBtn) {
        arrowBtn.addEventListener("mouseenter", function () {
            cursorContainer.classList.add("hover-button");
        });
        arrowBtn.addEventListener("mouseleave", function () {
            cursorContainer.classList.remove("hover-button");
        });
    }

    // Social links
    document.querySelectorAll(".social-link").forEach(function (el) {
        el.addEventListener("mouseenter", function () {
            cursorContainer.classList.add("hover-social");
        });
        el.addEventListener("mouseleave", function () {
            cursorContainer.classList.remove("hover-social");
        });
    });

    // Images
    document.querySelectorAll(".imgcontnr").forEach(function (el) {
        el.addEventListener("mouseenter", function () {
            cursorContainer.classList.add("hover-image");
        });
        el.addEventListener("mouseleave", function () {
            cursorContainer.classList.remove("hover-image");
        });
    });

    // Contact interactive elements
    document.querySelectorAll(".contact-submit-button, .social-row, .reset-contact-btn, .footer-btt-link, .floating-field input, .floating-field textarea").forEach(function (el) {
        el.addEventListener("mouseenter", function () {
            cursorContainer.classList.add("hover-button");
        });
        el.addEventListener("mouseleave", function () {
            cursorContainer.classList.remove("hover-button");
        });
    });
}

// ── TEXT SPLITTING & LETTER ANIMATIONS ────

function initTextSplitting() {
    var navLinks = document.querySelectorAll("#nav a:not(.nav-logo)");

    navLinks.forEach(function (link) {
        var textNode = Array.from(link.childNodes).find(function (node) {
            return node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0;
        });

        if (textNode) {
            var rawText = textNode.textContent.trim();
            textNode.textContent = "";

            var charContainer = document.createElement("span");
            charContainer.classList.add("char-container");
            charContainer.style.display = "inline-block";

            rawText.split("").forEach(function (letter) {
                var charSpan = document.createElement("span");
                charSpan.classList.add("char");
                charSpan.textContent = letter === " " ? "\u00A0" : letter;
                charContainer.appendChild(charSpan);
            });

            link.insertBefore(charContainer, link.firstChild);
        }
    });

    // Hover stagger effects
    navLinks.forEach(function (link) {
        var chars = link.querySelectorAll(".char");

        link.addEventListener("mouseenter", function () {
            gsap.killTweensOf(chars);
            gsap.to(chars, {
                y: -2,
                letterSpacing: "2px",
                color: "#04c514",
                duration: 0.5,
                stagger: {
                    each: 0.025,
                    from: "start"
                },
                ease: "power2.out"
            });
        });

        link.addEventListener("mouseleave", function () {
            gsap.killTweensOf(chars);
            gsap.to(chars, {
                y: 0,
                letterSpacing: "0px",
                color: "#111",
                duration: 0.4,
                stagger: {
                    each: 0.015,
                    from: "end"
                },
                ease: "power2.out"
            });
        });
    });
}

// ── HERO ROLLING LETTER HOVER (Creative / Designer) ──

function initHeroRollingLetters() {
    // Target only the "Creative" and "Designer" h1 headings in the hero
    var heroHeadings = document.querySelectorAll(".raw > h1, .row > .hero-h1b");

    heroHeadings.forEach(function (h1) {
        var isDeveloper = h1.closest(".row") !== null;
        // SEO: keep visually-hidden text (.sr-only) intact, roll only the visible word
        var srBefore = null, srAfter = null, seenText = false;
        Array.prototype.forEach.call(h1.childNodes, function (n) {
            if (n.nodeType === 1 && n.classList.contains("sr-only")) { if (seenText) srAfter = n; else srBefore = n; }
            else if (n.nodeType === 3 && n.textContent.trim()) seenText = true;
        });
        var text = Array.prototype.filter.call(h1.childNodes, function (n) { return n.nodeType === 3; })
            .map(function (n) { return n.textContent; }).join("").trim();
        h1.innerHTML = "";
        if (srBefore) h1.appendChild(srBefore);

        for (var i = 0; i < text.length; i++) {
            var ch = text[i];

            if (ch === " ") {
                // Preserve spaces as inline-block non-breaking spaces
                var spaceSpan = document.createElement("span");
                spaceSpan.style.display = "inline-block";
                spaceSpan.innerHTML = "\u00A0";
                // Match the width of a normal space at this font size
                spaceSpan.style.width = "0.3em";
                h1.appendChild(spaceSpan);
                continue;
            }

            // Outer wrapper: overflow hidden, inline-block
            var rollOuter = document.createElement("span");
            rollOuter.classList.add("roll");
            if (isDeveloper && (ch.toLowerCase() === "p" || ch.toLowerCase() === "r")) {
                rollOuter.classList.add("is-accent");
            }

            // Inner wrapper: flex column with transition
            var rollInner = document.createElement("span");
            rollInner.classList.add("roll-inner");

            // First copy (original dark color — inherits from h1)
            var copy1 = document.createElement("span");
            copy1.textContent = ch;

            // Second copy (red, revealed on hover)
            var copy2 = document.createElement("span");
            copy2.textContent = ch;

            rollInner.appendChild(copy1);
            rollInner.appendChild(copy2);
            rollOuter.appendChild(rollInner);
            h1.appendChild(rollOuter);
        }
        if (srAfter) {
            // keep the last letter's spacing identical to before (.roll:not(:last-child) margin)
            var rolls = h1.querySelectorAll(".roll");
            if (rolls.length) rolls[rolls.length - 1].style.marginRight = "0";
            h1.appendChild(srAfter);
        }
    });
}

// ── MAGNETIC INTERACTION SYSTEM ───────────

function initMagnetics() {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    var magneticEls = Array.prototype.slice.call(document.querySelectorAll("#nav a, #menu-open-btn, #menu-close-btn, .arrow-icon, .social-link, #contact-submit-btn, .social-row, .reset-contact-btn, #contact-btt-link"));
    var radius = 100;
    var mx = -9999, my = -9999;
    var ticking = false;

    // PERF: build quickTo setters once instead of creating new tweens on every mousemove
    var items = magneticEls.map(function (el) {
        var isBtn = el.classList.contains("arrow-icon");
        var isSocial = el.classList.contains("social-link");
        var svg = isBtn ? el.querySelector("svg") : null;
        return {
            el: el,
            isBtn: isBtn,
            isSocial: isSocial,
            pull: isBtn ? 0.3 : isSocial ? 0.4 : 0.45,
            pulled: false,
            xTo: gsap.quickTo(el, "x", { duration: 0.3, ease: "power2.out" }),
            yTo: gsap.quickTo(el, "y", { duration: 0.3, ease: "power2.out" }),
            sTo: gsap.quickTo(el, "scale", { duration: 0.3, ease: "power2.out" }),
            svg: svg,
            svgXTo: svg ? gsap.quickTo(svg, "x", { duration: 0.3, ease: "power2.out" }) : null,
            svgYTo: svg ? gsap.quickTo(svg, "y", { duration: 0.3, ease: "power2.out" }) : null
        };
    });

    function update() {
        ticking = false;

        // PERF: read every rect first (one layout), then write
        var rects = items.map(function (it) {
            return it.el.getBoundingClientRect();
        });

        items.forEach(function (it, i) {
            var rect = rects[i];
            if (!rect || rect.width === 0) return;
            var cx = rect.left + rect.width / 2;
            var cy = rect.top + rect.height / 2;
            var dx = mx - cx;
            var dy = my - cy;
            // Quick reject before the square root
            if (Math.abs(dx) > radius + rect.width && Math.abs(dy) > radius + rect.height) {
                if (it.pulled) release(it);
                return;
            }
            var dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < radius) {
                var ratio = 1 - (dist / radius);
                if (!it.pulled) {
                    it.pulled = true;
                    if (it.isSocial) it.el.classList.add("is-magnet-glow"); // CSS glow instead of animated box-shadow
                }
                it.xTo(dx * ratio * it.pull);
                it.yTo(dy * ratio * it.pull);
                it.sTo(1 + (0.08 * ratio));
                if (it.svg) {
                    it.svgXTo(dx * ratio * 0.15);
                    it.svgYTo(dy * ratio * 0.15);
                }
            } else if (it.pulled) {
                release(it);
            }
        });
    }

    function release(it) {
        it.pulled = false;
        if (it.isSocial) it.el.classList.remove("is-magnet-glow");
        gsap.to(it.el, { x: 0, y: 0, scale: 1, duration: 0.8, ease: "elastic.out(1, 0.3)", overwrite: "auto" });
        if (it.svg) gsap.to(it.svg, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.3)", overwrite: "auto" });
    }

    window.addEventListener("mousemove", function (e) {
        mx = e.clientX;
        my = e.clientY;
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(update); // PERF: at most once per frame
        }
    }, { passive: true });
}

// ── PARTICLE SYSTEM ───────────────────────

function initParticles() {
    if (isWorkModeActive()) return;
    var canvas = document.getElementById("particle-canvas");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    var particles = [];
    var particleCount = window.innerWidth < 768 ? 16 : 40; // PERF: was 50 / 24 on phones
    var running = true;
    var rafHandle = null;
    var LINK_DIST_SQ = 120 * 120;
    var mouseRef = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    function resize() {
        // PERF: DPR 1 backing store; skip no-op resizes (mobile URL bar)
        if (canvas.width === window.innerWidth && Math.abs(canvas.height - window.innerHeight) < 2) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    window.addEventListener("mousemove", function (e) {
        mouseRef.x = e.clientX;
        mouseRef.y = e.clientY;
    }, { passive: true });

    // PERF: only animate while the hero is on screen and the tab is visible
    var heroEl = document.querySelector("#home");
    var heroVisible = true;
    function setRunning() {
        var shouldRun = heroVisible && !document.hidden;
        if (shouldRun && !running) {
            running = true;
            rafHandle = requestAnimationFrame(drawParticles);
        } else if (!shouldRun && running) {
            running = false;
            if (rafHandle) cancelAnimationFrame(rafHandle);
            rafHandle = null;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    if (heroEl && "IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
            heroVisible = entries[0].isIntersecting;
            setRunning();
        }).observe(heroEl);
    }
    document.addEventListener("visibilitychange", setRunning);

    // Create particles
    for (var i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            baseX: Math.random() * canvas.width,
            baseY: Math.random() * canvas.height,
            size: Math.random() * 2 + 0.5,
            speedX: (Math.random() - 0.5) * 0.3,
            speedY: (Math.random() - 0.5) * 0.3,
            opacity: Math.random() * 0.15 + 0.03,
            hue: Math.random() > 0.5 ? 140 : 150  // Green-ish hues
        });
    }

    function drawParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(function (p) {
            // Gentle floating movement
            p.baseX += p.speedX;
            p.baseY += p.speedY;

            // Wrap around screen
            if (p.baseX > canvas.width + 20) p.baseX = -20;
            if (p.baseX < -20) p.baseX = canvas.width + 20;
            if (p.baseY > canvas.height + 20) p.baseY = -20;
            if (p.baseY < -20) p.baseY = canvas.height + 20;

            // Subtle parallax response to cursor
            var parallaxX = (mouseRef.x - canvas.width / 2) * 0.01 * p.size;
            var parallaxY = (mouseRef.y - canvas.height / 2) * 0.01 * p.size;

            p.x = p.baseX + parallaxX;
            p.y = p.baseY + parallaxY;

            // Draw circle
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = "hsla(" + p.hue + ", 70%, 55%, " + p.opacity + ")";
            ctx.fill();
        });

        // Draw subtle connections between close particles
        for (var i = 0; i < particles.length; i++) {
            for (var j = i + 1; j < particles.length; j++) {
                var dx = particles[i].x - particles[j].x;
                var dy = particles[i].y - particles[j].y;
                var distSq = dx * dx + dy * dy;

                if (distSq < LINK_DIST_SQ) {
                    var dist = Math.sqrt(distSq);
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = "hsla(145, 60%, 50%, " + (0.03 * (1 - dist / 120)) + ")";
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        if (running) rafHandle = requestAnimationFrame(drawParticles);
    }
    rafHandle = requestAnimationFrame(drawParticles);
}

// ── PARALLAX BLOBS ────────────────────────

function initParallaxBlobs() {
    // PERF: disabled. The blobs already run a CSS keyframe animation on `transform`,
    // which overrides GSAP's inline transform, so this mouse parallax was invisible work.
    return;
    if (isWorkModeActive()) return;
    var blobs = document.querySelectorAll(".gradient-blob");
    if (!blobs.length) return;

    // PERF: one reusable setter per blob (no new tween on every mousemove)
    var setters = Array.prototype.map.call(blobs, function (blob) {
        return {
            x: gsap.quickTo(blob, "x", { duration: 1.2, ease: "power2.out" }),
            y: gsap.quickTo(blob, "y", { duration: 1.2, ease: "power2.out" })
        };
    });

    window.addEventListener("mousemove", function (e) {
        var mx = (e.clientX / window.innerWidth - 0.5) * 2;
        var my = (e.clientY / window.innerHeight - 0.5) * 2;
        for (var i = 0; i < setters.length; i++) {
            var depth = (i + 1) * 12;
            setters[i].x(mx * depth);
            setters[i].y(my * depth);
        }
    }, { passive: true });
}

// ── SMOOTH SCROLL ENGINE (LENIS + GSAP SCROLLTRIGGER SYNC) ──

var lenis;

// Programmatic navigation scroll (logo, Back to top, in-page links).
// Sets window.__navScrolling while it runs so scroll-driven side effects
// (e.g. the Approach section's one-time read lock) don't hijack the jump.
function navScrollTo(target, opts) {
    opts = opts || {};
    var dur = opts.duration != null ? opts.duration : 1.4;
    window.__navScrolling = true;
    clearTimeout(navScrollTo._t);
    navScrollTo._t = setTimeout(function () { window.__navScrolling = false; }, (dur + 0.6) * 1000);
    if (typeof lenis !== "undefined" && lenis) {
        lenis.scrollTo(target, {
            offset: opts.offset || 0,
            duration: dur,
            immediate: !!opts.immediate,
            force: true,
            lock: true,
            onComplete: function () {
                clearTimeout(navScrollTo._t);
                window.__navScrolling = false;
                if (typeof ScrollTrigger !== "undefined") ScrollTrigger.update();
            }
        });
    } else {
        var y = typeof target === "number" ? target : (target.getBoundingClientRect().top + window.pageYOffset + (opts.offset || 0));
        window.scrollTo({ top: y, behavior: opts.immediate ? "auto" : "smooth" });
    }
}

function initLenis() {
    if (typeof ScrollTrigger !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);
    }

    if (typeof Lenis === "undefined") return;

    // Respect prefers-reduced-motion: disable smoothing if preferred
    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    lenis = new Lenis({
        lerp: prefersReducedMotion ? 1 : 0.09,
        smoothWheel: !prefersReducedMotion,
        smoothTouch: false
    });

    // Pause scroll while loader is running
    lenis.stop();

    // Synchronize Lenis with ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    // Drive Lenis through GSAP ticker for 60fps frame-perfect animation
    gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
}

function initSmoothScroll() {
    // Provide smooth scroll behavior for anchor links using Lenis (skip menu links)
    document.querySelectorAll('a[href^="#"]:not(.menu-link)').forEach(function (anchor) {
        anchor.addEventListener("click", function (e) {
            var targetId = this.getAttribute("href");
            if (targetId && targetId !== "#") {
                var target = document.querySelector(targetId);
                if (target) {
                    e.preventDefault();
                    // #home is pinned by the hero exit ScrollTrigger, so its
                    // on-screen rect is wrong once you scroll past it. Always
                    // send "home" links (logo, Back to top) to the very top.
                    navScrollTo(targetId === "#home" ? 0 : target, { duration: 1.4 });
                }
            }
        });
    });
}

// ═══════════════════════════════════════════════════════════
// APPROACH & VISION SECTION (TEXT-SCRAMBLE / DECODE ENTRANCE)
// ═══════════════════════════════════════════════════════════

function collectApproachTextNodes(rootEl) {
    var nodes = [];
    var walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null);
    var current;
    while ((current = walker.nextNode())) {
        if (current.nodeValue) {
            var chars = current.nodeValue.split("");
            var thresholds = chars.map(function (ch) {
                return /[A-Za-z0-9]/.test(ch) ? (0.18 + Math.random() * 0.78) : 0;
            });
            nodes.push({
                node: current,
                original: current.nodeValue,
                chars: chars,
                thresholds: thresholds
            });
        }
    }
    return nodes;
}

function initApproachVision() {
    if (isWorkModeActive()) return;
    var section = document.querySelector("#approach-vision");
    if (!section) return;

    var labelEl = section.querySelector(".approach-label");
    var statementEl = section.querySelector(".approach-statement");
    if (!statementEl || statementEl.dataset.approachInit === "1") return;
    statementEl.dataset.approachInit = "1";

    var accentEls = Array.from(statementEl.querySelectorAll(".approach-accent"));
    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || typeof ScrollTrigger === "undefined") {
        if (labelEl) gsap.set(labelEl, { opacity: 1, y: 0 });
        gsap.set(statementEl, { opacity: 1, clearProps: "color" });
        if (accentEls.length) gsap.set(accentEls, { clearProps: "color" });
        return;
    }

    // Split each accent word's letters into single-layer spans ONCE (for 3D rotateX roll)
    accentEls.forEach(function (wordEl) {
        if (wordEl.dataset.charSplit === "1") return;
        var raw = wordEl.textContent;
        wordEl.textContent = "";
        for (var i = 0; i < raw.length; i++) {
            var ch = raw.charAt(i);
            if (/[A-Za-z0-9]/.test(ch)) {
                var chSpan = document.createElement("span");
                chSpan.className = "approach-char";
                chSpan.textContent = ch;
                wordEl.appendChild(chSpan);
            } else {
                wordEl.appendChild(document.createTextNode(ch));
            }
        }
        wordEl.dataset.charSplit = "1";
    });

    var SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    var textNodes = collectApproachTextNodes(statementEl);
    var greyColor = "#888888";
    var finalColor = "#111111";
    var accentColor = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#E8192C";

    if (labelEl) gsap.set(labelEl, { opacity: 0, y: 14 });
    gsap.set(statementEl, { opacity: 0.35, color: greyColor });
    if (accentEls.length) gsap.set(accentEls, { color: greyColor });

    var state = { progress: 0 };
    var lastTick = 0;

    function renderScramble(progress) {
        for (var i = 0; i < textNodes.length; i++) {
            var item = textNodes[i];
            var out = "";
            for (var j = 0; j < item.chars.length; j++) {
                var ch = item.chars[j];
                if (!/[A-Za-z0-9]/.test(ch) || progress >= item.thresholds[j]) {
                    out += ch;
                } else {
                    out += SCRAMBLE_CHARS.charAt(Math.floor(Math.random() * SCRAMBLE_CHARS.length));
                }
            }
            item.node.nodeValue = out;
        }
    }

    function restoreOriginalText() {
        for (var i = 0; i < textNodes.length; i++) {
            textNodes[i].node.nodeValue = textNodes[i].original;
        }
    }

    var containerEl = section.querySelector(".approach-container");
    if (containerEl) {
        gsap.fromTo(containerEl,
            { y: 50 },
            {
                y: 0,
                ease: "none",
                scrollTrigger: {
                    trigger: section,
                    start: "top bottom",
                    end: "top top",
                    scrub: true,
                    invalidateOnRefresh: true
                }
            }
        );
    }

    var rollTimeline = null;
    var SCROLL_LOCK_DURATION_MS = 10000;
    var scrollLockDone = false;
    var scrollLockActive = false;
    var scrollLockTimer = null;
    var entranceScrambleComplete = false;
    var lockWatcherAttached = false;
    var SCROLL_BLOCK_KEYS = {
        ArrowUp: true,
        ArrowDown: true,
        ArrowLeft: true,
        ArrowRight: true,
        PageUp: true,
        PageDown: true,
        Home: true,
        End: true,
        " ": true,
        Spacebar: true
    };

    function preventScrollEvent(e) {
        if (!scrollLockActive) return;
        e.preventDefault();
        e.stopImmediatePropagation();
    }

    function preventScrollKey(e) {
        if (!scrollLockActive) return;
        var tag = e.target && e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (SCROLL_BLOCK_KEYS[e.key]) {
            e.preventDefault();
            e.stopImmediatePropagation();
        }
    }

    function unlockApproachScroll() {
        if (!scrollLockActive) return;
        scrollLockActive = false;
        if (scrollLockTimer) {
            clearTimeout(scrollLockTimer);
            scrollLockTimer = null;
        }
        document.documentElement.classList.remove("scroll-locked");
        document.body.classList.remove("scroll-locked");
        window.removeEventListener("wheel", preventScrollEvent, { capture: true });
        window.removeEventListener("touchmove", preventScrollEvent, { capture: true });
        window.removeEventListener("keydown", preventScrollKey, { capture: true });
        var menuOverlay = document.getElementById("menu-overlay");
        var menuOpen = menuOverlay && menuOverlay.getAttribute("aria-hidden") === "false";
        if (lenis && !menuOpen) {
            lenis.start();
        }
    }

    function triggerApproachScrollLockOnce() {
        if (scrollLockDone || scrollLockActive) return;
        scrollLockDone = true;
        scrollLockActive = true;

        document.documentElement.classList.add("scroll-locked");
        document.body.classList.add("scroll-locked");
        if (lenis) {
            lenis.stop();
        }
        window.addEventListener("wheel", preventScrollEvent, { passive: false, capture: true });
        window.addEventListener("touchmove", preventScrollEvent, { passive: false, capture: true });
        window.addEventListener("keydown", preventScrollKey, { passive: false, capture: true });

        scrollLockTimer = setTimeout(unlockApproachScroll, SCROLL_LOCK_DURATION_MS);
    }

    function isWholeApproachSectionComplete() {
        if (!entranceScrambleComplete) return false;
        if (window.__heroExiting) return false;
        // Never lock during a logo / Back-to-top / link jump, or while scrolling up
        if (window.__navScrolling) return false;
        if (lenis && lenis.direction < 0) return false;

        var menuOverlay = document.getElementById("menu-overlay");
        if (menuOverlay && menuOverlay.getAttribute("aria-hidden") === "false") return false;

        var transitionScreen = document.getElementById("transition-screen");
        if (transitionScreen && getComputedStyle(transitionScreen).visibility !== "hidden") return false;

        var vh = window.innerHeight || document.documentElement.clientHeight;
        var sectionRect = section.getBoundingClientRect();
        var stmtRect = statementEl.getBoundingClientRect();
        var labelRect = labelEl ? labelEl.getBoundingClientRect() : stmtRect;

        if (sectionRect.top > Math.round(vh * 0.25)) return false;
        if (stmtRect.bottom <= 0 || stmtRect.bottom > vh) return false;

        var blockHeight = stmtRect.bottom - labelRect.top;
        if (blockHeight <= vh && labelRect.top < 0) return false;

        return true;
    }

    var transitionCheckTimer = null;

    function detachLockWatchers() {
        if (transitionCheckTimer) {
            clearTimeout(transitionCheckTimer);
            transitionCheckTimer = null;
        }
        if (!lockWatcherAttached) return;
        lockWatcherAttached = false;
        window.removeEventListener("scroll", tryTriggerApproachScrollLock);
        window.removeEventListener("resize", tryTriggerApproachScrollLock);
    }

    function tryTriggerApproachScrollLock() {
        if (scrollLockDone || scrollLockActive) {
            detachLockWatchers();
            return;
        }
        if (isWholeApproachSectionComplete()) {
            detachLockWatchers();
            triggerApproachScrollLockOnce();
            return;
        }
        var transitionScreen = document.getElementById("transition-screen");
        if (entranceScrambleComplete && transitionScreen && getComputedStyle(transitionScreen).visibility !== "hidden") {
            if (!transitionCheckTimer) {
                transitionCheckTimer = setTimeout(function () {
                    transitionCheckTimer = null;
                    tryTriggerApproachScrollLock();
                }, 150);
            }
        }
    }

    window.addEventListener("beforeunload", function () {
        detachLockWatchers();
        unlockApproachScroll();
        if (rollTimeline) {
            rollTimeline.kill();
            rollTimeline = null;
        }
    });

    function startApproachAccentRoll() {
        if (rollTimeline || !accentEls.length) return;

        var wordCharGroups = accentEls.map(function (wordEl) {
            return Array.from(wordEl.querySelectorAll(".approach-char"));
        }).filter(function (chars) {
            return chars.length > 0;
        });

        if (!wordCharGroups.length) return;

        var allChars = [];
        wordCharGroups.forEach(function (chars) {
            allChars = allChars.concat(chars);
        });

        gsap.set(allChars, {
            rotationX: 0,
            transformOrigin: "center center"
        });

        rollTimeline = gsap.timeline({
            repeat: -1,
            repeatDelay: 0.9,
            delay: 0.35
        });

        wordCharGroups.forEach(function (chars, idx) {
            rollTimeline.fromTo(
                chars,
                { rotationX: 0 },
                {
                    rotationX: 360,
                    duration: 0.75,
                    stagger: 0.065,
                    ease: "power2.inOut",
                    transformOrigin: "center center",
                    force3D: true
                },
                idx === 0 ? 0 : "+=0.35"
            );
        });
    }

    var tl = gsap.timeline({
        scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true
        },
        onComplete: function () {
            restoreOriginalText();
            entranceScrambleComplete = true;
            gsap.set(statementEl, { clearProps: "color,opacity" });
            if (accentEls.length) gsap.set(accentEls, { clearProps: "color" });
            if (labelEl) gsap.set(labelEl, { clearProps: "transform,opacity" });
            if (window.siteGridsRefresh) window.siteGridsRefresh();
            startApproachAccentRoll();
            if (!scrollLockDone && !lockWatcherAttached) {
                lockWatcherAttached = true;
                window.addEventListener("scroll", tryTriggerApproachScrollLock, { passive: true });
                window.addEventListener("resize", tryTriggerApproachScrollLock, { passive: true });
            }
            tryTriggerApproachScrollLock();
        }
    });

    if (labelEl) {
        tl.to(labelEl, {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out"
        });
    }

    tl.to(state, {
        progress: 1,
        duration: 1.15,
        ease: "none",
        onStart: function () {
            lastTick = 0;
            renderScramble(0);
        },
        onUpdate: function () {
            var now = performance.now();
            if (state.progress >= 1) {
                restoreOriginalText();
                return;
            }
            if (now - lastTick >= 40) {
                lastTick = now;
                renderScramble(state.progress);
            }
        }
    }, labelEl ? "-=0.2" : 0);

    tl.to(statementEl, {
        opacity: 1,
        color: finalColor,
        duration: 1.15,
        ease: "power2.out"
    }, "<");

    if (accentEls.length) {
        tl.to(accentEls, {
            color: accentColor,
            duration: 1.15,
            ease: "power2.out"
        }, "<");
    }

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            ScrollTrigger.refresh();
            if (window.siteGridsRefresh) window.siteGridsRefresh();
        });
    }
}

// ═══════════════════════════════════════════════════════════
// SERVICES & TOOLKIT SECTION (PINNED 4-ZONE SWAP + LITTLE WHEEL)
// ═══════════════════════════════════════════════════════════

// All 4 Services & Toolkit zones in one clearly-marked object (v34 distribution — easy to swap).
// Interface uses UI/UX; Systems, Infra, and Misc use placeholder skill names pending final naming.
const SERVICES_TOOLKIT_DATA = [
    {
        title: "INTERFACES",
        lead: "Interfaces.",
        description: "Production UI in React, Vue and Next/Nuxt typed end to end, accessible by default, animated with restraint. Design systems, component libraries, and scroll-tied motion that ships at 60 fps.",
        skillName: "UI/UX",
        tools: ["Next.js", "React", "Vue"]
    },
    {
        title: "SYSTEMS",
        lead: "Systems.",
        description: "Backend logic and automation behind the interface — workflows and APIs wired to just work.",
        skillName: "Systems",
        tools: ["Node.js", "n8n", "JavaScript"]
    },
    {
        title: "INFRA",
        lead: "Infra.",
        description: "Hosting, domains and delivery — the site live, fast and reachable.",
        skillName: "Infra",
        tools: ["GitHub", "HTML", "CSS"]
    },
    {
        title: "MISC",
        lead: "Misc.",
        description: "The rest of the toolkit — the pieces that keep the work moving.",
        skillName: "Misc",
        tools: ["TypeScript", "Tailwind", "GSAP"]
    }
];

function initServicesSection() {
    var section = document.querySelector("#services-toolkit");
    if (!section || section.hidden || window.getComputedStyle(section).display === "none") return;

    var titleMaskEl = section.querySelector(".services-title-mask");
    var titleEl = section.querySelector(".services-title");
    var descMaskEl = section.querySelector(".services-desc-mask");
    var descEl = section.querySelector(".services-desc");
    var headingMaskEl = section.querySelector(".skill-heading-mask");
    var headingEl = section.querySelector(".skill-heading");
    var stageEl = section.querySelector(".toolkit-wheel-stage");
    var trackEl = section.querySelector(".toolkit-wheel-track");

    if (!titleEl || !descEl || !stageEl || !trackEl || !SERVICES_TOOLKIT_DATA.length) return;

    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var zoneCount = SERVICES_TOOLKIT_DATA.length;
    var activeZoneIdx = 0;
    var allTools = [];
    SERVICES_TOOLKIT_DATA.forEach(function (zone, zIdx) {
        zone.tools.forEach(function (toolName) {
            allTools.push({ label: toolName, zoneIdx: zIdx });
        });
    });

    var totalTools = allTools.length;
    if (!totalTools) return;

    var colEls = [];
    var stripState = { pos: 0 };
    var stageWidth = window.innerWidth;
    var stageHeight = 220;
    var colWidth = 220;
    var visibleCols = 5;

    function buildContinuousStrip() {
        trackEl.textContent = "";
        colEls = allTools.map(function (item, idx) {
            var zone = SERVICES_TOOLKIT_DATA[item.zoneIdx];
            var isZoneStart = idx === 0;
            var isZoneEnd =
                idx === totalTools - 1 ||
                (allTools[idx + 1] && allTools[idx + 1].zoneIdx !== item.zoneIdx);

            var col = document.createElement("div");
            col.className =
                "toolkit-col" +
                (idx === 0 ? " is-focused" : "") +
                (isZoneStart ? " is-zone-start" : "") +
                (isZoneEnd ? " is-zone-end" : "");
            col.setAttribute("role", "listitem");
            col.setAttribute("data-tech-index", String(idx));
            col.setAttribute("data-zone", zone.title);

            if (isZoneStart) {
                var capTL = document.createElement("span");
                capTL.className = "toolkit-zone-cap toolkit-zone-cap--top-left";
                capTL.setAttribute("aria-hidden", "true");
                var capBL = document.createElement("span");
                capBL.className = "toolkit-zone-cap toolkit-zone-cap--bottom-left";
                capBL.setAttribute("aria-hidden", "true");
                col.appendChild(capTL);
                col.appendChild(capBL);
            }

            if (isZoneEnd) {
                var capTR = document.createElement("span");
                capTR.className = "toolkit-zone-cap toolkit-zone-cap--top-right";
                capTR.setAttribute("aria-hidden", "true");
                var capBR = document.createElement("span");
                capBR.className = "toolkit-zone-cap toolkit-zone-cap--bottom-right";
                capBR.setAttribute("aria-hidden", "true");
                col.appendChild(capTR);
                col.appendChild(capBR);
            }

            var span = document.createElement("span");
            span.className = "toolkit-col-label";

            var textSpan = document.createElement("span");
            textSpan.className = "toolkit-col-text";
            textSpan.textContent = item.label;
            span.appendChild(textSpan);

            var starSpan = document.createElement("span");
            starSpan.className = "toolkit-focus-star";
            starSpan.setAttribute("aria-hidden", "true");
            starSpan.textContent = "✦";
            span.appendChild(starSpan);

            col.appendChild(span);
            trackEl.appendChild(col);
            return { col: col, label: span };
        });
    }

    function measureStrip() {
        visibleCols = window.innerWidth >= 1024 ? 5 : 3;
        stageWidth = stageEl.clientWidth || window.innerWidth;
        stageHeight = stageEl.clientHeight || 200;
        colWidth = stageWidth / visibleCols;
        colEls.forEach(function (entry) {
            entry.col.style.width = colWidth.toFixed(2) + "px";
            entry.col.style.flexBasis = colWidth.toFixed(2) + "px";
        });
    }

    function applyTitleContent(el, zone) {
        el.textContent = "";
        var chars = zone.title.split("");
        chars.forEach(function (ch) {
            var charMask = document.createElement("span");
            charMask.className = "services-title-char-mask";
            var charInner = document.createElement("span");
            charInner.className = "services-title-char";
            charInner.textContent = ch === " " ? "\u00A0" : ch;
            charMask.appendChild(charInner);
            el.appendChild(charMask);
        });
        var periodMask = document.createElement("span");
        periodMask.className = "services-title-char-mask";
        var periodEl = document.createElement("span");
        periodEl.className = "services-period services-title-char";
        periodEl.setAttribute("aria-hidden", "true");
        periodMask.appendChild(periodEl);
        el.appendChild(periodMask);
    }

    function applyDescContent(el, zone) {
        el.textContent = "";
        var leadEl = document.createElement("strong");
        leadEl.textContent = zone.lead;
        el.appendChild(leadEl);
        el.appendChild(document.createTextNode(" " + zone.description));
    }

    function applyHeadingContent(el, zone) {
        el.textContent = zone.skillName;
    }

    function slideSwapTitle(zone, direction, animate) {
        if (!titleEl) return;
        if (titleMaskEl) {
            var staleClones = titleMaskEl.querySelectorAll(".services-transition-clone");
            for (var c = 0; c < staleClones.length; c++) {
                gsap.killTweensOf(staleClones[c].querySelectorAll(".services-title-char"));
                if (staleClones[c].parentNode) staleClones[c].parentNode.removeChild(staleClones[c]);
            }
        }
        gsap.killTweensOf(titleEl.querySelectorAll(".services-title-char"));

        if (!animate || prefersReducedMotion || !titleMaskEl) {
            applyTitleContent(titleEl, zone);
            return;
        }

        var clone = titleEl.cloneNode(true);
        clone.classList.add("services-transition-clone");
        clone.setAttribute("aria-hidden", "true");
        titleMaskEl.appendChild(clone);

        applyTitleContent(titleEl, zone);

        var outChars = clone.querySelectorAll(".services-title-char");
        var inChars = titleEl.querySelectorAll(".services-title-char");

        gsap.fromTo(
            outChars,
            { yPercent: 0, opacity: 1 },
            {
                yPercent: -105 * direction,
                opacity: 0,
                duration: 0.52,
                stagger: 0.018,
                ease: "power3.out",
                onComplete: function () {
                    if (clone.parentNode) clone.parentNode.removeChild(clone);
                }
            }
        );

        gsap.fromTo(
            inChars,
            { yPercent: 105 * direction, opacity: 0 },
            {
                yPercent: 0,
                opacity: 1,
                duration: 0.72,
                stagger: 0.024,
                delay: 0.04,
                ease: "expo.out",
                clearProps: "transform,opacity"
            }
        );
    }

    function slideSwapElement(maskEl, currentEl, updateFn, direction, animate) {
        if (!currentEl) return;
        if (maskEl) {
            var staleClones = maskEl.querySelectorAll(".services-transition-clone");
            for (var c = 0; c < staleClones.length; c++) {
                gsap.killTweensOf(staleClones[c]);
                if (staleClones[c].parentNode) staleClones[c].parentNode.removeChild(staleClones[c]);
            }
        }
        gsap.killTweensOf(currentEl);

        if (!animate || prefersReducedMotion || !maskEl) {
            updateFn(currentEl);
            gsap.set(currentEl, { yPercent: 0, opacity: 1, clearProps: "transform,opacity" });
            return;
        }

        var clone = currentEl.cloneNode(true);
        clone.classList.add("services-transition-clone");
        clone.setAttribute("aria-hidden", "true");
        maskEl.appendChild(clone);

        updateFn(currentEl);

        gsap.fromTo(
            clone,
            { yPercent: 0, opacity: 1 },
            {
                yPercent: -75 * direction,
                opacity: 0,
                duration: 0.48,
                ease: "power3.out",
                onComplete: function () {
                    if (clone.parentNode) clone.parentNode.removeChild(clone);
                }
            }
        );

        gsap.fromTo(
            currentEl,
            { yPercent: 75 * direction, opacity: 0 },
            {
                yPercent: 0,
                opacity: 1,
                duration: 0.68,
                delay: 0.05,
                ease: "expo.out",
                clearProps: "transform,opacity"
            }
        );
    }

    function swapZoneHeader(nextZoneIdx, animate) {
        var clampedIdx = Math.max(0, Math.min(zoneCount - 1, nextZoneIdx));
        if (clampedIdx === activeZoneIdx) return;

        var direction = clampedIdx > activeZoneIdx ? 1 : -1;
        activeZoneIdx = clampedIdx;
        var zone = SERVICES_TOOLKIT_DATA[clampedIdx];

        slideSwapTitle(zone, direction, animate);
        slideSwapElement(descMaskEl, descEl, function (el) { applyDescContent(el, zone); }, direction, animate);
        slideSwapElement(headingMaskEl, headingEl, function (el) { applyHeadingContent(el, zone); }, direction, animate);
    }

    function renderStrip(animateHeader) {
        if (!colEls.length) return;
        var trackX = stageWidth * 0.5 - (stripState.pos + 0.5) * colWidth;
        trackEl.style.transform = "translate3d(" + trackX.toFixed(2) + "px, 0, 0)";

        var focusedIdx = Math.max(0, Math.min(totalTools - 1, Math.round(stripState.pos)));
        var waveSpan = window.innerWidth >= 1024 ? 2.4 : 1.5;
        var crestY = -stageHeight * 0.27;
        var dropAmplitude = stageHeight * 0.54;

        for (var i = 0; i < totalTools; i++) {
            var entry = colEls[i];
            var absD = Math.abs(i - stripState.pos);
            var t = Math.min(1, absD / waveSpan);
            var wave = 0.5 - 0.5 * Math.cos(t * Math.PI);
            var y = crestY + wave * dropAmplitude;
            var scale = 1.18 - wave * 0.42;
            var opacity = 1.0 - wave * 0.65;

            entry.col.classList.toggle("is-focused", i === focusedIdx);
            entry.label.style.transform =
                "translate3d(0, " + y.toFixed(1) + "px, 0) scale(" + scale.toFixed(3) + ")";
            entry.label.style.opacity = opacity.toFixed(3);
        }

        var targetZoneIdx = allTools[focusedIdx].zoneIdx;
        if (targetZoneIdx !== activeZoneIdx) {
            swapZoneHeader(targetZoneIdx, animateHeader !== false);
        }
    }

    function setStripTarget(targetPos, animate) {
        var clampedPos = Math.max(0, Math.min(totalTools - 1, targetPos));
        if (!animate || prefersReducedMotion) {
            gsap.killTweensOf(stripState);
            stripPosTo = null;
            stripState.pos = clampedPos;
            renderStrip(false);
            return;
        }
        // PERF: reuse one tween instead of creating a new one on every scroll update
        if (!stripPosTo) {
            stripPosTo = gsap.quickTo(stripState, "pos", {
                duration: 0.22,
                ease: "power2.out",
                onUpdate: function () { renderStrip(true); }
            });
        }
        stripPosTo(clampedPos);
    }
    var stripPosTo = null;

    // Initialize DOM to Zone 01 (INTERFACES.) + continuous 12-tool strip
    applyTitleContent(titleEl, SERVICES_TOOLKIT_DATA[0]);
    applyDescContent(descEl, SERVICES_TOOLKIT_DATA[0]);
    if (headingEl) applyHeadingContent(headingEl, SERVICES_TOOLKIT_DATA[0]);
    buildContinuousStrip();
    measureStrip();
    renderStrip(false);

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            measureStrip();
            renderStrip(false);
        });
    }
    window.addEventListener("resize", function () {
        measureStrip();
        renderStrip(false);
    });

    var revealTargets = section.querySelectorAll(
        ".services-label, .services-title-mask, .services-desc-mask, .skill-heading-wrap, .services-divider, .toolkit-wheel-stage, .services-bottom-strip"
    );

    if (typeof ScrollTrigger === "undefined") {
        if (revealTargets.length) {
            gsap.set(revealTargets, { opacity: 1, y: 0, clearProps: "transform,opacity" });
        }
        return;
    }

    if (prefersReducedMotion) {
        if (revealTargets.length) {
            gsap.set(revealTargets, { opacity: 1, y: 0, clearProps: "transform,opacity" });
        }
    } else if (revealTargets.length) {
        gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top 82%",
                once: true
            }
        }).from(revealTargets, {
            y: 28,
            opacity: 0,
            duration: 0.75,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "transform,opacity"
        });
    }

    // Single pinned ScrollTrigger: slides continuous 12-tech strip right-to-left, slides title/desc/skill at zone boundaries, then releases to Contact
    ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: function () {
            return "+=" + Math.round(window.innerHeight * 4.8);
        },
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: function () {
            measureStrip();
            renderStrip(false);
        },
        onUpdate: function (self) {
            var p = Math.max(0, Math.min(1, self.progress));
            var t = Math.max(0, Math.min(1, (p - 0.04) / 0.92));
            setStripTarget(t * (totalTools - 1), true);
        },
        onLeave: function () {
            setStripTarget(totalTools - 1, true);
        },
        onLeaveBack: function () {
            setStripTarget(0, true);
        }
    });

    ScrollTrigger.refresh();
}

// ═══════════════════════════════════════════════════════════
// ABOUT SECTION — "ABOUT ME." (SMOOTH LETTER ROLLING REVEAL)
// ═══════════════════════════════════════════════════════════

function buildAboutRollingTitle(titleEl) {
    if (!titleEl || titleEl.dataset.rollBuilt === "1") return;

    var periodEl = titleEl.querySelector(".about-period");
    var rawText = titleEl.textContent.replace(/\s+/g, " ").trim();
    if (!rawText) return;

    titleEl.setAttribute("aria-label", rawText + (periodEl ? "." : ""));
    titleEl.textContent = "";

    var letterIdx = 0;
    var wordIdx = 0;
    for (var i = 0; i < rawText.length; i++) {
        var ch = rawText[i];

        if (ch === " ") {
            wordIdx++;
            var spaceSpan = document.createElement("span");
            spaceSpan.className = "about-roll-space";
            spaceSpan.setAttribute("aria-hidden", "true");
            spaceSpan.textContent = "\u00A0";
            titleEl.appendChild(spaceSpan);
            continue;
        }

        var isMeWord = wordIdx === 1;
        var charMask = document.createElement("span");
        charMask.className = "about-roll-char" + (isMeWord ? " is-word-me" : "");
        charMask.setAttribute("aria-hidden", "true");
        charMask.style.setProperty("--char-index", String(letterIdx));
        letterIdx++;

        var track = document.createElement("span");
        track.className = "about-roll-track";

        // 3-stop seamless upward reel:
        // ABOUT: #111111 -> #F54F1B -> #111111
        // ME:    #F54F1B -> #111111 -> #F54F1B
        for (var copyIdx = 0; copyIdx < 3; copyIdx++) {
            var copy = document.createElement("span");
            copy.textContent = ch;
            track.appendChild(copy);
        }

        charMask.appendChild(track);
        titleEl.appendChild(charMask);
    }

    if (periodEl) {
        var periodMask = document.createElement("span");
        periodMask.className = "about-period-mask";
        periodMask.setAttribute("aria-hidden", "true");
        periodMask.appendChild(periodEl);
        titleEl.appendChild(periodMask);
    }

    titleEl.dataset.rollBuilt = "1";
}

function initAboutSection() {
    var section = document.querySelector("#about");
    if (!section || section.hidden || window.getComputedStyle(section).display === "none") return;

    var labelEl = section.querySelector(".about-label");
    var titleEl = section.querySelector(".about-title");
    var followTargets = section.querySelectorAll(".about-bio, .about-divider, .about-fact-row");

    if (titleEl) {
        buildAboutRollingTitle(titleEl);
    }

    var rollTracks = titleEl ? titleEl.querySelectorAll(".about-roll-track") : [];
    var periodEl = titleEl ? titleEl.querySelector(".about-period") : null;
    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof ScrollTrigger === "undefined") {
        if (labelEl) gsap.set(labelEl, { opacity: 1, y: 0, clearProps: "transform,opacity" });
        if (rollTracks.length) gsap.set(rollTracks, { yPercent: 0 });
        if (titleEl) titleEl.classList.remove("is-entered");
        if (periodEl) gsap.set(periodEl, { opacity: 1, yPercent: 0, clearProps: "transform,opacity" });
        if (followTargets.length) gsap.set(followTargets, { opacity: 1, y: 0, clearProps: "transform,opacity" });
        return;
    }

    if (periodEl) {
        gsap.set(periodEl, { yPercent: 120, opacity: 0, force3D: true });
    }
    if (labelEl) {
        gsap.set(labelEl, { y: 16, opacity: 0 });
    }
    if (followTargets.length) {
        gsap.set(followTargets, { y: 20, opacity: 0 });
    }

    var hasStarted = false;
    function startAboutTimeline() {
        if (hasStarted) return;
        hasStarted = true;

        var tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top 84%",
                once: true,
                onEnter: function () {
                    if (titleEl) titleEl.classList.add("is-entered");
                }
            }
        });

        if (titleEl) {
            tl.call(function () {
                titleEl.classList.add("is-entered");
            }, null, 0.04);
        }

        if (labelEl) {
            tl.to(labelEl, {
                y: 0,
                opacity: 1,
                duration: 0.5,
                ease: "power3.out",
                clearProps: "transform,opacity"
            }, 0);
        }

        if (periodEl) {
            tl.to(periodEl, {
                yPercent: 0,
                opacity: 1,
                duration: 0.5,
                ease: "power3.out",
                force3D: true,
                clearProps: "transform,opacity"
            }, rollTracks.length ? 0.06 + (rollTracks.length - 1) * 0.045 + 0.14 : 0.12);
        }

        if (followTargets.length) {
            tl.to(followTargets, {
                y: 0,
                opacity: 1,
                duration: 0.6,
                stagger: 0.045,
                ease: "power3.out",
                clearProps: "transform,opacity"
            }, 0.28);
        }
    }

    // Wait briefly for webfont ready when visible on load to prevent font-swap jank mid-roll
    var sectionRect = section.getBoundingClientRect();
    var isInitiallyVisible = sectionRect.top < window.innerHeight * 0.9;
    if (isInitiallyVisible && document.fonts && document.fonts.ready) {
        var fontTimeout = setTimeout(startAboutTimeline, 250);
        document.fonts.ready.then(function () {
            clearTimeout(fontTimeout);
            requestAnimationFrame(startAboutTimeline);
        });
    } else {
        startAboutTimeline();
    }
}

// ═══════════════════════════════════════════════════════════
// EDUCATION SECTION — CREDENTIAL CARD (FADE / SLIDE-UP REVEAL)
// ═══════════════════════════════════════════════════════════

function initEducationSection() {
    var section = document.querySelector("#education");
    if (!section || section.hidden || window.getComputedStyle(section).display === "none") return;

    var revealTargets = section.querySelectorAll(".edu-label, .edu-card");
    if (!revealTargets.length) return;

    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || typeof ScrollTrigger === "undefined") {
        gsap.set(revealTargets, { opacity: 1, y: 0, clearProps: "transform,opacity" });
        return;
    }

    gsap.timeline({
        scrollTrigger: {
            trigger: section,
            start: "top 84%",
            once: true
        }
    }).from(revealTargets, {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity"
    });
}

// ═══════════════════════════════════════════════════════════
// WORK SECTION — SELECTED WORKS (FADE / SLIDE-UP REVEAL)
// ═══════════════════════════════════════════════════════════

function initWorkSection() {
    var section = document.querySelector("#work");
    if (!section) return;

    var cards = gsap.utils.toArray(section.querySelectorAll(".work-card"));
    if (!cards.length) return;

    // Auto count: delete a sample card and "(04)" becomes "(03)" by itself
    var countEl = section.querySelector(".work-count");
    if (countEl) countEl.textContent = "(" + String(cards.length).padStart(2, "0") + ")";

    // Cursor turns into a red "VIEW" disc over project images
    var cursorEl = document.querySelector("#custom-cursor");
    if (cursorEl && !window.matchMedia("(pointer: coarse)").matches) {
        section.querySelectorAll(".work-card-media").forEach(function (el) {
            el.addEventListener("mouseenter", function () { cursorEl.classList.add("hover-view"); });
            el.addEventListener("mouseleave", function () { cursorEl.classList.remove("hover-view"); });
        });
        section.querySelectorAll(".work-card-cta").forEach(function (el) {
            el.addEventListener("mouseenter", function () { cursorEl.classList.add("hover-button"); });
            el.addEventListener("mouseleave", function () { cursorEl.classList.remove("hover-button"); });
        });
    }

    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || typeof ScrollTrigger === "undefined") return;

    // Header reveal
    var head = section.querySelector(".work-head");
    if (head) {
        gsap.from(head.children, {
            scrollTrigger: { trigger: head, start: "top 85%", once: true },
            y: 40,
            opacity: 0,
            duration: 0.8,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity"
        });
    }

    var mm = gsap.matchMedia();

    // ── Pinned stacking cards on every screen size (BUGFIX Dec 8: phones used
    //    to get a plain fade-up). Desktop keeps its exact numbers; phones/tablets
    //    rest each card just under the nav, and a card taller than the screen
    //    rests with its bottom edge in view so nothing is ever hidden. ──
    function buildStack(isPhone) {
        var nav = document.getElementById("nav");
        var STEP = isPhone ? 12 : 22;                                  // peek of each card below
        var TOP = function () {                                        // first card's resting top
            if (!isPhone) return Math.round(window.innerHeight * 0.1);
            return Math.round((nav ? nav.getBoundingClientRect().height : 70) + 8);
        };
        function restTop(i) {
            var want = TOP() + i * STEP;
            if (!isPhone) return want;
            var h = cards[i].offsetHeight;
            return Math.round(Math.min(want, window.innerHeight - h - 12));
        }
        var lastIdx = cards.length - 1;
        var last = cards[lastIdx];

        cards.forEach(function (card, i) {
            ScrollTrigger.create({
                trigger: card,
                start: function () { return "top " + restTop(i) + "px"; },
                endTrigger: last,
                end: function () { return "top " + restTop(lastIdx) + "px"; },
                pin: true,
                pinSpacing: false,
                anticipatePin: isPhone ? 1 : 0,
                invalidateOnRefresh: true
            });

            if (i === lastIdx) return;

            // As the next card slides over, this one tilts back and darkens
            var next = cards[i + 1];
            var inner = card.querySelector(".work-card-inner");
            var shade = card.querySelector(".work-card-shade");
            var tl = gsap.timeline({
                scrollTrigger: {
                    trigger: next,
                    start: "top bottom",
                    end: function () { return "top " + restTop(i + 1) + "px"; },
                    scrub: true,
                    invalidateOnRefresh: true
                }
            });
            tl.to(inner, { scale: isPhone ? 0.94 : 0.92, rotationX: isPhone ? -4 : -5, transformPerspective: isPhone ? 1000 : 1400, force3D: true, ease: "none" }, 0);
            if (shade) tl.to(shade, { opacity: isPhone ? 0.5 : 0.45, ease: "none" }, 0);
        });

        // Each card's screenshot drifts up a little as the card scrolls in (parallax)
        cards.forEach(function (card) {
            var media = card.querySelector(".work-card-media");
            if (!media) return;
            gsap.fromTo(media, { y: isPhone ? 36 : 60 }, {
                y: 0,
                ease: "none",
                scrollTrigger: { trigger: card, start: "top bottom", end: "top center", scrub: true }
            });
        });

        // Card copy rises in as each card arrives (same feel as the desktop reveal)
        if (isPhone) {
            cards.forEach(function (card) {
                var bits = card.querySelectorAll(".work-card-top, .work-card-title, .work-card-desc, .work-card-tags, .work-card-cta");
                if (!bits.length) return;
                gsap.from(bits, {
                    scrollTrigger: { trigger: card, start: "top 80%", once: true },
                    y: 24,
                    opacity: 0,
                    duration: 0.6,
                    stagger: 0.06,
                    ease: "power3.out",
                    clearProps: "transform,opacity"
                });
            });
        }
    }

    mm.add("(min-width: 769px)", function () { buildStack(false); });
    mm.add("(max-width: 768px)", function () { buildStack(true); });

    // Images load lazily: recalc positions once they arrive
    section.querySelectorAll("img").forEach(function (img) {
        if (!img.complete) img.addEventListener("load", function () { ScrollTrigger.refresh(); }, { once: true });
    });
}

// ═══════════════════════════════════════════════════════════
// HOW I WORK — live workflow (pinned on desktop, timeline on phones)
// ═══════════════════════════════════════════════════════════
function initProcessSection() {
    // HOW I WORK — HORIZONTAL TRACK
    // Desktop: the stage pins and the panels slide sideways with the scroll.
    // Phones/tablets: the vertical timeline (the <ol class="pw-steps"> list).
    var section = document.querySelector("#process");
    if (!section) return;

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var stage = section.querySelector(".pw-h");
    var track = section.querySelector(".pw-h-track");
    var rail = section.querySelector(".pw-h-rail");
    var fill = section.querySelector(".pw-h-fill");
    var pulse = section.querySelector(".pw-h-pulse");
    var counterN = section.querySelector(".pw-counter-n");
    var statusText = section.querySelector(".pw-status-text");
    var steps = Array.prototype.slice.call(section.querySelectorAll(".pw-step"));
    var total = steps.length;

    // pause CSS loops while off screen
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
            section.classList.toggle("is-visible", entries[0].isIntersecting);
        }).observe(section);
    } else {
        section.classList.add("is-visible");
    }

    function scrollToY(y) {
        navScrollTo(y, { duration: reduced ? 0 : 1.2, immediate: reduced });
    }
    function scrollToEl(el) {
        if (el && el.id === "home") { scrollToY(0); return; }
        navScrollTo(el, { duration: 1.4 });
    }

    // ── Build panels + rail nodes from the step list ──
    var panels = [];
    var railNodes = [];
    var played = [];
    if (track && rail) {
        steps.forEach(function (st, k) {
            var body = st.querySelector(".pw-step-body");
            var num = st.querySelector(".pw-step-num");
            var title = st.querySelector(".pw-step-title");

            var panel = document.createElement("article");
            panel.className = "pw-h-panel" + (k === total - 1 ? " is-last" : "");
            panel.innerHTML =
                '<div class="pw-h-num" aria-hidden="true">' + (num ? num.textContent : k + 1) + "</div>" +
                '<div class="pw-h-body">' + (body ? body.innerHTML : "") + "</div>";

            // split the title into letters for the reveal
            var t = panel.querySelector(".pw-step-title");
            if (t) {
                var text = t.textContent;
                t.setAttribute("aria-label", text);
                t.innerHTML = text.split("").map(function (c) {
                    return '<span class="pw-h-char" aria-hidden="true">' + (c === " " ? "&nbsp;" : c) + "</span>";
                }).join("");
            }
            track.appendChild(panel);
            panels.push(panel);
            played.push(false);

            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "pw-h-node";
            btn.setAttribute("data-step", k);
            btn.setAttribute("aria-label", "Go to step " + (k + 1) + ": " + (title ? title.textContent : ""));
            btn.innerHTML = "<i></i><span>" + (title ? title.textContent : "") + "</span>";
            rail.appendChild(btn);
            railNodes.push(btn);
        });

        // links inside panels (copied HTML) scroll smoothly
        track.addEventListener("click", function (e) {
            var a = e.target.closest && e.target.closest('a[href^="#"]');
            if (!a) return;
            var target = document.querySelector(a.getAttribute("href"));
            if (!target) return;
            e.preventDefault();
            scrollToEl(target);
        });
    }

    var current = -1;
    function setActive(i) {
        if (i === current) return;
        current = i;
        panels.forEach(function (p, k) { p.classList.toggle("is-active", k === i); });
        railNodes.forEach(function (n, k) {
            n.classList.toggle("is-active", k === i);
            n.classList.toggle("is-passed", k <= i);
        });
        if (counterN) counterN.textContent = i + 1;
        if (!reduced && panels[i] && !played[i]) {
            played[i] = true;
            gsap.from(panels[i].querySelectorAll(".pw-h-char"), {
                yPercent: 110,
                duration: 0.7,
                stagger: 0.035,
                ease: "power4.out"
            });
        }
    }

    function render(p) {
        p = Math.max(0, Math.min(1, p));
        if (fill) fill.style.transform = "scaleX(" + p.toFixed(4) + ")";
        if (pulse) pulse.style.left = (p * 100).toFixed(3) + "%";
        setActive(Math.round(p * (total - 1)));
        var done = p > 0.985;
        stage.classList.toggle("is-done", done);
        if (statusText) statusText.textContent = done ? "Succeeded" : "Running";
    }

    if (typeof ScrollTrigger === "undefined" || !stage) { render(0); return; }
    var mm = gsap.matchMedia();

    // Desktop: pin + slide the track sideways (needs enough height for the
    // panels; short landscape phones/windows get the vertical timeline)
    mm.add("(min-width: 1024px) and (min-height: 560px)", function () {
        played = played.map(function () { return false; });
        current = -1;
        function maxX() {
            return Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
        }
        var tween = gsap.to(track, {
            x: function () { return -maxX(); },
            ease: "none",
            scrollTrigger: {
                trigger: stage,
                start: "top top",
                end: function () { return "+=" + Math.round(Math.max(window.innerHeight * 3.5, maxX() * 1.15)); },
                pin: true,
                pinSpacing: true,
                scrub: reduced ? true : 0.7,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onUpdate: function (self) { render(self.progress); }
            }
        });
        render(0);

        function onNode(e) {
            var k = parseInt(e.currentTarget.getAttribute("data-step"), 10);
            var st = tween.scrollTrigger;
            if (!st || isNaN(k)) return;
            scrollToY(st.start + (st.end - st.start) * (k / (total - 1)));
        }
        railNodes.forEach(function (n) { n.addEventListener("click", onNode); });

        return function () {
            railNodes.forEach(function (n) { n.removeEventListener("click", onNode); });
            tween.scrollTrigger && tween.scrollTrigger.kill();
            tween.kill();
            gsap.set(track, { clearProps: "transform" });
        };
    });

    // Phone / tablet / short screens (BUGFIX Dec 8): the same pinned
    // right-to-left card track as desktop, one card per screen width.
    // Only prefers-reduced-motion keeps the static vertical timeline.
    if (!reduced) {
        mm.add("(max-width: 1023px), (max-height: 559px)", function () {
            played = played.map(function () { return false; });
            current = -1;
            var nav = document.getElementById("nav");
            function setNavH() {
                var h = nav ? Math.round(nav.getBoundingClientRect().height) : 72;
                section.style.setProperty("--pw-navh", h + "px");
            }
            setNavH();
            section.classList.add("pw-hm");
            function maxX() {
                return Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
            }
            var tween = gsap.to(track, {
                x: function () { return -maxX(); },
                ease: "none",
                force3D: true,
                scrollTrigger: {
                    trigger: stage,
                    start: "top top",
                    // ~one screen of scrolling per card; no snap (it fights touch momentum)
                    end: function () { return "+=" + Math.round(Math.max(window.innerHeight * 3, maxX() * 1.2)); },
                    pin: true,
                    pinSpacing: true,
                    scrub: 0.5,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                    onRefreshInit: setNavH,
                    onUpdate: function (self) { render(self.progress); }
                }
            });
            render(0);

            function onNode(e) {
                var k = parseInt(e.currentTarget.getAttribute("data-step"), 10);
                var st = tween.scrollTrigger;
                if (!st || isNaN(k)) return;
                scrollToY(st.start + (st.end - st.start) * (k / (total - 1)));
            }
            railNodes.forEach(function (n) { n.addEventListener("click", onNode); });

            var orientTimer = null;
            function onOrient() {
                clearTimeout(orientTimer);
                orientTimer = setTimeout(function () { ScrollTrigger.refresh(); }, 350);
            }
            window.addEventListener("orientationchange", onOrient);

            return function () {
                window.removeEventListener("orientationchange", onOrient);
                railNodes.forEach(function (n) { n.removeEventListener("click", onNode); });
                tween.scrollTrigger && tween.scrollTrigger.kill();
                tween.kill();
                gsap.set(track, { clearProps: "transform" });
                section.classList.remove("pw-hm");
            };
        });
        return;
    }

    // Reduced motion only: vertical timeline with a red line that fills as you scroll
    mm.add("(max-width: 1023px), (max-height: 559px)", function () {
        var list = section.querySelector(".pw-steps");
        var line = list.querySelector(".pw-steps-line");
        if (!line) {
            line = document.createElement("span");
            line.className = "pw-steps-line";
            line.setAttribute("aria-hidden", "true");
            list.insertBefore(line, list.firstChild);
        }
        var tw = gsap.to(line, {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: list, start: "top 70%", end: "bottom 70%", scrub: true }
        });
        return function () { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); };
    });
}

// ═══════════════════════════════════════════════════════════
// CONTACT — PREMIUM
// ═══════════════════════════════════════════════════════════

const CONTACT_CONFIG = {
    email: "mueedshaikh3417@gmail.com",
    // Paste a Formspree / Getform endpoint here to receive messages directly,
    // e.g. "https://formspree.io/f/abcdwxyz". Left empty = opens the visitor's email app.
    formEndpoint: "https://formspree.io/f/mqpbplej",
    timeZone: "Asia/Kolkata"
};

function initContactSection() {
    var section = document.querySelector("#contact.ct");
    if (!section) return;

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var finePointer = !window.matchMedia("(pointer: coarse)").matches;
    var inView = false;

    // Only run the live bits (clock, marquee, glow) while Contact is on screen
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
            inView = entries[0].isIntersecting;
            if (inView) startClock(); else stopClock();
        }, { rootMargin: "200px 0px" }).observe(section);
    } else {
        inView = true;
    }

    // ── 1. Live Pune clock ──
    var clockEl = section.querySelector("#ct-clock");
    var clockTimer = null;
    var clockFmt = null;
    try {
        clockFmt = new Intl.DateTimeFormat("en-GB", { timeZone: CONTACT_CONFIG.timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    } catch (e) { clockFmt = null; }
    function tickClock() { if (clockEl && clockFmt) clockEl.textContent = clockFmt.format(new Date()); }
    function startClock() { if (!clockTimer) { tickClock(); clockTimer = setInterval(tickClock, 1000); } }
    function stopClock() { if (clockTimer) { clearInterval(clockTimer); clockTimer = null; } }
    tickClock();

    // ── 2. Velocity marquee: drifts on its own, speeds up and flips with your scroll ──
    var track = section.querySelector(".ct-mq-track");
    if (track && !reduced) {
        var group = track.querySelector(".ct-mq-group");
        var groupW = group ? group.offsetWidth : 0;
        var x = 0;
        var dir = -1;
        var boost = 0;
        window.addEventListener("resize", function () { groupW = group ? group.offsetWidth : 0; }, { passive: true });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { groupW = group ? group.offsetWidth : 0; });

        if (typeof ScrollTrigger !== "undefined") {
            ScrollTrigger.create({
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                onUpdate: function (self) {
                    var v = self.getVelocity();
                    dir = self.direction === 1 ? -1 : 1;
                    boost = Math.min(Math.abs(v) / 120, 14);
                }
            });
        }

        gsap.ticker.add(function (time, deltaTime) {
            if (!inView || !groupW) return;
            var dt = Math.min(deltaTime, 50) / 16.67;
            boost *= 0.92;
            x += dir * (1.1 + boost) * dt;
            if (x <= -groupW) x += groupW;
            if (x > 0) x -= groupW;
            track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
        });
    }

    // ── 3. Cursor glow inside the section ──
    var glow = section.querySelector(".ct-glow");
    if (glow && finePointer && !reduced) {
        var gx = gsap.quickTo(glow, "x", { duration: 0.8, ease: "power3.out" });
        var gy = gsap.quickTo(glow, "y", { duration: 0.8, ease: "power3.out" });
        var sectionRect = null;
        section.addEventListener("mouseenter", function () { sectionRect = section.getBoundingClientRect(); section.classList.add("is-glowing"); });
        section.addEventListener("mouseleave", function () { section.classList.remove("is-glowing"); });
        window.addEventListener("scroll", function () { sectionRect = null; }, { passive: true });
        section.addEventListener("mousemove", function (e) {
            if (!sectionRect) sectionRect = section.getBoundingClientRect();
            gx(e.clientX - sectionRect.left);
            gy(e.clientY - sectionRect.top);
        }, { passive: true });
    }

    // ── 4. Copy-email orb (magnetic) ──
    var orb = section.querySelector("#ct-orb");
    if (orb) {
        var copiedTimer = null;
        orb.addEventListener("click", function () {
            var email = orb.getAttribute("data-email") || CONTACT_CONFIG.email;
            copyText(email).then(function () {
                orb.classList.add("is-copied");
                clearTimeout(copiedTimer);
                copiedTimer = setTimeout(function () { orb.classList.remove("is-copied"); }, 1800);
            });
        });

        if (finePointer && !reduced) {
            var ox = gsap.quickTo(orb, "x", { duration: 0.5, ease: "power3.out" });
            var oy = gsap.quickTo(orb, "y", { duration: 0.5, ease: "power3.out" });
            var orbWrap = orb.parentElement;
            orbWrap.addEventListener("mousemove", function (e) {
                var r = orb.getBoundingClientRect();
                var dx = e.clientX - (r.left + r.width / 2);
                var dy = e.clientY - (r.top + r.height / 2);
                if (Math.abs(dx) < r.width && Math.abs(dy) < r.height) {
                    ox(dx * 0.35); oy(dy * 0.35);
                } else {
                    ox(0); oy(0);
                }
            }, { passive: true });
            orbWrap.addEventListener("mouseleave", function () { ox(0); oy(0); });
        }
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
        }
        return Promise.resolve(fallbackCopy(text));
    }
    function fallbackCopy(text) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
    }

    // ── 5. Sentence form ──
    var form = section.querySelector("#ct-form");
    var note = section.querySelector("#ct-form-note");
    var sendBtn = section.querySelector("#ct-send");
    if (form) {
        var inputs = form.querySelectorAll(".ct-input");
        // inputs grow with what you type
        function fit(input) {
            var len = Math.max((input.value || "").length, (input.placeholder || "").length, 4);
            input.style.width = (len * 0.62 + 0.6) + "em";
            input.classList.toggle("is-filled", !!input.value.trim());
        }
        inputs.forEach(function (input) {
            fit(input);
            input.addEventListener("input", function () { fit(input); input.classList.remove("is-invalid"); });
        });

        function setNote(msg, type) {
            if (!note) return;
            note.textContent = msg;
            note.className = "ct-form-note" + (type ? " is-" + type : "");
        }

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var bad = [];
            inputs.forEach(function (input) {
                var v = input.value.trim();
                var ok = v.length > 0 && (input.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
                input.classList.remove("is-invalid");
                if (!ok) bad.push(input);
            });
            if (bad.length) {
                void form.offsetWidth; // restart shake animation
                bad.forEach(function (i) { i.classList.add("is-invalid"); });
                bad[0].focus();
                setNote("Fill in the blanks first ✦", "err");
                return;
            }

            var data = {
                name: form.elements.name.value.trim(),
                project: form.elements.project.value.trim(),
                email: form.elements.email.value.trim()
            };
            data._replyto = data.email;
            data._subject = "Portfolio enquiry from " + data.name;

            if (CONTACT_CONFIG.formEndpoint) {
                sendBtn.disabled = true;
                setNote("Sending…");
                fetch(CONTACT_CONFIG.formEndpoint, {
                    method: "POST",
                    headers: { "Accept": "application/json", "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                }).then(function (res) {
                    if (!res.ok) throw new Error("bad");
                    form.reset();
                    inputs.forEach(fit);
                    setNote("Got it, " + data.name + ". I'll reply within 24h.", "ok");
                }).catch(function () {
                    setNote("Couldn't send. Email me directly instead.", "err");
                }).then(function () { sendBtn.disabled = false; });
            } else {
                var subject = "Project enquiry from " + data.name;
                var body = "Hi Mohid,\n\nMy name is " + data.name + " and I'd love help with " + data.project + ".\n\nReach me at " + data.email + ".";
                window.location.href = "mailto:" + CONTACT_CONFIG.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
                setNote("Opening your email app…", "ok");
            }
        });
    }

    // ── 5b. Page preview that follows the cursor over social rows ──
    var preview = section.querySelector(".ct-preview");
    if (preview && finePointer && !reduced) {
        var pImgs = preview.querySelectorAll("img");
        var px = gsap.quickTo(preview, "x", { duration: 0.6, ease: "power3.out" });
        var py = gsap.quickTo(preview, "y", { duration: 0.6, ease: "power3.out" });
        var pr = gsap.quickTo(preview, "rotation", { duration: 0.6, ease: "power3.out" });
        var lastX = 0;
        var socialsEl = section.querySelector(".ct-socials");
        var hideTimer = null;
        socialsEl.addEventListener("mousemove", function (e) {
            px(e.clientX); py(e.clientY);
            pr(Math.max(-12, Math.min(12, (e.clientX - lastX) * 0.6)));
            lastX = e.clientX;
        }, { passive: true });
        section.querySelectorAll(".ct-social[data-preview]").forEach(function (row) {
            row.addEventListener("mouseenter", function (e) {
                clearTimeout(hideTimer);
                if (!preview.classList.contains("is-on")) {
                    gsap.set(preview, { x: e.clientX, y: e.clientY });
                    lastX = e.clientX;
                }
                var src = row.getAttribute("data-preview");
                pImgs.forEach(function (img) { img.classList.toggle("is-active", img.getAttribute("data-for") === src); });
                preview.style.visibility = "visible";
                preview.classList.add("is-on");
            });
        });
        socialsEl.addEventListener("mouseleave", function () {
            preview.classList.remove("is-on");
            pr(0);
            hideTimer = setTimeout(function () { preview.style.visibility = "hidden"; }, 550);
        });
        window.addEventListener("scroll", function () {
            if (preview.classList.contains("is-on") && !socialsEl.matches(":hover")) {
                preview.classList.remove("is-on");
            }
        }, { passive: true });
    }

    // ── 6. Cursor states ──
    var cursorEl = document.querySelector("#custom-cursor");
    if (cursorEl && finePointer) {
        section.querySelectorAll(".ct-orb, .ct-send, .ct-btt, .ct-email").forEach(function (el) {
            el.addEventListener("mouseenter", function () { cursorEl.classList.add("hover-button"); });
            el.addEventListener("mouseleave", function () { cursorEl.classList.remove("hover-button"); });
        });
        section.querySelectorAll(".ct-social").forEach(function (el) {
            el.addEventListener("mouseenter", function () { cursorEl.classList.add("hover-link"); });
            el.addEventListener("mouseleave", function () { cursorEl.classList.remove("hover-link"); });
        });
    }

    // ── 7. Footer name: split into letters ──
    var bigName = section.querySelector(".ct-bigname");
    var chars = [];
    if (bigName && !bigName.querySelector(".ct-char")) {
        var text = bigName.textContent;
        bigName.textContent = "";
        text.split("").forEach(function (ch) {
            var span = document.createElement("span");
            span.className = "ct-char";
            span.setAttribute("aria-hidden", "true");
            span.textContent = ch === " " ? "\u00A0" : ch;
            bigName.appendChild(span);
            chars.push(span);
        });
    }

    // UPDATE: fit the footer name to the screen width so no letter gets cut off
    function fitBigName() {
        if (!bigName) return;
        var parent = bigName.parentElement;
        var cs = getComputedStyle(bigName);
        var avail = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        bigName.style.fontSize = "100px";
        var cs2 = bigName.querySelectorAll(".ct-char");
        var w = 0;
        if (cs2.length) {
            w = cs2[cs2.length - 1].getBoundingClientRect().right - cs2[0].getBoundingClientRect().left;
        }
        if (!w) w = bigName.scrollWidth;
        var size = Math.min(250, Math.max(36, 100 * (avail * 0.98) / w));
        bigName.style.fontSize = size + "px";
    }
    fitBigName();
    if (document.fonts && document.fonts.load) document.fonts.load('100px "Infusive"').then(function () {
        fitBigName();
        if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
    }).catch(function () {});
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
        fitBigName();
        if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
    });
    var fitTimer;
    window.addEventListener("resize", function () {
        clearTimeout(fitTimer);
        fitTimer = setTimeout(fitBigName, 150);
    });

    if (reduced || typeof ScrollTrigger === "undefined") return;

    // ── 8. Entrance animations ──
    // Dec 9: slide up only; the opacity is handled by the word-by-word ghost reveal below
    // (the form card is pinned on phones, so it skips the slide-up there to keep the pin clean)
    var ctMainEl = section.querySelector(".ct-main");
    var ctStacked = ctMainEl && ctMainEl.offsetHeight > window.innerHeight * 0.95;
    var revealEls = Array.prototype.filter.call(section.querySelectorAll(".ct-reveal"), function (el) {
        return !(ctStacked && el.classList.contains("ct-right"));
    });
    gsap.from(revealEls, {
        scrollTrigger: { trigger: section, start: "top 75%", once: true },
        y: 50,
        duration: 1,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform"
    });

    // ── 8b. Ghost reveal (Dec 9): the copy is already there at low exposure and
    //        lights up word by word, left to right, as you scroll. Scrubbed + reversible.
    function ghostSplit(root, items) {
        Array.prototype.slice.call(root.childNodes).forEach(function (n) {
            if (n.nodeType === 3) {
                var parts = n.textContent.split(/(\s+)/);
                var frag = document.createDocumentFragment();
                parts.forEach(function (part) {
                    if (!part) return;
                    if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
                    var w = document.createElement("span");
                    w.className = "ct-w";
                    w.textContent = part;
                    frag.appendChild(w);
                    items.push(w);
                });
                root.replaceChild(frag, n);
            } else if (n.nodeType === 1) {
                if (n.tagName === "INPUT" || n.tagName === "TEXTAREA") items.push(n);
                else ghostSplit(n, items);
            }
        });
        return items;
    }
    // Collect both columns, then play them in one scrubbed timeline.
    var leftItems = [], rightItems = [];
    var leadEl = section.querySelector(".ct-lead");
    if (leadEl) ghostSplit(leadEl, leftItems);
    [".ct-orb", ".ct-email-kicker", ".ct-email-text"].forEach(function (sel) {
        var el = section.querySelector(sel); if (el) leftItems.push(el);
    });
    var rightCol = section.querySelector(".ct-right");
    if (rightCol) {
        var kick = rightCol.querySelector(".ct-form-kicker");
        if (kick) rightItems.push(kick);
        var sentence = rightCol.querySelector(".ct-sentence");
        if (sentence) ghostSplit(sentence, rightItems);
        var sendBtn = rightCol.querySelector(".ct-send");
        if (sendBtn) rightItems.push(sendBtn);
    }
    var ctMain = section.querySelector(".ct-main");
    if (ctMain && (leftItems.length || rightItems.length)) {
        gsap.set(leftItems.concat(rightItems), { opacity: 0.14 });
        // Pin (scroll pauses) until every word is lit, then scrolling carries on.
        var vh = window.innerHeight;
        function buildGhost(trigger, groups, canPinIt, pinLen) {
            var tl = gsap.timeline({
                defaults: { ease: "none" },
                scrollTrigger: {
                    trigger: trigger,
                    start: canPinIt ? "center center" : "top 85%",
                    end: canPinIt ? "+=" + pinLen : "bottom 60%",
                    pin: canPinIt,
                    pinSpacing: true,
                    anticipatePin: 1,
                    scrub: 0.6,
                    invalidateOnRefresh: true
                }
            });
            groups.forEach(function (items) {
                if (items.length) tl.to(items, { opacity: 1, duration: 1, stagger: 1 / items.length * 2.4 }, 0);
            });
            if (canPinIt) tl.to({}, { duration: 0.4 }); // short hold, everything lit, then release
            return tl;
        }
        if (ctMain.offsetHeight <= vh * 0.95) {
            // Desktop / wide: both columns fit together, pin the whole block once.
            buildGhost(ctMain, [leftItems, rightItems], true, "110%");
        } else {
            // Dec 9 mobile fix: columns are stacked, so the block is taller than the screen.
            // Before, one long scrub meant the intro only lit up after it had scrolled away.
            // Now each column pins on its own while its words light up: intro first, then the form.
            var leftColEl = section.querySelector(".ct-left");
            if (leftColEl && leftItems.length) buildGhost(leftColEl, [leftItems], leftColEl.offsetHeight <= vh * 0.85, "70%");
            if (rightCol && rightItems.length) buildGhost(rightCol, [rightItems], rightCol.offsetHeight <= vh * 0.85, "90%");
        }
    }

    gsap.from(section.querySelectorAll(".ct-social"), {
        scrollTrigger: { trigger: section.querySelector(".ct-socials"), start: "top 85%", once: true },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity"
    });

    // Footer curtain: letters rise from below as you reach the end
    if (chars.length) {
        gsap.fromTo(chars, { yPercent: 110 }, {
            yPercent: 0,
            ease: "power3.out",
            stagger: 0.04,
            scrollTrigger: {
                trigger: section.querySelector(".ct-footer"),
                start: "top 95%",
                end: "bottom bottom",
                scrub: 0.8
            }
        });
    }
}

function initFullscreenMenu() {
    var menuOpenBtn = document.getElementById("menu-open-btn");
    var menuCloseBtn = document.getElementById("menu-close-btn");
    var menuOverlay = document.getElementById("menu-overlay");
    var menuLinks = document.querySelectorAll(".menu-link");
    var transitionScreen = document.getElementById("transition-screen");
    var transitionTitle  = document.getElementById("transition-title");

    if (!menuOverlay || !menuOpenBtn || !menuCloseBtn) return;

    var isMenuOpen = false;

    // ── Stamp data-text onto each .menu-link-text so CSS ::before/::after can read it ──
    document.querySelectorAll(".menu-link-text").forEach(function (el) {
        el.setAttribute("data-text", el.textContent.trim());
    });

    // ── Cycling background palette (4 light colours, in order) ──────────────
    var BG_PALETTE = [
        "#E8192C",  // red — deep crimson matching the reference
        "#FFD400",  // yellow
        "#8FBC94",  // sage green
        "#87CEEB"   // sky blue
    ];
    var bgIndex = 0;   // starts at 0; each open advances by 1
    // BUGFIX Dec 8: the palette only drives the menu overlay (--menu-bg).
    // The site-wide --accent stays brand red (#E8192C) and is never touched here.


    function pickBackground() {
        var colour = BG_PALETTE[bgIndex % BG_PALETTE.length];
        bgIndex++;

        return colour;
    }

    // ── open / close ─────────────────────────────────────────────
    function openMenu() {
        if (isMenuOpen || isTransitioning) return;
        isMenuOpen = true;
        menuOverlay.setAttribute("aria-hidden", "false");

        // Apply cycling background BEFORE the overlay becomes visible
        var colour = pickBackground();
        menuOverlay.style.setProperty("--menu-bg", colour);

        if (lenis) lenis.stop();

        gsap.killTweensOf([menuOverlay, "#menu-close-btn", ".menu-link-text", ".menu-footer"]);

        var tl = gsap.timeline();

        tl.set(menuOverlay, { visibility: "visible", pointerEvents: "auto", yPercent: 0, xPercent: 0 });

        tl.fromTo(menuOverlay,
            { clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)" },
            { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 0.75, ease: "power4.inOut" }
        );

        tl.fromTo(menuCloseBtn,
            { opacity: 0, scale: 0.7, rotate: -90 },
            { opacity: 1, scale: 1,   rotate: 0, duration: 0.45, ease: "back.out(1.7)" },
            "-=0.3"
        );

        tl.fromTo(".menu-link-text",
            { yPercent: 120, opacity: 0 },
            { yPercent: 0,   opacity: 1, duration: 0.65, stagger: 0.08, ease: "power3.out" },
            "-=0.35"
        );

        tl.fromTo(".menu-footer",
            { opacity: 0, y: 25 },
            { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
            "-=0.3"
        );
    }

    function closeMenu(onCompleteCb) {
        if (!isMenuOpen || isTransitioning) return;
        isMenuOpen = false;
        menuOverlay.setAttribute("aria-hidden", "true");

        var tl = gsap.timeline({
            onComplete: function () {
                gsap.set(menuOverlay, { visibility: "hidden", pointerEvents: "none" });
                if (lenis) lenis.start();
                if (typeof onCompleteCb === "function") onCompleteCb();
            }
        });

        tl.to(".menu-link-text", {
            yPercent: -100,
            opacity: 0,
            duration: 0.35,
            stagger: 0.03,
            ease: "power3.in"
        });

        tl.to(menuCloseBtn, {
            opacity: 0,
            scale: 0.7,
            duration: 0.25,
            ease: "power2.in"
        }, "<");

        tl.to(".menu-footer", {
            opacity: 0,
            duration: 0.25,
            ease: "power2.in"
        }, "<");

        tl.to(menuOverlay, {
            clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
            duration: 0.6,
            ease: "power4.inOut"
        }, "-=0.15");
    }

    // ── instant jump helper — MUST be called with lenis already started ──
    function _jumpToSection(targetId, offsetMultiplier) {
        if (targetId === "#home") {
            window.scrollTo({ top: 0 });
            if (lenis) lenis.scrollTo(0, { immediate: true });
            return;
        }

        var targetEl = document.querySelector(targetId);
        if (targetEl) {
            var yPos = targetEl.getBoundingClientRect().top + window.pageYOffset;
            window.scrollTo({ top: yPos });
            if (lenis) lenis.scrollTo(targetEl, { immediate: true });
        }
    }

    // ── vertical two-stage transition on link click ──────────────
    var isTransitioning = false;

    menuLinks.forEach(function (link) {
        link.addEventListener("click", function (e) {
            e.preventDefault();
            if (isTransitioning) return;
            isTransitioning = true;

            gsap.killTweensOf([menuOverlay, transitionScreen, transitionTitle, ".menu-link", menuCloseBtn, ".menu-footer"]);

            var targetId         = this.getAttribute("href");
            var offsetMultiplier = parseFloat(this.getAttribute("data-scroll-offset")) || 0;

            // Label: read from data-text attribute (set at init) or fall back to href
            var label = this.querySelector(".menu-link-text")
                ? (this.querySelector(".menu-link-text").getAttribute("data-text") || this.querySelector(".menu-link-text").textContent.trim()).toUpperCase()
                : targetId.replace("#", "").toUpperCase();

            if (lenis) lenis.stop();

            // Set interstitial title text directly (TextPlugin not loaded)
            transitionTitle.textContent = label;

            var safetyTimer = null;
            var holdTimer = null;

            // ── Safety reset function used by guard ──────────────
            function safeReset() {
                if (safetyTimer) clearTimeout(safetyTimer);
                if (holdTimer) clearTimeout(holdTimer);
                gsap.killTweensOf([menuOverlay, transitionScreen, transitionTitle, ".menu-link", menuCloseBtn, ".menu-footer"]);
                gsap.set(menuOverlay, { clearProps: "transform,yPercent,y,xPercent,x", opacity: 1 });
                menuOverlay.style.clipPath       = "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)";
                menuOverlay.style.visibility     = "hidden";
                menuOverlay.style.pointerEvents  = "none";
                gsap.set(transitionScreen, { clearProps: "transform,yPercent,y,xPercent,x,opacity,visibility" });
                transitionScreen.style.visibility = "hidden";
                transitionScreen.style.opacity    = "0";
                gsap.set(transitionTitle,   { xPercent: 0 });
                gsap.set(".menu-link",      { opacity: 1 });
                gsap.set(".menu-link-text", { yPercent: 120, opacity: 0 });
                gsap.set(menuCloseBtn,      { opacity: 0, scale: 0.7, rotate: -90 });
                gsap.set(".menu-footer",    { opacity: 0, y: 25 });
                isMenuOpen = false;
                isTransitioning = false;
                if (lenis) lenis.start();
            }

            // Safety guard: if any animation or jump fails, reset safely within 4.5s
            safetyTimer = setTimeout(safeReset, 4500);

            // ── Step 0: show interstitial behind menu, keep menu fully opaque ────
            menuOverlay.style.pointerEvents = "none";
            gsap.set(menuOverlay, { yPercent: 0, xPercent: 0, opacity: 1 });
            gsap.set(transitionScreen, { yPercent: 0, xPercent: 0, opacity: 1, visibility: "visible" });

            // ── Step 1: fade menu content (links + close + footer) (0.2s) ────────
            gsap.to([".menu-link", menuCloseBtn, ".menu-footer"], {
                opacity: 0,
                duration: 0.2,
                ease: "power2.in",

                // ── Step 2: menu slides diagonally UP-RIGHT (0.8s), revealing interstitial ──
                onComplete: function () {
                    // Remove clip-path so the full rectangle is visible for the slide transform
                    menuOverlay.style.clipPath = "none";

                    // Interstitial title slow leftward drift across menu exit + hold (~2.3s total)
                    gsap.set(transitionTitle, { xPercent: 25 });
                    gsap.to(transitionTitle, { xPercent: -10, duration: 2.3, ease: "none" });

                    // Menu exits diagonally up-left
                    gsap.to(menuOverlay, {
                        yPercent: -100,
                        xPercent: -100,
                        duration: 0.8,
                        ease: "power4.inOut",

                        // ── Step 3: interstitial fully visible → reset menu → jump ──
                        onComplete: function () {
                            isMenuOpen = false;
                            menuOverlay.setAttribute("aria-hidden", "true");

                            // Restore overlay to closed state for next open
                            gsap.set(menuOverlay, { clearProps: "transform,yPercent,y,xPercent,x", opacity: 1 });
                            menuOverlay.style.clipPath       = "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)";
                            menuOverlay.style.visibility     = "hidden";
                            menuOverlay.style.pointerEvents  = "none";

                            // Restore menu internals for next open
                            gsap.set(".menu-link",      { opacity: 1 });
                            gsap.set(".menu-link-text", { yPercent: 120, opacity: 0 });
                            gsap.set(menuCloseBtn,      { opacity: 0, scale: 0.7, rotate: -90 });
                            gsap.set(".menu-footer",    { opacity: 0, y: 25 });

                            // Jump: start lenis before scrollTo, re-stop after
                            if (lenis) lenis.start();
                            _jumpToSection(targetId, offsetMultiplier);
                            if (lenis) lenis.stop();

                            // ── Hold 1.5s, then Step 4: slide interstitial diagonally UP-LEFT (0.8s) ──
                            holdTimer = setTimeout(function () {
                                gsap.to(transitionScreen, {
                                    yPercent: -100,
                                    xPercent: -100,
                                    duration: 0.8,
                                    ease: "power4.inOut",

                                    // ── Step 4 complete: reset for next use ────────
                                    onComplete: function () {
                                        if (safetyTimer) clearTimeout(safetyTimer);
                                        gsap.set(transitionScreen, {
                                            yPercent:   0,
                                            xPercent:   0,
                                            opacity:    0,
                                            visibility: "hidden"
                                        });
                                        gsap.set(transitionTitle, { xPercent: 0 });
                                        if (lenis) lenis.start();
                                        isTransitioning = false;
                                    }
                                });
                            }, 1500);
                        }
                    });
                }
            });
        });
    });

    // ── open / close button handlers ─────────────────────────────
    menuOpenBtn.addEventListener("click", openMenu);

    menuCloseBtn.addEventListener("click", function () {
        closeMenu();
    });

    window.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && isMenuOpen) closeMenu();
    });

    // ── nav colour toggle over dark contact section ───────────────
    if (typeof ScrollTrigger !== "undefined") {
        var navEl = document.querySelector("#nav");
        // Only switch the nav to white when the contact section is actually dark
        // (it is cream now, so a white MENU/logo would disappear).
        var contactEl = document.querySelector("#contact");
        var contactIsDark = false;
        if (contactEl) {
            var bg = getComputedStyle(contactEl).backgroundColor.match(/\d+(\.\d+)?/g);
            if (bg && bg.length >= 3) {
                var lum = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2];
                contactIsDark = lum < 110 && (bg.length < 4 || +bg[3] > 0.5);
            }
        }
        if (navEl && contactEl && contactIsDark) {
            ScrollTrigger.create({
                trigger: "#contact",
                start: "top 60px",
                end: "bottom top",
                onEnter:     function () { navEl.classList.add("nav-light");    },
                onLeaveBack: function () { navEl.classList.remove("nav-light"); }
            });
        }
    }
}

// ── INITIALIZATION ────────────────────────

(function init() {
    if (window.__msPortfolioInit) return; // guard against double init
    window.__msPortfolioInit = true;
    if (!isWorkModeActive()) document.documentElement.classList.add("intro-running");
    if (typeof ScrollTrigger !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);
        // mobile URL-bar show/hide shouldn't trigger a full refresh (layout uses svh)
        ScrollTrigger.config({ ignoreMobileResize: true });
    }
    revealTospan();
    initLenis();
    loadingAnimation();

    var heroHalo = initHeroGridHalo();
    var cursorRefs = initCustomCursor(heroHalo);
    if (cursorRefs) {
        initCursorStates(cursorRefs.cursorContainer);
        // Store cursor destroy function for cleanup
        window.cursorDestroy = cursorRefs.destroy;
    }

    initTextSplitting();
    initHeroRollingLetters();
    initMagnetics();
    initParticles();
    initParallaxBlobs();
    initSmoothScroll();
    initApproachVision();
    initServicesSection();
    initAboutSection();
    initEducationSection();
    initWorkSection();
    initProcessSection();
    initContactSection();
    initFullscreenMenu();
    if (isWorkModeActive() && typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.refresh();
    }
})();

// ── BFCACHE / ORIENTATION ─────────────────
// Restored from the back-forward cache: never leave the page mid-intro.
window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    if (!introState.done) forceIntroFinalState();
    if (lenis) { lenis.start(); lenis.resize(); }
    if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
});

// Re-measure pinned sections after rotation / real width changes
(function () {
    var lastW = window.innerWidth;
    var t;
    function refreshLayout() {
        clearTimeout(t);
        t = setTimeout(function () {
            if (lenis) lenis.resize();
            if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
        }, 250);
    }
    window.addEventListener("orientationchange", refreshLayout);
    window.addEventListener("resize", function () {
        if (window.innerWidth === lastW) return; // height-only = mobile URL bar
        lastW = window.innerWidth;
        refreshLayout();
    }, { passive: true });
})();

// ── CLEANUP ON PAGE UNLOAD ────────────────
// Stop RAF loop and remove event listeners when navigating away

window.addEventListener("beforeunload", function () {
    if (window.cursorDestroy) {
        window.cursorDestroy();
    }
    if (window.heroHaloDestroy) {
        window.heroHaloDestroy();
    }
});
