// Native-only extras for the iOS app: AdMob ads and a durable copy of the save.
// On the web (GitHub Pages) everything here is a quiet no-op: no ads, localStorage only.
(function (root) {
  'use strict';

  // ---------- ad settings ----------
  // Keep USE_TEST_ADS true until the App Store release. Test ads are labelled "Test Ad",
  // pay nothing and are safe to tap. Real IDs come from your AdMob account (Apps > Ad units).
  var USE_TEST_ADS = true;
  var IDS = {
    test: { rewarded: 'ca-app-pub-3940256099942544/1712485313', interstitial: 'ca-app-pub-3940256099942544/4411468910' },
    real: { rewarded: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX' }
  };
  var AD = USE_TEST_ADS ? IDS.test : IDS.real;
  // isTesting is always false: in test mode we already use Google's official iOS test ad units
  // (the plugin's own substitute IDs are not the iOS ones).

  var Cap = root.Capacitor;
  var isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  var AdMob = isNative && Cap.isPluginAvailable('AdMob') ? Cap.registerPlugin('AdMob') : null;
  var Prefs = isNative && Cap.isPluginAvailable('Preferences') ? Cap.registerPlugin('Preferences') : null;

  function log() { if (root.console) console.log.apply(console, ['[native]'].concat([].slice.call(arguments))); }

  // ---------- durable save ----------
  // iOS may clear a web view's localStorage when the phone is very low on space; Preferences
  // (native UserDefaults) is not cleared. Every save goes to both; at launch, if localStorage
  // lost the save but Preferences still has it, it is restored.
  var store = {
    write: function (key, json) { if (Prefs) Prefs.set({ key: key, value: json }).catch(function () {}); },
    restore: function (key, haveLocal, onRestored) {
      if (!Prefs) return;
      Prefs.get({ key: key }).then(function (r) {
        if (r && r.value && !haveLocal) { log('restored save from Preferences'); onRestored(r.value); }
        else if (haveLocal) { try { var v = localStorage.getItem(key); if (v) Prefs.set({ key: key, value: v }); } catch (e) {} }
      }).catch(function () {});
    }
  };

  // ---------- ads ----------
  var state = { started: false, ready: false, failed: false, rewardedLoaded: false, interLoaded: false, busy: false };
  var hooks = { pause: function () {}, resume: function () {}, change: function () {} };
  function changed() { try { hooks.change(); } catch (e) {} }

  function loadRewarded() {
    if (!state.ready) return;
    AdMob.prepareRewardVideoAd({ adId: AD.rewarded, isTesting: false })
      .then(function () { state.rewardedLoaded = true; changed(); })
      .catch(function (e) { state.rewardedLoaded = false; changed(); log('rewarded load failed', e && e.message); });
  }
  function loadInterstitial() {
    if (!state.ready) return;
    AdMob.prepareInterstitial({ adId: AD.interstitial, isTesting: false })
      .then(function () { state.interLoaded = true; })
      .catch(function (e) { state.interLoaded = false; log('interstitial load failed', e && e.message); });
  }

  // Consent form (only where the law requires it, e.g. EU/UK), then start the SDK and preload.
  // No App Tracking Transparency prompt: the game never asks to track, so ads are not
  // personalised with the advertising identifier.
  function start() {
    if (!AdMob || state.started) return;
    state.started = true; changed();
    AdMob.requestConsentInfo()
      .then(function (info) {
        if (info.isConsentFormAvailable && info.status === 'REQUIRED') return AdMob.showConsentForm();
        return info;
      })
      .then(function (info) {
        if (info && info.canRequestAds === false) throw new Error('consent: ads not allowed');
        return AdMob.initialize({ initializeForTesting: USE_TEST_ADS });
      })
      .then(function () { state.ready = true; changed(); loadRewarded(); loadInterstitial(); log('ads ready'); })
      .catch(function (e) { state.failed = true; changed(); log('ads unavailable:', e && e.message); });
  }

  // Rewarded ad: resolves true only if the player watched to the reward.
  function showRewarded() {
    if (!state.ready || state.busy) return Promise.resolve(false);
    var go = state.rewardedLoaded ? Promise.resolve() : AdMob.prepareRewardVideoAd({ adId: AD.rewarded, isTesting: false });
    state.busy = true; hooks.pause();
    return go
      .then(function () { state.rewardedLoaded = false; return AdMob.showRewardVideoAd(); })
      .then(function () { return true; }, function (e) { log('rewarded not earned', e && e.message); return false; })
      .then(function (ok) { state.busy = false; hooks.resume(); loadRewarded(); return ok; });
  }

  // Interstitial: calls done() once it is closed, or straight away if none is ready.
  function showInterstitial(done) {
    var finished = false;
    function finish() { if (finished) return; finished = true; state.busy = false; hooks.resume(); loadInterstitial(); done(); }
    if (!state.ready || !state.interLoaded || state.busy) { done(); return; }
    state.busy = true; state.interLoaded = false; hooks.pause();
    var sub = AdMob.addListener('interstitialAdDismissed', function () { sub.then(function (h) { h.remove(); }); finish(); });
    AdMob.showInterstitial().catch(function (e) { log('interstitial failed', e && e.message); finish(); });
    setTimeout(function () { if (!finished) finish(); }, 120000); // safety net if the closed event never arrives
  }

  root.MCNative = {
    isNative: isNative,
    store: store,
    ads: {
      available: function () { return !!AdMob; },
      ready: function () { return state.ready; },
      failed: function () { return state.failed; },
      onChange: function (fn) { hooks.change = fn; },
      start: start,
      showRewarded: showRewarded,
      showInterstitial: showInterstitial,
      onPause: function (fn) { hooks.pause = fn; },
      onResume: function (fn) { hooks.resume = fn; },
      testMode: USE_TEST_ADS
    }
  };
})(typeof window !== 'undefined' ? window : this);
