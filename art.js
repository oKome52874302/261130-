// 証拠のビジュアル。証拠の名前と説明文から種類を判定し、LINE画面・写真・レシート・書類・アプリ画面のモックを描く。
// 事件データに art: "chat" | "photo" | "receipt" | "doc" | "app" を書けば種類を上書きできる。
// 写真の絵柄は art_pic: "ring" | "xray" | "cake" | "kitchen" | "cup" | "bag" | "room" | "ticket" | "people" | "bed" | "box" | "pill" | "scene" で上書きできる。
(function () {
  "use strict";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function kind(e) {
    if (e.art) return e.art;
    var n = e.name, d = e.desc;
    if (/LINE|トーク|メッセージ|スクショ|の話/.test(n) && /「/.test(d) && !/情報/.test(n)) return "chat";
    if (/写真|レントゲン|容器|紙袋|台紙|画像の拡大/.test(n)) return "photo";
    if (/レシート|領収書|明細|控え|現金書留/.test(n)) return "receipt";
    if (/メール|表|票|証明書|契約|リスト|手帳|メモ|照会|アンケート|契約者/.test(n)) return "doc";
    return "app";
  }

  function sentences(d) {
    return d.split(/。/).map(function (x) { return x.trim(); }).filter(Boolean);
  }

  // ---- LINE風の画面 ----
  function chat(c, e) {
    var sender = null, bi = e.name.indexOf(c.boy), gi = e.name.indexOf(c.girl);
    if (bi >= 0 && (gi < 0 || bi < gi)) sender = c.boy; else if (gi >= 0) sender = c.girl;
    var re = /([^\s「」。、　]{1,10})?「([^」]*)」/g, m, rows = [];
    while ((m = re.exec(e.desc))) {
      var who = m[1] || "", text = m[2];
      var name = who.indexOf(c.boy) >= 0 ? c.boy : who.indexOf(c.girl) >= 0 ? c.girl : who && !/返信|名前|で$/.test(who) ? who : sender;
      rows.push({ name: name, text: text });
    }
    var others = rows.filter(function (r) { return r.name && r.name !== sender; });
    var right = sender || (others[0] && others[0].name);
    var time = (e.desc.match(/\d{1,2}:\d{2}/) || [""])[0];
    return '<div class="art art-chat"><div class="chat-bar"><span>トーク</span>' + (time ? '<span class="mono">' + time + "</span>" : "") + "</div>" +
      rows.map(function (r) {
        var me = r.name && r.name === right;
        var side = r.name === c.boy ? "boy" : r.name === c.girl ? "girl" : "other";
        return '<div class="bubble-row' + (me ? " me" : "") + '">' + (me ? "" : '<span class="av ' + side + '">' + esc((r.name || "？").charAt(0)) + "</span>") +
          '<span class="bubble ' + side + '">' + esc(r.text) + "</span></div>";
      }).join("") + "</div>";
  }

  // ---- 写真（簡単なイラスト） ----
  var PICS = {
    ring: '<circle cx="32" cy="27" r="11" fill="none" stroke="currentColor" stroke-width="3"/><path d="M28 14 L32 9 L36 14 Z" fill="var(--seal)"/>',
    xray: '<rect x="2" y="2" width="60" height="44" rx="3" fill="#1b2230"/><ellipse cx="32" cy="26" rx="22" ry="12" fill="none" stroke="#9fb3c8" stroke-width="1.5"/>' +
      '<path d="M20 18v16M26 16v20M32 15v22M38 16v20M44 18v16" stroke="#9fb3c8" stroke-width="1"/><circle cx="34" cy="27" r="4.5" fill="none" stroke="#f4f4f4" stroke-width="2.2"/>',
    cake: '<rect x="16" y="24" width="32" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M16 30h32" stroke="var(--girl)" stroke-width="2"/>' +
      '<path d="M32 24v-8" stroke="currentColor" stroke-width="2"/><path d="M32 12c-2 2 -1 4 0 4s2-2 0-4z" fill="var(--seal)"/>',
    kitchen: '<path d="M6 34h52" stroke="currentColor" stroke-width="2"/><ellipse cx="22" cy="30" rx="12" ry="3.5" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<ellipse cx="46" cy="31" rx="7" ry="2.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="46" cy="27.5" r="2.6" fill="none" stroke="var(--seal)" stroke-width="1.8"/>',
    cup: '<path d="M22 16h20l-3 20H25z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M23 22h18" stroke="var(--seal)" stroke-width="2"/><path d="M38 12l6 -4" stroke="currentColor" stroke-width="2"/>',
    bag: '<path d="M18 18h22l3 22H15z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M24 18c0-6 10-6 10 0" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M38 34c4 0 12 1 12 5H36z" fill="var(--boy)" opacity=".8"/>',
    room: '<rect x="12" y="12" width="22" height="14" rx="1.5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M8 32h32M23 26v6" stroke="currentColor" stroke-width="2.5"/>' +
      '<path d="M40 32c6 0 6 8 14 8" fill="none" stroke="var(--seal)" stroke-width="2" stroke-dasharray="3 2"/>',
    ticket: '<path d="M10 14h44v7a3 3 0 0 0 0 6v7H10v-7a3 3 0 0 0 0-6z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M40 14v20" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2"/>' +
      '<text x="24" y="28" font-size="9" text-anchor="middle" fill="var(--seal)" font-weight="700">50%</text>',
    people: '<circle cx="24" cy="16" r="5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M15 38c0-9 18-9 18 0" fill="none" stroke="currentColor" stroke-width="2.5"/>' +
      '<circle cx="40" cy="16" r="5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M31 38c0-9 18-9 18 0" fill="none" stroke="currentColor" stroke-width="2.5"/>',
    bed: '<rect x="8" y="28" width="48" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="10" y="20" width="14" height="8" rx="3" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<circle cx="17" cy="16" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 16h1.5M18.5 16h1.5" stroke="currentColor" stroke-width="1.5"/><rect x="40" y="22" width="8" height="5" fill="var(--boy)"/>',
    box: '<path d="M14 18h36v22H14z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M14 18l4-6h28l4 6" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<rect x="24" y="24" width="16" height="8" rx="1.5" fill="var(--boy)" opacity=".85"/><path d="M27 28h10" stroke="#fff" stroke-width="1.4"/>',
    pill: '<path d="M6 38h52" stroke="currentColor" stroke-width="2"/><ellipse cx="22" cy="34" rx="5" ry="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 34h10" stroke="currentColor" stroke-width="1.2"/>' +
      '<ellipse cx="33" cy="35" rx="5" ry="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M42 36l10-8 3 3-10 7z" fill="none" stroke="var(--seal)" stroke-width="2"/>',
    scene: '<path d="M4 40l16-18 10 10 8-8 22 16z" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="46" cy="13" r="5" fill="none" stroke="var(--seal)" stroke-width="2.5"/>'
  };
  function picOf(e) {
    if (e.art_pic) return e.art_pic;
    var t = e.name + e.desc;
    if (/レントゲン/.test(t)) return "xray";
    if (/キッチン|小皿/.test(t)) return "kitchen";
    if (/指輪|リング/.test(t)) return "ring";
    if (/ケーキ/.test(t)) return "cake";
    if (/プリン|容器/.test(t)) return "cup";
    if (/紙袋|スニーカー/.test(t)) return "bag";
    if (/模様替え|デスク/.test(t)) return "room";
    if (/優待券|台紙/.test(t)) return "ticket";
    if (/社員証|寝顔|枕/.test(t)) return "bed";
    if (/錠剤|薬/.test(t)) return "pill";
    if (/箱/.test(t)) return "box";
    if (/腕を組|三人|集合|後ろ姿/.test(t)) return "people";
    return "scene";
  }
  function photo(c, e) {
    var time = (e.desc.match(/\d{1,2}:\d{2}/) || [""])[0];
    return '<div class="art art-photo"><div class="polaroid"><svg viewBox="0 0 64 48" aria-hidden="true">' + PICS[picOf(e)] + "</svg>" +
      '<span class="cap mono">' + (time ? esc(time) : "PHOTO") + "</span></div></div>";
  }

  // ---- レシート・明細 ----
  function receipt(c, e) {
    return '<div class="art art-receipt"><div class="paper"><b>' + esc(e.name) + "</b>" +
      sentences(e.desc).map(function (s) {
        var amt = s.match(/[−-]?[\d,]+円/);
        return '<div class="r-line"><span>' + esc(amt ? s.replace(amt[0], "").replace(/[、\s]+$/, "") : s) + "</span>" + (amt ? '<span class="mono">' + esc(amt[0]) + "</span>" : "") + "</div>";
      }).join("") + "</div></div>";
  }

  // ---- 書類 ----
  function doc(c, e) {
    var official = /警察|病院|銀行|証明|契約|受付|予約|シフト|勤怠|会社/.test(e.name + e.desc);
    return '<div class="art art-doc"><div class="paper"><b>' + esc(e.name) + "</b>" +
      sentences(e.desc).map(function (s) { return "<p>" + esc(s) + "</p>"; }).join("") +
      (official ? '<span class="hanko" aria-hidden="true">印</span>' : "") + "</div></div>";
  }

  // ---- アプリ画面 ----
  function app(c, e) {
    return '<div class="art art-app"><div class="screen"><div class="app-bar">' + esc(e.name) + "</div>" +
      sentences(e.desc).map(function (s) { return '<div class="app-row">' + esc(s) + "</div>"; }).join("") + "</div></div>";
  }

  var R = { chat: chat, photo: photo, receipt: receipt, doc: doc, app: app };
  var LABEL = { chat: "トーク", photo: "写真", receipt: "明細", doc: "書類", app: "アプリ" };

  window.EvidenceArt = {
    kind: kind,
    label: function (e) { return LABEL[kind(e)]; },
    render: function (c, e) { return (R[kind(e)] || app)(c, e); }
  };
})();
