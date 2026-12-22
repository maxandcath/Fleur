// Fiches : eau = jours entre deux arrosages (indicatif), t = plage de température idéale, h = humidité idéale (%)
const TYPES = {
  orchidee:{nom:"Orchidée",e:"🌸",eau:8,t:[18,25],h:60,lum:"vive sans soleil direct",tip:"Tremper le pot 10 min puis bien égoutter. Jamais d'eau au cœur des feuilles."},
  rose:{nom:"Rosier en pot",e:"🌹",eau:3,t:[12,24],h:50,lum:"plein soleil",tip:"Retirer les fleurs fanées, ne pas mouiller le feuillage."},
  tulipe:{nom:"Tulipe en pot",e:"🌷",eau:4,t:[8,18],h:50,lum:"lumineux et frais",tip:"Garder au frais pour prolonger la floraison."},
  anthurium:{nom:"Anthurium",e:"❤️",eau:6,t:[18,26],h:65,lum:"vive indirecte",tip:"Terre légèrement humide, jamais détrempée."},
  spathiphyllum:{nom:"Fleur de lune",e:"🤍",eau:5,t:[18,26],h:60,lum:"mi-ombre",tip:"Des feuilles qui tombent signalent souvent la soif. Toxique pour les animaux."},
  geranium:{nom:"Géranium",e:"🌺",eau:5,t:[12,25],h:40,lum:"plein soleil",tip:"Laisser sécher la terre en surface. En hiver, arroser très peu."},
  lavande:{nom:"Lavande",e:"💜",eau:10,t:[10,28],h:35,lum:"plein soleil",tip:"Craint l'excès d'eau : pot bien drainé."},
  cyclamen:{nom:"Cyclamen",e:"🌼",eau:4,t:[10,18],h:55,lum:"lumineux sans soleil direct",tip:"Arroser par la soucoupe, puis vider après 15 min."},
  succulente:{nom:"Succulente / cactus",e:"🌵",eau:14,t:[15,28],h:30,lum:"soleil",tip:"Arroser seulement quand la terre est totalement sèche."},
  autre:{nom:"Autre plante",e:"🪴",eau:6,t:[16,24],h:50,lum:"lumineux",tip:"Toucher la terre : arroser si elle est sèche sur 2 cm."}
};
const BOUQUET = ["Roses","Tulipes","Lys","Pivoines","Marguerites","Œillets","Tournesols","Renoncules","Eucalyptus","Autres"];
const JOUR = 864e5;
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); };

// Fréquence ajustée selon la pièce
function frequence(p){
  let j = p.bouquet ? 2 : (p.perso || TYPES[p.type].eau);
  if (p.perso && !p.bouquet) return j;
  if (p.temp > 24) j *= .75; else if (p.temp < 16) j *= 1.3;
  if (p.hum < 35) j *= .85; else if (p.hum > 65) j *= 1.2;
  if (!p.bouquet && p.lumiere === "forte") j *= .85;
  if (!p.bouquet && p.lumiere === "faible") j *= 1.15;
  return Math.max(1, Math.round(j));
}
const echeance = p => { const d = new Date(p.dernier); d.setDate(d.getDate() + frequence(p)); d.setHours(0,0,0,0); return d.getTime(); };
const aFaire = ps => ps.filter(p => echeance(p) <= today());

function conseils(p){
  const c = [];
  if (p.bouquet){
    c.push("Changer l'eau et laver le vase, puis recouper les tiges en biais (1 à 2 cm).",
      "Retirer les feuilles sous l'eau. Loin du soleil, des radiateurs et des fruits.");
    const a = Object.keys(p.assortiment);
    if (a.includes("Tulipes")) c.push("Tulipes : peu d'eau dans le vase, elles continuent de pousser.");
    if (a.includes("Lys")) c.push("Lys : mortels pour les chats (pollen et eau du vase compris). Ne pas en avoir chez soi avec un chat.");
    if (a.includes("Tournesols")) c.push("Tournesols : ils boivent beaucoup, vérifier le niveau chaque jour.");
    if (p.temp > 22) c.push("Pièce chaude : mettre le bouquet au frais la nuit.");
  } else {
    const t = TYPES[p.type];
    c.push(t.tip, "Lumière : " + t.lum + ".");
    if (p.temp > t.t[1]) c.push(`Trop chaud (idéal ${t.t[0]} à ${t.t[1]} °C) : éloigner du radiateur.`);
    if (p.temp < t.t[0]) c.push(`Trop frais (idéal ${t.t[0]} à ${t.t[1]} °C) : éloigner des courants d'air.`);
    if (p.hum < t.h - 15) c.push("Air sec : poser le pot sur des billes d'argile humides.");
    c.push("Avant d'arroser, toucher la terre : si elle est encore humide, attendre.");
  }
  return c;
}

// Stockage IndexedDB (lisible aussi par le service worker)
function db(mode, fn){
  return new Promise((ok, ko) => {
    const o = indexedDB.open("fleurs", 1);
    o.onupgradeneeded = () => o.result.createObjectStore("kv");
    o.onerror = () => ko(o.error);
    o.onsuccess = () => {
      const tx = o.result.transaction("kv", mode), r = fn(tx.objectStore("kv"));
      tx.oncomplete = () => { o.result.close(); ok(r.result); };
      tx.onerror = () => ko(tx.error);
    };
  });
}
const lire = async () => (await db("readonly", s => s.get("plantes"))) || [];
const ecrire = ps => db("readwrite", s => s.put(ps, "plantes"));
