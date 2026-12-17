// GoatCounter's documented /count API. No automatic pageviews or third-party JS.
(() => {
  const site = ""; // Empty disables collection. Set only to the verified public site code.
  if (location.origin !== "https://posechain.github.io" || window.top !== window.self) return;
  const page = location.pathname.replace(/index\.html$/, "");
  const pages = new Set([
    "/",
    "/contact/",
    "/resume/",
    "/selected-work/",
    "/engineering-systems/",
    "/resume/perception/",
    "/resume/space/",
    "/work/aruco-fiducial-detection/",
    "/work/camera-observation/",
    "/work/coarse-pointing-estimate/",
    "/work/distributed-robotics/",
    "/work/dual-mirror-optical-tracking/",
    "/work/fast-steering-mirror/",
    "/work/fine-optical-stabilization/",
    "/work/image-plane-tracking-error/",
    "/work/main-steering-mirror/",
    "/work/space-systems-payload-integration/",
    "/work/target-pointing-estimate/"
  ]);
  if (!pages.has(page) || document.querySelector('link[rel="canonical"]')?.href !== location.origin + page) return;

  const params = new URLSearchParams(location.search);
  const disabled = () => {
    try {
      if (params.get("analytics") === "off") localStorage.setItem("skipgc", "1");
      return localStorage.getItem("skipgc") !== null;
    } catch { return true; }
  };
  if (disabled() || !/^[a-z0-9][a-z0-9-]*$/.test(site) || window.posechainCounted) return;
  window.posechainCounted = true;

  function count(path, event = false) {
    if (disabled()) return;
    const data = new URLSearchParams({p: path});
    if (event) {
      data.set("e", "1");
    } else {
      const code = params.get("utm_campaign");
      const source = params.get("utm_source");
      if (params.getAll("utm_campaign").length === 1 && /^[a-z0-9]{8}$/.test(code) &&
          params.getAll("utm_source").length === 1 &&
          ["resume", "linkedin", "email", "portfolio"].includes(source)) {
        data.set("q", new URLSearchParams({utm_campaign: code, utm_source: source}).toString());
      }
      // Only share known public domains. Drop arbitrary subdomains and internal referrals.
      try {
        const from = new URL(document.referrer);
        const domain = from.hostname.replace(/^www\./, "");
        if (from.protocol === "https:" &&
            ["google.com", "bing.com", "duckduckgo.com", "github.com", "linkedin.com", "indeed.com"].includes(domain))
          data.set("r", "https://" + domain + "/");
      } catch { /* Direct visit */ }
    }
    fetch("https://" + site + ".goatcounter.com/count?" + data, {
      mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer",
      cache: "no-store", keepalive: true
    }).catch(() => {});
  }
  count(page);
  document.addEventListener("click", e => {
    const link = e.target.closest?.("a[href]");
    if (!link || !e.isTrusted) return;
    if (link.origin === location.origin) {
      const match = /^\/assets\/resumes\/Jason_Force_(Space|Perception)\.pdf$/.exec(link.pathname);
      if (match) count("resume-click-" + match[1].toLowerCase(), true);
    } else if (link.protocol === "mailto:") count("contact-email", true);
    else if (page === "/contact/") {
      const channel = new Map([["github.com", "github"], ["www.linkedin.com", "linkedin"],
        ["posechain.net", "portfolio"]]).get(link.hostname);
      if (channel) count("contact-" + channel, true);
    }
  }, true);

  // Native controls only. Require recent input on this element before actual playback.
  const intent = new WeakMap(), started = new WeakSet();
  for (const type of ["pointerdown", "keydown"]) {
    document.addEventListener(type, e => {
      if (e.isTrusted && e.target instanceof HTMLVideoElement &&
          (type === "pointerdown" || [" ", "Enter", "k"].includes(e.key)))
        intent.set(e.target, performance.now());
    }, true);
  }
  document.addEventListener("play", e => {
    const video = e.target;
    if (!(video instanceof HTMLVideoElement) || video.autoplay || started.has(video) ||
        !intent.has(video) || performance.now() - intent.get(video) > 2000) return;
    intent.delete(video);
    video.addEventListener("playing", () => {
      if (started.has(video)) return;
      started.add(video);
      const index = Array.from(document.querySelectorAll("video")).indexOf(video);
      if (index >= 0) count("video-start-" + page + (index + 1), true);
    }, {once: true});
  }, true);
})();
