/* Livraison Pro - Frontend (HTML/CSS/JS, sans framework) */
(function () {
  'use strict';

  var CFG = window.APP_CONFIG || {};
  var LS = window.localStorage;
  var STATUSES = ['nouvelle', 'ramasse', 'en_cours', 'livree', 'reportee', 'injoignable', 'retournee', 'annulee'];
  var COLORS = { nouvelle: '#4f46e5', ramasse: '#7c3aed', en_cours: '#2563eb', livree: '#16a34a', reportee: '#d97706', injoignable: '#ea580c', retournee: '#dc2626', annulee: '#64748b' };
  var NOTE_STATUSES = ['reportee', 'injoignable', 'retournee', 'annulee'];

  /* ------------------------------ Traductions ------------------------------ */
  var T = {
    ar: {
      appTitle: 'منصة التوصيل', welcome: 'فضاء التتبع والعمليات',
      heroTitle: 'سيّر الطرود ديالك والفريق ديالك من بلاصة وحدة',
      heroText: 'سجّل الطرود، وزّعها على الموزعين، وتبّع كل مرحلة ديال التوصيل حتى للتحصيل.',
      f1: 'تسجيل وتتبع الطرود فالوقت الحقيقي', f2: 'توزيع الطرود على الموزعين', f3: 'إحصائيات والمبالغ المحصلة', f4: 'كيخدم مزيان فالتيليفون',
      login: 'تسجيل الدخول', loginSub: 'دخل برقم الهاتف والكود السري ديالك', phone: 'رقم الهاتف', code: 'الكود السري', apiUrl: 'رابط Apps Script',
      trackTitle: 'تتبع طرد', trackPh: 'رمز الطرد، مثلا LP000123', track: 'تتبع',
      logout: 'خروج', refresh: 'تحديث', lang: 'Français',
      dashboard: 'لوحة القيادة', orders: 'الطرود', team: 'الفريق والعملاء', tariffs: 'المدن والأثمنة',
      newOrder: 'طرد جديد', editOrder: 'تعديل الطرد', search: 'قلب: رمز، عميل، هاتف، مدينة...',
      all: 'الكل', allCouriers: 'جميع الموزعين', allSellers: 'جميع البائعين', unassigned: 'بلا موزع',
      p1: 'اليوم', p7: '7 أيام', p30: '30 يوم', pall: 'كلشي',
      id: 'الرمز', date: 'التاريخ', client: 'المستلم', city: 'المدينة', address: 'العنوان', product: 'المنتوج', qty: 'الكمية',
      price: 'المبلغ (الدفع عند الاستلام)', fee: 'ثمن التوصيل', courier: 'الموزع', seller: 'البائع', none: 'بلا', note: 'ملاحظة', status: 'الحالة', actions: 'إجراءات',
      save: 'حفظ', cancel: 'إلغاء', close: 'سد', edit: 'تعديل', call: 'اتصل', whatsapp: 'واتساب', print: 'طباعة', history: 'السجل',
      total: 'مجموع الطرود', delivered: 'تم التوصيل', inProgress: 'فالطريق', returned: 'مرتجعة', collected: 'المبالغ المحصلة', fees: 'مصاريف التوصيل',
      net: 'الصافي للبائع', rate: 'نسبة التوصيل', byStatus: 'حسب الحالة', byCourier: 'حسب الموزع', bySeller: 'حسب البائع',
      assigned: 'مكلف', noOrders: 'ماكاين حتى طرد', loading: 'كنحمّل...',
      name: 'الاسم', company: 'الشركة / المتجر', role: 'الدور', active: 'مفعل', inactive: 'موقوف', addMember: 'زيد شخص', editMember: 'تعديل',
      codeKeep: 'خليه خاوي إلا مابغيتيش تبدلو', defaultFee: 'ثمن التوصيل الافتراضي',
      tariffsHint: 'باش تبدل المدن ولا الأثمنة، بدلهم فالورقة "Villes" فـ Google Sheets.',
      notePrompt: 'زيد ملاحظة (اختياري):', saved: 'تسجل بنجاح', updated: 'تبدلات الحالة', courierSel: 'اختار الموزع',
      s_nouvelle: 'جديد', s_ramasse: 'تم الاستلام', s_en_cours: 'فالطريق', s_livree: 'تم التوصيل', s_reportee: 'مؤجل', s_injoignable: 'ما كيجاوبش', s_retournee: 'مرتجع', s_annulee: 'ملغى',
      r_admin: 'مدير', r_agent: 'مسير', r_livreur: 'موزع', r_vendeur: 'بائع',
      h_creation: 'تسجيل الطرد', h_modification: 'تعديل',
      e_BAD_LOGIN: 'رقم الهاتف ولا الكود غالط', e_AUTH: 'خاصك تعاود تدخل', e_FORBIDDEN: 'ماعندكش الصلاحية', e_NOT_FOUND: 'ما لقيناش هاد الطرد',
      e_MISSING_FIELDS: 'عمّر الخانات الضرورية', e_MISSING_CODE: 'دخل الكود السري', e_DUP_PHONE: 'هاد الرقم ديجا مسجل', e_LOCKED: 'ماتقدرش تعدل طرد خرج من "جديد"',
      e_SELF_LOCK: 'ماتقدرش توقف ولا تبدل الدور ديالك', e_SETUP_REQUIRED: 'خاصك تشغل setup ف Apps Script', e_noapi: 'خاص تحط رابط Apps Script', e_net: 'مشكل فالاتصال، عاود',
      required: 'ضروري'
    },
    fr: {
      appTitle: 'Plateforme de livraison', welcome: 'Espace suivi et operations',
      heroTitle: 'Pilotez vos colis et votre equipe depuis un seul endroit',
      heroText: 'Enregistrez les colis, affectez-les aux livreurs et suivez chaque etape jusqu\'a l\'encaissement.',
      f1: 'Suivi des colis en temps reel', f2: 'Affectation aux livreurs', f3: 'Statistiques et encaissements', f4: 'Optimise pour mobile',
      login: 'Connexion', loginSub: 'Connectez-vous avec votre telephone et votre code', phone: 'Telephone', code: 'Code secret', apiUrl: 'Lien Apps Script',
      trackTitle: 'Suivre un colis', trackPh: 'Code du colis, ex. LP000123', track: 'Suivre',
      logout: 'Deconnexion', refresh: 'Actualiser', lang: 'العربية',
      dashboard: 'Tableau de bord', orders: 'Colis', team: 'Equipe et clients', tariffs: 'Villes et tarifs',
      newOrder: 'Nouveau colis', editOrder: 'Modifier le colis', search: 'Rechercher : code, client, tel, ville...',
      all: 'Tous', allCouriers: 'Tous les livreurs', allSellers: 'Tous les vendeurs', unassigned: 'Sans livreur',
      p1: 'Aujourd\'hui', p7: '7 jours', p30: '30 jours', pall: 'Tout',
      id: 'Code', date: 'Date', client: 'Destinataire', city: 'Ville', address: 'Adresse', product: 'Produit', qty: 'Qte',
      price: 'Montant (COD)', fee: 'Frais de livraison', courier: 'Livreur', seller: 'Vendeur', none: 'Aucun', note: 'Note', status: 'Statut', actions: 'Actions',
      save: 'Enregistrer', cancel: 'Annuler', close: 'Fermer', edit: 'Modifier', call: 'Appeler', whatsapp: 'WhatsApp', print: 'Imprimer', history: 'Historique',
      total: 'Total colis', delivered: 'Livres', inProgress: 'En cours', returned: 'Retournes', collected: 'Montant encaisse', fees: 'Frais de livraison',
      net: 'Net vendeur', rate: 'Taux de livraison', byStatus: 'Par statut', byCourier: 'Par livreur', bySeller: 'Par vendeur',
      assigned: 'Affectes', noOrders: 'Aucun colis', loading: 'Chargement...',
      name: 'Nom', company: 'Societe / boutique', role: 'Role', active: 'Actif', inactive: 'Desactive', addMember: 'Ajouter', editMember: 'Modifier',
      codeKeep: 'Laisser vide pour ne pas changer', defaultFee: 'Frais par defaut',
      tariffsHint: 'Pour modifier les villes ou les tarifs, editez la feuille "Villes" dans Google Sheets.',
      notePrompt: 'Ajouter une note (optionnel) :', saved: 'Enregistre', updated: 'Statut mis a jour', courierSel: 'Choisir le livreur',
      s_nouvelle: 'Nouveau', s_ramasse: 'Ramasse', s_en_cours: 'En cours', s_livree: 'Livre', s_reportee: 'Reporte', s_injoignable: 'Injoignable', s_retournee: 'Retourne', s_annulee: 'Annule',
      r_admin: 'Admin', r_agent: 'Agent', r_livreur: 'Livreur', r_vendeur: 'Vendeur',
      h_creation: 'Colis cree', h_modification: 'Modification',
      e_BAD_LOGIN: 'Telephone ou code incorrect', e_AUTH: 'Veuillez vous reconnecter', e_FORBIDDEN: 'Action non autorisee', e_NOT_FOUND: 'Colis introuvable',
      e_MISSING_FIELDS: 'Remplissez les champs obligatoires', e_MISSING_CODE: 'Saisissez un code secret', e_DUP_PHONE: 'Ce numero existe deja', e_LOCKED: 'Colis non modifiable apres "Nouveau"',
      e_SELF_LOCK: 'Vous ne pouvez pas desactiver ou changer votre propre role', e_SETUP_REQUIRED: 'Lancez setup dans Apps Script', e_noapi: 'Ajoutez le lien Apps Script', e_net: 'Probleme de connexion, reessayez',
      required: 'obligatoire'
    }
  };

  /* ------------------------------ Etat ------------------------------ */
  var state = {
    lang: LS.getItem('lp_lang') || 'ar',
    token: LS.getItem('lp_token') || '',
    user: safeJSON(LS.getItem('lp_user')),
    view: 'orders',
    orders: [], team: [], cities: [],
    loading: false,
    f: { q: '', status: 'all', courier: 'all', seller: 'all', period: '7' }
  };

  var app = document.getElementById('app');
  var modal = document.getElementById('modal');

  /* ------------------------------ Utilitaires ------------------------------ */
  function safeJSON(s) { try { return JSON.parse(s || 'null'); } catch (e) { return null; } }
  function t(k) { var d = T[state.lang] || T.ar; return d[k] !== undefined ? d[k] : (T.ar[k] !== undefined ? T.ar[k] : k); }
  function st(s) { return t('s_' + s); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function money(n) { return num(n).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' ' + (CFG.CURRENCY || 'DH'); }
  function fmtDate(d) {
    if (!d) return '';
    var x = new Date(d); if (isNaN(x)) return esc(d);
    return x.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + x.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function role() { return state.user ? state.user.role : ''; }
  function isStaff() { return role() === 'admin' || role() === 'agent'; }
  function isAdmin() { return role() === 'admin'; }
  function isLivreur() { return role() === 'livreur'; }
  function isVendeur() { return role() === 'vendeur'; }
  function apiUrl() { return String(CFG.API_URL || LS.getItem('lp_api') || '').trim(); }
  function waLink(p) {
    var d = String(p || '').replace(/\D/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.indexOf('0') === 0) d = '212' + d.slice(1);
    return 'https://wa.me/' + d;
  }
  function errMsg(code) { var k = 'e_' + code; var m = t(k); return m === k ? String(code) : m; }

  var ICON = {
    truck: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    home: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    box: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>',
    users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.9.8 3.1 2.6 3.5 5.2"/></svg>',
    map: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>',
    refresh: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
    out: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/></svg>',
    check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };

  /* ------------------------------ API ------------------------------ */
  function api(action, data) {
    var url = apiUrl();
    if (!url) return Promise.reject(new Error(t('e_noapi')));
    var body = Object.assign({ action: action, token: state.token }, data || {});
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .catch(function () { throw new Error(t('e_net')); })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) {
          if (j.error === 'AUTH') logout(true);
          throw new Error(errMsg(j.error));
        }
        return j;
      });
  }

  function periodRange() {
    var p = state.f.period;
    if (p === 'all') return {};
    var d = new Date(); d.setDate(d.getDate() - (Number(p) - 1));
    return { from: ymd(d), to: ymd(new Date()) };
  }

  function loadData(silent) {
    if (!silent) { state.loading = true; render(); }
    var calls = [api('orders', periodRange())];
    calls.push(isStaff() ? api('team') : Promise.resolve({ team: [] }));
    calls.push(state.cities.length ? Promise.resolve({ cities: state.cities }) : api('cities'));
    return Promise.all(calls).then(function (res) {
      state.orders = res[0].orders || [];
      state.team = res[1].team || [];
      state.cities = res[2].cities || [];
    }).catch(function (e) { toast(e.message, true); })
      .then(function () { state.loading = false; if (!modalOpen()) render(); });
  }

  /* ------------------------------ UI helpers ------------------------------ */
  var toastTimer;
  function toast(msg, isErr) {
    var el = document.getElementById('toast');
    el.textContent = msg; el.className = 'toast' + (isErr ? ' err' : '');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.className = 'toast hidden'; }, 3200);
  }
  function openModal(html) { modal.innerHTML = '<div class="box">' + html + '</div>'; modal.classList.remove('hidden'); }
  function closeModal() { modal.classList.add('hidden'); modal.innerHTML = ''; }
  function modalOpen() { return !modal.classList.contains('hidden'); }
  function badge(s) { return '<span class="badge b-' + esc(s) + '">' + esc(st(s)) + '</span>'; }
  function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function couriers() { return state.team.filter(function (m) { return m.role === 'livreur' && m.actif; }); }
  function sellers() { return state.team.filter(function (m) { return m.role === 'vendeur' && m.actif; }); }

  /* ------------------------------ Rendu ------------------------------ */
  function render() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = (CFG.APP_NAME || 'Livraison Pro') + ' - ' + t('appTitle');
    if (!state.token || !state.user) { app.innerHTML = loginView(); return; }
    app.innerHTML = shellView();
    if (state.view === 'orders') fillOrders();
  }

  function navItems() {
    var items = [['dashboard', 'home'], ['orders', 'box']];
    if (isAdmin()) items.push(['team', 'users']);
    if (!isLivreur()) items.push(['tariffs', 'map']);
    return items;
  }

  function loginView() {
    var needApi = !CFG.API_URL;
    return '<div class="login-page">' +
      '<aside class="login-side"><div class="brand"><span class="logo">' + ICON.truck + '</span>' + esc(CFG.APP_NAME || 'Livraison Pro') + '</div>' +
      '<div style="position:relative;z-index:1"><h1>' + esc(t('heroTitle')) + '</h1><p>' + esc(t('heroText')) + '</p>' +
      '<div class="feats">' + ['f1', 'f2', 'f3', 'f4'].map(function (k) { return '<div class="feat">' + ICON.check + '<span>' + esc(t(k)) + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="small" style="color:#cbd5e1;position:relative;z-index:1">&copy; ' + new Date().getFullYear() + ' ' + esc(CFG.APP_NAME || 'Livraison Pro') + '</div></aside>' +
      '<main class="login-main">' +
      '<div style="align-self:flex-end"><button class="btn ghost sm" data-act="lang">' + esc(t('lang')) + '</button></div>' +
      '<form class="card login-card" id="loginForm"><h2>' + esc(t('welcome')) + '</h2><p class="sub">' + esc(t('loginSub')) + '</p>' +
      (needApi ? '<div class="field"><label>' + esc(t('apiUrl')) + '</label><input class="inp ltr" name="api" value="' + esc(LS.getItem('lp_api') || '') + '" placeholder="https://script.google.com/macros/s/.../exec" required></div>' : '') +
      '<div class="field"><label>' + esc(t('phone')) + '</label><input class="inp ltr" name="telephone" type="tel" inputmode="tel" autocomplete="username" placeholder="06XXXXXXXX" required></div>' +
      '<div class="field"><label>' + esc(t('code')) + '</label><input class="inp ltr" name="code" type="password" autocomplete="current-password" required></div>' +
      '<button class="btn block" type="submit">' + esc(t('login')) + '</button></form>' +
      '<form class="card track-card" id="trackForm"><b>' + esc(t('trackTitle')) + '</b>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><input class="inp ltr" name="code" placeholder="' + esc(t('trackPh')) + '" required><button class="btn dark" type="submit">' + esc(t('track')) + '</button></div>' +
      '<div class="track-res" id="trackRes"></div></form>' +
      '</main></div>';
  }

  function shellView() {
    var titles = { dashboard: t('dashboard'), orders: t('orders'), team: t('team'), tariffs: t('tariffs') };
    var nav = navItems().map(function (n) {
      return '<button class="' + (state.view === n[0] ? 'on' : '') + '" data-act="view" data-v="' + n[0] + '">' + ICON[n[1]] + '<span>' + esc(titles[n[0]]) + '</span></button>';
    }).join('');
    var body = state.loading && !state.orders.length ? '<div class="empty">' + esc(t('loading')) + '</div>' :
      state.view === 'dashboard' ? dashboardView() :
      state.view === 'team' ? teamView() :
      state.view === 'tariffs' ? tariffsView() : ordersView();
    var canCreate = !isLivreur() && state.view === 'orders';
    return '<div class="layout">' +
      '<aside class="side"><div class="brand"><span class="logo">' + ICON.truck + '</span>' + esc(CFG.APP_NAME || 'Livraison Pro') + '</div>' +
      '<nav class="nav">' + nav + '</nav>' +
      '<div class="who"><b>' + esc(state.user.nom) + '</b>' + esc(t('r_' + role())) + '</div></aside>' +
      '<div class="main"><header class="top"><h1>' + esc(titles[state.view]) + '</h1><div class="acts">' +
      (canCreate ? '<button class="btn" data-act="new">' + ICON.plus + '<span>' + esc(t('newOrder')) + '</span></button>' : '') +
      '<button class="icon-btn" title="' + esc(t('refresh')) + '" data-act="refresh">' + ICON.refresh + '</button>' +
      '<button class="btn ghost sm" data-act="lang">' + esc(t('lang')) + '</button>' +
      '<button class="icon-btn" title="' + esc(t('logout')) + '" data-act="logout">' + ICON.out + '</button></div></header>' +
      '<section class="content">' + body + '</section></div>' +
      '<nav class="bottom-nav">' + nav + '</nav></div>';
  }

  function periodSelect() {
    return '<select class="sel sm" data-filter="period">' +
      opt('1', t('p1'), state.f.period) + opt('7', t('p7'), state.f.period) + opt('30', t('p30'), state.f.period) + opt('all', t('pall'), state.f.period) + '</select>';
  }

  /* ---------- Colis ---------- */
  function ordersView() {
    var tools = '<div class="toolbar">' +
      '<input class="inp" id="q" placeholder="' + esc(t('search')) + '" value="' + esc(state.f.q) + '">' + periodSelect();
    if (isStaff()) {
      tools += '<select class="sel sm" data-filter="courier">' + opt('all', t('allCouriers'), state.f.courier) + opt('none', t('unassigned'), state.f.courier) +
        couriers().map(function (c) { return opt(c.id, c.nom, state.f.courier); }).join('') + '</select>';
      if (sellers().length) {
        tools += '<select class="sel sm" data-filter="seller">' + opt('all', t('allSellers'), state.f.seller) +
          sellers().map(function (s) { return opt(s.id, s.societe || s.nom, state.f.seller); }).join('') + '</select>';
      }
    }
    tools += '</div>';
    return tools + '<div class="chips" id="chips"></div><div id="list"></div>';
  }

  function baseFiltered() {
    var q = state.f.q.trim().toLowerCase();
    return state.orders.filter(function (o) {
      if (state.f.courier === 'none' && o.livreur_id) return false;
      if (state.f.courier !== 'all' && state.f.courier !== 'none' && String(o.livreur_id) !== state.f.courier) return false;
      if (state.f.seller !== 'all' && String(o.vendeur_id) !== state.f.seller) return false;
      if (!q) return true;
      return [o.id, o.client, o.telephone, o.ville, o.adresse, o.produit, o.livreur_nom, o.vendeur_nom].join(' ').toLowerCase().indexOf(q) >= 0;
    });
  }

  function fillOrders() {
    var base = baseFiltered();
    var counts = {}; base.forEach(function (o) { counts[o.statut] = (counts[o.statut] || 0) + 1; });
    var chips = '<button class="chip ' + (state.f.status === 'all' ? 'on' : '') + '" data-act="chip" data-s="all">' + esc(t('all')) + '<span>' + base.length + '</span></button>' +
      STATUSES.map(function (s) {
        return '<button class="chip ' + (state.f.status === s ? 'on' : '') + '" data-act="chip" data-s="' + s + '">' + esc(st(s)) + '<span>' + (counts[s] || 0) + '</span></button>';
      }).join('');
    var list = base.filter(function (o) { return state.f.status === 'all' || o.statut === state.f.status; });
    var chipsEl = document.getElementById('chips'); var listEl = document.getElementById('list');
    if (!chipsEl || !listEl) return;
    chipsEl.innerHTML = chips;
    if (!list.length) { listEl.innerHTML = '<div class="card empty">' + esc(state.loading ? t('loading') : t('noOrders')) + '</div>'; return; }
    listEl.innerHTML = '<div class="tbl-wrap orders"><table><thead><tr>' +
      '<th>' + esc(t('id')) + '</th><th>' + esc(t('client')) + '</th><th>' + esc(t('city')) + '</th><th>' + esc(t('product')) + '</th><th>' + esc(t('price')) + '</th>' +
      (isLivreur() ? '' : '<th>' + esc(t('courier')) + '</th>') + (isStaff() ? '<th>' + esc(t('seller')) + '</th>' : '') +
      '<th>' + esc(t('status')) + '</th><th>' + esc(t('actions')) + '</th></tr></thead><tbody>' +
      list.map(rowHtml).join('') + '</tbody></table></div>' +
      '<div class="cards">' + list.map(cardHtml).join('') + '</div>';
  }

  function statusControl(o) {
    if (isVendeur()) {
      return o.statut === 'nouvelle' ? '<button class="btn ghost sm" data-act="cancelOrder" data-id="' + esc(o.id) + '">' + esc(st('annulee')) + '</button>' : '';
    }
    return '<select class="sel sm" data-act="status" data-id="' + esc(o.id) + '">' + STATUSES.map(function (s) { return opt(s, st(s), o.statut); }).join('') + '</select>';
  }

  function actionsHtml(o) {
    var a = '';
    if (o.telephone && !isVendeur()) {
      a += '<a class="btn ghost sm" href="tel:' + esc(o.telephone) + '">' + esc(t('call')) + '</a>';
      a += '<a class="btn ghost sm" target="_blank" rel="noopener" href="' + esc(waLink(o.telephone)) + '">' + esc(t('whatsapp')) + '</a>';
    }
    a += statusControl(o);
    if (isStaff() || (isVendeur() && o.statut === 'nouvelle')) a += '<button class="btn ghost sm" data-act="edit" data-id="' + esc(o.id) + '">' + esc(t('edit')) + '</button>';
    a += '<button class="btn ghost sm" data-act="history" data-id="' + esc(o.id) + '">' + esc(t('history')) + '</button>';
    if (!isLivreur()) a += '<button class="btn ghost sm" data-act="print" data-id="' + esc(o.id) + '">' + esc(t('print')) + '</button>';
    return a;
  }

  function rowHtml(o) {
    return '<tr><td><div class="code">' + esc(o.id) + '</div><div class="small">' + fmtDate(o.date) + '</div></td>' +
      '<td><b>' + esc(o.client) + '</b><div><a class="lnk" href="tel:' + esc(o.telephone) + '">' + esc(o.telephone) + '</a></div></td>' +
      '<td>' + esc(o.ville) + '<div class="small">' + esc(o.adresse) + '</div></td>' +
      '<td>' + esc(o.produit) + (num(o.quantite) > 1 ? ' <span class="small">x' + esc(o.quantite) + '</span>' : '') + (o.note ? '<div class="small">' + esc(o.note) + '</div>' : '') + '</td>' +
      '<td><b>' + money(o.prix) + '</b><div class="small">' + esc(t('fee')) + ': ' + money(o.frais) + '</div></td>' +
      (isLivreur() ? '' : '<td>' + esc(o.livreur_nom || '-') + '</td>') +
      (isStaff() ? '<td>' + esc(o.vendeur_nom || '-') + '</td>' : '') +
      '<td>' + badge(o.statut) + '</td><td><div class="row-acts">' + actionsHtml(o) + '</div></td></tr>';
  }

  function cardHtml(o) {
    return '<article class="ocard"><div class="h"><span class="code">' + esc(o.id) + '</span>' + badge(o.statut) + '</div>' +
      '<div><b>' + esc(o.client) + '</b> <a class="lnk" href="tel:' + esc(o.telephone) + '">' + esc(o.telephone) + '</a></div>' +
      '<div class="muted">' + esc([o.ville, o.adresse].filter(Boolean).join(' - ')) + '</div>' +
      '<div>' + esc(o.produit) + (num(o.quantite) > 1 ? ' x' + esc(o.quantite) : '') + '</div>' +
      (o.note ? '<div class="small">' + esc(o.note) + '</div>' : '') +
      '<div class="f"><span class="price">' + money(o.prix) + '</span><span class="small">' + (isLivreur() ? fmtDate(o.date) : esc(o.livreur_nom || t('unassigned'))) + '</span></div>' +
      '<div class="acts">' + actionsHtml(o) + '</div></article>';
  }

  /* ---------- Tableau de bord ---------- */
  function dashboardView() {
    var os = state.orders;
    var c = {}; STATUSES.forEach(function (s) { c[s] = 0; });
    var collected = 0, fees = 0;
    os.forEach(function (o) {
      c[o.statut] = (c[o.statut] || 0) + 1;
      if (o.statut === 'livree') { collected += num(o.prix); fees += num(o.frais); }
    });
    var closed = c.livree + c.retournee + c.annulee;
    var rate = closed ? Math.round(c.livree * 100 / closed) : 0;
    var inProg = c.nouvelle + c.ramasse + c.en_cours + c.reportee + c.injoignable;

    var cards = [
      [t('total'), os.length, '#0b1f4d'], [t('delivered'), c.livree, COLORS.livree], [t('inProgress'), inProg, COLORS.en_cours],
      [t('returned'), c.retournee, COLORS.retournee], [t('collected'), money(collected), '#f97316'], [t('rate'), rate + '%', COLORS.ramasse]
    ];
    if (isVendeur()) cards.push([t('net'), money(collected - fees), '#16a34a']);
    else if (isStaff()) cards.push([t('fees'), money(fees), '#16a34a']);

    var html = '<div class="toolbar">' + periodSelect() + '</div><div class="stats">' +
      cards.map(function (x) { return '<div class="stat" style="--c:' + x[2] + '"><div class="k">' + esc(x[0]) + '</div><div class="v">' + esc(x[1]) + '</div></div>'; }).join('') + '</div>';

    var max = Math.max.apply(null, STATUSES.map(function (s) { return c[s]; }).concat([1]));
    html += '<div class="card"><h3 style="margin-top:0">' + esc(t('byStatus')) + '</h3><div class="bars">' +
      STATUSES.map(function (s) {
        return '<div class="bar-row"><span>' + esc(st(s)) + '</span><div class="bar"><i style="width:' + (c[s] * 100 / max) + '%;background:' + COLORS[s] + '"></i></div><b>' + c[s] + '</b></div>';
      }).join('') + '</div></div>';

    if (isStaff()) {
      html += groupTable(t('byCourier'), t('courier'), function (o) { return o.livreur_nom || t('unassigned'); });
      if (sellers().length) html += groupTable(t('bySeller'), t('seller'), function (o) { return o.vendeur_nom || '-'; });
    }
    return html;
  }

  function groupTable(title, colName, keyFn) {
    var g = {};
    state.orders.forEach(function (o) {
      var k = keyFn(o);
      var r = g[k] || (g[k] = { n: 0, liv: 0, ret: 0, amt: 0 });
      r.n++;
      if (o.statut === 'livree') { r.liv++; r.amt += num(o.prix); }
      if (o.statut === 'retournee') r.ret++;
    });
    var keys = Object.keys(g).sort(function (a, b) { return g[b].n - g[a].n; });
    if (!keys.length) return '';
    return '<div><h3>' + esc(title) + '</h3><div class="tbl-wrap"><table><thead><tr><th>' + esc(colName) + '</th><th>' + esc(t('assigned')) + '</th><th>' + esc(t('delivered')) +
      '</th><th>' + esc(t('returned')) + '</th><th>' + esc(t('rate')) + '</th><th>' + esc(t('collected')) + '</th></tr></thead><tbody>' +
      keys.map(function (k) {
        var r = g[k]; var cl = r.liv + r.ret;
        return '<tr><td><b>' + esc(k) + '</b></td><td>' + r.n + '</td><td>' + r.liv + '</td><td>' + r.ret + '</td><td>' + (cl ? Math.round(r.liv * 100 / cl) : 0) + '%</td><td>' + money(r.amt) + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }

  /* ---------- Equipe ---------- */
  function teamView() {
    var rows = state.team.map(function (m) {
      return '<tr><td><b>' + esc(m.nom) + '</b>' + (m.societe ? '<div class="small">' + esc(m.societe) + '</div>' : '') + '</td>' +
        '<td><span class="ltr">' + esc(m.telephone) + '</span></td><td><span class="role">' + esc(t('r_' + m.role)) + '</span></td>' +
        '<td>' + (m.actif ? '<span class="badge b-livree">' + esc(t('active')) + '</span>' : '<span class="badge b-annulee">' + esc(t('inactive')) + '</span>') + '</td>' +
        '<td><button class="btn ghost sm" data-act="editMember" data-id="' + esc(m.id) + '">' + esc(t('editMember')) + '</button></td></tr>';
    }).join('');
    return '<div class="toolbar"><button class="btn" data-act="newMember">' + ICON.plus + esc(t('addMember')) + '</button></div>' +
      '<div class="tbl-wrap"><table><thead><tr><th>' + esc(t('name')) + '</th><th>' + esc(t('phone')) + '</th><th>' + esc(t('role')) + '</th><th>' + esc(t('status')) + '</th><th></th></tr></thead><tbody>' +
      rows + '</tbody></table></div>';
  }

  /* ---------- Tarifs ---------- */
  function tariffsView() {
    return '<p class="muted">' + esc(t('tariffsHint')) + '</p><div class="tbl-wrap"><table><thead><tr><th>' + esc(t('city')) + '</th><th>' + esc(t('fee')) + '</th></tr></thead><tbody>' +
      state.cities.map(function (c) { return '<tr><td>' + esc(c.ville) + '</td><td><b>' + money(c.frais) + '</b></td></tr>'; }).join('') + '</tbody></table></div>';
  }

  /* ------------------------------ Formulaires ------------------------------ */
  function orderForm(o) {
    o = o || {};
    var cityOpts = '<datalist id="cityList">' + state.cities.map(function (c) { return '<option value="' + esc(c.ville) + '">'; }).join('') + '</datalist>';
    var html = '<h3>' + esc(o.id ? t('editOrder') + ' ' + o.id : t('newOrder')) + '</h3><form id="orderForm">' +
      '<input type="hidden" name="id" value="' + esc(o.id || '') + '">' +
      '<div class="grid2"><div class="field"><label>' + esc(t('client')) + ' *</label><input class="inp" name="client" required value="' + esc(o.client || '') + '"></div>' +
      '<div class="field"><label>' + esc(t('phone')) + ' *</label><input class="inp ltr" name="telephone" type="tel" required value="' + esc(o.telephone || '') + '"></div></div>' +
      '<div class="grid2"><div class="field"><label>' + esc(t('city')) + ' *</label><input class="inp" name="ville" list="cityList" required autocomplete="off" value="' + esc(o.ville || '') + '">' + cityOpts + '</div>' +
      '<div class="field"><label>' + esc(t('address')) + '</label><input class="inp" name="adresse" value="' + esc(o.adresse || '') + '"></div></div>' +
      '<div class="grid3"><div class="field"><label>' + esc(t('product')) + '</label><input class="inp" name="produit" value="' + esc(o.produit || '') + '"></div>' +
      '<div class="field"><label>' + esc(t('qty')) + '</label><input class="inp" name="quantite" type="number" min="1" value="' + esc(o.quantite || 1) + '"></div>' +
      '<div class="field"><label>' + esc(t('price')) + '</label><input class="inp" name="prix" type="number" min="0" step="0.01" value="' + esc(o.prix === undefined ? '' : o.prix) + '"></div></div>';
    if (isStaff()) {
      html += '<div class="grid3"><div class="field"><label>' + esc(t('fee')) + '</label><input class="inp" name="frais" type="number" min="0" step="0.01" placeholder="' + esc(t('defaultFee')) + '" value="' + esc(o.id ? o.frais : '') + '"></div>' +
        '<div class="field"><label>' + esc(t('courier')) + '</label><select class="sel" name="livreur_id">' + opt('', t('none'), o.livreur_id || '') +
        couriers().map(function (c) { return opt(c.id, c.nom, o.livreur_id || ''); }).join('') + '</select></div>' +
        '<div class="field"><label>' + esc(t('status')) + '</label><select class="sel" name="statut">' + STATUSES.map(function (s) { return opt(s, st(s), o.statut || 'nouvelle'); }).join('') + '</select></div></div>';
      if (sellers().length) {
        html += '<div class="field"><label>' + esc(t('seller')) + '</label><select class="sel" name="vendeur_id">' + opt('', t('none'), o.vendeur_id || '') +
          sellers().map(function (s) { return opt(s.id, s.societe || s.nom, o.vendeur_id || ''); }).join('') + '</select></div>';
      }
    }
    html += '<div class="field"><label>' + esc(t('note')) + '</label><textarea class="inp" name="note" rows="2">' + esc(o.note || '') + '</textarea></div>' +
      '<div class="foot"><button type="button" class="btn ghost" data-act="closeModal">' + esc(t('cancel')) + '</button><button class="btn" type="submit">' + esc(t('save')) + '</button></div></form>';
    openModal(html);
  }

  function memberForm(m) {
    m = m || { role: 'livreur', actif: true };
    var html = '<h3>' + esc(m.id ? t('editMember') + ' - ' + m.nom : t('addMember')) + '</h3><form id="memberForm">' +
      '<input type="hidden" name="id" value="' + esc(m.id || '') + '">' +
      '<div class="grid2"><div class="field"><label>' + esc(t('name')) + ' *</label><input class="inp" name="nom" required value="' + esc(m.nom || '') + '"></div>' +
      '<div class="field"><label>' + esc(t('phone')) + ' *</label><input class="inp ltr" name="telephone" type="tel" required value="' + esc(m.telephone || '') + '"></div></div>' +
      '<div class="grid2"><div class="field"><label>' + esc(t('role')) + '</label><select class="sel" name="role">' +
      ['livreur', 'agent', 'vendeur', 'admin'].map(function (r) { return opt(r, t('r_' + r), m.role); }).join('') + '</select></div>' +
      '<div class="field"><label>' + esc(t('company')) + '</label><input class="inp" name="societe" value="' + esc(m.societe || '') + '"></div></div>' +
      '<div class="field"><label>' + esc(t('code')) + (m.id ? '' : ' *') + '</label><input class="inp ltr" name="code" ' + (m.id ? 'placeholder="' + esc(t('codeKeep')) + '"' : 'required') + '></div>' +
      '<label class="check"><input type="checkbox" name="actif" ' + (m.actif ? 'checked' : '') + '> ' + esc(t('active')) + '</label>' +
      '<div class="foot"><button type="button" class="btn ghost" data-act="closeModal">' + esc(t('cancel')) + '</button><button class="btn" type="submit">' + esc(t('save')) + '</button></div></form>';
    openModal(html);
  }

  function formData(form) {
    var o = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      o[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim();
    });
    return o;
  }

  function showHistory(id) {
    openModal('<h3>' + esc(t('history')) + ' - ' + esc(id) + '</h3><div id="histBody" class="muted">' + esc(t('loading')) + '</div>' +
      '<div class="foot"><button class="btn ghost" data-act="closeModal">' + esc(t('close')) + '</button></div>');
    api('history', { id: id }).then(function (j) {
      var el = document.getElementById('histBody'); if (!el) return;
      el.className = '';
      el.innerHTML = timeline(j.history || [], true);
    }).catch(function (e) { toast(e.message, true); });
  }

  function timeline(items, withNames) {
    if (!items.length) return '<div class="muted">-</div>';
    return '<ul class="timeline">' + items.slice().reverse().map(function (h) {
      var a = String(h.action || '');
      var label = a.indexOf('statut:') === 0 ? st(a.slice(7)) : t('h_' + a);
      return '<li><b>' + esc(label) + '</b><div class="small">' + fmtDate(h.date) + (withNames && h.par ? ' - ' + esc(h.par) : '') + '</div>' +
        (withNames && h.details && a.indexOf('statut:') === 0 ? '<div class="small">' + esc(h.details) + '</div>' : '') + '</li>';
    }).join('') + '</ul>';
  }

  function printLabel(id) {
    var o = findOrder(id); if (!o) return;
    document.getElementById('print').innerHTML = '<div class="label" dir="' + (state.lang === 'ar' ? 'rtl' : 'ltr') + '">' +
      '<div style="display:flex;justify-content:space-between"><b>' + esc(CFG.APP_NAME || 'Livraison Pro') + '</b><span>' + fmtDate(o.date) + '</span></div>' +
      '<div class="big">' + esc(o.id) + '</div>' +
      '<div><b>' + esc(t('client')) + ':</b> ' + esc(o.client) + '</div>' +
      '<div><b>' + esc(t('phone')) + ':</b> <span class="ltr">' + esc(o.telephone) + '</span></div>' +
      '<div><b>' + esc(t('city')) + ':</b> ' + esc(o.ville) + '</div>' +
      '<div><b>' + esc(t('address')) + ':</b> ' + esc(o.adresse) + '</div>' +
      '<div><b>' + esc(t('product')) + ':</b> ' + esc(o.produit) + ' x' + esc(o.quantite || 1) + '</div>' +
      (o.vendeur_nom ? '<div><b>' + esc(t('seller')) + ':</b> ' + esc(o.vendeur_nom) + '</div>' : '') +
      '<div class="amt">' + esc(t('price')) + ': ' + money(o.prix) + '</div></div>';
    window.print();
  }

  function findOrder(id) { return state.orders.find(function (o) { return String(o.id) === String(id); }); }

  /* ------------------------------ Actions ------------------------------ */
  function logout(silent) {
    state.token = ''; state.user = null; state.orders = []; state.team = [];
    LS.removeItem('lp_token'); LS.removeItem('lp_user');
    closeModal(); render();
    if (silent) toast(t('e_AUTH'), true);
  }

  function changeStatus(id, statut, selectEl) {
    var o = findOrder(id); if (!o || o.statut === statut) return;
    var note = '';
    if (NOTE_STATUSES.indexOf(statut) >= 0) {
      note = window.prompt(t('notePrompt'), '');
      if (note === null) { if (selectEl) selectEl.value = o.statut; return; }
    }
    if (selectEl) selectEl.disabled = true;
    api('setStatus', { id: id, statut: statut, note: note }).then(function (j) {
      o.statut = statut; if (note) o.note = note; o.maj_le = j.maj_le; o.maj_par = j.maj_par;
      toast(t('updated')); fillOrders();
    }).catch(function (e) {
      toast(e.message, true); if (selectEl) { selectEl.value = o.statut; selectEl.disabled = false; }
    });
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) { if (e.target === modal) closeModal(); return; }
    var a = el.dataset.act, id = el.dataset.id;
    if (a === 'status') return;
    if (a === 'lang') { state.lang = state.lang === 'ar' ? 'fr' : 'ar'; LS.setItem('lp_lang', state.lang); render(); }
    else if (a === 'view') { state.view = el.dataset.v; render(); window.scrollTo(0, 0); }
    else if (a === 'refresh') { state.cities = []; loadData(); }
    else if (a === 'logout') logout();
    else if (a === 'new') orderForm();
    else if (a === 'edit') orderForm(findOrder(id));
    else if (a === 'history') showHistory(id);
    else if (a === 'print') printLabel(id);
    else if (a === 'cancelOrder') changeStatus(id, 'annulee');
    else if (a === 'chip') { state.f.status = el.dataset.s; fillOrders(); }
    else if (a === 'newMember') memberForm();
    else if (a === 'editMember') memberForm(state.team.find(function (m) { return m.id === id; }));
    else if (a === 'closeModal') closeModal();
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.dataset.act === 'status') { changeStatus(el.dataset.id, el.value, el); return; }
    var f = el.dataset.filter;
    if (f === 'period') { state.f.period = el.value; loadData(); }
    else if (f === 'courier') { state.f.courier = el.value; fillOrders(); }
    else if (f === 'seller') { state.f.seller = el.value; fillOrders(); }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') { state.f.q = e.target.value; fillOrders(); }
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modalOpen()) closeModal(); });

  document.addEventListener('submit', function (e) {
    var form = e.target; e.preventDefault();
    var btn = form.querySelector('[type=submit]');
    var data = formData(form);
    var done = function () { if (btn) btn.disabled = false; };
    if (btn) btn.disabled = true;

    if (form.id === 'loginForm') {
      if (data.api) LS.setItem('lp_api', data.api);
      api('login', { telephone: data.telephone, code: data.code }).then(function (j) {
        state.token = j.token; state.user = j.user;
        LS.setItem('lp_token', j.token); LS.setItem('lp_user', JSON.stringify(j.user));
        state.view = isLivreur() ? 'orders' : 'dashboard';
        loadData();
      }).catch(function (err) { toast(err.message, true); }).then(done);
    } else if (form.id === 'trackForm') {
      var res = document.getElementById('trackRes');
      res.innerHTML = '<div class="muted">' + esc(t('loading')) + '</div>';
      api('track', { id: data.code }).then(function (j) {
        res.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><span class="code">' + esc(j.colis.id) + '</span>' + badge(j.colis.statut) + '</div>' +
          '<div class="small" style="margin-bottom:8px">' + esc(j.colis.ville) + '</div>' + timeline(j.history || [], false);
      }).catch(function (err) { res.innerHTML = '<div class="muted">' + esc(err.message) + '</div>'; }).then(done);
    } else if (form.id === 'orderForm') {
      api('saveOrder', { order: data }).then(function () { closeModal(); toast(t('saved')); return loadData(true); })
        .catch(function (err) { toast(err.message, true); }).then(done);
    } else if (form.id === 'memberForm') {
      api('saveMember', { member: data }).then(function () { closeModal(); toast(t('saved')); return loadData(true); })
        .catch(function (err) { toast(err.message, true); }).then(done);
    } else done();
  });

  setInterval(function () {
    if (state.token && document.visibilityState === 'visible' && !modalOpen() && !state.loading) loadData(true);
  }, 120000);

  /* ------------------------------ Demarrage ------------------------------ */
  render();
  if (state.token && state.user) { state.view = isLivreur() ? 'orders' : 'dashboard'; loadData(); }
})();
