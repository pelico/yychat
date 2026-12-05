(function () {
  // 全局按钮音阶：每个按钮固定一个音高，连续点不同按钮就像弹琴
  var SCALE = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
  var ac = null;

  function muted() {
    try { return localStorage.getItem("yychat_sfx") === "off"; } catch (e) { return false; }
  }

  function buttonIndex(btn) {
    // 用完整按钮顺序（含禁用/隐藏）计算，避免棋盘动态变化导致音高漂移
    var all = document.querySelectorAll("button:not(#sfxBtn)");
    var i = Array.prototype.indexOf.call(all, btn);
    return i >= 0 ? i : 0;
  }

  function play(freq) {
    if (!ac) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try { ac = new Ctx(); } catch (e) { return; }
    }
    if (ac.state === "suspended" && ac.resume) ac.resume();
    var t = ac.currentTime;
    var o = ac.createOscillator();
    var g = ac.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g);
    g.connect(ac.destination);
    o.start(t);
    o.stop(t + 0.24);
  }

  document.addEventListener("pointerdown", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn || btn.disabled || btn.id === "sfxBtn") return;
    if (muted()) return;
    play(SCALE[buttonIndex(btn) % SCALE.length]);
  }, true);
})();
