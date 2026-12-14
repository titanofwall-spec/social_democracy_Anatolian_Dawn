/* Anatolian Dawn: Memorandum Rubicon music window.
 * The Memorandum soundtrack opens the campaign. The regular playlist starts
 * with the anniversary march after the period ends.
 */
(function (root) {
  'use strict';

  var OPENING = 'music/50yilmarsi.mp3';
  var MEMORANDUM = 'music/memorandum-rubicon.mp3';
  // Reserved for the extraordinary congress, never the regular rotation.
  var CONGRESS = 'music/extraordinary-congress.mp3';
  var congressPlayback = new WeakMap();
  // The march plays first at the transition, followed by this shuffled rotation.
  var REGULAR = [
    "music/Yeni_Bir_Turkiye.mp3",
    "music/Oy_Gulum_Oy.mp3",
    "music/Canim_Ecevit.mp3",
    "music/Dısarda_Kar_Yagiyor.mp3",
    "music/Sev_Kardesim_Senay.mp3",
    "music/Neye_Geldim_Dunyaya.mp3",
    "music/Kumsaldaki_Izler_Juanito.mp3",
    "music/Semiramis_Pekkan_Senden_Vazgecemem.mp3",
    "music/Genclik_Basimda_Duman.mp3",
    "music/Ersan_Erdura_Acılar_Surekli_Olamaz.mp3",
    "music/Juanito_Arkadasimin_Askisin.mp3",
    "music/Nilufer_dunya_donuyor.mp3",
    "music/Nilufer_selam_soyle.mp3",
    "music/gozleri_aska_gulen.mp3",
    "music/herkeskendinebenzer.mp3",
    "music/helvaci.mp3",
    "music/gecevakti.mp3",
    "music/dostlarbenihatirlasin.mp3",
    "music/sultanıyegah.mp3",
    "music/omurbiteryolbitmez.mp3",
    "music/Tamirci_Ciragi.mp3",
    "music/bahceleregeldibahar.mp3",
    "music/gozlerikaradilber.mp3",
    "music/kecivurdumcayira.mp3"
  ];

  function isTrack(ui, path) {
    if (!ui || !ui.currentAudio) return false;
    var src = ui.currentAudioURL || ui.currentAudio.currentSrc || ui.currentAudio.src || '';
    try { src = decodeURI(src); } catch (_) {}
    src = src.split(/[?#]/)[0];
    return src === path || src.endsWith('/' + path);
  }

  function isRubiconActive(ui) {
    var state = ui && ui.dendryEngine && ui.dendryEngine.state;
    return !!(state && state.qualities && state.qualities.rubicon_mode &&
      !state.qualities.cyprus_mode && state.qualities.started);
  }

  function isCongressActive(ui) {
    var state = ui && ui.dendryEngine && ui.dendryEngine.state;
    return !!(state && !state.qualities.cyprus_mode &&
      /^chp_fifth_congress(?:[._]|$)/.test(state.sceneId || ''));
  }

  function playCongress(ui) {
    if (!ui || ui.disable_audio) return;
    var playback = congressPlayback.get(ui) || {};
    if (playback.timer) clearTimeout(playback.timer);
    playback.timer = null; playback.active = true;
    congressPlayback.set(ui, playback);
    clearOpeningWait(ui.currentAudio);
    if (isTrack(ui, CONGRESS)) {
      ui.currentAudio.loop = true;
      ui.audioPlaylist = [CONGRESS];
      ui.audioQueue = [];
      return;
    }
    ui.audio('clear nofade loop ' + CONGRESS);
  }

  function clearOpeningWait(audio) {
    if (!audio || !audio._anatolianRubiconOnEnded) return;
    if (audio.onended === audio._anatolianRubiconOnEnded) {
      audio.onended = audio._anatolianRubiconPreviousEnd || null;
    }
    delete audio._anatolianRubiconPreviousEnd;
    delete audio._anatolianRubiconOnEnded;
  }

  function playMemorandum(ui) {
    if (!ui || ui.disable_audio) return;
    var audio = ui.currentAudio;
    clearOpeningWait(audio);
    if (isTrack(ui, MEMORANDUM)) {
      audio.loop = true;
      ui.audioPlaylist = [MEMORANDUM];
      ui.audioQueue = [];
      return;
    }
    // Single long soundtrack, repeated until the historical period ends.
    ui.audio('clear loop ' + MEMORANDUM);
  }

  function congressTail(ui) {
    var playback = congressPlayback.get(ui);
    if (!playback || !playback.active || isCongressActive(ui)) return false;
    if (!isTrack(ui, CONGRESS)) { playback.active = false; return false; }
    if (!playback.timer) playback.timer = setTimeout(function () {
      playback.timer = null;
      playback.active = false;
      if (isCongressActive(ui)) { playCongress(ui); return; }
      if (!isTrack(ui, CONGRESS) || ui.disable_audio || ui.dendryEngine.state.qualities.cyprus_mode) return;
      // Switching without nofade uses the game's normal fade-out/fade-in.
      if (isRubiconActive(ui)) playMemorandum(ui);
      else playRegular(ui);
    }, 20000);
    return true;
  }

  function begin(ui) {
    if (!ui || ui.disable_audio) return;
    if (isCongressActive(ui)) { playCongress(ui); return; }
    if (congressTail(ui)) return;
    playMemorandum(ui);
  }

  function playRegular(ui) {
    ui.audio('clear ' + OPENING);
    ui.audio('shuffle ' + REGULAR.join(' '));
  }

  function finish(ui) {
    if (!ui) return;
    if (congressTail(ui)) return;
    clearOpeningWait(ui.currentAudio);
    if (ui.disable_audio || (!isTrack(ui, MEMORANDUM) && !isTrack(ui, CONGRESS))) return;
    // Do not shuffle here first: Dendry defers a shuffled switch until the
    // current track ends, and the Rubicon album could run for hours.
    playRegular(ui);
  }

  function sync(ui) {
    if (!ui || !ui.dendryEngine ||
        !ui.dendryEngine.state) return;
    if (isCongressActive(ui)) playCongress(ui);
    else if (isRubiconActive(ui)) begin(ui);
    else finish(ui);
  }

  root.AnatolianRubiconMusic = {
    begin: begin,
    finish: finish,
    sync: sync
  };
})(window);
