"use strict";
var assert = require("assert");
var fs = require("fs");

var PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
var pngs = [
  ["icons/apple-touch-icon.png", 180, 180],
  ["icons/icon-192.png", 192, 192],
  ["icons/icon-512.png", 512, 512],
  ["icons/icon-512-maskable.png", 512, 512],
  ["icons/favicon-32.png", 32, 32]
];

pngs.forEach(function (item) {
  var file = item[0];
  var buf = fs.readFileSync(file);
  assert.ok(buf.subarray(0, 8).equals(PNG_SIG), file + " assinatura PNG");
  assert.strictEqual(buf.toString("ascii", 12, 16), "IHDR", file + " IHDR");
  assert.strictEqual(buf.readUInt32BE(16), item[1], file + " largura");
  assert.strictEqual(buf.readUInt32BE(20), item[2], file + " altura");
  assert.strictEqual(buf[24], 8, file + " bit depth");
  assert.strictEqual(buf[25], 2, file + " RGB opaco, sem canal alfa");
});

var svg = fs.readFileSync("icons/icon.svg", "utf8");
assert.ok(svg.indexOf("<svg") >= 0);
["#F58444", "#F2B140", "#ABC743", "#FFFBF6", "#3A2412"].forEach(function (cor) {
  assert.ok(svg.indexOf(cor) >= 0, cor);
});

var manifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
assert.strictEqual(manifest.name, "App Gooki");
assert.strictEqual(manifest.short_name, "App Gooki");
assert.strictEqual(manifest.theme_color, "#F58444");
assert.strictEqual(manifest.display, "standalone");
assert.ok(manifest.start_url == null || manifest.start_url === "." || manifest.start_url === "./");
["/", "/index.html", "/painel.html", "index.html", "painel.html"].forEach(function (ruim) {
  assert.notStrictEqual(manifest.start_url, ruim);
});
var srcs = manifest.icons.map(function (icone) { return icone.src; });
pngs.forEach(function (item) {
  assert.ok(srcs.indexOf(item[0]) >= 0, "manifest referencia " + item[0]);
});
var maskable = manifest.icons.filter(function (icone) { return icone.src === "icons/icon-512-maskable.png"; })[0];
assert.ok(maskable && String(maskable.purpose).indexOf("maskable") >= 0);

["index.html", "painel.html"].forEach(function (file) {
  var html = fs.readFileSync(file, "utf8");
  assert.ok(html.indexOf('<link rel="apple-touch-icon" sizes="180x180" href="icons/apple-touch-icon.png">') >= 0, file);
  assert.ok(html.indexOf('<link rel="manifest" href="manifest.webmanifest">') >= 0, file);
  assert.ok(html.indexOf('<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">') >= 0, file);
  assert.ok(html.indexOf('<link rel="icon" type="image/svg+xml" href="icons/icon.svg">') >= 0, file);
  assert.ok(html.indexOf('<meta name="theme-color" content="#F58444">') >= 0, file);
  assert.ok(html.indexOf('<meta name="apple-mobile-web-app-capable" content="yes">') >= 0, file);
  assert.ok(html.indexOf('<meta name="apple-mobile-web-app-title" content="App Gooki">') >= 0, file);
  assert.ok(html.indexOf('<meta name="apple-mobile-web-app-status-bar-style" content="default">') >= 0, file);
  assert.strictEqual(html.indexOf('href="data:,'), -1, file);
});

console.log("icons.test.js ok");
