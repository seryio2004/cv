(() => {
  const ENDPOINT = "/api/v";
  const OPT_OUT_KEY = "analytics:off";
  const SEND_HOSTS = [
    "srm.continuousdisintegration.com",
    "localhost",
    "127.0.0.1",
  ];
  const READ_MARKS = [25, 50, 75, 100];
  const MAX_ENGAGED_SECONDS = 30 * 60;
  const EXTERNAL_HOST = /^[a-z0-9.-]+\.[a-z][a-z0-9-]*$/;
  const UTM_VALUE = /^[a-z0-9][a-z0-9._-]{0,63}$/;
  const SOCIAL_HOSTS = new Set(["linkedin.com", "github.com"]);

  let enabled = false;
  let path = "";
  let readMarks = new Set();
  let visibleSince = 0;
  let visibleMs = 0;
  let scrollQueued = false;

  function optedOut() {
    try {
      const choice = new URLSearchParams(location.search).get("analytics");
      if (choice === "off") localStorage.setItem(OPT_OUT_KEY, "1");
      if (choice === "on") localStorage.removeItem(OPT_OUT_KEY);
      return localStorage.getItem(OPT_OUT_KEY) === "1";
    } catch {
      return false;
    }
  }

  function send(hit) {
    if (!enabled) return;
    try {
      void fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(hit),
        keepalive: true,
        credentials: "omit",
      }).catch(() => {});
    } catch {
      // Analytics must never break the page.
    }
  }

  function track(event, detail, value) {
    send({ path, event, detail: detail?.slice(0, 160), value });
  }

  function flushEngaged() {
    if (visibleSince) visibleMs += performance.now() - visibleSince;
    visibleSince =
      document.visibilityState === "visible" ? performance.now() : 0;
    const seconds = Math.round(visibleMs / 1000);
    visibleMs = 0;
    if (seconds >= 1) {
      track("engaged", undefined, Math.min(seconds, MAX_ENGAGED_SECONDS));
    }
  }

  function onScroll() {
    if (scrollQueued || readMarks.size === READ_MARKS.length) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      const target = document.querySelector("main") || document.body;
      if (!target) return;
      const box = target.getBoundingClientRect();
      if (box.height <= 0) return;
      const seen =
        Math.min(Math.max((innerHeight - box.top) / box.height, 0), 1) * 100;
      for (const mark of READ_MARKS) {
        if (seen >= mark && !readMarks.has(mark)) {
          readMarks.add(mark);
          track("read", undefined, mark);
        }
      }
    });
  }

  function linkTarget(link) {
    if (link.protocol === "mailto:") return "mailto";
    if (link.protocol === "tel:") return "tel";
    if (link.origin !== location.origin) {
      const host = link.hostname.replace(/^www\./, "");
      return host + (link.pathname === "/" ? "" : link.pathname);
    }
    return link.pathname;
  }

  function onClick(event) {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest("a[href], button");
    if (!control) return;

    const marked = control.closest("[data-analytics]");
    const link = control instanceof HTMLAnchorElement ? control : null;
    if (marked && marked.dataset.analytics) {
      const own =
        control !== marked
          ? control.dataset.analyticsDetail ||
            (link ? linkTarget(link) : undefined)
          : undefined;
      const detail = [marked.dataset.analyticsDetail, own]
        .filter(Boolean)
        .join(":");
      track(marked.dataset.analytics, detail || undefined);
      return;
    }

    if (!link) return;
    if (link.protocol === "mailto:" || link.protocol === "tel:") {
      track("outbound", linkTarget(link));
      return;
    }
    if (/^https?:$/.test(link.protocol) && link.origin !== location.origin) {
      const host = link.hostname.replace(/^www\./, "");
      if (SOCIAL_HOSTS.has(host)) {
        track("social", host);
      } else {
        track("outbound", linkTarget(link));
      }
    }
  }

  function hostOf(url) {
    try {
      const host = new URL(url).hostname;
      return host.length <= 160 && EXTERNAL_HOST.test(host) ? host : "";
    } catch {
      return "";
    }
  }

  function pageview(url, referrer) {
    path = url.pathname;
    readMarks = new Set();
    const language = (navigator.language || "").toLowerCase().split("-")[0];
    const hit = {
      path,
      device: matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop",
      language: /^[a-z]{2,3}$/.test(language) ? language : "und",
    };
    const host = hostOf(referrer);
    if (host) hit.referrer = host;
    for (const field of ["utm_source", "utm_medium", "utm_campaign"]) {
      const value = url.searchParams.get(field)?.toLowerCase();
      if (value && UTM_VALUE.test(value)) hit[field] = value;
    }
    send(hit);
    for (const delay of [0, 500, 1500]) setTimeout(onScroll, delay);
  }

  function start() {
    enabled = true;
    visibleSince =
      document.visibilityState === "visible" ? performance.now() : 0;
    pageview(new URL(location.href), document.referrer);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("click", onClick, { capture: true });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushEngaged();
      else visibleSince = performance.now();
    });
    addEventListener("pagehide", flushEngaged);
    addEventListener("pageshow", (event) => {
      if (event.persisted) pageview(new URL(location.href), location.origin);
    });
  }

  try {
    const excluded =
      navigator.webdriver ||
      navigator.globalPrivacyControl ||
      navigator.doNotTrack === "1";
    if (
      !optedOut() &&
      !excluded &&
      !location.pathname.startsWith("/agenda") &&
      SEND_HOSTS.includes(location.hostname)
    ) {
      if (document.prerendering) {
        document.addEventListener("prerenderingchange", start, { once: true });
      } else {
        start();
      }
    }
  } catch {
    // Analytics must never break the page.
  }
})();
