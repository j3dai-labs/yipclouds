/* Live previews in the editor, styled like the site. */
(function () {
  var CMS = window.CMS;
  if (!CMS) return;
  var h = window.h;
  var src = function (p) { return p && p.charAt(0) === "/" ? ".." + p : p; };
  CMS.registerPreviewStyle(
    "body{margin:0;font-family:Roboto,system-ui,sans-serif;color:#2a2947;background:#fbfaff;padding:32px}" +
    ".tile{width:188px;height:96px;background:#fff;border-radius:20px;border:1px solid rgba(42,41,71,.08);display:grid;place-items:center;padding:12px 18px;box-sizing:border-box}" +
    ".tile img{max-width:100%;max-height:100%;object-fit:contain}.hidden{opacity:.4}" +
    ".card{max-width:360px;padding:28px;border-radius:20px;background:#fff;border:1px solid rgba(42,41,71,.14)}" +
    ".meta{font-size:12px;letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:#6b5490;margin:0}" +
    "h3{font-family:'Cormorant Garamond',Georgia,serif;font-size:25px;line-height:1.15;margin:12px 0 0}p{font-size:15.5px;line-height:1.55}",
    { raw: true });
  CMS.registerPreviewTemplate("organisations", function (props) {
    var e = props.entry.get("data");
    return h("div", { className: "tile" + (e.get("public") === false ? " hidden" : "") },
      e.get("logo") ? h("img", { src: src(e.get("logo")), alt: e.get("name") }) : e.get("name"));
  });
  ["writings", "awards", "press", "media", "career"].forEach(function (c) {
    CMS.registerPreviewTemplate(c, function (props) {
      var e = props.entry.get("data");
      return h("article", { className: "card" },
        h("p", { className: "meta" }, e.get("kind") || e.get("meta") || e.get("outlet") || ""),
        h("h3", {}, e.get("title")),
        h("p", {}, e.get("text") || e.get("detail") || e.get("org") || ""));
    });
  });
})();
