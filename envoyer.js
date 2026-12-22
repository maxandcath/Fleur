const webpush = require("web-push");
const fs = require("fs");
const pub = fs.readFileSync("config.js","utf8").match(/"(.+)"/)[1];
webpush.setVapidDetails("https://github.com/" + process.env.GITHUB_REPOSITORY, pub, process.env.VAPID_PRIVATE.trim());
webpush.sendNotification(JSON.parse(process.env.SUBSCRIPTION), "{}", {TTL: 43200, urgency: "high"})
  .then(() => console.log("Envoyé"))
  .catch(e => { console.error("Échec", e.statusCode, e.body); process.exit(1); });
