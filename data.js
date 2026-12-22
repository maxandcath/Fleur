// eau = jours entre deux arrosages en saison (estimation), hiv = multiplicateur de novembre à février
const TYPES = {
  orchidee:{nom:"Orchidée",e:"🌸",eau:7,hiv:1.3,t:[18,27],h:55,niv:2,col:"#d96ba0",lum:"vive sans soleil direct",tip:"Arroser légèrement, laisser égoutter : les racines ne doivent jamais tremper. Pas d'eau au cœur des feuilles.",piege:"Trop d'eau : les racines pourrissent.",chat:"",fun:"Des racines grises et ratatinées veulent dire qu'elle a soif.",src:"https://www.rhs.org.uk/plants/phalaenopsis/growing-guide"},
  rose:{nom:"Rosier en pot",e:"🌹",eau:3,hiv:3,t:[10,25],h:50,niv:3,col:"#d94f5c",lum:"plein soleil",tip:"Arroser au pied, sans mouiller feuilles ni fleurs.",piege:"En pot il sèche bien plus vite qu'en pleine terre.",chat:"",fun:"Les rosiers miniatures sont les plus à l'aise en pot.",src:"https://www.rhs.org.uk/plants/roses/growing-in-containers"},
  tulipe:{nom:"Tulipe en pot",e:"🌷",eau:4,hiv:1.5,t:[5,18],h:50,niv:1,col:"#e8703a",lum:"soleil, au frais",tip:"Terre légèrement humide, jamais détrempée.",piege:"Un pot qui garde l'eau fait pourrir le bulbe.",chat:"Toxique pour les chats et les chiens, surtout le bulbe.",fun:"On peut superposer les bulbes en couches : la « lasagne » de bulbes.",src:"https://www.rhs.org.uk/advice/profile?pid=684"},
  anthurium:{nom:"Anthurium",e:"❤️",eau:6,hiv:1.4,t:[18,30],h:65,niv:2,col:"#c73e4a",lum:"vive indirecte",tip:"Bien arroser puis vider la soucoupe. Loin des radiateurs et courants d'air.",piege:"Les pieds dans l'eau.",chat:"Toute la plante est toxique (enfants et animaux).",fun:"Sa « fleur » rouge est en réalité une spathe, les vraies fleurs sont sur l'épi.",src:"https://rhs.org.uk/plants/anthuriums/how-to-grow-anthuriums"},
  spathiphyllum:{nom:"Fleur de lune",e:"🤍",eau:5,hiv:1.3,t:[12,24],h:60,niv:1,col:"#6aa884",lum:"mi-ombre à lumière indirecte",tip:"Eau à température ambiante, ne pas laisser d'eau dans la soucoupe.",piege:"L'excès d'eau abîme les racines.",chat:"Toxique pour les animaux et les enfants.",fun:"Quand elle manque d'eau, ses feuilles s'affaissent pour te prévenir.",src:"https://www.rhs.org.uk/plants/peace-lilies/how-to-grow-peace-lilies"},
  geranium:{nom:"Géranium",e:"🌺",eau:4,hiv:3,t:[7,26],h:40,niv:1,col:"#e0527a",lum:"plein soleil",tip:"Arroser modérément. En hiver très peu, en laissant sécher la terre.",piege:"La terre toujours mouillée.",chat:"Toxique pour les chats.",fun:"Le géranium de balcon est en fait un pélargonium !",src:"https://www.rhs.org.uk/plants/pelargonium/growing-guide"},
  lavande:{nom:"Lavande",e:"💜",eau:4,hiv:3,jar:3,t:[5,30],h:35,niv:1,col:"#8a6fc4",lum:"plein soleil",tip:"En pot : arroser quand la terre sèche. Bien installée au jardin : presque jamais.",piege:"Froid et terre détrempée.",chat:"",fun:"Au jardin, une lavande bien installée résiste très bien à la sécheresse.",src:"https://rhs.org.uk/plants/popular/lavender/growing-guide"},
  cyclamen:{nom:"Cyclamen",e:"🌼",eau:5,hiv:1,t:[10,18],h:55,niv:2,col:"#c056a8",lum:"lumineux sans soleil direct",tip:"Attendre que le dessus sèche, arroser par la soucoupe puis la vider.",piege:"La chaleur : près d'un radiateur il s'affaisse.",chat:"Toxique pour les chats, surtout le tubercule.",fun:"Au printemps ses feuilles jaunissent : il se repose, ce n'est pas forcément la fin.",src:"https://libguides.nybg.org/cyclamen"},
  succulente:{nom:"Succulente / cactus",e:"🌵",eau:14,hiv:3,t:[10,30],h:30,niv:1,col:"#4f9a6b",lum:"soleil",tip:"Arroser à fond quand la terre est sèche. En hiver, presque rien.",piege:"Arroser « pour faire plaisir ».",chat:"Variable selon l'espèce (l'aloe vera est toxique).",fun:"Tous les cactus sont des succulentes, mais pas l'inverse.",src:"https://extension.umn.edu/gardening-minnesota/cacti-and-succulents"},
  autre:{nom:"Autre plante",e:"🪴",eau:6,hiv:1.5,t:[15,25],h:50,niv:1,col:"#5c8f6f",lum:"lumineux",tip:"Toucher la terre : arroser si elle est sèche sur 2 cm.",piege:"Arroser sans vérifier.",chat:"À vérifier selon la plante.",fun:"Ton doigt est le meilleur capteur d'humidité.",src:""}
};
const BOUQUET = ["Roses","Tulipes","Lys","Pivoines","Marguerites","Œillets","Tournesols","Renoncules","Eucalyptus","Autres"];
const JOUR = 864e5;
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); };

// Fréquence ajustée selon la pièce
function frequence(p){
  let j = p.bouquet ? 2 : (p.perso || TYPES[p.type].eau);
  if (p.perso && !p.bouquet) return j;
  if (!p.bouquet){
    const t = TYPES[p.type];
    if ([10,11,0,1].includes(new Date().getMonth())) j *= t.hiv;
    if (p.lieu === "jardin") j *= t.jar || .8;
  }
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
    if (a.includes("Tulipes")) c.push("Tulipes : toxiques pour les chats et les chiens.");
    if (a.includes("Eucalyptus")) c.push("Eucalyptus : toxique pour les chats.");
    if (a.includes("Lys")) c.push("Lys : mortels pour les chats (pollen et eau du vase compris). Ne pas en avoir chez soi avec un chat.");
    if (a.includes("Tournesols")) c.push("Tournesols : ils boivent beaucoup, vérifier le niveau chaque jour.");
    if (p.temp > 22) c.push("Pièce chaude : mettre le bouquet au frais la nuit.");
  } else {
    const t = TYPES[p.type];
    c.push(t.tip, "Lumière : " + t.lum + ".");
    if (t.chat) c.push("🐾 " + t.chat);
    if (p.temp > t.t[1] && p.lieu !== "jardin") c.push(`Trop chaud (idéal ${t.t[0]} à ${t.t[1]} °C) : éloigner du radiateur.`);
    if (p.temp < t.t[0] && p.lieu !== "jardin") c.push(`Trop frais (idéal ${t.t[0]} à ${t.t[1]} °C) : éloigner des courants d'air.`);
    if (p.lieu !== "jardin" && p.hum < t.h - 15) c.push("Air sec : poser le pot sur des billes d'argile humides.");
    if (p.lieu === "jardin"){
      c.push("S'il a bien plu, inutile d'arroser : touche « C'est fait ».", "En été, arroser le soir ou tôt le matin.");
      if (p.temp < t.t[0]) c.push("Temps frais pour cette plante : la protéger du gel ou la rentrer.");
    }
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
