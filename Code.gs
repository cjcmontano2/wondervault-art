/**
 * THE ODDLANDS: WONDERVAULT — Apps Script host (test environment only).
 * Gameplay is 100% client-side. This file only:
 *   1. serves the game page (doGet)
 *   2. stitches the HTML files together (include)
 *   3. checks admin access for the beta-test button (checkAdmin)
 *   4. exports a standalone index.html to your Drive (exportGame)
 */

// Only these Google accounts can open the admin beta-test tools.
var ADMIN_EMAILS = ['artofcymon@gmail.com'];

function doGet(e) {
  var tpl = HtmlService.createTemplateFromFile('Index');
  tpl.chapter = Math.floor(Number(e && e.parameter && e.parameter.chapter)) || 0; // test links: ?chapter=1 to 4
  var page = tpl
    .evaluate()
    .setTitle('The Oddlands: Wondervault')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover') // cover = reach under the notch and the phone's status bar
    .addMetaTag('mobile-web-app-capable', 'yes').addMetaTag('apple-mobile-web-app-capable', 'yes') // full screen when opened from a phone home-screen icon
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  // dark phone bars: Google only accepts some tags, so each one is tried on its own
  [['theme-color', '#07090b'], ['color-scheme', 'dark'], ['apple-mobile-web-app-status-bar-style', 'black-translucent']].forEach(function (t) {
    try { page.addMetaTag(t[0], t[1]); } catch (e) { /* not allowed here */ }
  });
  return page;
}

/** Pastes the contents of another HTML file into Index.html. */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Called by the small admin button on the title screen.
 * Returns { ok: true/false, email: 'who is signed in' }.
 */
function checkAdmin() {
  var email = '';
  try {
    email = (Session.getActiveUser().getEmail() || '').toLowerCase();
  } catch (e) {
    email = '';
  }
  return { ok: ADMIN_EMAILS.indexOf(email) !== -1, email: email };
}

/**
 * Run this from the editor (select exportGame > Run).
 * Saves index.html to your Drive. For itch.io, zip it together with the images and sounds folders.
 * The admin button hides itself automatically in the exported file.
 */
function exportGame() {
  var tpl = HtmlService.createTemplateFromFile('Index');
  tpl.chapter = 0;
  var html = tpl.evaluate().getContent();
  var file = DriveApp.createFile('index.html', html, MimeType.HTML);
  Logger.log('Exported: ' + file.getUrl());
  return file.getUrl();
}
