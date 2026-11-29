/* --- Local Blockly media (zoom + bin icons, cursors, sounds) ---------------------
   Without a "media" option, Blockly loads its icons (zoom +/-/reset and the
   bin) from https://blockly-demo.appspot.com/static/media/, which no longer
   serves them properly, so the icons showed as broken images. This makes every
   Blockly.inject() use the media/ folder next to THIS script instead.
   Load it after blockly_compressed.js and before blockly_setup_end.js. */
(function () {
  var script = document.currentScript;
  var mediaPath = (script && script.src ? script.src.replace(/[^\/]*$/, '') : '') + 'media/';
  if (Blockly.SPRITE) { Blockly.SPRITE.url = 'sprites.svg'; }
  var originalInject = Blockly.inject;
  var injectWithLocalMedia = function (container, options) {
    options = options || {};
    if (!options.media || String(options.media).indexOf('blockly-demo.appspot.com') !== -1) {
      options.media = mediaPath;
    }
    return originalInject.call(this, container, options);
  };
  // Blockly.inject() calls helpers stored on itself (Blockly.inject.loadSounds_,
  // Blockly.inject.bindDocumentEvents_), so they must be copied across too.
  for (var key in originalInject) {
    if (Object.prototype.hasOwnProperty.call(originalInject, key)) {
      injectWithLocalMedia[key] = originalInject[key];
    }
  }
  Blockly.inject = injectWithLocalMedia;
})();
