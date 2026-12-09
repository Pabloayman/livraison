/**
 * Livraison Pro - Backend (Google Apps Script + Google Sheets)
 * ------------------------------------------------------------
 * 1) Google Sheets > Extensions > Apps Script
 * 2) Coller ce fichier, enregistrer, puis lancer la fonction "setup" une seule fois
 * 3) Deployer > Nouveau deploiement > Application Web
 *    - Executer en tant que : Moi
 *    - Qui a acces : Tout le monde
 * 4) Copier le lien (.../exec) et le mettre dans config.js (API_URL)
 *
 * Roles : admin (tout), agent (colis + affectation), livreur (ses colis), vendeur (ses colis + balance)
 */

const SHEET_TEAM = 'Equipe';
const SHEET_ORDERS = 'Colis';
const SHEET_CITIES = 'Villes';
const SHEET_LOG = 'Historique';

const TEAM_HEADERS = ['id', 'nom', 'societe', 'telephone', 'role', 'code', 'actif', 'cree_le'];
const ORDER_HEADERS = ['id', 'date', 'vendeur_id', 'vendeur_nom', 'client', 'telephone', 'ville', 'adresse', 'produit', 'quantite', 'prix', 'frais', 'livreur_id', 'livreur_nom', 'statut', 'note', 'maj_le', 'maj_par'];
const CITY_HEADERS = ['ville', 'frais'];
const LOG_HEADERS = ['date', 'colis_id', 'action', 'par', 'details'];

const STATUSES = ['nouvelle', 'ramasse', 'en_cours', 'livree', 'reportee', 'injoignable', 'retournee', 'annulee'];
const ROLES = ['admin', 'agent', 'livreur', 'vendeur'];
const TOKEN_DAYS = 30;
const DEFAULT_CITIES = [
  ['Casablanca', 20], ['Rabat', 35], ['Sale', 35], ['Temara', 35], ['Mohammedia', 30], ['Marrakech', 35],
  ['Fes', 35], ['Meknes', 35], ['Tanger', 35], ['Tetouan', 35], ['Agadir', 35], ['Oujda', 40],
  ['Kenitra', 35], ['El Jadida', 35], ['Settat', 35], ['Beni Mellal', 40], ['Nador', 40], ['Safi', 35],
  ['Khouribga', 40], ['Laayoune', 50]
];

/* ======================= SETUP (a lancer une fois) ======================= */

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const team = ensureSheet_(ss, SHEET_TEAM, TEAM_HEADERS);
  const orders = ensureSheet_(ss, SHEET_ORDERS, ORDER_HEADERS);
  const cities = ensureSheet_(ss, SHEET_CITIES, CITY_HEADERS);
  ensureSheet_(ss, SHEET_LOG, LOG_HEADERS);

  team.getRange('D:D').setNumberFormat('@');
  team.getRange('F:F').setNumberFormat('@');
  orders.getRange('F:F').setNumberFormat('@');

  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (team.getLastRow() < 2) {
    team.appendRow(['U1', 'Admin', '', "'0600000000", 'admin', "'1234", true, new Date()]);
    props.setProperty('SEQ_USER', '1');
  }
  if (!props.getProperty('SEQ_ORDER')) props.setProperty('SEQ_ORDER', '0');
  if (cities.getLastRow() < 2) {
    cities.getRange(2, 1, DEFAULT_CITIES.length, 2).setValues(DEFAULT_CITIES);
  }

  ['Sheet1', 'Feuille 1', 'Feuille1'].forEach(function (n) {
    const s = ss.getSheetByName(n);
    if (s && s.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s);
  });

  Logger.log('OK. Admin : telephone 0600000000 / code 1234 (changez-les dans la feuille "Equipe").');
}

function ensureSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

/* ============================== ROUTER ============================== */

function doGet() { return json_({ ok: true, app: 'livraison-pro' }); }

function doPost(e) {
  let out;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = handle_(req);
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return json_(out);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function handle_(req) {
  if (req.action === 'login') return login_(req.telephone, req.code);
  if (req.action === 'track') return track_(req.id);

  const user = verify_(req.token);
  if (!user) return { ok: false, error: 'AUTH' };

  switch (req.action) {
    case 'me': return { ok: true, user: publicUser_(user) };
    case 'orders': return listOrders_(user, req);
    case 'saveOrder': return saveOrder_(user, req.order);
    case 'setStatus': return setStatus_(user, req.id, req.statut, req.note);
    case 'team': return listTeam_(user);
    case 'saveMember': return saveMember_(user, req.member);
    case 'cities': return { ok: true, cities: cities_() };
    case 'history': return history_(user, req.id);
  }
  return { ok: false, error: 'UNKNOWN_ACTION' };
}

/* ============================== AUTH ============================== */

function login_(tel, code) {
  const phone = normPhone_(tel);
  const c = String(code || '').trim();
  if (!phone || !c) return { ok: false, error: 'BAD_LOGIN' };
  const u = readTable_(SHEET_TEAM).rows.find(function (r) {
    return normPhone_(r.telephone) === phone && String(r.code).trim() === c && isActive_(r.actif);
  });
  if (!u) { Utilities.sleep(800); return { ok: false, error: 'BAD_LOGIN' }; }
  return { ok: true, token: makeToken_(u.id), user: publicUser_(u) };
}

function makeToken_(uid) {
  const payload = uid + '|' + (Date.now() + TOKEN_DAYS * 86400000);
  return Utilities.base64EncodeWebSafe(payload) + '.' + sign_(payload);
}

function sign_(s) {
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret) throw new Error('SETUP_REQUIRED');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, secret));
}

function verify_(token) {
  if (!token) return null;
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  let payload;
  try { payload = Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString(); } catch (e) { return null; }
  if (sign_(payload) !== parts[1]) return null;
  const bits = payload.split('|');
  if (Date.now() > Number(bits[1])) return null;
  const u = readTable_(SHEET_TEAM).rows.find(function (r) { return String(r.id) === bits[0]; });
  return u && isActive_(u.actif) ? u : null;
}

function publicUser_(u) {
  return { id: String(u.id), nom: String(u.nom), societe: String(u.societe || ''), telephone: String(u.telephone), role: roleOf_(u) };
}
function roleOf_(u) {
  const r = String(u.role || '').toLowerCase().trim();
  return ROLES.indexOf(r) >= 0 ? r : 'livreur';
}
function isAdmin_(u) { return roleOf_(u) === 'admin'; }
function isStaff_(u) { const r = roleOf_(u); return r === 'admin' || r === 'agent'; }
function isLivreur_(u) { return roleOf_(u) === 'livreur'; }
function isVendeur_(u) { return roleOf_(u) === 'vendeur'; }

function canSee_(user, r) {
  if (isStaff_(user)) return true;
  if (isLivreur_(user)) return String(r.livreur_id) === String(user.id);
  if (isVendeur_(user)) return String(r.vendeur_id) === String(user.id);
  return false;
}

/* ============================== COLIS ============================== */

function listOrders_(user, req) {
  const t = readTable_(SHEET_ORDERS);
  const from = req.from ? new Date(req.from + 'T00:00:00') : null;
  const to = req.to ? new Date(req.to + 'T23:59:59') : null;
  const rows = t.rows.filter(function (r) {
    if (!r.id) return false;
    const d = r.date instanceof Date ? r.date : new Date(r.date);
    if (from && d < from) return false;
    if (to && d > to) return false;
    return canSee_(user, r);
  });
  rows.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
  return { ok: true, orders: rows.map(cleanOrder_) };
}

function cleanOrder_(r) {
  const o = {};
  ORDER_HEADERS.forEach(function (h) { o[h] = r[h] instanceof Date ? r[h].toISOString() : (r[h] === undefined ? '' : r[h]); });
  return o;
}

function saveOrder_(user, o) {
  if (isLivreur_(user)) return { ok: false, error: 'FORBIDDEN' };
  if (!o || !str_(o.client) || !str_(o.telephone) || !str_(o.ville)) return { ok: false, error: 'MISSING_FIELDS' };

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const t = readTable_(SHEET_ORDERS);
    const team = readTable_(SHEET_TEAM).rows;
    const byId = function (id) { return team.find(function (m) { return id && String(m.id) === String(id); }); };
    const existing = o.id ? t.rows.find(function (x) { return String(x.id) === String(o.id); }) : null;
    if (o.id && !existing) return { ok: false, error: 'NOT_FOUND' };

    const vendeur = isVendeur_(user) ? user : byId(o.vendeur_id);
    if (isVendeur_(user) && existing && (String(existing.vendeur_id) !== String(user.id) || existing.statut !== 'nouvelle')) {
      return { ok: false, error: 'LOCKED' };
    }

    const cityFee = feeFor_(o.ville);
    const fields = {
      vendeur_id: vendeur ? String(vendeur.id) : '',
      vendeur_nom: vendeur ? String(vendeur.societe || vendeur.nom) : '',
      client: str_(o.client),
      telephone: text_(o.telephone),
      ville: str_(o.ville),
      adresse: str_(o.adresse),
      produit: str_(o.produit),
      quantite: num_(o.quantite, 1),
      prix: num_(o.prix, 0),
      frais: isStaff_(user) && str_(o.frais) !== '' ? num_(o.frais, cityFee) : cityFee,
      note: str_(o.note),
      maj_le: new Date(),
      maj_par: String(user.nom)
    };
    if (isStaff_(user)) {
      const liv = byId(o.livreur_id);
      fields.livreur_id = liv ? String(liv.id) : '';
      fields.livreur_nom = liv ? String(liv.nom) : '';
      if (o.statut && STATUSES.indexOf(o.statut) >= 0) fields.statut = o.statut;
    }

    if (existing) {
      const merged = Object.assign({}, existing, fields);
      t.sheet.getRange(existing._row, 1, 1, t.headers.length).setValues([t.headers.map(function (h) {
        return merged[h] === undefined ? '' : merged[h];
      })]);
      log_(existing.id, 'modification', user.nom, fields.statut || '');
      return { ok: true, id: String(existing.id) };
    }

    const id = nextId_('SEQ_ORDER', 'LP', 6);
    const row = Object.assign({ id: id, date: new Date(), statut: 'nouvelle', livreur_id: '', livreur_nom: '' }, fields);
    t.sheet.appendRow(t.headers.map(function (h) { return row[h] === undefined ? '' : row[h]; }));
    log_(id, 'creation', user.nom, '');
    return { ok: true, id: id };
  } finally {
    lock.releaseLock();
  }
}

function setStatus_(user, id, statut, note) {
  if (STATUSES.indexOf(statut) < 0) return { ok: false, error: 'BAD_STATUS' };
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const t = readTable_(SHEET_ORDERS);
    const r = t.rows.find(function (x) { return String(x.id) === String(id); });
    if (!r) return { ok: false, error: 'NOT_FOUND' };
    if (!canSee_(user, r)) return { ok: false, error: 'FORBIDDEN' };
    if (isVendeur_(user) && !(statut === 'annulee' && r.statut === 'nouvelle')) return { ok: false, error: 'FORBIDDEN' };
    const col = function (h) { return t.headers.indexOf(h) + 1; };
    const now = new Date();
    t.sheet.getRange(r._row, col('statut')).setValue(statut);
    if (str_(note)) t.sheet.getRange(r._row, col('note')).setValue(str_(note));
    t.sheet.getRange(r._row, col('maj_le')).setValue(now);
    t.sheet.getRange(r._row, col('maj_par')).setValue(String(user.nom));
    log_(id, 'statut:' + statut, user.nom, str_(note));
    return { ok: true, maj_le: now.toISOString(), maj_par: String(user.nom) };
  } finally {
    lock.releaseLock();
  }
}

function history_(user, id) {
  const o = readTable_(SHEET_ORDERS).rows.find(function (x) { return String(x.id) === String(id); });
  if (!o || !canSee_(user, o)) return { ok: false, error: 'FORBIDDEN' };
  return { ok: true, history: logFor_(id, true) };
}

/* Suivi public : seulement le statut et les dates (pas de telephone ni adresse) */
function track_(id) {
  const code = str_(id).toUpperCase();
  if (!code) return { ok: false, error: 'NOT_FOUND' };
  const o = readTable_(SHEET_ORDERS).rows.find(function (x) { return String(x.id).toUpperCase() === code; });
  if (!o) { Utilities.sleep(500); return { ok: false, error: 'NOT_FOUND' }; }
  return {
    ok: true,
    colis: { id: String(o.id), ville: String(o.ville), statut: String(o.statut), date: iso_(o.date), maj_le: iso_(o.maj_le) },
    history: logFor_(o.id, false)
  };
}

function logFor_(id, withNames) {
  return readTable_(SHEET_LOG).rows
    .filter(function (r) { return String(r.colis_id) === String(id); })
    .map(function (r) {
      const h = { date: iso_(r.date), action: String(r.action) };
      if (withNames) { h.par = String(r.par); h.details = String(r.details || ''); }
      return h;
    });
}

function log_(id, action, par, details) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_LOG);
  if (sh) sh.appendRow([new Date(), id, action, par, details || '']);
}

/* ============================== VILLES ============================== */

function cities_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_CITIES);
  if (!sh) return [];
  return readTable_(SHEET_CITIES).rows
    .filter(function (r) { return str_(r.ville); })
    .map(function (r) { return { ville: str_(r.ville), frais: num_(r.frais, 0) }; });
}

function feeFor_(ville) {
  const v = str_(ville).toLowerCase();
  const c = cities_().find(function (x) { return x.ville.toLowerCase() === v; });
  return c ? c.frais : 0;
}

/* ============================== EQUIPE ============================== */

function listTeam_(user) {
  if (!isStaff_(user)) return { ok: true, team: [] };
  const team = readTable_(SHEET_TEAM).rows
    .filter(function (r) { return r.id; })
    .map(function (r) {
      return { id: String(r.id), nom: String(r.nom), societe: String(r.societe || ''), telephone: String(r.telephone), role: roleOf_(r), actif: isActive_(r.actif) };
    });
  return { ok: true, team: team };
}

function saveMember_(user, m) {
  if (!isAdmin_(user)) return { ok: false, error: 'FORBIDDEN' };
  if (!m || !str_(m.nom) || !normPhone_(m.telephone)) return { ok: false, error: 'MISSING_FIELDS' };
  const role = ROLES.indexOf(m.role) >= 0 ? m.role : 'livreur';

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const t = readTable_(SHEET_TEAM);
    const dup = t.rows.find(function (r) {
      return normPhone_(r.telephone) === normPhone_(m.telephone) && String(r.id) !== String(m.id || '');
    });
    if (dup) return { ok: false, error: 'DUP_PHONE' };

    if (m.id) {
      const r = t.rows.find(function (x) { return String(x.id) === String(m.id); });
      if (!r) return { ok: false, error: 'NOT_FOUND' };
      if (String(r.id) === String(user.id) && (m.actif === false || role !== 'admin')) return { ok: false, error: 'SELF_LOCK' };
      const merged = Object.assign({}, r, {
        nom: str_(m.nom), societe: str_(m.societe), telephone: text_(m.telephone), role: role,
        code: str_(m.code) ? text_(m.code) : text_(r.code), actif: m.actif !== false
      });
      t.sheet.getRange(r._row, 1, 1, t.headers.length).setValues([t.headers.map(function (h) {
        return merged[h] === undefined ? '' : merged[h];
      })]);
      return { ok: true, id: String(m.id) };
    }

    if (!str_(m.code)) return { ok: false, error: 'MISSING_CODE' };
    const id = nextId_('SEQ_USER', 'U', 0);
    const row = { id: id, nom: str_(m.nom), societe: str_(m.societe), telephone: text_(m.telephone), role: role, code: text_(m.code), actif: m.actif !== false, cree_le: new Date() };
    t.sheet.appendRow(t.headers.map(function (h) { return row[h] === undefined ? '' : row[h]; }));
    return { ok: true, id: id };
  } finally {
    lock.releaseLock();
  }
}

/* ============================== HELPERS ============================== */

function readTable_(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error('SETUP_REQUIRED');
  const values = sh.getDataRange().getValues();
  const headers = (values.shift() || []).map(String);
  const rows = values.map(function (r, i) {
    const o = { _row: i + 2 };
    headers.forEach(function (h, j) { o[h] = r[j]; });
    return o;
  });
  return { sheet: sh, headers: headers, rows: rows };
}

function nextId_(key, prefix, pad) {
  const p = PropertiesService.getScriptProperties();
  const n = Number(p.getProperty(key) || '0') + 1;
  p.setProperty(key, String(n));
  return prefix + (pad ? ('0000000000' + n).slice(-pad) : String(n));
}

function iso_(d) { return d instanceof Date ? d.toISOString() : String(d || ''); }
function normPhone_(p) { return String(p || '').replace(/\D/g, '').slice(-9); }
function isActive_(v) { return v === true || ['TRUE', '1', 'OUI', 'YES', 'VRAI'].indexOf(String(v).toUpperCase().trim()) >= 0; }
function str_(v) { return String(v === undefined || v === null ? '' : v).trim(); }
function text_(v) { const s = str_(v); return s ? "'" + s : ''; }
function num_(v, d) {
  const s = str_(v);
  const n = Number(s.replace(',', '.'));
  return s !== '' && isFinite(n) ? n : d;
}
