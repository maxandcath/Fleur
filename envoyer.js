const webpush = require("web-push");
const fs = require("fs");
const pub = fs.readFileSync("config.js","utf8").match(/"(.+)"/)[1];
webpush.setVapidDetails("https://github.com/" + process.env.GITHUB_REPOSITORY, pub, process.env.VAPID_PRIVATE.trim());
// Un code par ligne dans le secret SUBSCRIPTION : un par iPhone
const codes = process.env.SUBSCRIPTION.split("\n").map(l => l.trim()).filter(Boolean);
Promise.allSettled(codes.map((c, i) => Promise.resolve()
  .then(() => webpush.sendNotification(JSON.parse(c), "{}", {TTL: 43200, urgency: "high"}))
  .then(() => console.log("Envoyé au téléphone " + (i+1)))
  .catch(e => { console.error("Échec téléphone " + (i+1), e.statusCode || "code illisible"); process.exitCode = 1; })));
