/* C3H3-AI ux-refactor: extracted from claw_control.html inline scripts */

// ── SVG icon set (self-drawn, currentColor) ──
// <ha-icon> is NOT defined inside the panel iframe (the panel is a standalone
// document, HA's custom elements never register there), so every icon must be
// an inline SVG. Paths use a 24×24 viewBox, 1.8 stroke, round caps, no fill.
var CLAW_ICON_PATHS = {
  talk:'<path d="M20 14.5a2.5 2.5 0 0 1-2.5 2.5H9l-4 3V6.5A2.5 2.5 0 0 1 7.5 4h10A2.5 2.5 0 0 1 20 6.5z"/><path d="M8.5 9h7M8.5 12.5h4"/>',
  ability:'<path d="M9.5 3h5v3.2c0 .9.7 1.6 1.6 1.6h3.2v5h-3.2c-.9 0-1.6.7-1.6 1.6V18h-5v-3.2c0-.9-.7-1.6-1.6-1.6H4.7V8.2h3.2c.9 0 1.6-.7 1.6-1.6z"/>',
  security:'<path d="M12 3.2 19 6v5.4c0 4.1-2.8 7.7-7 9.4-4.2-1.7-7-5.3-7-9.4V6z"/><path d="m9 12 2.2 2.2L15.2 10"/>',
  smart:'<path d="M12 3.5 14 9l5.5 2-5.5 2-2 5.5-2-5.5L4.5 11 10 9z"/><path d="M18.5 16.5v3M17 18h3"/>',
  activity:'<path d="M4 18V8M9 18V5M14 18v-7M19 18V9"/><path d="M3 20.5h18"/>',
  about:'<circle cx="12" cy="12" r="8.5"/><path d="M12 10.6v5"/><path d="M12 7.6h.01"/>',
  agent:'<rect x="5" y="7" width="14" height="11" rx="2.5"/><path d="M9 12h.01M15 12h.01"/><path d="M9.5 15h5"/><path d="M12 4v3"/>',
  sliders:'<path d="M5 7h14M5 12h14M5 17h14"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="17" r="2"/>',
  chat:'<path d="M20 14.5a2.5 2.5 0 0 1-2.5 2.5H9l-4 3V6.5A2.5 2.5 0 0 1 7.5 4h10A2.5 2.5 0 0 1 20 6.5z"/><path d="M8.5 9h7M8.5 12.5h4"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3.1-6.5 7-6.5s7 2.9 7 6.5"/>',
  users:'<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5"/><path d="M16 5.6a3 3 0 0 1 0 5.8"/><path d="M17.5 19h3c0-2.4-1.4-4.3-3.4-5.1"/>',
  doc:'<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/><path d="M9 12h6M9 15.5h6"/>',
  rocket:'<path d="M12 3c3.2 1.7 5 4.9 5 8.5 0 1.9-.5 3.6-1.4 5H8.4A9.5 9.5 0 0 1 7 11.5C7 7.9 8.8 4.7 12 3z"/><circle cx="12" cy="10" r="1.6"/><path d="M8.4 16.5 6 19.5M15.6 16.5 18 19.5"/>',
  heart:'<path d="M12 20s-7-4.4-7-9.2A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7 2.8C19 15.6 12 20 12 20z"/><path d="M5 13h3l1.5-2.5 2.5 4 1.5-2.5H19"/>',
  badge:'<rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="9.5" cy="11" r="1.8"/><path d="M13.5 10h4M13.5 13.5h3M6.5 16.5c.6-1.2 1.7-1.8 3-1.8s2.4.6 3 1.8"/>',
  brain:'<path d="M12 5.5a3 3 0 0 0-5.6 1.2A3 3 0 0 0 5 12a3 3 0 0 0 1.7 4.8A2.8 2.8 0 0 0 12 18z"/><path d="M12 5.5a3 3 0 0 1 5.6 1.2A3 3 0 0 1 19 12a3 3 0 0 1-1.7 4.8A2.8 2.8 0 0 1 12 18z"/><path d="M12 5.5v13"/>',
  smile:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c.9 1.4 2.1 2 3.5 2s2.6-.6 3.5-2"/><path d="M9 9.5h.01M15 9.5h.01"/>',
  tools:'<path d="m14.5 6.5 3-3a4 4 0 0 1-5 5L6 15l3 3 6.5-6.5a4 4 0 0 1 5-5z"/><path d="m5 16 3 3"/>',
  bolt:'<path d="M13 2.5 5.5 13.5H11l-1 8 7.5-11H12z"/>',
  puzzle:'<path d="M9.5 3.5h5v3c0 .8.7 1.5 1.5 1.5h3v5h-3c-.8 0-1.5.7-1.5 1.5v2.5h-5v-2.5c0-.8-.7-1.5-1.5-1.5h-3v-5h3c.8 0 1.5-.7 1.5-1.5z"/>',
  shieldAlert:'<path d="M12 3.2 19 6v5.4c0 4.1-2.8 7.7-7 9.4-4.2-1.7-7-5.3-7-9.4V6z"/><path d="M12 8v4.5"/><path d="M12 15.6h.01"/>',
  calendar:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4M16 3v4"/><path d="M12 13v3l2 1.2"/>',
  bulb:'<path d="M9 17.5h6"/><path d="M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.5.4.9 1 .9 1.7h4.6c0-.7.4-1.3.9-1.7A5.5 5.5 0 0 0 12 3.5z"/>',
  edit:'<path d="M5 19h3l10-10-3-3L5 16z"/><path d="M14 6l3 3"/><path d="M5 19v-3"/>',
  history:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4.5V9h4.5"/><path d="M12 8v4l3 2"/>',
  list:'<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  chevRight:'<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  chevLeft:'<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  chevDown:'<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  alert:'<path d="M12 3.5 21 19.5H3z"/><path d="M12 9.5v4.5"/><path d="M12 17.2h.01"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 10.6v5"/><path d="M12 7.6h.01"/>',
  refresh:'<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  theme:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>',
  monitor:'<rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M12 16.5v3.5M8 20.5h8"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>',
  sidebar:'<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M9.5 4v16"/>',
  accountPlus:'<circle cx="10" cy="8.5" r="3"/><path d="M3.5 19c0-3 2.9-5.5 6.5-5.5 1.2 0 2.3.3 3.2.8"/><path d="M18 13.5v5M15.5 16h5"/>',
  accountMinus:'<circle cx="10" cy="8.5" r="3"/><path d="M3.5 19c0-3 2.9-5.5 6.5-5.5 1.2 0 2.3.3 3.2.8"/><path d="M15.5 16h5"/>',
  fileEdit:'<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/><path d="m9.5 16.5 4-4 1.8 1.8-4 4H9.5z"/>'
};
function svgIcon(shape, cls) {
  return '<svg class="'+(cls||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shape+'</svg>';
}
function clawIcon(name, cls) {
  return svgIcon(CLAW_ICON_PATHS[name] || CLAW_ICON_PATHS.list, cls);
}

/* ---- theme IIFE (exports window.setTheme/toggleThemeMenu/hideThemeMenu) ---- */
/* Pull Home Assistant theme variables from the parent frame (same-origin panel)
   so this panel visually matches the user's active HA theme, and react to changes
   in real-time when the user toggles dark/light mode. */
(function(){
  var THEME_VARS = [
    '--card-background-color','--primary-background-color','--secondary-background-color',
    '--primary-text-color','--secondary-text-color','--divider-color','--primary-color',
    '--text-primary-color','--accent-color','--error-color',
    '--font-family','--border-radius','--ha-card-border-radius'
  ];
  var root = document.documentElement;
  var STORAGE_KEY = 'claw_assistant_theme';
  var COLOR_KEY = 'claw_assistant_color';
  var DENSITY_KEY = 'claw_assistant_density';

  function getSaved(key, def) { try { return localStorage.getItem(key) || def; } catch(e) { return def; } }
  function save(key, v) { try { localStorage.setItem(key, v); } catch(e) {} }

  function getSavedTheme() {
    try { return localStorage.getItem(STORAGE_KEY) || 'auto'; }
    catch(e) { return 'auto'; }
  }

  function saveTheme(mode) {
    try { localStorage.setItem(STORAGE_KEY, mode); } catch(e) {}
  }

  function getEffectiveTheme() {
    var saved = getSavedTheme();
    if (saved === 'light' || saved === 'dark') return saved;
    // auto mode: follow HA parent, fallback to system
    try {
      var p = window.parent && window.parent.document && window.parent.document.documentElement;
      if (p) {
        var cs = getComputedStyle(p);
        var scheme = cs.getPropertyValue('color-scheme') || '';
        if (scheme && scheme.indexOf('dark') >= 0) return 'dark';
        if (p.classList && p.classList.contains('ha-dark')) return 'dark';
        // C3H3-AI ux-fix: some mobile HA WebViews render a dark HA theme but
        // do not report color-scheme:dark. Detect from the parent's actual
        // background brightness so --txt stays light on dark cards.
        var bg = (cs.getPropertyValue('--primary-background-color') || '').trim();
        var m = bg.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (m) {
          var hex = m[1].length === 3
            ? m[1][0]+m[1][0]+m[1][1]+m[1][1]+m[1][2]+m[1][2]
            : m[1];
          var r = parseInt(hex.slice(0,2),16)/255;
          var g = parseInt(hex.slice(2,4),16)/255;
          var bl = parseInt(hex.slice(4,6),16)/255;
          var lum = 0.2126*r + 0.7152*g + 0.0722*bl;
          if (lum < 0.4) return 'dark';
        }
      }
    } catch(e) {}
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch(e) { return 'light'; }
  }

  function applyThemeVars() {
    try {
      var p = window.parent && window.parent.document && window.parent.document.documentElement;
      if (p) {
        var cs = getComputedStyle(p);
        for (var i = 0; i < THEME_VARS.length; i++) {
          var v = cs.getPropertyValue(THEME_VARS[i]);
          if (v && v.trim() && !/^--(bg|card|side|txt|sec|div|pri)$/.test(THEME_VARS[i])) root.style.setProperty(THEME_VARS[i], v.trim());
        }
      }
    } catch(e) {}
    // Override with forced dark/light if not auto
    var mode = getSavedTheme();
    var effective = getEffectiveTheme();
    root.classList.toggle('ha-dark', effective === 'dark');
    root.classList.toggle('ha-light', effective === 'light');
    root.style.setProperty('--ha-color-scheme', effective);
    // Apply dark overrides
    applyDarkOverrides(effective === 'dark');
    updateThemeUI();
    applyColor();
  }

  function applyDarkOverrides(isDark) {
    // Redesign: light/dark is switched ONLY by the root class (html.ha-dark);
    // every surface token lives in claw.css :root / :root.ha-dark, so nothing
    // here may write --bg/--card/--txt inline (it would beat the token sheet).
  }

  function updateThemeUI() {
    var mode = getSavedTheme();
    var effective = getEffectiveTheme();
    var btn = document.getElementById('themeBtn');
    if (btn) {
      // Redesign: self-drawn SVG (ha-icon is not defined inside the panel iframe).
      btn.innerHTML = clawIcon(mode === 'auto' ? 'theme' : (effective === 'dark' ? 'sun' : 'moon'))
        + '<span id="themeLabel">'+(mode === 'auto' ? '自动' : (effective === 'dark' ? '暗色' : '亮色'))+'</span>'
        + clawIcon('chevDown', 'dd-caret');
    }
    // Update dropdown active state
    var items = document.querySelectorAll('.dd-item[data-theme]');
    items.forEach(function(item) {
      if (item.getAttribute('data-theme') === mode) item.classList.add('active');
      else item.classList.remove('active');
    });
  }

  function applyColor() {
    var c = getSaved(COLOR_KEY, 'auto');
    if (c === 'auto') root.style.removeProperty('--pri');
    else root.style.setProperty('--pri', c);
    var sw = document.querySelectorAll('.swatch');
    for (var i = 0; i < sw.length; i++) {
      sw[i].classList.toggle('active', sw[i].getAttribute('data-color') === c);
    }
  }

  function applyDensity() {
    var d = getSaved(DENSITY_KEY, 'normal');
    root.classList.remove('density-compact', 'density-normal', 'density-comfortable');
    root.classList.add('density-' + d);
    var den = document.querySelectorAll('.den');
    for (var i = 0; i < den.length; i++) {
      den[i].classList.toggle('active', den[i].getAttribute('data-density') === d);
    }
  }

  window.setTheme = function(mode) {
    saveTheme(mode);
    applyThemeVars();
    hideThemeMenu();
  };

  window.setColor = function(c) { save(COLOR_KEY, c); applyColor(); hideThemeMenu(); };
  window.setDensity = function(d) { save(DENSITY_KEY, d); applyDensity(); hideThemeMenu(); };

  window.toggleThemeMenu = function() {
    var menu = document.getElementById('themeMenu');
    if (menu) menu.classList.toggle('show');
  };

  window.hideThemeMenu = function() {
    var menu = document.getElementById('themeMenu');
    if (menu) menu.classList.remove('show');
  };

  // Close dropdown on outside click
  document.addEventListener('click', function(e) {
    var menu = document.getElementById('themeMenu');
    var btn = document.getElementById('themeBtn');
    if (menu && !menu.contains(e.target) && !btn.contains(e.target)) {
      menu.classList.remove('show');
    }
  });

  applyThemeVars();
  applyDensity();

  // Watch for HA theme changes
  setInterval(applyThemeVars, 5000);

  try {
    var parentDoc = window.parent && window.parent.document;
    if (parentDoc && parentDoc.documentElement) {
      var observer = new MutationObserver(function() { applyThemeVars(); });
      observer.observe(parentDoc.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
      observer.observe(parentDoc.head, { childList: true, subtree: true });
    }
  } catch(e) {}

  try {
    var mql = window.matchMedia('(prefers-color-scheme: dark)');
    var listener = function() { if (getSavedTheme() === 'auto') applyThemeVars(); };
    if (mql.addEventListener) mql.addEventListener('change', listener);
    else if (mql.addListener) mql.addListener(listener);
  } catch(e) {}
})();

/* ---- main logic (top-level function declarations stay global for onclick) ---- */
var API = '/api/claw_assistant/dashboard';
var _data = null;
var _schema = null;
var _agents = [];
// C3H3-AI ux-menu: 6-tab groups; default lands on the Conversation group menu
// (shows its 3 child cards), not a deep form. Tab clicks restore last child.
var _path = ['group_talk'];

function $(id) { return document.getElementById(id); }
function b(v) { return v===true || v==='true' || v===1 || v==='1'; }
function eh(s) { return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function fmtSize(v) { if(!v)return'0B';if(v<1024)return v+'B';if(v<1048576)return(v/1024).toFixed(1)+'KB';return(v/1048576).toFixed(1)+'MB'; }

// ── UI Helpers ──
function emptyStateHtml(icon, title, desc, ctaLabel, ctaAction) {
  var h = '<div class="empty-state"><div class="es-icon"><ha-icon icon="'+icon+'"></ha-icon></div>';
  h += '<div class="es-title">'+eh(title)+'</div>';
  if (desc) h += '<div class="es-desc">'+eh(desc)+'</div>';
  if (ctaLabel && ctaAction) h += '<button class="btn es-cta" onclick="'+ctaAction+'">'+eh(ctaLabel)+'</button>';
  h += '</div>';
  return h;
}
function showLoadingSkeleton(containerId, rows) {
  var el = $(containerId); if (!el) return;
  var h = '';
  for (var i=0; i<rows; i++) {
    h += '<div style="display:flex;gap:8px;margin-bottom:10px">';
    h += '<div class="skel" style="width:40px;height:40px"></div>';
    h += '<div style="flex:1;display:flex;flex-direction:column;gap:6px">';
    h += '<div class="skel" style="width:60%;height:12px"></div>';
    h += '<div class="skel" style="width:35%;height:10px"></div>';
    h += '</div></div>';
  }
  el.innerHTML = h;
}
function confirmDialog(title, message, onConfirm, confirmText, cancelText) {
  var c = document.createElement('div');
  c.className = 'modal-mask';
  c.innerHTML = '<div class="modal-box" style="max-width:360px">';
  c.innerHTML += '<div class="modal-title">'+eh(title)+'</div>';
  c.innerHTML += '<div class="modal-body">'+eh(message)+'</div>';
  c.innerHTML += '<div class="modal-actions" style="justify-content:flex-end;gap:8px">';
  c.innerHTML += '<button class="btn" data-act="cancel">'+eh(cancelText||'取消')+'</button>';
  c.innerHTML += '<button class="btn btn-pri" data-act="confirm">'+eh(confirmText||'确认')+'</button>';
  c.innerHTML += '</div></div>';
  document.body.appendChild(c);
  function close(){ c.removeEventListener('click', onBg); document.body.removeChild(c); }
  function onBg(e){ if (e.target===c) close(); }
  c.addEventListener('click', onBg);
  c.querySelectorAll('button[data-act]').forEach(function(b){
    b.addEventListener('click', function(){
      if (b.dataset.act==='confirm' && onConfirm) onConfirm();
      close();
    });
  });
  return c;
}
function toggleGroupCard(headerEl) {
  var card = headerEl.closest('.group-card');
  if (card) card.classList.toggle('open');
}
function timeAgo(ts) {
  if (!ts) return '';
  try {
    var d = new Date(ts); var diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return '刚刚';
    if (diff < 3600) return Math.floor(diff/60) + ' 分钟前';
    if (diff < 86400) return Math.floor(diff/3600) + ' 小时前';
    if (diff < 2592000) return Math.floor(diff/86400) + ' 天前';
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  } catch(e) { return ''; }
}

function agName(eid) {
  if (!eid) return '未设置';
  if (!_agents.length) return eid.replace('conversation.','');
  for (var i=0; i<_agents.length; i++) {
    if ('conversation.'+_agents[i]===eid) return _agents[i];
  }
  return eid.replace('conversation.','');
}
function agList(sel) {
  var h = '<option value="">(自动)</option>';
  for (var i=0; i<_agents.length; i++) {
    var eid = 'conversation.'+_agents[i];
    h += '<option value="'+eid+'"'+(sel===eid?' selected':'')+'>'+_agents[i]+'</option>';
  }
  return h;
}
function lbl(step, key) {
  if (!_schema || !_schema.labels || !_schema.labels[step]) return key;
  var d = _schema.labels[step].data || {};
  return d[key] || key;
}
function desc(step, key) {
  if (!_schema || !_schema.labels || !_schema.labels[step]) return '';
  var dd = _schema.labels[step].desc || {};
  return dd[key] || '';
}
// 多行说明：按 \n 分行 + 行内 **加粗**，用于字段说明（data_description）
function mdBlock(s) {
  if (!s) return '';
  return s.split('\n').map(function(l){ return mdInline(l.trim()); }).join('<br>');
}
function selOpts(selKey) {
  if (!_schema || !_schema.labels || !_schema.labels._selectors) return null;
  var s = _schema.labels._selectors[selKey];
  return s ? s.options : null;
}
function iconForOtype(otype) {
  if (otype === 'agent_select') return 'mdi:brain';
  if (otype === 'mode_select') return 'mdi:format-text';
  if (otype === 'slider') return 'mdi:tune-vertical';
  if (otype === 'display') return 'mdi:information';
  return 'mdi:toggle-switch-outline';
}

// ── Tab/导航 ──
var ICONS = {
  // C3H3-AI ux-menu: 6 top-level groups
  group_talk:'mdi:forum', group_ability:'mdi:puzzle-outline', group_security:'mdi:shield-check',
  group_smart:'mdi:star-circle-outline', group_activity:'mdi:history', group_about:'mdi:information-outline',
  ai_conversation:'mdi:chat-settings', agent_settings:'mdi:brain', conversation_settings:'mdi:cog',
  conv_dialog:'mdi:cog', conv_display:'mdi:monitor', conv_runtime:'mdi:tune-vertical',
  user_mapping:'mdi:account-group', um_pick_channel:'mdi:account-plus', um_remove:'mdi:account-minus',
  workspace_editor:'mdi:file-document-outline', ws_agents:'mdi:file-document-outline', ws_bootstrap:'mdi:rocket-launch',
  ws_heartbeat:'mdi:heart-pulse', ws_identity:'mdi:badge-account', ws_memory:'mdi:brain',
  ws_soul:'mdi:emoticon-happy', ws_tools:'mdi:tools', ws_user:'mdi:account',
  skill_editor:'mdi:lightning-bolt', plugin_manager:'mdi:puzzle',
  rules_editor:'mdi:shield-alert-outline',
  members:'mdi:account-group',
  scheduled_tasks:'mdi:calendar-clock',
  learning:'mdi:lightbulb-on-outline',
  proposals_editor:'mdi:file-edit-outline',
  dynamic:'mdi:history',
  conversation_manager:'mdi:chat-outline'
};
// name of the SVG icon for a menu key
function clawIconName(k){
  if (CLAW_ICON_PATHS[k]) return k;
  var map = {
    group_talk:'talk', group_ability:'ability', group_security:'security', group_smart:'smart',
    group_activity:'activity', group_about:'about',
    conversation_settings:'sliders', conv_dialog:'sliders', conv_display:'monitor', conv_runtime:'sliders',
    ai_conversation:'chat', 'ai_conversation':'chat', conversation_manager:'chat',
    agent_settings:'agent', user_mapping:'users', um_pick_channel:'accountPlus', um_remove:'accountMinus',
    workspace_editor:'doc', ws_agents:'doc', ws_bootstrap:'rocket', ws_heartbeat:'heart', ws_identity:'badge',
    ws_memory:'brain', ws_soul:'smile', ws_tools:'tools', ws_user:'user',
    skill_editor:'bolt', plugin_manager:'puzzle', rules_editor:'shieldAlert', members:'users',
    scheduled_tasks:'calendar', learning:'bulb', proposals_editor:'edit', dynamic:'history'
  };
  return map[k] || 'list';
}
// C3H3-AI ux-card: sensible fallback icon so cards never show an empty slot.
// Now returns a self-drawn SVG name, rendered via nodeIconHtml().
function nodeIcon(k){ return clawIconName(k); }
function nodeIconHtml(k, cls){ return clawIcon(clawIconName(k), cls); }

// ── Legacy <ha-icon icon="mdi:xxx"> → self-drawn SVG ──
// Business templates still emit <ha-icon> (the element is undefined inside this
// iframe, so it rendered as an empty box). A MutationObserver rewrites every
// ha-icon into an inline SVG from the table below, so old templates keep
// working untouched and new markup can use clawIcon() directly.
var MDI_TO_CLAW = {
  'arrow-left':'chevLeft', 'chevron-right':'chevRight', 'chevron-down':'chevDown', 'chevron-up':'chevDown',
  'theme-light-dark':'theme', 'weather-sunny':'sun', 'moon-waning-crescent':'moon',
  'forum':'talk', 'puzzle-outline':'ability', 'puzzle':'puzzle', 'shield-check':'security', 'shield-alert-outline':'shieldAlert',
  'star-circle-outline':'smart', 'history':'history', 'information-outline':'about', 'information':'about',
  'chat-settings':'chat', 'brain':'brain', 'cog':'settings', 'monitor':'monitor', 'tune-vertical':'sliders',
  'account-group':'users', 'account-plus':'accountPlus', 'account-minus':'accountMinus', 'account':'user',
  'file-document-outline':'doc', 'rocket-launch':'rocket', 'heart-pulse':'heart', 'badge-account':'badge',
  'emoticon-happy':'smile', 'tools':'tools', 'lightning-bolt':'bolt', 'calendar-clock':'calendar',
  'lightbulb-on-outline':'bulb', 'file-edit-outline':'edit', 'chat-outline':'chat', 'format-list-bulleted':'list',
  'magnify':'search', 'plus':'plus', 'alert-circle-outline':'alert', 'alert':'alert', 'view-sidebar':'sidebar',
  'refresh':'refresh', 'clock':'clock', 'loading':'refresh', 'pencil':'edit', 'account-edit':'edit',
  'delete':'edit', 'delete-sweep':'edit', 'content-save':'edit', 'play':'chevRight', 'play-circle-outline':'chevRight',
  'pause':'list', 'check':'security', 'close':'alert', 'lock-outline':'security', 'clipboard-text-clock':'history',
  'account-circle':'user', 'chat-plus-outline':'chat', 'send':'chevRight', 'microphone':'microphone',
  'robot-happy':'brain', 'book-check-outline':'bulb', 'eye':'search', 'fullscreen':'monitor',
  'code-braces':'edit', 'undo':'chevLeft', 'redo':'chevRight', 'download':'arrowDown', 'format-text':'chat',
  'toggle-switch-outline':'sliders'
};
// Add extra paths that only appear via MDI names.
CLAW_ICON_PATHS.microphone = '<rect x="9" y="3.5" width="6" height="10" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5v3M9 20.5h6"/>';
CLAW_ICON_PATHS.arrowDown = '<path d="M12 4v14"/><path d="m5.5 12.5 6.5 6.5 6.5-6.5"/>';
function clawIconForMdi(iconName){
  var key = String(iconName||'').replace(/^mdi:/,'');
  if (MDI_TO_CLAW[key]) return clawIcon(MDI_TO_CLAW[key]);
  return clawIcon('list');
}
function clawIconify(rootNode){
  if (!rootNode || rootNode.nodeType !== 1) return;
  if (window.__clawIconifying) return;
  window.__clawIconifying = true;
  try {
  var list = [];
  if (rootNode.tagName === 'HA-ICON') list.push(rootNode);
  if (rootNode.querySelectorAll) list = list.concat(Array.prototype.slice.call(rootNode.querySelectorAll('ha-icon')));
  for (var i=0;i<list.length;i++) {
    var el = list[i];
    var size = el.getAttribute('style') || '';
    var wrap = document.createElement('span');
    wrap.className = 'svg-ic ' + (el.className || '');
    wrap.setAttribute('aria-hidden','true');
    wrap.innerHTML = clawIconForMdi(el.getAttribute('icon') || '');
    if (size) wrap.setAttribute('style', size.replace(/--mdc-icon-size\s*:\s*([^;]+);?/g, 'font-size:$1;'));
    if (el.parentNode) el.parentNode.replaceChild(wrap, el);
  }
  // claw-icon placeholders (used by templates that want a name-based SVG)
  if (rootNode.querySelectorAll) {
    var cis = rootNode.querySelectorAll('claw-icon');
    for (var j=0;j<cis.length;j++) {
      var c = cis[j];
      var s2 = document.createElement('span');
      s2.className = 'svg-ic ' + (c.className || '');
      s2.innerHTML = clawIcon(c.getAttribute('name') || 'list');
      if (c.parentNode) c.parentNode.replaceChild(s2, c);
    }
  }
  } finally { window.__clawIconifying = false; }
}
function startIconObserver(){
  if (window.__clawIconObserver) return;
  window.__clawIconObserver = new MutationObserver(function(muts){
    var touched = false;
    for (var i=0;i<muts.length;i++) {
      var m = muts[i];
      if (m.type === 'childList') {
        touched = true;
      } else if (m.type === 'attributes' && m.target && m.target.tagName === 'HA-ICON') {
        clawIconify(m.target);
      }
    }
    // A full idempotent sweep per batch is simpler and more reliable than
    // walking addedNodes (nodes can be re-parented between mutation and callback).
    if (touched) clawIconify(document.body);
  });
  window.__clawIconObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['icon'] });
  clawIconify(document.body);
}
// 这些节点用「分组平铺 + 可折叠卡片」渲染，而非 drill 菜单
var GROUP_PAGES = {'ai_conversation':true, 'conversation_settings':true};
function findNode(key, nodes) {
  nodes = nodes || (_schema && _schema.menu_tree && _schema.menu_tree.children) || {};
  for (var k in nodes) {
    if (!nodes.hasOwnProperty(k)) continue;
    var n = nodes[k];
    if (k === key) return n;
    if (n.children) { var f = findNode(key, n.children); if (f) return f; }
  }
  return null;
}
function nodeAtPath(path) {
  // C3H3-AI ux-fix: schema may still be null if get_option_schema failed or was
  // wrapped by parent.hass.callApi. Never dereference null.menu_tree (white screen).
  if (!_schema || !_schema.menu_tree) return null;
  var node = _schema.menu_tree;
  for (var i=0; i<path.length; i++) {
    var kids = node.children || {};
    if (!kids[path[i]]) break;
    node = kids[path[i]];
  }
  return node;
}
function renderTabs() {
  if (!_schema || !_schema.menu_tree) return;
  var root = _schema.menu_tree.children || {};
  var h = '';
  // C3H3-AI ux-nav: global back button (visible only below a group).
  // Text label added so first-time users understand it returns to the parent level.
  h += '<button class="tab tab-back" title="返回上一级" aria-label="返回上一级" onclick="navBack()">'+clawIcon('chevLeft')+'<span>返回</span></button>';
  for (var k in root) {
    if (!root.hasOwnProperty(k)) continue;
    var n = root[k];
    var isCur = (k === _path[0]);
    h += '<button class="tab'+(isCur?' active':'')+'" onclick="selectTab(\''+k+'\')" title="'+eh(n.title||k)+'">'+nodeIconHtml(k)+'<span>'+eh(n.title||k)+'</span></button>';
  }
  var tb = $('tabBar'); if (tb) tb.innerHTML = h;
  if (tb) tb.classList.toggle('has-back', _path.length > 1);
}
function selectTab(key) {
  // 切换页面时若聊天弹窗打开，关闭并释放 resume 绑定，避免污染后续对话
  if (_chat) chatClose();
  // C3H3-AI ux-nav: restore this group's last visited child if remembered.
  var remembered = '';
  try { remembered = localStorage.getItem('claw_last_path_' + key) || ''; } catch(e) {}
  if (remembered) {
    var parts = remembered.split('/');
    if (parts[0] === key && pathIsValid(parts)) _path = parts.slice();
    else _path = [key];
  } else {
    _path = [key];
  }
  renderTabs();
  renderCurrentArea();
}
function pathIsValid(parts) {
  // C3H3-AI ux-nav: every segment must exist in the menu tree before restoring.
  var node = (_schema && _schema.menu_tree) || null;
  if (!node) return false;
  for (var i=0; i<parts.length; i++) {
    var kids = node.children || {};
    if (!kids[parts[i]]) return false;
    node = kids[parts[i]];
  }
  return true;
}
function selectSub(key) {
  // 工作文档：点击卡片直接打开编辑器弹窗，不进入下一层页面
  if (key.indexOf('ws_') === 0) { openDocByName(key); return; }
  // C3H3-AI ux-fix: 防止重复 push 同一 key 导致面包屑渲染出十几个同名项。
  // 若该 key 已在路径中，回退到它所在深度（等价于从面包屑跳转），否则才追加。
  var existing = _path.indexOf(key);
  if (existing >= 0) _path = _path.slice(0, existing + 1);
  else _path.push(key);
  rememberPath();
  renderTabs();
  renderCurrentArea();
}
function rememberPath() {
  // C3H3-AI ux-nav: remember last child per top group for fast tab return.
  try { localStorage.setItem('claw_last_path_' + _path[0], _path.join('/')); } catch(e) {}
}
function navBack() {
  // C3H3-AI ux-nav: go up one level, or back to the default group home.
  if (_path.length > 1) { gotoDepth(_path.length - 2); return; }
  _path = ['group_talk'];
  renderTabs();
  renderCurrentArea();
}
function gotoDepth(i) {
  _path = _path.slice(0, i+1);
  renderTabs();
  renderCurrentArea();
}

function mdInline(s) {
  // escape first, then turn **bold** into <b>
  return eh(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}
function stepIntroHtml(node) {
  var text = node.description || '';
  if (!text) return '';
  var lines = text.split('\n').map(function(l){return l.trim();}).filter(function(l){return l;});
  // Some backend descriptions start with the page title in bold ("**硬边界规则**");
  // the title is already rendered above, so drop a duplicate first line.
  if (lines.length > 1) {
    var first = lines[0].replace(/^\*\*/, '').replace(/\*\*$/, '').trim();
    if (first === (node.title || '').trim()) lines.shift();
  }
  var h = '<div class="step-intro"><div class="step-title">'+eh(node.title||'')+'</div><div class="step-desc">';
  for (var i=0;i<lines.length;i++) {
    var l = lines[i];
    if (l.indexOf('▸') === 0) {
      var inner = l.slice(1).trim();
      var md = inner.split('—');
      if (md.length > 1) h += '<div style="margin-top:4px"><b>'+mdInline(md[0].trim())+'</b> — '+mdInline(md.slice(1).join('—').trim())+'</div>';
      else h += '<div style="margin-top:4px">'+mdInline(inner)+'</div>';
    } else {
      h += mdInline(l) + (i < lines.length-1 ? '<br>' : '');
    }
  }
  h += '</div></div>';
  return h;
}
// Inline description block (no title) — used inside group sub-cards / doc editor.
function descHtml(node) {
  if (!node.description) return '';
  var desc = node.description;
  // Drop a duplicated title line if the backend description starts with it.
  var lines = desc.split('\n');
  if (lines.length > 1) {
    var first = lines[0].trim().replace(/^\*\*/, '').replace(/\*\*$/, '').trim();
    if (first === (node.title || '').trim()) lines.shift();
  }
  return '<div class="step-desc" style="margin-bottom:14px">'+mdInline(lines.join('\n'))+'</div>';
}
function breadcrumbHtml() {
  if (_path.length <= 1) return '';
  var h = '<div class="crumb">';
  for (var i=0;i<_path.length;i++) {
    var n = nodeAtPath(_path.slice(0,i+1));
    var title = (n && n.title) || _path[i];
    if (i>0) h += clawIcon('chevRight', 'cr-sep');
    if (i < _path.length-1) h += '<a class="cr-link" onclick="gotoDepth('+i+')">'+eh(title)+'</a>';
    else h += '<span class="cr-cur">'+eh(title)+'</span>';
  }
  h += '</div>';
  return h;
}

// ── 滑块/数字输入同步 ──
function syncSlider(el){
  var key = el.getAttribute('data-claw-key');
  var num = document.getElementById('v_'+key);
  if(num) num.value = el.value;
}
function syncNumber(el, div60){
  var key = el.id.slice(2);
  var rng = document.querySelector('[data-claw-key="'+key+'"]');
  if(!rng) return;
  var v = parseInt(el.value);
  if(isNaN(v)) return;
  if(v < parseInt(rng.min)) v = parseInt(rng.min);
  if(v > parseInt(rng.max)) v = parseInt(rng.max);
  el.value = v;
  rng.value = v;
}

// ── 字段控件 ──
function singleControl(key, step, o) {
  var types = _schema.option_types, sliders = _schema.slider_config || {};
  var modeOpts = selOpts('conversation_mode') || {};
  var otype = types[key];
  var val = o[key];
  if (otype === 'agent_select') {
    return '<select class="sel" data-claw-key="'+key+'">'+agList(val)+'</select>';
  } else if (otype === 'mode_select') {
    var cm = val || 'add_name', mk = Object.keys(modeOpts), h = '<div class="mb">';
    for (var mi=0; mi<mk.length; mi++) h += '<button class="mbtn'+(cm===mk[mi]?' on':'')+'" data-claw-mode="'+mk[mi]+'">'+modeOpts[mk[mi]]+'</button>';
    return h + '</div>';
  } else if (otype === 'slider') {
    var sc = sliders[key] || {min:3,max:50}, raw = parseInt(val)||10, dv = sc.div60?Math.round(raw/60):raw;
    return '<div style="display:flex;align-items:center;gap:10px"><input type="range" min="'+sc.min+'" max="'+sc.max+'" value="'+dv+'" data-claw-key="'+key+'" class="rng" style="flex:1" oninput="syncSlider(this)"><input type="number" class="ar-n" id="v_'+key+'" data-claw-key="'+key+'" min="'+sc.min+'" max="'+sc.max+'" value="'+dv+'" oninput="syncNumber(this,'+(sc.div60?'true':'false')+')"></div>';
  } else if (otype === 'display') {
    return '<span class="ar-v">'+eh(val)+'</span>';
  } else {
    return '<label class="tg"><input type="checkbox"'+(b(val)?' checked':'')+' data-claw-key="'+key+'"><span class="tg-sl"></span></label>';
  }
}
function renderField(key, step, o) {
  var otype = _schema.option_types[key];
  var label = lbl(step, key), description = desc(step, key);
  var ctrl = singleControl(key, step, o);
  var help = description ? '<div class="field-help">'+mdBlock(description)+'</div>' : '';
  if (otype === 'toggle') {
    return '<div class="field field-row"><div class="field-label">'+eh(label)+'</div><div class="field-ctl">'+ctrl+'</div>'+help+'</div>';
  }
  return '<div class="field"><div class="field-label">'+eh(label)+'</div><div class="field-ctl">'+ctrl+'</div>'+help+'</div>';
}
function renderFields(fields, step, o) {
  var real = (fields||[]).filter(function(f){ return _schema.option_types[f]; });
  if (!real.length) return '';
  var h = '<div class="fields">';
  for (var i=0;i<real.length;i++) h += renderField(real[i], step, o);
  return h + '</div>';
}
function renderSections(node, o) {
  var secs = _schema.sections[node.key] || [];
  if (!secs.length) return renderFields(node.fields, node.key, o);
  var h = '';
  for (var i=0;i<secs.length;i++) {
    var s = secs[i];
    h += '<div class="sub">';
    h += '<div class="sub-title open" onclick="this.parentElement.classList.toggle(\'collapsed\');this.classList.toggle(\'open\')">'+nodeIconHtml(s.key)+'<span>'+eh(s.title||s.key)+'</span>'+clawIcon('chevDown','chev')+'</div>';
    h += '<div class="sub-body">'+renderFields(s.fields, node.key, o)+'</div>';
    h += '</div>';
  }
  return h;
}

// ── 区域渲染 ──
function renderCurrentArea() {
  var gd = $('cardGrid'); if (!gd || !_data) return;
  var o = _data.attrs || _data;
  var node = nodeAtPath(_path);
  if (!node) { gd.innerHTML = '<div class="step-intro"><div class="step-desc">未找到该区域，请选择上方功能标签</div></div>'; return; }
  // 菜单页（多个子项卡片）用满屏网格；叶子设置页默认收成居中窄表单
  if (node.children && Object.keys(node.children).length) { gd.classList.remove('narrow'); gd.classList.remove('group'); }
  else { gd.classList.remove('group'); gd.classList.add('narrow'); }
  var h = breadcrumbHtml();
  if (node.children && Object.keys(node.children).length) {
    // 分组平铺页（如调整对话风格）：4 张可折叠卡片直接展示
    if (GROUP_PAGES[node.key]) {
      // C3H3-AI ux-form: "调整对话风格" renders as a single-column form so its
      // feel matches other config pages. The legacy ai_conversation key keeps
      // the original grouped-card layout (no behavior change for it).
      if (node.key === 'conversation_settings') { renderConversationSettingsPage(node, o); }
      else { gd.classList.remove('narrow'); gd.classList.add('group'); renderGroupPage(node, o); }
      return;
    }
    // user_mapping 已统一到「成员与权限」，渲染跳转卡片
    if (node.key === 'user_mapping') {
      h += stepIntroHtml(node);
      h += '<div class="menu-list"><div class="action-card" onclick="gotoMembersFromUserMapping()">'
         + '<div class="ac-ic">'+clawIcon('users')+'</div>'
         + '<div class="ac-tx"><div class="ac-t">前往成员与权限管理</div>'
         + '<div class="ac-d">用户关联已统一至「成员与权限」页面，点击前往完整管理（添加、删除、角色、区域、审批、白名单、审计）。</div></div>'
         + clawIcon('chevRight','ac-chev')+'</div></div>';
      gd.innerHTML = h;
      return;
    }
    // 普通菜单：显示子项卡片（drill 进入）
    h += stepIntroHtml(node);
    h += '<div class="menu-list">';
    var kids = node.children;
    for (var k in kids) {
      if (!kids.hasOwnProperty(k)) continue;
      var c = kids[k];
      h += '<button type="button" class="action-card" onclick="selectSub(\''+k+'\')"><div class="ac-ic">'+nodeIconHtml(k)+'</div><div class="ac-tx"><div class="ac-t">'+eh(c.title||k)+'</div>'+(c.subtitle?'<div class="ac-d">'+eh(c.subtitle)+'</div>':'')+'</div>'+clawIcon('chevRight','ac-chev')+'</button>';
    }
    h += '</div>';
    gd.innerHTML = h;
    return;
  }
  // 叶子
  renderLeaf(node, o, h);
}
function renderLeaf(node, o, preHtml) {
  var gd = $('cardGrid');
  var key = node.key;
  var h = preHtml || '';
  // 这些特殊页渲染卡片列表，撑满网格更好看
  if (key === 'skill_editor' || key === 'plugin_manager' || key === 'conversation_manager' || key.indexOf('ws_') === 0 ||
      key === 'rules_editor' || key === 'members' || key === 'dynamic' || key === 'um_pick_channel' || key === 'um_remove' || key === 'um_pick_identity' || key === 'um_pick_member' || (node.fields||[]).indexOf('content') >= 0) {
    gd.classList.remove('narrow'); gd.classList.remove('group');
  }
  if (key === 'skill_editor') { renderSkillsList(); return; }
  if (key === 'plugin_manager') { renderPluginsList(); return; }
  if (key === 'conversation_manager') { renderConversationList(); return; }
  if (key === 'rules_editor') { renderRulesList(); return; }
  if (key === 'members') { renderMembersPage(); return; }
  if (key === 'scheduled_tasks') { renderScheduledTasksPage(); return; }
  if (key === 'learning') { renderLearningPage(); return; }
  if (key === 'proposals_editor') { renderProposalsPage(); return; }
  if (key === 'dynamic') { renderDynamicPage(); return; }
  if (key === 'group_about') {
    gd.classList.remove('narrow');
    var ver = (_schema && _schema.claw_assistant_version) || '?';
    var on = $('sTxt') ? $('sTxt').textContent : '-';
  h += '<div class="group-card open"><div class="gc-head"><div class="gc-ic"><ha-icon icon="mdi:information-outline"></ha-icon></div>'
      + '<div class="gc-tx"><div class="gc-t">面板信息</div><div class="gc-d">Claw Assistant 控制面板状态</div></div></div>'
      + '<div class="gc-body"><div style="display:flex;flex-wrap:wrap;gap:16px;padding:4px 0">'
      + '<div class="ov-item"><span class="ov-k">版本</span><span class="ov-v">v'+eh(ver)+'</span></div>'
      + '<div class="ov-item"><span class="ov-k">连接状态</span><span class="ov-v">'+eh(on)+'</span></div>'
      + '<div class="ov-item"><span class="ov-k">功能分组</span><span class="ov-v">6</span></div>'
      + '<div class="ov-item"><span class="ov-k">首要 AI</span><span class="ov-v">'+eh((o.primary_agent)||'-')+'</span></div>'
      + '</div></div></div>';
    gd.innerHTML = h;
    return;
  }
  if (key.indexOf('ws_') === 0) { renderDocEditor(node, o); return; }
  if (key === 'um_pick_channel' || key === 'um_remove' || key === 'um_pick_identity' || key === 'um_pick_member') { gotoMembersFromUserMapping(); return; }
  if ((node.fields||[]).indexOf('content') >= 0) { renderDocEditor(node, o); return; }
  // 带 section 的叶子（conv_dialog/conv_display/conv_runtime）
  if (_schema.sections && _schema.sections[key]) {
    h += stepIntroHtml(node);
    h += renderSections(node, o);
    gd.innerHTML = h;
    return;
  }
  // 普通字段叶子（agent_settings 等）
  h += stepIntroHtml(node);
  h += renderFields(node.fields, node.key, o);
  gd.innerHTML = h;
}

// ── 分组平铺页（可折叠卡片）──
function renderNodeInner(node, o) {
  var pre = node.description ? descHtml(node) : '';
  if (node.children && Object.keys(node.children).length) {
    var h = '<div class="menu-list">';
    for (var k in node.children) {
      if (!node.children.hasOwnProperty(k)) continue;
      var c = node.children[k];
      var onclick = (k.indexOf('um_')===0)?'gotoMembersFromUserMapping()':'selectSub(\''+k+'\')';
      h += '<button type="button" class="action-card" onclick="'+onclick+'"><div class="ac-ic">'+nodeIconHtml(k)+'</div><div class="ac-tx"><div class="ac-t">'+eh(c.title||k)+'</div>'+(c.subtitle?'<div class="ac-d">'+eh(c.subtitle)+'</div>':'')+'</div>'+clawIcon('chevRight','ac-chev')+'</button>';
    }
    return pre + h + '</div>';
  }
  if ((node.fields||[]).indexOf('content') >= 0) return pre;
  if (_schema.sections && _schema.sections[node.key]) return pre + renderSections(node, o);
  return pre + renderFields(node.fields, node.key, o);
}
function renderGroupPage(node, o) {
  var gd = $('cardGrid'); if (!gd) return;
  var h = breadcrumbHtml() + stepIntroHtml(node);
  h += '<div class="group-grid">';
  var kids = node.children || {}, first = true;
  for (var k in kids) {
    if (!kids.hasOwnProperty(k)) continue;
    var c = kids[k];
    h += '<div class="group-card open">';
    h += '<div class="gc-head" onclick="toggleGroupCard(this)"><div class="gc-ic">'+nodeIconHtml(k)+'</div><div class="gc-tx"><div class="gc-t">'+eh(c.title||k)+'</div>'+(c.subtitle?'<div class="gc-d">'+eh(c.subtitle)+'</div>':'')+'</div>'+clawIcon('chevDown','gc-chev')+'</div>';
    h += '<div class="gc-body">'+renderNodeInner(c, o)+'</div>';
    h += '</div>';
    first = false;
  }
  h += '</div>';
  gd.innerHTML = h;
}

// C3H3-AI ux-form: "调整对话风格" as a single-column vertical form.
// Each child (conv_dialog/conv_display/conv_runtime) becomes a titled section;
// its sections/fields are rendered by the SAME helpers used elsewhere, so no
// control logic is duplicated. Sections stay collapsible via renderSections.
function renderConversationSettingsPage(node, o) {
  var gd = $('cardGrid'); if (!gd) return;
  gd.classList.remove('narrow'); gd.classList.remove('group');
  var h = breadcrumbHtml() + stepIntroHtml(node);
  h += '<div class="settings-page">';
  var kids = node.children || {};
  for (var k in kids) {
    if (!kids.hasOwnProperty(k)) continue;
    var c = kids[k];
    h += '<div class="settings-section">';
    h += '<div class="settings-section-title">'+nodeIconHtml(k)+'<span>'+eh(c.title||k)+'</span></div>';
    if (k === 'user_mapping') {
      // user_mapping is a navigation stub, not a field group.
      h += '<div class="menu-list"><button type="button" class="action-card" onclick="gotoMembersFromUserMapping()"><div class="ac-ic">'+clawIcon('users')+'</div><div class="ac-tx"><div class="ac-t">前往成员与权限管理</div><div class="ac-d">用户关联已统一至成员与权限页面。</div></div>'+clawIcon('chevRight','ac-chev')+'</button></div>';
    }
    else if (_schema.sections && _schema.sections[k]) h += renderSections(c, o);
    else h += renderFields(c.fields, k, o);
    h += '</div>';
  }
  h += '</div>';
  gd.innerHTML = h;
}

// ── 技能 ──
function renderSkillsList() {
  var gd = $('cardGrid');
  var node = nodeAtPath(_path);
  gd.innerHTML = stepIntroHtml(node)
    + '<div class="toolbar">'
    + '<div class="tb-search"><ha-icon icon="mdi:magnify" style="color:var(--sec)"></ha-icon>'
    + '<input id="skSearch" class="inp" placeholder="搜索技能名称或 slug..." oninput="filterSkillList()" style="flex:1"></div>'
    + '<div class="tb-actions"><button class="btn btn-pri btn-tip" title="新建技能" onclick="openNewSkillModal()"><ha-icon icon="mdi:plus"></ha-icon> 新建技能</button></div></div>'
    + '<div class="menu-list" id="skList"><div class="action-card" style="cursor:default"><div class="ac-ic"><ha-icon icon="mdi:loading"></ha-icon></div><div class="ac-tx"><div class="ac-t">加载中...</div></div></div></div>';
  api({action:'get_skills'}).then(function(d){
    var box = $('skList'); if (!box) return;
    if (!d.ok || !d.skills.length) {
      box.innerHTML = emptyStateHtml('mdi:lightning-bolt','暂无技能','技能会注入 AI 的 system prompt，用于控制行为风格、知识边界等。','新建技能','openNewSkillModal()');
      return;
    }
    window._skillData = d.skills;
    var h = '';
    d.skills.forEach(function(s){
      var ver = s.version ? ' · v'+s.version : '';
      h += '<div class="action-card" data-sk-slug="'+eh(s.slug)+'" onclick="editSkill(\''+eh(s.slug)+'\')"><div class="ac-ic"><ha-icon icon="mdi:lightning-bolt"></ha-icon></div>'
        + '<div class="ac-tx"><div class="ac-t">'+eh(s.name)+ver+' <span style="color:var(--sec);font-weight:400;font-size:.76rem">'+eh(s.slug)+' · '+s.chars+'字</span></div>'
        + (s.description?'<div class="ac-d">'+eh(s.description)+'</div>':'')+'</div>'
        + '<ha-icon icon="mdi:pencil" style="margin-left:auto;color:var(--sec)"></ha-icon></div>';
    });
    box.innerHTML = h;
    filterSkillList();
  });
}
var _skSearchTimer = null;
function filterSkillList() {
  if (_skSearchTimer) clearTimeout(_skSearchTimer);
  _skSearchTimer = setTimeout(function(){
    var q = ($('skSearch')||{}).value || '';
    q = q.trim().toLowerCase();
    var list = $('skList'); if (!list) return;
    if (!q) {
      list.querySelectorAll('.action-card').forEach(function(c){ c.style.display=''; });
      return;
    }
    list.querySelectorAll('.action-card').forEach(function(c){
      var slug = c.getAttribute('data-sk-slug') || '';
      var name = (c.querySelector('.ac-t')||{}).textContent || '';
      c.style.display = (slug.toLowerCase().indexOf(q)>=0 || name.toLowerCase().indexOf(q)>=0) ? '' : 'none';
    });
  }, 250);
}
function editSkill(slug) {
  api({action:'read_skill', slug:slug}).then(function(d){
    if (!d.ok) { toast('读取失败: '+(d.error||'')); return; }
    var meta = '<div class="skill-meta">'
      + '<div style="font-size:.82rem;color:var(--sec);line-height:1.7">'
      + '<b>Slug：</b> <code>'+eh(d.slug)+'</code><br>'
      + '<b>文件：</b> <code>'+eh(d.file)+'</code><br>'
      + '<b>字数：</b> '+d.chars+'<br>'
      + (d.description?'<b>简介：</b> '+mdBlock(d.description) : '')
      + '</div>'
      + '<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--div);font-size:.82rem;color:var(--sec);line-height:1.7">'
      + '在下方直接修改 Markdown 全文。<br>'
      + '勾选「删除该技能」会移除该技能并写入 self-edit 变更日志。<br>'
      + '保存后立即生效，所有 prompt 与技能命令都会刷新。'
      + '</div>'
      + '</div>';
    openEditor('编辑技能：'+eh(d.name), d.content, meta,
      '<label class="chk"><input type="checkbox" id="skDelete"> 删除该技能</label>'
      + '<button class="btn" onclick="tryCloseEditor()">取消</button>'
      + '<button class="btn pri" onclick="saveSkill(\''+eh(slug)+'\')">保存</button>',
      function(){
        var area = $('codeArea'); if (area) area.value = d.content; setupCodeEditor();
      });
  });
}
function saveSkill(slug) {
  var area = $('codeArea');
  var content = area ? area.value : '';
  var del = $('skDelete') && $('skDelete').checked;
  if (del) {
    confirmDialog(
      '删除技能',
      '确定删除该技能「'+slug+'」？此操作不可恢复。',
      function(){
        api({action:'delete_skill', slug:slug}).then(function(r){
          closeModal();
          if (r.ok) { toast('技能已删除'); refreshNow(); } else toast('删除失败: '+(r.error||''));
        });
      },
      '删除',
      '取消'
    );
    return;
  }
  api({action:'save_skill', slug:slug, content:content}).then(function(r){
    closeModal();
    if (r.ok) { toast('已保存'); refreshNow(); } else toast('保存失败: '+(r.error||''));
  });
}
function openNewSkillModal() {
  openModal('新建技能',
    '<div class="fields" style="border:none;box-shadow:none;padding:0">'
    + '<div class="field"><div class="field-label">技能名称（slug）</div><input class="inp" id="nsSlug" placeholder="例如：weather-briefing">'
    + '<div class="field-help">字母、数字、连字符，作为技能的唯一标识。</div></div>'
    + '<div class="field"><div class="field-label">技能简介</div><input class="inp" id="nsDesc" placeholder="简短描述技能用途">'
    + '<div class="field-help">AI 根据简介匹配技能，请清晰描述。</div></div>'
    + '<div class="field"><div class="field-label">技能内容（Markdown）</div><textarea class="inp" id="nsContent" rows="8" placeholder="以 Markdown 格式编写技能指令..."></textarea>'
    + '<div class="field-help">技能会注入 AI 的 system prompt，内容格式参考已有技能。</div></div>'
    + '</div>',
    '<button class="btn" onclick="closeModal()">取消</button>'
    + '<button class="btn pri" onclick="createNewSkill()">创建</button>', true);
}
function createNewSkill() {
  var slug = $('nsSlug') ? $('nsSlug').value.trim() : '';
  var desc = $('nsDesc') ? $('nsDesc').value.trim() : '';
  var content = $('nsContent') ? $('nsContent').value.trim() : '';
  if (!slug) { toast('请填写技能名称'); return; }
  if (!content) { toast('请填写技能内容'); return; }
  // 前面加上 YAML front matter 描述
  var full = '---\nslug: ' + slug + '\nname: ' + slug + '\ndescription: ' + (desc || slug) + '\n---\n\n' + content;
  api({action:'save_skill', slug:slug, content:full}).then(function(r){
    closeModal();
    if (r.ok) { toast('技能已创建'); refreshNow(); } else toast('创建失败: '+(r.error||''));
  });
}

// ── 插件 ──
function renderPluginsList() {
  var gd = $('cardGrid');
  var node = nodeAtPath(_path);
  gd.innerHTML = stepIntroHtml(node)
    + '<div class="toolbar">'
    + '<div class="tb-search"><ha-icon icon="mdi:magnify" style="color:var(--sec)"></ha-icon>'
    + '<input id="pgSearch" class="inp" placeholder="搜索插件名称或 key..." oninput="filterPluginList()" style="flex:1"></div>'
    + '<div class="tb-actions"><button class="btn btn-tip" title="安装插件" onclick="openInstallPluginModal()"><ha-icon icon="mdi:download"></ha-icon> 安装插件</button></div></div>'
    + '<div class="menu-list" id="pgList"><div class="action-card" style="cursor:default"><div class="ac-ic"><ha-icon icon="mdi:loading"></ha-icon></div><div class="ac-tx"><div class="ac-t">加载中...</div></div></div></div>';
  api({action:'get_plugins'}).then(function(d){
    var box = $('pgList'); if (!box) return;
    if (!d.ok || !d.plugins.length) {
      box.innerHTML = emptyStateHtml('mdi:puzzle','暂无插件','插件扩展 AI 能力（自定义工具、数据源等）。','安装插件','openInstallPluginModal()');
      return;
    }
    window._pluginData = d.plugins;
    var h = '';
    d.plugins.forEach(function(p){
      var ver = p.version ? ' v'+p.version : '';
      h += '<div class="action-card" data-pg-key="'+eh(p.key)+'" onclick="pluginDetail(\''+eh(p.key)+'\')"><div class="ac-ic"><ha-icon icon="mdi:puzzle"></ha-icon></div>'
        + '<div class="ac-tx"><div class="ac-t">'+eh(p.name)+ver+' <span class="pbadge '+p.status+'" style="margin-left:6px">'+p.status+'</span></div>'
        + (p.description?'<div class="ac-d">'+eh(p.description)+'</div>':'')+'</div>'
        + '<ha-icon icon="mdi:chevron-right" style="margin-left:auto;color:var(--sec)"></ha-icon></div>';
    });
    box.innerHTML = h;
    filterPluginList();
  });
}
var _pgSearchTimer = null;
function filterPluginList() {
  if (_pgSearchTimer) clearTimeout(_pgSearchTimer);
  _pgSearchTimer = setTimeout(function(){
    var q = ($('pgSearch')||{}).value || '';
    q = q.trim().toLowerCase();
    var list = $('pgList'); if (!list) return;
    if (!q) {
      list.querySelectorAll('.action-card').forEach(function(c){ c.style.display=''; });
      return;
    }
    list.querySelectorAll('.action-card').forEach(function(c){
      var key = c.getAttribute('data-pg-key') || '';
      c.style.display = key.toLowerCase().indexOf(q) >= 0 ? '' : 'none';
    });
  }, 250);
}
function pluginDetail(key) {
  api({action:'get_plugins'}).then(function(d){
    if (!d.ok) { toast('读取失败'); return; }
    var p = null;
    (d.plugins||[]).forEach(function(x){ if (x.key===key) p=x; });
    if (!p) { toast('插件不存在'); return; }
    var ver = p.version ? ' v'+p.version : '';
    var info = '<div class="skill-meta">'
      + '<div style="font-size:.82rem;color:var(--sec);line-height:1.7">'
      + '<b>版本：</b> '+eh(p.version||'未知')+'<br>'
      + '<b>状态：</b> <span class="pbadge '+p.status+'">'+p.status+'</span><br>'
      + '<b>工具数：</b> '+p.tools_count+'<br>'
      + (p.author?'<b>作者：</b> '+eh(p.author)+'<br>':'')
      + (p.description?'<b>简介：</b> '+mdBlock(p.description)+'<br>':'')
      + (p.load_error?'<b style="color:#FF453A">错误：</b> <span style="color:#FF453A">'+eh(p.load_error)+'</span><br>':'')
      + '</div>'
      + '</div>';
    var toggleLabel = p.loaded ? '禁用该插件' : '启用该插件';
    openModal(p.name+ver+' · 插件详情', info,
      '<button class="btn" onclick="closeModal()">关闭</button>'
      + '<button class="btn danger-ghost" onclick="pluginDelete(\''+eh(key)+'\')">删除</button>'
      + '<button class="btn pri" onclick="pluginToggle(\''+eh(key)+'\', '+p.loaded+')">'+toggleLabel+'</button>',
      true);
  });
}
function pluginToggle(key, isLoaded) {
  var act = isLoaded ? 'plugin_disable' : 'plugin_enable';
  api({action:act, key:key}).then(function(r){
    closeModal();
    if (r.ok) { toast(isLoaded?'已禁用':'已启用'); refreshNow(); }
    else toast('操作失败: '+(r.error||''));
  });
}
function pluginDelete(key) {
  confirmDialog(
    '删除插件',
    '确定删除该插件？将从磁盘移除插件目录。',
    function(){
      api({action:'plugin_delete', key:key}).then(function(r){
        closeModal();
        if (r.ok) { toast('插件已删除'); refreshNow(); }
        else toast('删除失败: '+(r.error||''));
      });
    },
    '删除',
    '取消'
  );
}
function openInstallPluginModal() {
  openModal('安装插件',
    '<div class="fields" style="border:none;box-shadow:none;padding:0">'
    + '<div class="field"><div class="field-label">插件目录名</div><input class="inp" id="ipKey" placeholder="例如：my-plugin">'
    + '<div class="field-help">插件必须已放置在 HA 的 plugins 目录下，此处填写目录名称即可。</div></div>'
    + '<div class="field" style="margin-top:8px;padding:12px;background:var(--side);border-radius:8px;font-size:.82rem;color:var(--sec);line-height:1.6">'
    + '💡 插件安装需要将插件文件部署到服务器。<br>'
    + '你可以告诉 AI：「帮我安装 xxx 插件」来通过对话安装。<br>'
    + '已存在的插件目录填写名称后点击「启用」即可加载。'
    + '</div>'
    + '</div>',
    '<button class="btn" onclick="closeModal()">取消</button>'
    + '<button class="btn pri" onclick="installPlugin()">启用插件</button>', true);
}
function installPlugin() {
  var key = $('ipKey') ? $('ipKey').value.trim() : '';
  if (!key) { toast('请填写插件目录名'); return; }
  api({action:'plugin_enable', key:key}).then(function(r){
    closeModal();
    if (r.ok) { toast('插件已启用'); refreshNow(); } else toast('启用失败: '+(r.error||''));
  });
}

// ── 对话管理 ──
function renderConversationList() {
  var gd = $('cardGrid');
  var node = nodeAtPath(_path);
  gd.innerHTML = stepIntroHtml(node) +
    '<div class="group-card open" style="margin-bottom:14px"><div class="gc-head" onclick="toggleGroupCard(this)">' +
    '  <div class="gc-ic"><ha-icon icon="mdi:history"></ha-icon></div>' +
    '  <div class="gc-tx"><div class="gc-t">对话历史设置</div>' +
    '    <div class="gc-d">调整对话保留天数和最大轮数</div></div>' +
    '  <span class="card-actions" style="position:absolute;right:12px">' +
    '    <button class="btn btn-pri btn-tip" title="保存设置" onclick="event.stopPropagation();saveHistorySettings()"><ha-icon icon="mdi:content-save"></ha-icon> 保存</button>' +
    '    <button class="btn btn-tip" title="重载设置" onclick="event.stopPropagation();loadHistorySettings()"><ha-icon icon="mdi:refresh"></ha-icon> 重载</button>' +
    '  </span>' +
    '</div><div class="gc-body">' +
    '  <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center">' +
    '    <div style="flex:1;min-width:160px">' +
    '      <div style="font-size:.78rem;color:var(--sec);margin-bottom:4px">保留天数</div>' +
    '      <input id="histMaxAge" class="inp" type="number" min="1" max="3650" step="1" style="width:80px">' +
    '    </div>' +
    '    <div style="flex:1;min-width:160px">' +
    '      <div style="font-size:.78rem;color:var(--sec);margin-bottom:4px">最大轮数</div>' +
    '      <input id="histMaxTurns" class="inp" type="number" min="5" max="200" step="1" style="width:80px">' +
    '    </div>' +
    '  </div>' +
    '  <div id="histSettingsHint" style="font-size:.76rem;color:var(--sec);margin-top:8px"></div>' +
    '</div></div>' +
    '<div class="toolbar" style="margin-bottom:8px">' +
    '  <div class="tb-search"><ha-icon icon="mdi:magnify" style="color:var(--sec)"></ha-icon>' +
    '    <input id="convSearch" class="inp" style="flex:1" placeholder="搜索对话 ID、标题或内容..." oninput="convFilter()">' +
    '  </div>' +
    '  <div class="tb-actions">' +
    '    <button class="btn btn-tip" title="刷新对话列表" onclick="convRefresh()"><ha-icon icon="mdi:refresh"></ha-icon> 刷新</button>' +
    '    <button class="btn btn-tip danger-ghost" title="清空全部对话" onclick="convClearAll()"><ha-icon icon="mdi:delete-sweep"></ha-icon> 清空</button>' +
    '  </div>' +
    '</div>' +
    '<div id="convStats" style="font-size:.78rem;color:var(--sec);margin-bottom:8px"></div>' +
    '<div class="conv-split">' +
    '  <div class="conv-left">' +
    '    <div class="conv-list" id="convList"><div class="conv-list-item"><div class="conv-li-loading">加载中...</div></div></div>' +
    '  </div>' +
    '  <div class="conv-right" id="convDetail">' +
    '    <div class="conv-detail-placeholder">' +
    '      <ha-icon icon="mdi:chat-outline" style="--mdc-icon-size:48px;color:var(--sec);opacity:.3"></ha-icon>' +
    '      <div style="color:var(--sec);font-size:.9rem;margin-top:8px">选择一个对话查看详情</div>' +
    '    </div>' +
    '  </div>' +
    '</div>';
  window._convSelectedId = null;
  loadHistorySettings();
  convRefresh();
}
function loadHistorySettings() {
  api({action:'get_history_settings'}).then(function(d){
    if (d.ok) {
      var ageEl = $('histMaxAge');
      var turnsEl = $('histMaxTurns');
      if (ageEl) ageEl.value = Math.round(d.max_age_hours / 24);
      if (turnsEl) turnsEl.value = d.max_turns;
      var hint = $('histSettingsHint');
      if (hint) {
        var days = Math.round(d.max_age_hours / 24);
        hint.textContent = '当前设置：保留 ' + days + ' 天，最多 ' + d.max_turns + ' 轮/对话';
      }
    }
  });
}
function saveHistorySettings() {
  var days = parseInt($('histMaxAge').value) || 365;
  var turns = parseInt($('histMaxTurns').value) || 30;
  if (days < 1 || days > 3650) { toast('保留天数需在 1-3650 之间'); return; }
  if (turns < 5 || turns > 200) { toast('最大轮数需在 5-200 之间'); return; }
  api({action:'set_history_settings', max_age_hours: days * 24, max_turns: turns}).then(function(d){
    if (d.ok) {
      toast('设置已保存，超出保留期的对话已清理');
      loadHistorySettings();
      convRefresh();
    } else {
      toast('保存失败: ' + (d.error || ''));
    }
  });
}
function convRefresh() {
  api({action:'list_conversations'}).then(function(d){
    window._convData = d;
    var st = $('convStats');
    if (st && d.ok && d.stats) {
      var days = Math.round((d.stats.max_age_hours || 8760) / 24);
      st.textContent = '共 ' + d.stats.total_conversations + ' 个对话 · ' + d.stats.total_turns + ' 轮 · 平均 ' + d.stats.average_turns + ' 轮/对话 · 保留 ' + days + ' 天';
    }
    window._convAll = d.ok ? d.conversations : [];
    convFilter();
    if (window._convSelectedId) {
      var stillExists = window._convAll.some(function(c){ return c.id === window._convSelectedId; });
      if (!stillExists) { window._convSelectedId = null; $('convDetail').innerHTML = ''; }
    }
  });
}
var _convSearchTimer = null;
function convFilter() {
  if (_convSearchTimer) clearTimeout(_convSearchTimer);
  _convSearchTimer = setTimeout(function(){
  var q = ($('convSearch') ? $('convSearch').value.trim().toLowerCase() : '');
  var list = (window._convAll || []).filter(function(c){
    if (!q) return true;
    return c.id.toLowerCase().indexOf(q) >= 0 ||
           (c.title || '').toLowerCase().indexOf(q) >= 0 ||
           (c.first_message || '').toLowerCase().indexOf(q) >= 0;
  });
  var box = $('convList'); if (!box) return;
  if (!list.length) {
    box.innerHTML = '<div class="conv-list-item"><div class="conv-li-loading">' + (q ? '无匹配对话' : '暂无对话记录') + '</div></div>';
    return;
  }
  var h = '';
  list.forEach(function(c){
    var ts = c.last_touched ? new Date(c.last_touched * 1000).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}) : '-';
    var title = c.title || '(无标题)';
    var preview = c.first_message ? eh(c.first_message) : '(空)';
    var turnLabel = c.turn_count + ' 轮';
    var active = c.id === window._convSelectedId ? ' conv-li-active' : '';
    h += '<div class="conv-list-item' + active + '" onclick="convSelect(\''+eh(c.id)+'\')">'
      + '<div class="conv-li-top"><span class="conv-li-title">'+eh(title)+'</span><span class="conv-li-meta">'+turnLabel+' · '+ts+'</span></div>'
      + '<div class="conv-li-preview">'+preview+'</div></div>';
  });
  box.innerHTML = h;
  }, 250);
}
function convSelect(convId) {
  window._convSelectedId = convId;
  // 更新列表高亮
  var items = document.querySelectorAll('.conv-list-item');
  items.forEach(function(el){ el.classList.remove('conv-li-active'); });
  var target = Array.from(items).find(function(el){
    return el.getAttribute('onclick') && el.getAttribute('onclick').indexOf(convId) >= 0;
  });
  if (target) target.classList.add('conv-li-active');
  // 加载详情
  api({action:'get_conversation', conversation_id:convId}).then(function(d){
    if (!d.ok) { $('convDetail').innerHTML = '<div class="conv-detail-placeholder">读取失败: '+(d.error||'')+'</div>'; return; }
    var title = eh(d.title || d.conversation_id);
    var h = '<div class="conv-detail-header">';
    h += '<div class="conv-dh-top"><span class="conv-dh-title">'+title+'</span></div>';
    h += '<div class="conv-dh-meta">共 '+d.turn_count+' 轮 · ID: '+eh(d.conversation_id)+'</div>';
    h += '<div class="conv-dh-actions">';
    h += '<button class="btn btn-pri btn-tip" title="继续对话" onclick="convContinue(\''+eh(d.conversation_id)+'\')"><ha-icon icon="mdi:chat-plus-outline"></ha-icon><span>继续对话</span></button>';
    h += '<button class="mini-btn btn-tip" title="删除对话" onclick="convDelete(\''+eh(d.conversation_id)+'\')"><ha-icon icon="mdi:delete"></ha-icon><span>删除</span></button>';
    h += '</div></div>';
    h += '<div class="conv-detail-turns">';
    (d.turns||[]).forEach(function(t, i){
      var ts = t.timestamp ? new Date(t.timestamp * 1000).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}) : '';
      var userMsg = eh(t.user_message || '');
      var asstMsg = eh(t.assistant_response || '');
      var hasTools = t.tool_calls && t.tool_calls.length;
      h += '<div class="conv-turn">';
      h += '<div class="conv-turn-user"><div class="conv-turn-head"><ha-icon icon="mdi:account"></ha-icon><span>用户</span><span class="conv-turn-num">#'+(i+1)+' · '+ts+'</span></div><div class="conv-turn-body">'+(userMsg||'(空)')+'</div></div>';
      if (hasTools) {
        h += '<div class="conv-turn-tools"><ha-icon icon="mdi:tools"></ha-icon> '+t.tool_calls.map(function(tc){return eh(tc.tool_name||tc.tool||'?');}).join(', ')+'</div>';
      }
      h += '<div class="conv-turn-asst"><div class="conv-turn-head"><ha-icon icon="mdi:robot-happy"></ha-icon><span>Claw</span></div><div class="conv-turn-body">'+(asstMsg||'(空)')+'</div></div>';
      h += '</div>';
    });
    h += '</div>';
    $('convDetail').innerHTML = h;
  });
}
// ── 继续对话：面板内聊天弹窗 ──
// 生命周期：openChatModal → conversation_resume（绑定 window_id）→ chatSend
// （conversation_process）→ chatClose/切页/卸载 → conversation_release（释放绑定）。
// window_id 使用独立前缀 claw-panel-*，避免与父窗口 dock 的 claw-window-* 冲突；
// 打开即绑定、关闭即释放，防止全局 resume 绑定污染后续对话。
var _chat = null; // {convId, windowId, userId, sending, started}

function convContinue(convId) {
  // 若已有聊天弹窗打开，先关闭并释放旧绑定
  chatClose();
  var userId = '';
  try {
    if (window.parent && window.parent.hass && window.parent.hass.user && window.parent.hass.user.id) {
      userId = window.parent.hass.user.id;
    }
  } catch(e) {}
  var windowId = 'claw-panel-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  // 1) Resume：绑定对话到 window_id
  api({action:'conversation_resume', conversation_id: convId, window_id: windowId}).then(function(r){
    if (!r.ok) {
      toast('历史已不存在或已删除');
      convRefresh();
      return;
    }
    // 2) 绑定成功，记录 _chat 状态
    _chat = { convId: convId, windowId: windowId, userId: userId || '' };
    // 3) 触发父窗口 HA 原生语音助手对话框
    openAssistDialog();
  });
}
function openAssistDialog() {
  try {
    if (!window.parent) { fallbackToChatModal(); return; }
    var rootEl = window.parent.document.querySelector('home-assistant');
    if (!rootEl) { fallbackToChatModal(); return; }
    // 监听 Assist 对话框关闭事件，释放 resume 绑定
    if (window._assistCloseHandler) {
      try { window.parent.document.removeEventListener('dialog-closed', window._assistCloseHandler); } catch(e) {}
    }
    window._assistCloseHandler = function(e) {
      var detail = e.detail || {};
      if (detail.dialog === 'ha-voice-command-dialog' && _chat) {
        chatReleaseIfOpen();
      }
    };
    try { window.parent.document.addEventListener('dialog-closed', window._assistCloseHandler); } catch(e) {}
    // 触发 HA Assist 对话框
    rootEl.dispatchEvent(new CustomEvent('hass-action', {
      bubbles: true, composed: true,
      detail: {
        config: { tap_action: { action: 'assist', pipeline_id: 'last_used', start_listening: false } },
        action: 'tap'
      }
    }));
  } catch(e) {
    toast('无法打开语音助手: ' + e.message);
    chatReleaseIfOpen();
  }
}
function fallbackToChatModal() {
  if (!_chat) return;
  openChatModal(_chat.convId, _chat.windowId, _chat.userId);
}
function openChatModal(convId, windowId, userId) {
  var body = '<div class="chat-msgs" id="chatMsgs"><div class="chat-loading">加载历史对话...</div></div>'
    + '<div class="chat-input-row">'
    + '<textarea class="chat-input" id="chatInput" rows="1" placeholder="输入消息，回车发送（Shift+Enter 换行）" disabled onkeydown="chatInputKey(event)" oninput="chatInputGrow(this)"></textarea>'
    + '<button class="chat-mic" id="chatMicBtn" disabled title="语音对话（即将推出）"><ha-icon icon="mdi:microphone"></ha-icon></button>'
    + '<button class="btn pri chat-send" id="chatSendBtn" disabled onclick="chatSend()"><ha-icon icon="mdi:send"></ha-icon><span>发送</span></button>'
    + '</div>';
  openModal('继续对话', body, '<button class="btn" onclick="chatClose()">关闭</button>', true);
  var box = document.querySelector('.modal-box');
  if (box) box.classList.add('chat-modal');
  _chat = { convId: convId, windowId: windowId, userId: userId || '', sending: false, started: false };
  // 1) resume：校验历史存在并绑定 window_id；失败则不进入聊天态
  api({action:'conversation_resume', conversation_id: convId, window_id: windowId}).then(function(r){
    if (!_chat || _chat.convId !== convId) return; // 弹窗已被关闭
    if (!r.ok) {
      toast('历史已不存在或已删除');
      // 未建立绑定，直接关闭且不调用 release（避免误清其他窗口的绑定）
      _chat = null;
      closeModal();
      convRefresh();
      return;
    }
    // 2) 回放历史 turns（复用 list/get_conversation 既有数据）
    api({action:'get_conversation', conversation_id: convId}).then(function(d){
      if (!_chat || _chat.convId !== convId) return;
      var msgs = $('chatMsgs');
      if (!msgs) return;
      if (d.ok && d.turns && d.turns.length) {
        var h = '<div class="chat-hist-sep">— 历史消息（' + (d.turn_count || d.turns.length) + ' 轮）—</div>';
        d.turns.forEach(function(t){
          if (t.user_message) h += chatBubbleHtml('user', t.user_message, t.timestamp);
          if (t.assistant_response) h += chatBubbleHtml('claw', t.assistant_response, t.timestamp);
        });
        msgs.innerHTML = h;
      } else {
        msgs.innerHTML = '<div class="chat-hist-sep">— 空会话，开始新对话 —</div>';
      }
      msgs.scrollTop = msgs.scrollHeight;
      _chat.started = true;
      var inp = $('chatInput'); if (inp) inp.disabled = false;
      var sb = $('chatSendBtn'); if (sb) sb.disabled = false;
      if (inp) inp.focus();
    });
  });
}
function chatBubbleHtml(who, text, ts) {
  var time = '';
  if (ts) time = '<span class="chat-msg-time">' + new Date(ts * 1000).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}) + '</span>';
  return '<div class="chat-msg ' + who + '">' + eh(text) + time + '</div>';
}
function chatAppendMsg(who, text, ts) {
  var msgs = $('chatMsgs');
  if (!msgs) return;
  msgs.insertAdjacentHTML('beforeend', chatBubbleHtml(who, text, ts));
  msgs.scrollTop = msgs.scrollHeight;
}
function chatShowThinking(on) {
  var msgs = $('chatMsgs');
  if (!msgs) return;
  var el = $('chatThinking');
  if (on) {
    if (!el) msgs.insertAdjacentHTML('beforeend', '<div class="chat-thinking" id="chatThinking"><span class="dot"></span><span class="dot"></span><span class="dot"></span> Claw 正在思考...</div>');
    msgs.scrollTop = msgs.scrollHeight;
  } else if (el) {
    el.remove();
  }
}
function chatSend() {
  if (!_chat || _chat.sending || !_chat.started) return;
  var inp = $('chatInput');
  if (!inp) return;
  var text = inp.value.trim();
  if (!text) return;
  _chat.sending = true;
  inp.disabled = true;
  var sb = $('chatSendBtn'); if (sb) sb.disabled = true;
  chatAppendMsg('user', text, null);
  inp.value = '';
  chatShowThinking(true);
  api({action:'conversation_process', text: text, conversation_id: _chat.convId, user_id: _chat.userId}).then(function(r){
    if (!_chat) return; // 等待期间弹窗被关闭
    chatShowThinking(false);
    if (r.ok) {
      chatAppendMsg('claw', r.reply || '(无回复)', null);
    } else {
      chatAppendMsg('err', '出错了：' + (r.error || '未知错误'), null);
    }
    _chat.sending = false;
    var ci = $('chatInput');
    if (ci) { ci.disabled = false; ci.focus(); }
    var sb2 = $('chatSendBtn'); if (sb2) sb2.disabled = false;
  });
}
function chatInputKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    chatSend();
  }
}
function chatClose() {
  chatReleaseIfOpen();
  closeModal();
}
// 释放 resume 绑定（幂等）：所有关闭路径（X/遮罩/关闭按钮/切页/卸载/Assist关闭）统一经过这里
function chatReleaseIfOpen() {
  if (!_chat) return;
  _chat = null;
  try { api({action:'conversation_release'}); } catch(e) {}
  // 移除 Assist 对话框关闭监听器
  if (window._assistCloseHandler) {
    try { window.parent.document.removeEventListener('dialog-closed', window._assistCloseHandler); } catch(e) {}
    window._assistCloseHandler = null;
  }
  // 释放后刷新详情列表，保证轮数/状态最新
  if (window._convAll) convRefresh();
}
function chatInputGrow(el) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}
function convDelete(convId) {
  confirmDialog(
    '删除对话',
    '确定删除该对话？此操作不可恢复。',
    function(){
      api({action:'delete_conversation', conversation_id:convId}).then(function(r){
        if (r.ok) {
          toast('对话已删除');
          if (window._convSelectedId === convId) {
            window._convSelectedId = null;
            $('convDetail').innerHTML = '<div class="conv-detail-placeholder"><ha-icon icon="mdi:chat-outline" style="--mdc-icon-size:48px;color:var(--sec);opacity:.3"></ha-icon><div style="color:var(--sec);font-size:.9rem;margin-top:8px">选择一个对话查看详情</div></div>';
          }
          convRefresh();
        } else toast('删除失败: '+(r.error||''));
      });
    },
    '删除',
    '取消'
  );
}
function convClearAll() {
  confirmDialog(
    '清空全部对话',
    '确定清空所有对话记录？此操作不可恢复。',
    function(){
      api({action:'clear_all_conversations'}).then(function(r){
        if (r.ok) {
          toast('已清空 '+r.removed+' 轮对话');
          window._convSelectedId = null;
          $('convDetail').innerHTML = '<div class="conv-detail-placeholder"><ha-icon icon="mdi:chat-outline" style="--mdc-icon-size:48px;color:var(--sec);opacity:.3"></ha-icon><div style="color:var(--sec);font-size:.9rem;margin-top:8px">选择一个对话查看详情</div></div>';
          convRefresh();
        } else toast('操作失败: '+(r.error||''));
      });
    },
    '清空',
    '取消'
  );
}

// ── 工作文档 ──
// 点击文档卡片直接打开编辑器弹窗（不进入下一层）；说明在编辑框下方（与原版一致）
function openDocByName(key) {
  var node = nodeAtPath(_path.concat([key]));
  if (!node) node = { key: key };
  var docName = key.indexOf('ws_')===0 ? key.replace('ws_','').toUpperCase() : key.toUpperCase();
  api({action:'read_doc', name:docName}).then(function(d){
    if (!d.ok) { toast('读取失败: '+(d.error||'')); return; }
    _openDocEditor(docName, d.content, node, b(d.active));
  });
}
function _openDocEditor(docName, content, node, active) {
  var extraHead = '';
  // 说明放在编辑框上方，更明显（与原版一致）
  if (node && node.description) extraHead += '<div style="font-size:.82rem;color:var(--sec);line-height:1.6">'+mdBlock(node.description)+'</div>';
  if (docName === 'BOOTSTRAP') {
    extraHead += '<label class="chk" style="margin-top:8px;display:block"><input type="checkbox" id="bsActive"'+(active?' checked':'')+'> 启用引导流程（开启后下次对话重新执行引导）</label>';
  }
  openEditor(eh(docName)+'.md', content, extraHead,
    '<button class="btn" onclick="tryCloseEditor()">取消</button>'
    + (docName==='BOOTSTRAP'?'<button class="btn" onclick="saveBootstrap()">保存开关</button>':'')
    + '<button class="btn pri" onclick="saveDoc(\''+eh(docName)+'\')">保存</button>');
}
// 兜底：非 ws_ 的 content 节点（如直接路由进入）也直接打开编辑器
function renderDocEditor(node, o) {
  if ((node.key||'').indexOf('ws_')===0) { openDocByName(node.key); return; }
  var docName = (node.key||'').toUpperCase();
  api({action:'read_doc', name:docName}).then(function(d){
    if (!d.ok) { toast('读取失败: '+(d.error||'')); return; }
    _openDocEditor(docName, d.content, node, false);
  });
}
function saveDoc(name) {
  var area = $('codeArea');
  var content = area ? area.value : '';
  api({action:'save_doc', name:name, content:content}).then(function(r){
    if (r.ok) { window.__edInitial = content; var dot=$('edDot'); if(dot) dot.classList.remove('dirty'); closeModal(); toast('已保存'); refreshNow(); }
    else { toast('保存失败: '+(r.error||'')); }
  });
}
function saveBootstrap() {
  var chk = $('bsActive');
  api({action:'set_bootstrap', active: chk?chk.checked:false}).then(function(r){
    if (r.ok) toast('引导流程开关已更新'); else toast('更新失败');
  });
}

// ── 用户关联（已统一到成员与权限）──
function gotoMembersFromUserMapping() {
  // 导航到「安全 → 成员与权限」（members 节点位于 group_security 下，不是顶层）
  _path = ['group_security', 'members'];
  rememberPath();
  renderTabs();
  renderCurrentArea();
}

// ── 用户关联（已统一到成员与权限，旧向导已移除）──

// ── 硬边界规则 ──
var RULE_CATS = [
  ['always','始终遵循','mdi:check-circle-outline','正向要求，AI 必须做到'],
  ['never','绝对禁止','mdi:shield-alert-outline','安全红线，AI 严禁违反'],
  ['reply','回复要求','mdi:message-text-outline','回复格式约束'],
  ['custom','自定义','mdi:tag-outline','自定义分类']
];
function ruleCatMeta(cat) {
  for (var i=0;i<RULE_CATS.length;i++) if (RULE_CATS[i][0]===cat) return RULE_CATS[i];
  return [cat, cat, 'mdi:tag-outline', ''];
}
function ruleCatOrder(cat) {
  for (var i=0;i<RULE_CATS.length;i++) if (RULE_CATS[i][0]===cat) return i;
  return RULE_CATS.length;
}
function renderRulesList() {
  var gd = $('cardGrid');
  var node = nodeAtPath(_path);
  gd.innerHTML = stepIntroHtml(node)
    + '<div class="toolbar">'
    + '<div class="tb-search"><ha-icon icon="mdi:magnify" style="color:var(--sec)"></ha-icon>'
    + '<input id="ruleSearch" class="inp" placeholder="搜索规则内容或 ID..." oninput="filterRuleList()" style="flex:1"></div>'
    + '<div class="tb-actions">'
    + '<span id="ruleStats" style="display:inline-flex;gap:6px;align-items:center;font-size:.8rem;color:var(--sec);margin-right:8px"></span>'
    + '<button class="btn btn-pri btn-tip" title="新建规则" onclick="openNewRuleModal()"><ha-icon icon="mdi:plus"></ha-icon> 新建规则</button>'
    + '<button class="btn btn-tip" title="刷新规则" onclick="renderRulesList()"><ha-icon icon="mdi:refresh"></ha-icon> 刷新</button>'
    + '</div></div>'
    + '<div class="group-grid" id="rulesBox"><div class="action-card" style="cursor:default;grid-column:1/-1"><div class="ac-ic"><ha-icon icon="mdi:loading"></ha-icon></div><div class="ac-tx"><div class="ac-t">加载中...</div></div></div></div>';
  api({action:'get_rules'}).then(function(d){
    var box = $('rulesBox'); if (!box) return;
    var rules = d.rules || [];
    var statsEl = $('ruleStats');
    if (statsEl) {
      var enabledCount = 0;
      rules.forEach(function(r){ if (r.enabled) enabledCount++; });
      statsEl.innerHTML = '<span>📜 '+rules.length+' 规则</span>'
        + '<span style="color:#4caf50">✓ '+enabledCount+' 启用</span>'
        + '<span style="color:var(--sec)">✗ '+(rules.length-enabledCount)+' 停用</span>';
    }
    if (!rules.length) {
      box.innerHTML = emptyStateHtml('mdi:shield-alert-outline','暂无规则','规则是 AI 的安全边界，会注入 system prompt。点击新建规则添加第一条硬边界。','新建规则','openNewRuleModal()');
      return;
    }
    var groups = {}, order = [];
    rules.forEach(function(r){
      var c = r.category || 'custom';
      if (!groups[c]) { groups[c] = []; order.push(c); }
      groups[c].push(r);
    });
    order.sort(function(a,b){ return ruleCatOrder(a)-ruleCatOrder(b); });
    window._ruleGroups = {groups:groups, order:order};
    renderRuleGroups(groups, order);
  });
}
function renderRuleGroups(groups, order) {
  var box = $('rulesBox'); if (!box) return;
  var h = '';
  order.forEach(function(cat){
    var meta = ruleCatMeta(cat);
    var items = groups[cat];
    h += '<div class="group-card open" data-rule-cat="'+eh(cat)+'"><div class="gc-head" onclick="toggleGroupCard(this)">'
      + '<div class="gc-ic"><ha-icon icon="'+meta[2]+'"></ha-icon></div>'
      + '<div class="gc-tx"><div class="gc-t">'+meta[1]+' <span style="color:var(--sec);font-weight:400;font-size:.76rem">'+items.length+' 条</span></div>'
      + '<div class="gc-d">'+meta[3]+'</div></div>'
      + '<ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon></div>'
      + '<div class="gc-body">';
    items.forEach(function(r){
      h += '<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--div)" data-rule-desc="'+eh(r.description).toLowerCase()+'">'
        + '<div style="flex:1;min-width:0"><div style="font-size:.88rem;color:var(--txt);line-height:1.45;word-break:break-word">'+eh(r.description)+'</div>'
        + '<div style="font-size:.7rem;color:var(--sec);margin-top:2px">'+eh(r.id)+'</div></div>'
        + '<label class="tg btn-tip" title="启用/停用"><input type="checkbox"'+(r.enabled?' checked':'')+' onchange="toggleRule(\''+eh(r.id)+'\', this.checked)"><span class="tg-sl"></span></label>'
        + '<button class="btn btn-tip" style="padding:6px 12px" title="编辑规则" onclick="event.stopPropagation();editRule(\''+eh(r.id)+'\',\''+eh(r.category||'always')+'\',\''+eh(r.description.replace(/'/g,"\\'"))+'\')"><ha-icon icon="mdi:pencil"></ha-icon> 编辑</button>'
        + '<button class="btn btn-tip danger-ghost" style="padding:6px 12px" title="删除规则" onclick="event.stopPropagation();deleteRule(\''+eh(r.id)+'\')"><ha-icon icon="mdi:delete"></ha-icon> 删除</button>'
        + '</div>';
    });
    h += '</div></div>';
  });
  box.innerHTML = h;
  filterRuleList();
}
var _ruleSearchTimer = null;
function filterRuleList() {
  if (_ruleSearchTimer) clearTimeout(_ruleSearchTimer);
  _ruleSearchTimer = setTimeout(function(){
    var q = ($('ruleSearch')||{}).value || '';
    q = q.trim().toLowerCase();
    var box = $('rulesBox'); if (!box) return;
    if (!q) {
      box.querySelectorAll('.group-card').forEach(function(c){ c.style.display=''; });
      return;
    }
    box.querySelectorAll('.group-card').forEach(function(card){
      var items = card.querySelectorAll('[data-rule-desc]');
      var hasMatch = false;
      items.forEach(function(item){
        var desc = item.getAttribute('data-rule-desc') || '';
        var match = desc.indexOf(q) >= 0;
        item.style.display = match ? '' : 'none';
        if (match) hasMatch = true;
      });
      card.style.display = hasMatch ? '' : 'none';
    });
  }, 250);
}
function toggleRule(ruleId, enabled) {
  api({action:'toggle_rule', rule_id:ruleId, enabled:enabled}).then(function(r){
    if (!r || r.ok === false) { toast('切换失败: '+(r && r.error || '')); }
    else { toast(enabled ? '规则已启用' : '规则已停用'); }
    renderRulesList();
  });
}
function openNewRuleModal() {
  var opts = '';
  RULE_CATS.forEach(function(c){ opts += '<option value="'+c[0]+'">'+c[1]+'</option>'; });
  openModal('新建硬边界规则',
    '<div class="fields" style="border:none;box-shadow:none;padding:0">'
    + '<div class="field"><div class="field-label">分类</div><select class="sel" id="nrCat">'+opts+'</select>'
    + '<div class="field-help">「绝对禁止」是安全红线，请描述清楚禁止的具体操作。</div></div>'
    + '<div class="field"><div class="field-label">规则内容</div><textarea class="inp" id="nrDesc" rows="3" placeholder="例如：不要删除或修改自动化规则"></textarea>'
    + '<div class="field-help">规则会注入 AI 的 system prompt，创建后立即生效。</div></div>'
    + '</div>',
    '<button class="btn" onclick="tryCloseEditor()">取消</button><button class="btn pri" onclick="createRule()">创建</button>');
}
function createRule() {
  var cat = $('nrCat') ? $('nrCat').value : 'always';
  var desc = $('nrDesc') ? $('nrDesc').value.trim() : '';
  if (!desc) { toast('请填写规则内容'); return; }
  api({action:'add_rule', category:cat, description:desc}).then(function(r){
    closeModal();
    if (r.ok) { toast('规则已创建'); renderRulesList(); refreshNow(); }
    else toast('创建失败: '+(r.error||''));
  });
}
function deleteRule(ruleId) {
  confirmDialog(
    '删除规则',
    '确定删除规则「'+ruleId+'」？此操作不可恢复。',
    function(){
      api({action:'delete_rule', rule_id:ruleId}).then(function(r){
        if (r.ok) { toast('规则已删除'); renderRulesList(); refreshNow(); }
        else toast('删除失败: '+(r.error||''));
      });
    },
    '删除',
    '取消'
  );
}
function editRule(ruleId, category, description) {
  var opts = '';
  RULE_CATS.forEach(function(c){ opts += '<option value="'+c[0]+'"'+(c[0]===category?' selected':'')+'>'+c[1]+'</option>'; });
  openModal('编辑规则',
    '<div class="fields" style="border:none;box-shadow:none;padding:0">'
    + '<div class="field"><div class="field-label">分类</div><select class="sel" id="erCat">'+opts+'</select>'
    + '<div class="field-help">选择规则分类。</div></div>'
    + '<div class="field"><div class="field-label">规则内容</div><textarea class="inp" id="erDesc" rows="3">'+eh(description)+'</textarea>'
    + '<div class="field-help">修改规则内容，保存后立即生效。</div></div>'
    + '</div>',
    '<button class="btn" onclick="closeModal()">取消</button>'
    + '<button class="btn danger-ghost" onclick="deleteRule(\''+eh(ruleId)+'\')">删除</button>'
    + '<button class="btn pri" onclick="saveRuleEdit(\''+eh(ruleId)+'\')">保存</button>', true);
}
function saveRuleEdit(ruleId) {
  var cat = $('erCat') ? $('erCat').value : 'always';
  var desc = $('erDesc') ? $('erDesc').value.trim() : '';
  if (!desc) { toast('请填写规则内容'); return; }
  // 删除旧规则后创建新规则
  api({action:'delete_rule', rule_id:ruleId}).then(function(){
    api({action:'add_rule', category:cat, description:desc}).then(function(r){
      closeModal();
      if (r.ok) { toast('规则已更新'); renderRulesList(); refreshNow(); }
      else toast('更新失败: '+(r.error||''));
    });
  });
}

// ── 成员与权限（G5）──
var MEMBER_ROLES = [['owner','owner ｜ 全部放行'],['member','member ｜ 分级确认']];
function memberRoleMeta(role) {
  for (var i=0;i<MEMBER_ROLES.length;i++) if (MEMBER_ROLES[i][0]===role) return MEMBER_ROLES[i];
  return [role||'member', role||'member'];
}
function renderMembersPage() {
  var gd = $('cardGrid');
  var node = nodeAtPath(_path);
  var h = stepIntroHtml(node);
  h += '<div class="toolbar" style="margin-bottom:10px">'
     + '<div class="tb-search"><ha-icon icon="mdi:magnify"></ha-icon>'
     + '<input id="memSearch" class="inp" placeholder="搜索通道、用户 ID、HA 用户或备注..." oninput="filterMemberList()" style="flex:1"></div>'
     + '<div class="tb-actions">'
     + '<span id="memStats" style="display:inline-flex;gap:6px;align-items:center;font-size:.8rem;color:var(--sec);margin-right:8px"></span>'
     + '<button class="btn btn-pri btn-tip" title="添加新成员" onclick="openMemberModal()"><ha-icon icon="mdi:account-plus"></ha-icon> 添加成员</button>'
     + '<button class="btn btn-tip" title="刷新成员列表" onclick="renderMemberList()"><ha-icon icon="mdi:refresh"></ha-icon> 刷新</button>'
     + '</div></div>';
  h += '<div id="memApprovals"></div>';
  h += '<div id="memWhitelist"></div>';
  h += '<div id="memAudit"></div>';
  h += '<div id="memList"><div class="action-card" style="cursor:default;grid-column:1/-1"><div class="ac-ic"><ha-icon icon="mdi:loading"></ha-icon></div><div class="ac-tx"><div class="ac-t">加载中...</div></div></div></div>';
  gd.innerHTML = h;
  // 直接展开显示审计、白名单、待确认
  renderApprovalsBlock(true);
  renderWhitelistInline(true);
  renderAuditInline(true);
  renderMemberList();
}
function renderApprovalsBlock(autoOpen) {
  var box = $('memApprovals'); if (!box) return;
  api({action:'get_pending_approvals'}).then(function(d){
    var entries = d.approvals || [];
    if (!entries.length) return; // 空则不显示该区块
    var h = '<div class="group-card open" style="margin-bottom:10px"><div class="gc-head" onclick="toggleGroupCard(this)">'
      + '<div class="gc-ic"><ha-icon icon="mdi:lock-outline"></ha-icon></div>'
      + '<div class="gc-tx"><div class="gc-t">待确认操作 <span class="pbadge RUNNING" style="margin-left:4px">'+entries.length+' 条</span></div>'
      + '<div class="gc-d">R2 系统变更需人工确认</div></div>'
      + '<ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon>'
      + '</div><div class="gc-body">';
    entries.forEach(function(a){
      h += '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--div)">'
        + '<div style="flex:1;min-width:0"><div style="font-size:.86rem;font-weight:600;color:var(--txt)">'+eh(a.description||a.action||'未知操作')+'</div>'
        + '<div style="font-size:.72rem;color:var(--sec)">'+eh(a.user||'-')+' · '+eh(a.area||'-')+' · '+timeAgo(a.created_at)+'</div></div>'
        + '<button class="btn btn-pri btn-tip" title="批准执行" onclick="event.stopPropagation();approveApproval(\''+eh(a.id)+'\')"><ha-icon icon="mdi:check"></ha-icon> 批准</button>'
        + '<button class="btn btn-tip danger-ghost" title="拒绝操作" onclick="event.stopPropagation();rejectApproval(\''+eh(a.id)+'\')"><ha-icon icon="mdi:close"></ha-icon> 拒绝</button>'
        + '</div>';
    });
    h += '</div></div>';
    box.innerHTML = h;
  });
}
function renderWhitelistInline(autoOpen) {
  var box = $('memWhitelist'); if (!box) return;
  api({action:'get_whitelist'}).then(function(d){
    var entries = d.whitelist || [];
    if (!entries.length) return;
    var h = '<div class="group-card open" style="margin-bottom:10px"><div class="gc-head" onclick="toggleGroupCard(this)">'
      + '<div class="gc-ic"><ha-icon icon="mdi:shield-check"></ha-icon></div>'
      + '<div class="gc-tx"><div class="gc-t">信任白名单 <span class="pbadge RUNNING" style="margin-left:4px">'+entries.length+' 条</span></div>'
      + '<div class="gc-d">命中 user+action 直接 ALLOW，跳过 R2 确认</div></div>'
      + '<ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon>'
      + '</div><div class="gc-body">';
    h += '<div style="margin-bottom:8px"><button class="btn btn-pri btn-tip" title="添加白名单" onclick="openWhitelistModal()"><ha-icon icon="mdi:plus"></ha-icon> 添加白名单</button></div>';
    entries.forEach(function(w){
      h += '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--div)">'
        + '<div style="flex:1;min-width:0"><div style="font-size:.86rem;color:var(--txt)">'+eh(w.user||'-')+' · '+eh(w.action||'-')+'</div>'
        + '<div style="font-size:.72rem;color:var(--sec)">'+eh(w.note||'')+'</div></div>'
        + '<button class="btn btn-tip danger-ghost" title="删除白名单" onclick="event.stopPropagation();removeWhitelist(\''+eh(w.id)+'\')"><ha-icon icon="mdi:delete"></ha-icon> 删除</button>'
        + '</div>';
    });
    h += '</div></div>';
    box.innerHTML = h;
  });
}
function renderAuditInline(autoOpen) {
  var box = $('memAudit'); if (!box) return;
  api({action:'get_audit_trail'}).then(function(d){
    var entries = (d.entries||[]).slice(-20).reverse();
    if (!entries.length) return;
    var h = '<div class="group-card open" style="margin-bottom:10px"><div class="gc-head" onclick="toggleGroupCard(this)">'
      + '<div class="gc-ic"><ha-icon icon="mdi:clipboard-text-clock"></ha-icon></div>'
      + '<div class="gc-tx"><div class="gc-t">审计日志 <span class="pbadge RUNNING" style="margin-left:4px">'+entries.length+' 条</span></div>'
      + '<div class="gc-d">最近 20 条决策记录</div></div>'
      + '<ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon>'
      + '</div><div class="gc-body" style="max-height:400px;overflow-y:auto">';
    entries.forEach(function(e){
      var icon = e.decision==='ALLOW'?'mdi:check-circle':(e.decision==='DENY'?'mdi:cancel':'mdi:alert');
      var color = e.decision==='ALLOW'?'#4caf50':(e.decision==='DENY'?'#f44336':'#ff9800');
      h += '<div style="display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid var(--div)">'
        + '<ha-icon icon="'+icon+'" style="color:'+color+';--mdc-icon-size:20px;flex-shrink:0"></ha-icon>'
        + '<div style="flex:1;min-width:0"><div style="font-size:.82rem;color:var(--txt)">'+eh(e.user||'-')+' · '+eh(e.action||'-')+'</div>'
        + '<div style="font-size:.72rem;color:var(--sec)">决策: <b style="color:'+color+'">'+eh(e.decision||'-')+'</b>'+(e.reason?' · '+eh(e.reason):'')+' · '+timeAgo(e.timestamp)+'</div></div>'
        + '</div>';
    });
    h += '</div></div>';
    box.innerHTML = h;
  });
}
function renderMemberList() {
  var box = $('memList'); if (!box) return;
  box.innerHTML = '';
  api({action:'get_members'}).then(function(d){
    var ms = d.members || [];
    // 更新紧凑统计
    var statsEl = $('memStats');
    if (statsEl) {
      var ownerCount = 0, memberCount = 0;
      ms.forEach(function(m){ if (m.role==='owner') ownerCount++; else memberCount++; });
      statsEl.innerHTML = '<span>👥 '+ms.length+' 成员</span>'
        + '<span style="color:#4caf50">👑 '+ownerCount+' Owner</span>'
        + '<span style="color:#ff9800">👤 '+memberCount+' Member</span>';
    }
    if (!ms.length) {
      box.innerHTML = emptyStateHtml(
        'mdi:account-group',
        '暂无成员',
        '点击「添加成员」绑定 IM 身份到 HA 用户并设置角色。',
        '添加成员',
        'openMemberModal()'
      );
      return;
    }
    window._memberData = ms;
    var h = '<div class="group-grid" id="memGrid">';
    h += renderMemberCards(ms);
    h += '</div>';
    box.innerHTML = h;
    filterMemberList();
  });
}
function renderMemberCards(ms) {
  var h = '';
  ms = ms.slice().sort(function(a,b){ return (b.created_at||'').localeCompare(a.created_at||''); });
  ms.forEach(function(m){
    var roleMeta = memberRoleMeta(m.role);
    var areas = (m.allowed_areas||[]).join('、') || '全部区域';
    var label = m.label ? '<div style="font-size:.78rem;color:var(--sec);margin-top:4px">备注: '+eh(m.label)+'</div>' : '';
    var created = m.created_at ? '<div style="font-size:.72rem;color:var(--sec);margin-top:2px">创建于 '+timeAgo(m.created_at)+'</div>' : '';
    h += '<div class="group-card open" data-mem-key="'+eh((m.provider||'')+'|'+(m.ext_id||'')+'|'+(m.ha_user_id||'')+'|'+(m.label||''))+'"><div class="gc-head" onclick="toggleGroupCard(this)">'
      + '<div class="gc-ic"><ha-icon icon="mdi:account-circle"></ha-icon></div>'
      + '<div class="gc-tx"><div class="gc-t">'+eh(m.ext_id||'?')+' <span style="color:var(--sec);font-weight:400;font-size:.76rem">'+(m.provider||'')+'</span>'
      + ' <span class="pbadge '+(m.role==='owner'?'RUNNING':'STOPPED')+'" style="margin-left:4px">'+roleMeta[1]+'</span></div>'
      + '<div class="gc-d">HA 用户: '+eh(m.ha_user_name||m.ha_user_id||'')+' · 允许区域: '+eh(areas)+'</div>'
      + label + created + '</div>'
      + '<ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon>'
      + '</div>'
      + '<div class="gc-body"><div style="display:flex;gap:6px;flex-wrap:wrap;padding:12px 16px;border-top:1px solid var(--div)">'
      + '<button class="btn btn-tip" title="管理该成员的人设信息" onclick="event.stopPropagation();openPersonaModal(\''+eh(m.provider||'')+'\',\''+eh(m.ext_id||'')+'\',\''+eh(m.ha_user_id||'')+'\')"><ha-icon icon="mdi:account-edit"></ha-icon> 人设</button>'
      + '<button class="btn btn-tip" title="编辑成员角色、区域等信息" onclick="event.stopPropagation();openMemberModal(\''+eh(m.provider||'')+'\',\''+eh(m.ext_id||'')+'\',\''+eh(m.ha_user_id||'')+'\',\''+eh(m.role||'member')+'\',\''+eh((m.allowed_areas||[]).join(','))+'\',\''+eh(m.label||'')+'\')"><ha-icon icon="mdi:pencil"></ha-icon> 编辑</button>'
      + '<button class="btn btn-tip danger-ghost" title="删除该成员（不可恢复）" onclick="event.stopPropagation();removeMember(\''+eh(m.provider||'')+'\',\''+eh(m.ext_id||'')+'\',\''+eh(m.ha_user_id||'')+'\')"><ha-icon icon="mdi:delete"></ha-icon> 删除</button>'
      + '</div></div>'
      + '</div>';
  });
  return h;
}
var _memSearchTimer = null;
function filterMemberList() {
  if (_memSearchTimer) clearTimeout(_memSearchTimer);
  _memSearchTimer = setTimeout(function(){
    var q = ($('memSearch')||{}).value || '';
    q = q.trim().toLowerCase();
    var grid = $('memGrid');
    if (!grid) return;
    if (!q) {
      grid.querySelectorAll('.group-card').forEach(function(c){ c.style.display=''; });
      return;
    }
    grid.querySelectorAll('.group-card').forEach(function(c){
      var key = c.getAttribute('data-mem-key') || '';
      c.style.display = key.toLowerCase().indexOf(q) >= 0 ? '' : 'none';
    });
  }, 250);
}
function openPersonaModal(provider, extId, haUserId) {
  var userKey = haUserId || (provider + ':' + extId);
  api({action:'get_persona', user_key: userKey}).then(function(d){
    if (!d.ok && d.error) { toast('读取失败: '+(d.error||'')); return; }
    var p = d.persona || {};
    var body = '<div class="fields" style="border:none;box-shadow:none;padding:0">'
      + '<div class="hint" style="margin-bottom:10px">用户 Key: <code>'+eh(userKey)+'</code></div>'
      + '<div class="field"><div class="field-label">名称 (Name)</div><input class="inp" id="pName" value="'+eh(p.Name||'')+'" placeholder="例如：张三"></div>'
      + '<div class="field"><div class="field-label">角色 (Role)</div><input class="inp" id="pRole" value="'+eh(p.Role||'')+'" placeholder="例如：家人、室友"></div>'
      + '<div class="field"><div class="field-label">语气 (Tone)</div><input class="inp" id="pType" value="'+eh(p.Tone||'')+'" placeholder="例如：亲切、随和"></div>'
      + '<div class="field"><div class="field-label">称呼 (Call me)</div><input class="inp" id="pCall" value="'+eh(p['Call me']||'')+'" placeholder="AI 如何称呼你"></div>'
      + '<div class="field"><div class="field-label">偏好 (Preferences)</div><textarea class="inp" id="pPref" rows="3" placeholder="一行一个偏好，例如：喜欢听音乐">'+eh(p.Preferences||'')+'</textarea></div>'
      + '<div class="field"><div class="field-label">时区 (Time zone)</div><input class="inp" id="pTz" value="'+eh(p['Time zone']||'')+'" placeholder="例如：Asia/Shanghai"></div>'
      + '<div class="field"><div class="field-label">语言 (Language)</div><input class="inp" id="pLang" value="'+eh(p.Language||'')+'" placeholder="例如：中文"></div>'
      + '</div>';
    openModal('人设管理 ｜ '+eh(extId||userKey.slice(0,16)), body,
      '<button class="btn" onclick="closeModal()">取消</button>'
      + '<button class="btn danger-ghost" onclick="deletePersona(\''+eh(userKey)+'\')"><ha-icon icon="mdi:delete"></ha-icon> 删除人设</button>'
      + '<button class="btn pri" onclick="savePersona(\''+eh(userKey)+'\')">保存人设</button>', true);
  }).catch(function(){ toast('读取失败'); });
}
function savePersona(userKey) {
  var data = {};
  var v = function(id){ var el=$('p'+id); return el?el.value.trim():''; };
  data['Name'] = v('Name');
  data['Role'] = v('Role');
  data['Tone'] = v('Type');
  data['Call me'] = v('Call');
  data['Preferences'] = v('Pref');
  data['Time zone'] = v('Tz');
  data['Language'] = v('Lang');
  // 只保存有值的字段
  var clean = {};
  for (var k in data) { if (data[k]) clean[k] = data[k]; }
  api({action:'set_persona', user_key: userKey, data: clean}).then(function(r){
    closeModal();
    if (r.ok) { toast('人设已保存'); } else toast('保存失败: '+(r.error||''));
  }).catch(function(){ toast('保存失败'); });
}
function deletePersona(userKey) {
  confirmDialog('删除人设', '确定删除该人设？此操作不可恢复。', function(){
    api({action:'delete_persona', user_key: userKey}).then(function(r){
      closeModal();
      if (r.ok) { toast('人设已删除'); } else toast('删除失败: '+(r.error||''));
    }).catch(function(){ toast('删除失败'); });
  }, '删除', '取消');
}
function renderApprovalsBlock() {
  var box = $('memApprovals'); if (!box) return;
  box.innerHTML = '<div class="group-card"><div class="gc-head" onclick="toggleGroupCard(this)"><div class="gc-ic"><ha-icon icon="mdi:lock-outline"></ha-icon></div><div class="gc-tx"><div class="gc-t">待确认操作 <span id="approvalBadge" style="color:var(--sec);font-weight:400;font-size:.76rem"></span></div><div class="gc-d">R2 系统变更需人工确认后才能执行</div></div><ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon></div><div class="gc-body" id="approvalBody"><div style="padding:10px;color:var(--sec)">加载中...</div></div></div>';
  api({action:'get_approvals'}).then(function(d){
    var body = $('approvalBody'); if (!body) return;
    var pending = d.pending || [];
    var badge = $('approvalBadge');
    if (badge) badge.textContent = pending.length ? '('+pending.length+')' : '';
    var tbCount = $('approvalCount');
    if (tbCount) tbCount.textContent = pending.length ? '待确认 ('+pending.length+')' : '待确认';
    if (!pending.length) {
      body.innerHTML = emptyStateHtml('mdi:lock-check-outline','当前没有待确认的操作','当 AI 执行高风险操作时会出现在此处等待审批。',null,null);
      return;
    }
    var h = '';
    pending.forEach(function(p){
      var t = p.tool || '';
      var riskLabel = 'R'+ (p.risk==null?1:p.risk);
      var params = '';
      try { params = JSON.stringify(p.params||{}).slice(0,160); } catch(e){ params=''; }
      h += '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--div)">'
        + '<div style="flex:1;min-width:0"><div style="font-size:.86rem;font-weight:600">'+eh(t)+' <span class="pbadge STOPPED" style="margin-left:4px">'+riskLabel+'</span></div>'
        + '<div style="font-size:.72rem;color:var(--sec);word-break:break-all">'+eh(p.approval_id)+'</div>'
        + (params?'<div style="font-size:.74rem;color:var(--sec);word-break:break-all">'+eh(params)+'</div>':'')
        + '</div>'
        + '<button class="btn btn-pri btn-tip" style="padding:5px 12px" title="批准执行" onclick="resolveApproval(\''+eh(p.approval_id)+'\',true)"><ha-icon icon="mdi:check"></ha-icon> 批准</button>'
        + '<button class="btn btn-tip danger-ghost" style="padding:5px 12px" title="拒绝操作" onclick="resolveApproval(\''+eh(p.approval_id)+'\',false)"><ha-icon icon="mdi:close"></ha-icon> 拒绝</button>'
        + '</div>';
    });
    body.innerHTML = h;
  });
}
function resolveApproval(approvalId, approved) {
  if (!approved) {
    confirmDialog(
      '拒绝操作',
      '确定拒绝该操作？',
      function(){
        api({action:'resolve_approval', approval_id:approvalId, approved:false, approver:'panel'}).then(function(r){
          if (r.ok) { toast('已拒绝'); renderApprovalsBlock(); }
          else toast('操作失败: '+(r.error||''));
        });
      },
      '拒绝',
      '取消'
    );
    return;
  }
  api({action:'resolve_approval', approval_id:approvalId, approved:true, approver:'panel'}).then(function(r){
    if (r.ok) { toast('已批准，操作将执行'); renderApprovalsBlock(); }
    else toast('操作失败: '+(r.error||''));
  });
}
function renderWhitelistInline() {
  var box = $('memWhitelist'); if (!box) return;
  box.innerHTML = '<div class="group-card"><div class="gc-head" onclick="toggleGroupCard(this)"><div class="gc-ic"><ha-icon icon="mdi:shield-check"></ha-icon></div><div class="gc-tx"><div class="gc-t">信任白名单 <span id="wlInlineBadge" style="color:var(--sec);font-weight:400;font-size:.76rem"></span></div><div class="gc-d">user + action 命中即放行，跳过 R2 确认</div></div><ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon></div><div class="gc-body" id="wlInlineBody"><div style="padding:10px;color:var(--sec)">加载中...</div></div></div>';
  var body = $('wlInlineBody');
  api({action:'list_whitelist'}).then(function(d){
    var entries = d.entries || [];
    var badge = $('wlInlineBadge');
    if (badge) badge.textContent = entries.length ? '('+entries.length+')' : '';
    var tbCount = $('wlCount');
    if (tbCount) tbCount.textContent = entries.length ? '白名单 ('+entries.length+')' : '白名单';
    if (!entries.length) {
      body.innerHTML = emptyStateHtml('mdi:shield-check','暂无白名单','白名单命中的 user+action 将直接 ALLOW，跳过 R2 确认。','添加白名单','openWhitelistModal()');
      return;
    }
    window._wlEntries = entries;
    var h = '<div style="margin-bottom:8px"><button class="btn btn-pri btn-tip" title="添加白名单" onclick="openWhitelistModal()"><ha-icon icon="mdi:plus"></ha-icon> 添加白名单</button></div>';
    h += '<div class="tb-search" style="margin-bottom:8px"><ha-icon icon="mdi:magnify"></ha-icon><input id="wlInlineSearch" class="inp" placeholder="搜索用户 key、工具或实体..." oninput="filterWhitelistInline()" style="flex:1"></div>';
    h += '<div id="wlInlineList">';
    entries.forEach(function(e){
      var target = e.entity_id ? ('entity='+e.entity_id) : (e.area ? ('area='+e.area) : '*');
      h += '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--div)" data-wl-inline-search="'+eh(e.user_key||'').toLowerCase()+' '+eh(e.action||'').toLowerCase()+' '+eh(target).toLowerCase()+'">'
        + '<div style="flex:1;min-width:0"><div style="font-size:.82rem"><b>'+eh(e.user_key||'')+'</b> → <b>'+eh(e.action||'')+'</b> <span style="color:var(--sec)">'+eh(target)+'</span></div></div>'
        + '<button class="btn btn-tip danger-ghost" style="padding:4px 10px" title="删除" onclick="removeWhitelistEntry(\''+eh(e.user_key||'')+'\',\''+eh(e.action||'')+'\',\''+eh(e.entity_id||'')+'\',\''+eh(e.area||'')+'\')"><ha-icon icon="mdi:delete"></ha-icon></button></div>';
    });
    h += '</div>';
    body.innerHTML = h;
    filterWhitelistInline();
  });
}
var _wlInlineSearchTimer = null;
function filterWhitelistInline() {
  if (_wlInlineSearchTimer) clearTimeout(_wlInlineSearchTimer);
  _wlInlineSearchTimer = setTimeout(function(){
    var q = ($('wlInlineSearch')||{}).value || '';
    q = q.trim().toLowerCase();
    var list = $('wlInlineList'); if (!list) return;
    if (!q) {
      list.querySelectorAll('[data-wl-inline-search]').forEach(function(c){ c.style.display=''; });
      return;
    }
    list.querySelectorAll('[data-wl-inline-search]').forEach(function(item){
      var key = item.getAttribute('data-wl-inline-search') || '';
      item.style.display = key.indexOf(q) >= 0 ? '' : 'none';
    });
  }, 250);
}
function renderAuditInline() {
  var box = $('memAudit'); if (!box) return;
  box.innerHTML = '<div class="group-card"><div class="gc-head" onclick="toggleGroupCard(this)"><div class="gc-ic"><ha-icon icon="mdi:clipboard-text-clock"></ha-icon></div><div class="gc-tx"><div class="gc-t">审计日志 <span id="auditInlineBadge" style="color:var(--sec);font-weight:400;font-size:.76rem"></span></div><div class="gc-d">最近策略决策记录（ALLOW / CONFIRM / DENY）</div></div><ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon></div><div class="gc-body" id="auditInlineBody"><div style="padding:10px;color:var(--sec)">加载中...</div></div></div>';
  var body = $('auditInlineBody');
  api({action:'list_audit', limit:100}).then(function(d){
    var entries = d.entries || [];
    var badge = $('auditInlineBadge');
    if (badge) badge.textContent = entries.length ? '('+entries.length+')' : '';
    var tbCount = $('auditCount');
    if (tbCount) tbCount.textContent = entries.length ? '审计 ('+entries.length+')' : '审计';
    if (!entries.length) {
      body.innerHTML = emptyStateHtml('mdi:clipboard-text-clock','暂无审计记录','所有策略决策（ALLOW/CONFIRM/DENY）都会记录在此。',null,null);
      return;
    }
    window._auditEntries = entries;
    var h = '<div style="margin-bottom:8px;display:flex;gap:8px;align-items:center">'
      + '<div class="tb-search" style="flex:1"><ha-icon icon="mdi:magnify"></ha-icon><input id="auditInlineSearch" class="inp" placeholder="搜索工具名、用户或结果..." oninput="filterAuditInline()" style="flex:1"></div>'
      + '<button class="btn btn-tip" title="刷新" onclick="renderAuditInline()"><ha-icon icon="mdi:refresh"></ha-icon> 刷新</button>'
      + '</div>';
    h += '<div id="auditInlineList">';
    entries.forEach(function(e){
      var ts = e.ts ? new Date(e.ts*1000).toLocaleString('zh-CN',{hour12:false}) : '';
      var decision = e.decision || '';
      var badge = decision==='ALLOW' ? 'RUNNING' : (decision==='DENY' ? 'FAILED' : 'STOPPED');
      h += '<div style="display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid var(--div)" data-audit-inline-search="'+eh(e.tool||'').toLowerCase()+' '+eh(e.user_key||'').toLowerCase()+' '+eh(e.result||'').toLowerCase()+'">'
        + '<div style="flex:1;min-width:0"><div style="font-size:.82rem"><span class="pbadge '+badge+'">'+eh(decision)+'</span> <b>'+eh(e.tool||'')+'</b> <span style="color:var(--sec)">R'+(e.risk==null?1:e.risk)+'</span></div>'
        + '<div style="font-size:.72rem;color:var(--sec);word-break:break-all">'+eh(ts)+' · '+eh(e.user_key||'-')+(e.entity_id?' · '+eh(e.entity_id):'')+(e.approver?' · '+eh(e.approver):'')+'</div></div>'
        + '<span style="font-size:.72rem;color:var(--sec);flex-shrink:0">'+eh(e.result||'')+'</span></div>';
    });
    h += '</div>';
    body.innerHTML = h;
    filterAuditInline();
  });
}
var _auditInlineSearchTimer = null;
function filterAuditInline() {
  if (_auditInlineSearchTimer) clearTimeout(_auditInlineSearchTimer);
  _auditInlineSearchTimer = setTimeout(function(){
    var q = ($('auditInlineSearch')||{}).value || '';
    q = q.trim().toLowerCase();
    var list = $('auditInlineList'); if (!list) return;
    if (!q) {
      list.querySelectorAll('[data-audit-inline-search]').forEach(function(c){ c.style.display=''; });
      return;
    }
    list.querySelectorAll('[data-audit-inline-search]').forEach(function(item){
      var key = item.getAttribute('data-audit-inline-search') || '';
      item.style.display = key.indexOf(q) >= 0 ? '' : 'none';
    });
  }, 250);
}
function openMemberModal(provider, extId, haUserId, role, areas, label) {
  var isEdit = !!extId;
  // 并行加载 mapping_options 和 areas
  Promise.all([
    api({action:'get_mapping_options'}),
    api({action:'get_areas'})
  ]).then(function(res){
    var d = res[0], areasData = res[1];
    var provOpts = '';
    if (d.provider_keys && d.provider_keys.length) {
      d.provider_keys.forEach(function(pk){
        var pl = (selOpts('provider') && selOpts('provider')[pk]) ? selOpts('provider')[pk] : pk;
        provOpts += '<option value="'+eh(pk)+'"'+(pk===provider?' selected':'')+'>'+eh(pl)+'</option>';
      });
    } else {
      ['feishu','wechat','dingtalk','qq','wecom','xiaoyi','custom'].forEach(function(pk){
        provOpts += '<option value="'+pk+'"'+(pk===provider?' selected':'')+'>'+pk+'</option>';
      });
    }
    var userOpts = '<option value="">选择 HA 用户...</option>';
    (d.users||[]).forEach(function(u){ if (u.is_active) userOpts += '<option value="'+eh(u.id)+'"'+(u.id===haUserId?' selected':'')+'>'+eh(u.name)+'</option>'; });
    var roleOpts = '';
    MEMBER_ROLES.forEach(function(rr){ roleOpts += '<option value="'+rr[0]+'"'+(rr[0]===(role||'member')?' selected':'')+'>'+rr[1]+'</option>'; });
    // 构建区域多选
    var areaList = areasData.areas || [];
    var selectedAreas = areas ? areas.split(',').map(function(s){return s.trim();}).filter(function(s){return s;}) : [];
    var areaHtml = '';
    if (areaList.length) {
      areaHtml = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px" id="areaChips">';
      areaList.forEach(function(a){
        var checked = selectedAreas.indexOf(a.id) >= 0 || selectedAreas.indexOf(a.name) >= 0;
        areaHtml += '<label style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:8px;border:1px solid var(--div);cursor:pointer;font-size:.82rem;background:'+(checked?'color-mix(in srgb,var(--pri) 12%,transparent)':'var(--card)')+';color:var(--txt)" data-area-id="'+eh(a.id)+'" data-area-name="'+eh(a.name)+'" onclick="toggleAreaChip(this)">'
          + '<input type="checkbox" style="display:none" '+(checked?'checked':'')+'>'
          + eh(a.name)+'</label>';
      });
      areaHtml += '</div>';
    } else {
      areaHtml = '<div class="field-help" style="color:#FF9500">未在 HA 中配置区域，可直接输入区域 ID。</div>';
    }
    // 编辑模式：provider 和 ext_id 只读
    var provField = isEdit
      ? '<div class="field"><div class="field-label">通道平台</div><div style="padding:8px 0;font-size:.92rem;color:var(--txt)">'+eh(provider||'')+'</div><input type="hidden" id="mmProvider" value="'+eh(provider||'')+'"></div>'
      : '<div class="field"><div class="field-label">通道平台</div><select class="sel" id="mmProvider">'+provOpts+'</select></div>';
    var extField = isEdit
      ? '<div class="field"><div class="field-label">外部用户 ID</div><div style="padding:8px 0;font-size:.92rem;color:var(--txt)">'+eh(extId||'')+'</div><input type="hidden" id="mmExtId" value="'+eh(extId||'')+'"></div>'
      : '<div class="field"><div class="field-label">外部用户 ID</div><input class="inp" id="mmExtId" value="'+eh(extId||'')+'" placeholder="微信 openid / 飞书 open_id / 钉钉 userId"><div class="field-help">绑定后，该 IM 身份将按所选角色执行 AI 操作。</div></div>';
    var body = '<div class="fields" style="border:none;box-shadow:none;padding:0">'
      + provField + extField
      + '<div class="field"><div class="field-label">关联 HA 用户</div><select class="sel" id="mmUser">'+userOpts+'</select></div>'
      + '<div class="field"><div class="field-label">角色</div><select class="sel" id="mmRole">'+roleOpts+'</select>'
      + '<div class="field-help">owner 无感放行全部操作；member 的 R2 需人工确认、R3 默认拒绝。</div></div>'
      + '<div class="field"><div class="field-label">允许区域</div>'+areaHtml
      + '<div class="field-help">点击选择/取消区域。仅对 R0/R1 可逆控制生效；留空=全部区域。</div></div>'
      + '<div class="field"><div class="field-label">备注</div><input class="inp" id="mmLabel" value="'+eh(label||'')+'" placeholder="成员备注（可选）"></div>'
      + '</div>';
    openModal(isEdit ? '编辑成员' : '添加成员', body,
      '<button class="btn" onclick="closeModal()">取消</button>'
      + '<button class="btn pri" onclick="saveMember('+(isEdit?'true':'false')+')">'+(isEdit?'保存':'添加')+'</button>', true);
  }).catch(function(){ toast('读取选项失败'); });
}
function toggleAreaChip(el) {
  var cb = el.querySelector('input[type=checkbox]');
  if (cb) { cb.checked = !cb.checked; }
  el.style.background = cb&&cb.checked ? 'color-mix(in srgb,var(--pri) 12%,transparent)' : 'var(--card)';
}
function saveMember(isEdit) {
  var provider = $('mmProvider').value;
  var extId = $('mmExtId').value.trim();
  var user = $('mmUser').value;
  var role = $('mmRole').value;
  // 从区域 chip 选择器收集选中的区域 ID
  var areas = [];
  var chipContainer = $('areaChips');
  if (chipContainer) {
    var chips = chipContainer.querySelectorAll('label');
    chips.forEach(function(chip){
      var cb = chip.querySelector('input[type=checkbox]');
      if (cb && cb.checked) {
        var aid = chip.getAttribute('data-area-id') || '';
        if (aid) areas.push(aid);
      }
    });
  }
  var label = $('mmLabel').value.trim();
  if (!provider || !extId) { toast('请填写通道与外部用户 ID'); return; }
  if (!isEdit && !user) { toast('请选择 HA 用户'); return; }
  var payload = {provider:provider, ext_id:extId, role:role, allowed_areas:areas, label:label};
  if (user) payload.ha_user_id = user;
  if (isEdit) {
    api({action:'update_member', provider:provider, ext_id:extId, role:role, allowed_areas:areas, label:label}).then(function(r){
      closeModal();
      if (r.ok) { toast('成员已更新'); renderMemberList(); refreshNow(); } else toast('更新失败: '+(r.error||''));
    });
  } else {
    api({action:'add_member', provider:provider, ext_id:extId, ha_user_id:user, role:role, allowed_areas:areas, label:label}).then(function(r){
      closeModal();
      if (r.ok) { toast('成员已添加'); renderMemberList(); refreshNow(); } else toast('添加失败: '+(r.error||''));
    });
  }
}
function removeMember(provider, extId, haUserId) {
  confirmDialog(
    '删除成员',
    '确定删除该成员？删除后该 IM 身份按 shadow 成员（member）处理。\n\n同时会一并删除该成员的人设文件。',
    function(){
      var userKey = haUserId || (provider + ':' + extId);
      api({action:'remove_member', provider:provider, ext_id:extId, ha_user_id:haUserId}).then(function(r){
        if (r.ok) {
          api({action:'delete_persona', user_key: userKey});
          toast('成员已删除');
          renderMemberList();
          refreshNow();
        } else toast('删除失败: '+(r.error||''));
      });
    },
    '删除',
    '取消'
  );
}
function openWhitelistModal() {
  var body = '<div class="fields" style="border:none;box-shadow:none;padding:0">'
    + '<div class="field"><div class="field-label">用户 key</div><input class="inp" id="wlUser" placeholder="HA user_id 或 provider:ext_id"></div>'
    + '<div class="field"><div class="field-label">工具名</div><input class="inp" id="wlAction" placeholder="例如 HAControl / Automation"></div>'
    + '<div class="field"><div class="field-label">实体（可选）</div><input class="inp" id="wlEntity" placeholder="light.living_room"></div>'
    + '<div class="field"><div class="field-label">区域（可选）</div><input class="inp" id="wlArea" placeholder="living"></div>'
    + '</div>';
  openModal('添加白名单', body,
    '<button class="btn" onclick="closeModal()">取消</button><button class="btn pri" onclick="saveWhitelistEntry()">添加</button>', true);
}
function saveWhitelistEntry() {
  var user = $('wlUser').value.trim();
  var action = $('wlAction').value.trim();
  if (!user || !action) { toast('请填写用户 key 与工具名'); return; }
  api({action:'add_whitelist', user_key:user, action:action, entity_id:$('wlEntity').value.trim(), area:$('wlArea').value.trim()}).then(function(r){
    closeModal();
    if (r.ok) { toast('白名单已添加'); renderWhitelistInline(); } else toast('添加失败: '+(r.error||''));
  });
}
function removeWhitelistEntry(user, action, entityId, area) {
  confirmDialog(
    '删除白名单',
    '确定删除该白名单条目？此操作不可恢复。',
    function(){
      api({action:'remove_whitelist', user_key:user, action:action, entity_id:entityId, area:area}).then(function(r){
        if (r.ok) { toast('白名单已删除'); renderWhitelistInline(); } else toast('删除失败: '+(r.error||''));
      });
    },
    '删除',
    '取消'
  );
}

// ── 定时任务（G2）──
function renderScheduledTasksPage() {
  var gd = $('cardGrid');
  var node = nodeAtPath(_path);
  var h = stepIntroHtml(node);
  h += '<div class="toolbar">'
     + '<div class="tb-search"><ha-icon icon="mdi:magnify" style="color:var(--sec)"></ha-icon>'
     + '<input id="taskSearch" class="inp" placeholder="搜索任务标题或周期..." oninput="filterTaskList()" style="flex:1"></div>'
     + '<div class="tb-actions">'
     + '<span id="taskStats" style="display:inline-flex;gap:6px;align-items:center;font-size:.8rem;color:var(--sec);margin-right:8px"></span>'
     + '<button class="btn btn-pri btn-tip" title="新建定时任务" onclick="openNewTaskModal()"><ha-icon icon="mdi:plus"></ha-icon> 新建任务</button>'
     + '<button class="btn btn-tip" title="刷新任务列表" onclick="renderTaskList()"><ha-icon icon="mdi:refresh"></ha-icon> 刷新</button>'
     + '</div></div>';
  h += '<div id="taskList"><div class="action-card" style="cursor:default;grid-column:1/-1"><div class="ac-ic"><ha-icon icon="mdi:loading"></ha-icon></div><div class="ac-tx"><div class="ac-t">加载中...</div></div></div></div>';
  gd.innerHTML = h;
  renderTaskList();
}
function renderTaskList() {
  var box = $('taskList'); if (!box) return;
  box.innerHTML = '';
  api({action:'get_tasks'}).then(function(d){
    var tasks = d.tasks || [];
    var statsEl = $('taskStats');
    if (statsEl) {
      var enabledCount = 0, totalRuns = 0;
      tasks.forEach(function(t){ if (t.enabled) enabledCount++; totalRuns += (t.run_count||0); });
      statsEl.innerHTML = '<span>📋 '+tasks.length+' 任务</span>'
        + '<span style="color:#4caf50">▶ '+enabledCount+' 运行中</span>'
        + '<span style="color:#ff9800">⏸ '+(tasks.length-enabledCount)+' 已暂停</span>';
    }
    if (!tasks.length) {
      box.innerHTML = emptyStateHtml(
        'mdi:calendar-clock',
        '暂无定时任务',
        '点击「新建任务」创建第一条自动跟进任务。',
        '新建任务',
        'openNewTaskModal()'
      );
      return;
    }
    window._taskData = tasks;
    var h = '<div class="group-grid" id="taskGrid">';
    h += renderTaskCards(tasks);
    h += '</div>';
    box.innerHTML = h;
    filterTaskList();
  });
}
function renderTaskCards(tasks) {
  var h = '';
  tasks.forEach(function(t){
    var statusBadge = t.enabled ? '<span class="pbadge RUNNING">运行中</span>' : '<span class="pbadge STOPPED">已暂停</span>';
    var lastAt = t.last_checked_at ? timeAgo(t.last_checked_at) : '从未';
    var lastStatus = t.last_status || '-';
    var scheduleDisplay = t.schedule || '未设置周期';
    h += '<div class="group-card open" data-task-key="'+eh(t.title||t.slug)+' '+eh(scheduleDisplay)+'"><div class="gc-head" onclick="toggleGroupCard(this)">'
      + '<div class="gc-ic"><ha-icon icon="mdi:calendar-clock"></ha-icon></div>'
      + '<div class="gc-tx"><div class="gc-t">'+eh(t.title||t.slug)+' '+statusBadge+'</div>'
      + '<div class="gc-d">'+eh(scheduleDisplay)+' · 运行 '+eh(t.run_count||0)+' 次 · 上次: '+eh(lastAt)+'</div></div>'
      + '<ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon>'
      + '</div>'
      + '<div class="gc-body"><div style="display:flex;gap:6px;flex-wrap:wrap;padding:12px 16px;border-top:1px solid var(--div)">'
      + '<button class="btn btn-tip" title="立即运行" onclick="event.stopPropagation();runTaskNow(\''+eh(t.slug)+'\')"><ha-icon icon="mdi:play"></ha-icon> 立即运行</button>'
      + '<button class="btn btn-tip" title="'+(t.enabled?'暂停':'恢复')+'" onclick="event.stopPropagation();toggleTaskEnabled(\''+eh(t.slug)+'\','+(t.enabled?'false':'true')+')"><ha-icon icon="'+(t.enabled?'mdi:pause':'mdi:play-circle-outline')+'"></ha-icon> '+(t.enabled?'暂停':'恢复')+'</button>'
      + '<button class="btn btn-tip danger-ghost" title="删除" onclick="event.stopPropagation();deleteTask(\''+eh(t.slug)+'\')"><ha-icon icon="mdi:delete"></ha-icon> 删除</button>'
      + '</div></div>'
      + '</div>';
  });
  return h;
}
var _taskSearchTimer = null;
function filterTaskList() {
  if (_taskSearchTimer) clearTimeout(_taskSearchTimer);
  _taskSearchTimer = setTimeout(function(){
    var q = ($('taskSearch')||{}).value || '';
    q = q.trim().toLowerCase();
    var grid = $('taskGrid');
    if (!grid) return;
    if (!q) {
      grid.querySelectorAll('.group-card').forEach(function(c){ c.style.display=''; });
      return;
    }
    grid.querySelectorAll('.group-card').forEach(function(c){
      var key = c.getAttribute('data-task-key') || '';
      c.style.display = key.toLowerCase().indexOf(q) >= 0 ? '' : 'none';
    });
  }, 250);
}
function toggleTaskEnabled(slug, enabled) {
  api({action:'set_task_enabled', slug:slug, enabled:enabled}).then(function(r){
    if (r.ok) { toast(enabled ? '任务已恢复' : '任务已暂停'); renderTaskList(); }
    else toast('操作失败: '+(r.error||''));
  });
}
function runTaskNow(slug) {
  confirmDialog(
    '立即运行',
    '确定立即运行该任务？',
    function(){
      api({action:'run_task_now', slug:slug}).then(function(r){
        if (r.ok) { toast('已触发立即运行'); renderTaskList(); }
        else toast('触发失败: '+(r.error||''));
      });
    },
    '运行',
    '取消'
  );
}
function deleteTask(slug) {
  confirmDialog(
    '删除任务',
    '确定删除任务「'+slug+'」？此操作不可恢复。',
    function(){
      api({action:'delete_task', slug:slug}).then(function(r){
        if (r.ok) { toast('任务已删除'); renderTaskList(); }
        else toast('删除失败: '+(r.error||''));
      });
    },
    '删除',
    '取消'
  );
}
function openNewTaskModal() {
  openModal('新建定时任务',
    '<div class="fields" style="border:none;box-shadow:none;padding:0">'
    + '<div class="field"><div class="field-label">任务标题</div><input class="inp" id="ntTitle" placeholder="例如：每晚提醒我关客厅灯">'
    + '<div class="field-help">描述要自动跟进的事情。</div></div>'
    + '<div class="field"><div class="field-label">操作内容</div><textarea class="inp" id="ntObjective" rows="3" placeholder="详细描述 AI 要执行的操作，例如：检查客厅灯是否开启，如果开启则关闭"></textarea>'
    + '<div class="field-help">告诉 AI 具体要做什么，留空则使用任务标题。</div></div>'
    + '<div class="field"><div class="field-label">周期</div><input class="inp" id="ntSchedule" placeholder="例如：每天 22:00 / every 2h / 30 */2 * * *">'
    + '<div class="field-help">支持「每天 HH:MM」「every 30m」或 5 段 cron 表达式，留空表示尽快执行一次。</div></div>'
    + '</div>',
    '<button class="btn" onclick="tryCloseEditor()">取消</button><button class="btn pri" onclick="createTask()">创建</button>');
}
function createTask() {
  var title = $('ntTitle') ? $('ntTitle').value.trim() : '';
  var objective = $('ntObjective') ? $('ntObjective').value.trim() : '';
  var schedule = $('ntSchedule') ? $('ntSchedule').value.trim() : '';
  if (!title) { toast('请填写任务标题'); return; }
  api({action:'create_task', title:title, objective:objective, schedule:schedule}).then(function(r){
    closeModal();
    if (r.ok) { toast('任务已创建'); renderTaskList(); refreshNow(); }
    else toast('创建失败: '+(r.error||''));
  });
}

// ── 被动学习（G3）💡 与成员确认队列（锁 🔒）区分 ──
function renderLearningPage() {
  var gd = $('cardGrid');
  var node = nodeAtPath(_path);
  var h = stepIntroHtml(node);
  h += '<div class="toolbar">'
     + '<div class="tb-actions">'
     + '<span id="learnStats" style="display:inline-flex;gap:6px;align-items:center;font-size:.8rem;color:var(--sec);margin-right:8px"></span>'
     + '<button class="btn btn-tip" title="刷新学习数据" onclick="renderLearningPending();renderLearningLearned()"><ha-icon icon="mdi:refresh"></ha-icon> 刷新</button>'
     + '</div></div>';
  h += '<div id="learnPending"><div class="group-card open"><div class="gc-head" onclick="toggleGroupCard(this)"><div class="gc-ic"><ha-icon icon="mdi:lightbulb-on-outline"></ha-icon></div><div class="gc-tx"><div class="gc-t">待确认规律</div><div class="gc-d">AI 观察到的重复行为候选，确认后写入长期记忆</div></div><ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon></div><div class="gc-body" id="learnPendingBody"><div style="padding:10px;color:var(--sec)">加载中...</div></div></div></div>';
  h += '<div id="learnLearned"><div class="group-card open"><div class="gc-head" onclick="toggleGroupCard(this)"><div class="gc-ic"><ha-icon icon="mdi:book-check-outline"></ha-icon></div><div class="gc-tx"><div class="gc-t">已学习</div><div class="gc-d">已确认写入长期记忆的规律</div></div><ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon></div><div class="gc-body" id="learnLearnedBody"><div style="padding:10px;color:var(--sec)">加载中...</div></div></div></div>';
  gd.innerHTML = h;
  renderLearningPending();
  renderLearningLearned();
}
function renderLearningPending() {
  var body = $('learnPendingBody'); if (!body) return;
  body.innerHTML = '<div style="padding:10px;color:var(--sec)">加载中...</div>';
  api({action:'get_pending_insights'}).then(function(d){
    var pending = d.pending || [];
    var statsEl = $('learnStats');
    if (statsEl) {
      statsEl.innerHTML = '<span>💡 '+pending.length+' 待确认</span>'
        + '<span id="learnLearnedCount" style="color:#4caf50">📖 -- 已学习</span>';
    }
    if (!pending.length) {
      body.innerHTML = emptyStateHtml(
        'mdi:lightbulb-on-outline',
        '暂无待确认规律',
        '日常对话中的重复提醒会自动生成候选，确认后可写入长期记忆。',
        null, null
      );
      return;
    }
    var h = '';
    pending.forEach(function(p){
      var cat = p.category || 'routine';
      var catLabel = cat==='routine'?'规律':(cat==='preference'?'偏好':'日程');
      var conf = Math.round((p.confidence||0)*100)+'%';
      h += '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--div)">'
        + '<div style="flex:1;min-width:0"><div style="font-size:.86rem;font-weight:600">💡 '+eh(p.pattern)+' <span class="pbadge RUNNING" style="margin-left:4px">'+catLabel+'</span></div>'
        + '<div style="font-size:.72rem;color:var(--sec)">置信度 '+eh(conf)+' · 来源 '+eh(p.source||'-')+' · '+eh(p.id)+'</div></div>'
        + '<div class="card-actions">'
        + '<button class="btn btn-pri btn-tip" title="确认写入长期记忆" onclick="event.stopPropagation();confirmInsight(\''+eh(p.id)+'\')">确认</button>'
        + '<button class="btn btn-tip" title="忽略此条" onclick="event.stopPropagation();dismissInsight(\''+eh(p.id)+'\')">忽略</button>'
        + '<button class="btn btn-tip danger-ghost" title="不再提示" onclick="event.stopPropagation();blockInsight(\''+eh(p.id)+'\')">不再提示</button>'
        + '</div></div>';
    });
    body.innerHTML = h;
  });
}
function renderLearningLearned() {
  var body = $('learnLearnedBody'); if (!body) return;
  body.innerHTML = '<div style="padding:10px;color:var(--sec)">加载中...</div>';
  api({action:'list_learned'}).then(function(d){
    var learned = d.learned || [];
    var countEl = $('learnLearnedCount');
    if (countEl) {
      countEl.innerHTML = '<span style="color:#4caf50">📖 '+learned.length+' 已学习</span>';
    }
    if (!learned.length) {
      body.innerHTML = emptyStateHtml(
        'mdi:book-check-outline',
        '还没有确认过的规律',
        '确认「待确认规律」中的候选后，会出现在这里。',
        null, null
      );
      return;
    }
    var h = '';
    learned.forEach(function(p){
      var cat = p.category || 'routine';
      var catLabel = cat==='routine'?'规律':(cat==='preference'?'偏好':'日程');
      h += '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--div)">'
        + '<div style="flex:1;min-width:0"><div style="font-size:.82rem">📚 '+eh(p.pattern)+' <span class="pbadge RUNNING" style="margin-left:4px">'+catLabel+'</span></div>'
        + '<div style="font-size:.72rem;color:var(--sec)">'+eh(p.id)+'</div></div></div>';
    });
    body.innerHTML = h;
  });
}
function confirmInsight(insightId) {
  confirmDialog(
    '确认规律',
    '确认学习该规律？将写入长期记忆。',
    function(){
      api({action:'confirm_insight', insight_id:insightId, user_key:'panel'}).then(function(r){
        if (r.ok) { toast('已确认，写入记忆'); renderLearningPending(); renderLearningLearned(); }
        else toast('确认失败: '+(r.error||''));
      });
    },
    '确认',
    '取消'
  );
}
function dismissInsight(insightId) {
  api({action:'dismiss_insight', insight_id:insightId}).then(function(r){
    if (r.ok) { toast('已忽略'); renderLearningPending(); }
    else toast('忽略失败: '+(r.error||''));
  });
}
function blockInsight(insightId) {
  confirmDialog(
    '停用规律',
    '永久停用这类规律，不再提示？',
    function(){
      api({action:'block_insight', insight_id:insightId}).then(function(r){
        if (r.ok) { toast('已停用此类规律'); renderLearningPending(); }
        else toast('停用失败: '+(r.error||''));
      });
    },
    '停用',
    '取消'
  );
}

// ── 自我修改提案（C3H3-AI ux-refactor）──
// 列出 AI 提交的自编辑提案，人工确认后才写入 skill/guide/memory。
function renderProposalsPage() {
  var gd = $('cardGrid'); if (!gd) return;
  var node = nodeAtPath(_path);
  var h = stepIntroHtml(node);
  h += '<div class="group-card open"><div class="gc-head" onclick="toggleGroupCard(this)">'
     + '<div class="gc-ic"><ha-icon icon="mdi:file-edit-outline"></ha-icon></div>'
     + '<div class="gc-tx"><div class="gc-t">待审提案 <span id="proposalBadge" style="color:var(--sec);font-weight:400;font-size:.76rem"></span></div>'
     + '<div class="gc-d">提案仅存入 pending 目录，批准后才写入，操作记入变更日志</div></div>'
     + '<ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon></div>'
     + '<div class="gc-body" id="proposalBody"><div style="padding:10px;color:var(--sec)">加载中...</div></div></div>';
  gd.innerHTML = h;
  api({action:'list_proposals'}).then(function(d){
    var body = $('proposalBody'); if (!body) return;
    var items = (d && d.proposals) || [];
    var badge = $('proposalBadge'); if (badge) badge.textContent = items.length ? '('+items.length+')' : '';
    if (!items.length) {
      body.innerHTML = emptyStateHtml('mdi:file-check-outline','当前没有待审提案','AI 提交自我修改提案后会出现在这里等待人工确认。',null,null);
      return;
    }
    var out = '';
    items.forEach(function(p){
      var slug = String(p.slug||'');
      var meta = [p.target_type, p.target_id, p.action].filter(Boolean).join(' / ');
      out += '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--div)">'
        + '<div style="flex:1;min-width:0"><div style="font-size:.86rem;font-weight:600">'+eh(meta||slug)+'</div>'
        + '<div style="font-size:.72rem;color:var(--sec);word-break:break-all">'+eh(slug)+'</div>'
        + (p.reason?'<div style="font-size:.74rem;color:var(--sec);word-break:break-all">'+eh(p.reason)+'</div>':'')
        + '</div>'
        + '<button class="btn btn-tip" style="padding:5px 10px" title="查看详情" onclick="viewProposal(\''+eh(slug)+'\')"><ha-icon icon="mdi:eye"></ha-icon> 查看</button>'
        + '<button class="btn pri btn-tip" style="padding:5px 10px" title="批准并应用" onclick="applyProposal(\''+eh(slug)+'\')"><ha-icon icon="mdi:check"></ha-icon> 批准</button>'
        + '<button class="btn danger-ghost btn-tip" style="padding:5px 10px" title="丢弃提案" onclick="discardProposal(\''+eh(slug)+'\')"><ha-icon icon="mdi:close"></ha-icon> 丢弃</button>'
        + '</div>';
    });
    body.innerHTML = out;
  }).catch(function(){
    var body = $('proposalBody'); if (body) body.innerHTML = '<div style="padding:10px;color:var(--sec)">加载失败，请刷新重试</div>';
  });
}
function viewProposal(slug) {
  api({action:'get_proposal', slug:slug}).then(function(d){
    if (!d || !d.ok || !d.proposal) { toast('读取提案失败'); return; }
    var p = d.proposal;
    var fm = p.frontmatter || {};
    var bodyText = p.body || '';
    var info = ''
      + '<div class="skill-meta">'
      + '<div class="sm-row"><b>类型</b>'+eh(fm.target_type||'-')+'</div>'
      + '<div class="sm-row"><b>目标</b>'+eh(fm.target_id||'-')+'</div>'
      + '<div class="sm-row"><b>操作</b>'+eh(fm.action||'-')+'</div>'
      + '<div class="sm-row"><b>作者</b>'+eh(fm.actor||'-')+'</div>'
      + '<div class="sm-row"><b>时间</b>'+eh(fm.proposed_at||'-')+'</div>'
      + (fm.reason?'<div class="sm-desc">'+eh(fm.reason)+'</div>':'')
      + '</div>'
      + '<pre style="white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.78rem;line-height:1.6;max-height:50vh;overflow:auto;background:var(--bg);border:1px solid var(--div);border-radius:8px;padding:12px">'+eh(bodyText)+'</pre>';
    openModal('提案详情 · '+eh(p.slug||slug), info,
      '<button class="btn" onclick="closeModal()">关闭</button>'
      + '<button class="btn pri" onclick="closeModal();applyProposal(\''+eh(slug)+'\')">批准并应用</button>', false);
  });
}
function applyProposal(slug) {
  confirmDialog('批准提案', '确定批准并应用该提案？将写入对应文件并记录批准人。', function(){
    api({action:'apply_proposal', slug:slug}).then(function(r){
      if (r && r.ok) { toast('已批准并应用'); renderProposalsPage(); }
      else toast('操作失败: '+((r&&r.error)||''));
    });
  }, '批准', '取消');
}
function discardProposal(slug) {
  confirmDialog('丢弃提案', '确定丢弃该提案？不会写入任何文件。', function(){
    api({action:'discard_proposal', slug:slug}).then(function(r){
      if (r && r.ok) { toast('已丢弃'); renderProposalsPage(); }
      else toast('操作失败: '+((r&&r.error)||''));
    });
  }, '丢弃', '取消');
}

// ── 动态（G6）：操作历史 / 审计日志 ──
// 复用 G5 已注册的 list_audit 服务（append-only JSONL，最新在前），仅前端展示。
var _auditFilter = 'ALL';
var _auditLoaded = 0;
function renderDynamicPage() {
  var gd = $('cardGrid');
  var node = nodeAtPath(_path);
  var h = stepIntroHtml(node);
  h += '<div class="toolbar">'
     + '<div class="tb-search" style="min-width:auto">'
     + '<span style="font-size:.84rem;color:var(--sec);margin-right:4px">决策类型</span>'
     + '<select class="sel" id="auditFilter" style="width:auto;min-width:150px" onchange="auditApplyFilter()">'
     + '<option value="ALL">全部</option><option value="ALLOW">ALLOW</option><option value="CONFIRM">CONFIRM</option><option value="DENY">DENY</option>'
     + '</select></div>'
     + '<div class="tb-actions"><button class="btn btn-tip" title="刷新" onclick="auditReload()"><ha-icon icon="mdi:refresh"></ha-icon> 刷新</button></div></div>';
  h += '<div class="group-card open"><div class="gc-head" onclick="toggleGroupCard(this)">'
     + '<div class="gc-ic"><ha-icon icon="mdi:history"></ha-icon></div>'
     + '<div class="gc-tx"><div class="gc-t">操作历史</div><div class="gc-d">最新在前，含 ALLOW / CONFIRM / DENY 全部策略决策与人工批准结果</div></div>'
     + '<ha-icon icon="mdi:chevron-down" class="gc-chev"></ha-icon></div>'
     + '<div class="gc-body" id="auditBody"><div style="padding:10px;color:var(--sec)">加载中...</div></div></div>';
  h += '<div id="auditMoreWrap" style="display:none;justify-content:center;margin-top:14px"><button class="btn btn-tip" title="加载更多" onclick="auditLoadMore()"><ha-icon icon="mdi:chevron-down"></ha-icon> 加载更多</button></div>';
  gd.innerHTML = h;
  _auditFilter = 'ALL';
  _auditLoaded = 0;
  var f = $('auditFilter'); if (f) f.value = 'ALL';
  auditLoad();
}
function auditDecisionBadge(decision) {
  var badge = decision === 'ALLOW' ? 'RUNNING' : (decision === 'DENY' ? 'FAILED' : 'STOPPED');
  return '<span class="pbadge '+badge+'">'+eh(decision||'-')+'</span>';
}
function auditApplyFilter() {
  var f = $('auditFilter');
  _auditFilter = f ? f.value : 'ALL';
  _auditLoaded = 0;
  auditLoad();
}
function auditReload() { _auditLoaded = 0; auditLoad(); }
function auditLoadMore() { auditLoad(); }
function auditLoad() {
  var body = $('auditBody'); if (!body) return;
  body.innerHTML = '<div style="padding:10px;color:var(--sec)">加载中...</div>';
  var limit = _auditLoaded + 100;
  api({action:'list_audit', limit: limit}).then(function(d){
    if (!body) return;
    var entries = d.entries || [];
    if (d.error) { body.innerHTML = '<div style="padding:10px;color:#FF453A">读取失败: '+eh(d.error)+'</div>'; return; }
    _auditLoaded = entries.length;
    var filtered = (_auditFilter === 'ALL') ? entries : entries.filter(function(e){ return (e.decision||'') === _auditFilter; });
    if (!filtered.length) {
      var msg = entries.length ? '当前筛选条件下没有记录。尝试切换筛选条件。' : '暂无审计记录。AI 工具调用产生的策略决策会在这里生成记录。';
      body.innerHTML = emptyStateHtml('mdi:history','无记录',msg, entries.length ? '清除筛选' : null, entries.length ? 'auditFilter.value=\'ALL\';auditApplyFilter()' : null);
    } else {
      var h = '';
      filtered.forEach(function(e){
        var ts = e.ts ? new Date(e.ts*1000).toLocaleString('zh-CN',{hour12:false}) : '-';
        var risk = 'R'+(e.risk==null?1:e.risk);
        var approver = e.approver ? ' · 批准 '+eh(e.approver) : '';
        var entity = e.entity_id ? '<div style="font-size:.72rem;color:var(--sec);word-break:break-all">'+eh(e.entity_id)+'</div>' : '';
        h += '<div style="display:flex;align-items:flex-start;gap:12px;padding:10px 0;border-bottom:1px solid var(--div)">'
          + '<div style="flex:1;min-width:0"><div style="font-size:.84rem;line-height:1.5">'
          + auditDecisionBadge(e.decision) + ' <b>'+eh(e.tool||'-')+'</b> <span style="color:var(--sec)">'+risk+'</span></div>'
          + '<div style="font-size:.72rem;color:var(--sec);word-break:break-all">'+eh(ts)+' · '+eh(e.user_key||'-')+approver+'</div>'
          + entity + '</div>'
          + '<span style="font-size:.72rem;color:var(--sec);flex-shrink:0">'+eh(e.result||'')+'</span></div>';
      });
      body.innerHTML = h;
    }
    var moreWrap = $('auditMoreWrap');
    if (moreWrap) {
      // 拉满一页说明可能还有更早的记录；不足一页说明已到日志开头（最新在前）。
      moreWrap.style.display = (limit > 0 && entries.length >= limit) ? 'flex' : 'none';
    }
  });
}

// ── 富文本/文档编辑器（对标并超越原生 TemplateSelector 弹窗）──
var ED_VARS = [
  ['常用', [
    ['{{ now() }}', '当前时间'],
    ['{{ as_timestamp(now()) }}', 'Unix 时间戳'],
    ['{{ is_state("entity","on") }}', '状态判断'],
    ['{{ states("entity") }}', '读取状态'],
    ['{{ state_attr("entity","attr") }}', '读取属性'],
  ]],
  ['实体 / 区域', [
    ['{{ area_id("entity") }}', '区域 ID'],
    ['{{ device_id("entity") }}', '设备 ID'],
    ['{{ area_name("area") }}', '区域名称'],
    ['{{ device_attr("dev","name") }}', '设备属性'],
  ]],
  ['触发 / 上下文', [
    ['{{ trigger.entity_id }}', '触发实体'],
    ['{{ trigger.to_state.state }}', '新状态'],
    ['{{ trigger.from_state.state }}', '旧状态'],
    ['{{ context.user_id }}', '操作用户'],
  ]],
];
function edVarMenuHTML(){
  var h='';
  ED_VARS.forEach(function(g){
    h+='<div class="ed-var-h">'+g[0]+'</div>';
    g[1].forEach(function(v){
      h+='<div class="ed-var-item" data-tok=\''+v[0]+'\' onclick="edInsertVar(this)">'+v[0]+'<div style="color:var(--sec);font-family:inherit;font-size:.7rem;margin-top:2px">'+v[1]+'</div></div>';
    });
  });
  return h;
}
function edUpdateStat(){
  var area=$('codeArea'); if(!area) return;
  var v=area.value;
  var chars=v.length;
  var words=(v.trim().match(/\S+/g)||[]).length;
  var lines=v.split('\n').length;
  var st=$('edStat'); if(st) st.textContent=chars+' 字 · '+words+' 词 · '+lines+' 行';
}
function edMarkDirty(){
  var area=$('codeArea'); if(!area) return;
  var dirty = area.value !== (window.__edInitial||'');
  var dot=$('edDot'); if(dot) dot.classList.toggle('dirty', dirty);
}
function edInsertVar(el){
  var tok = el.getAttribute('data-tok')||'';
  var area=$('codeArea'); if(!area||!tok) return;
  var s=area.selectionStart, e=area.selectionEnd;
  area.value = area.value.slice(0,s)+tok+area.value.slice(e);
  area.selectionStart=area.selectionEnd=s+tok.length;
  area.focus();
  edMarkDirty(); edUpdateStat();
  var m=$('edVarMenu'); if(m) m.classList.remove('show');
}
function edToggleVar(e){ if(e) e.stopPropagation(); var m=$('edVarMenu'); if(m) m.classList.toggle('show'); }
function edToggleFind(){ var f=$('edFind'); if(!f) return; f.classList.toggle('show'); if(f.classList.contains('show')){var i=$('edFindIn'); if(i) i.focus();} edCountMatches(); }
// 匹配计数：实时显示查询匹配数量
function edCountMatches(){
  var cnt=$('edMatchCount'), q=$('edFindIn');
  if(!cnt || !q) return;
  var txt=q.value; if(!txt){ cnt.textContent=''; return; }
  var area=$('codeArea'); if(!area){ cnt.textContent=''; return; }
  try{ var m=area.value.match(new RegExp(txt.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi')); cnt.textContent=(m?m.length:0)+' 个'; }
  catch(e){ cnt.textContent=''; }
}
function edFindNext(){
  var area=$('codeArea'); if(!area) return;
  var q=$('edFindIn').value; if(!q) return;
  edCountMatches();
  // case-insensitive forward search from cursor
  var lower=area.value.toLowerCase(), lq=q.toLowerCase();
  var from=area.selectionEnd;
  var idx=lower.indexOf(lq, from);
  if(idx<0) idx=lower.indexOf(lq,0);
  if(idx>=0){ area.focus(); area.selectionStart=idx; area.selectionEnd=idx+q.length; }
  else toast('未找到');
}
function edReplaceAll(){
  var area=$('codeArea'); if(!area) return;
  var q=$('edFindIn').value, r=$('edRepIn').value; if(!q) return;
  var re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g');
  var cnt=(area.value.match(re)||[]).length;
  if(!cnt){ toast('未找到'); return; }
  area.value=area.value.replace(re,r);
  edMarkDirty(); edUpdateStat();
  toast('已替换 '+cnt+' 处');
}
function edToggleFull(){
  var box=document.querySelector('.modal-box'); if(!box) return;
  box.classList.toggle('ed-full');
  var ic=box.querySelector('.ed-btn[onclick^="edToggleFull"] ha-icon');
  if(ic) ic.setAttribute('icon', box.classList.contains('ed-full')?'mdi:fullscreen-exit':'mdi:fullscreen');
}
function tryCloseEditor(){
  var area=$('codeArea');
  if(area && area.value!==(window.__edInitial||'')){
    confirmDialog(
      '未保存的修改',
      '有未保存的修改，确定关闭？',
      function(){
        chatReleaseIfOpen();
        closeModal();
      },
      '关闭',
      '取消'
    );
    return;
  }
  chatReleaseIfOpen();
  closeModal();
}
function setupCodeEditor(){
  var area=$('codeArea'), gut=$('codeGutter'); if(!area||!gut) return;
  // 撤销/重做栈
  var _undo=[], _redo=[], _snapTimer=null;
  function _snap(){
    if(!area) return;
    _undo.push(area.value);
    if(_undo.length>200) _undo.shift();
    _redo=[];
  }
  _snap(); // 初始快照
  area.addEventListener('input', function(){
    clearTimeout(_snapTimer);
    _snapTimer=setTimeout(_snap, 400); // 输入停 400ms 后才存快照，避免高频抖动
  });
  window.__edUndo=function(){
    if(!area||!_undo.length) return;
    _redo.push(area.value);
    area.value=_undo.pop();
    edMarkDirty(); edUpdateStat();
    var gut=$('codeGutter'); if(gut){ var ls=area.value.split('\n').length; gut.textContent=''; for(var i=1;i<=ls;i++)gut.textContent+=i+'\n'; }
  };
  window.__edRedo=function(){
    if(!area||!_redo.length) return;
    _undo.push(area.value);
    area.value=_redo.pop();
    edMarkDirty(); edUpdateStat();
    var gut=$('codeGutter'); if(gut){ var ls=area.value.split('\n').length; gut.textContent=''; for(var i=1;i<=ls;i++)gut.textContent+=i+'\n'; }
  };
  function update(){
    var lines=area.value.split('\n').length;
    var g=''; for(var i=1;i<=lines;i++) g+=i+'\n';
    gut.textContent=g; gut.scrollTop=area.scrollTop;
    edUpdateStat(); edMarkDirty();
  }
  area.addEventListener('input', update);
  area.addEventListener('scroll', function(){ gut.scrollTop=area.scrollTop; });
  area.addEventListener('keydown', function(e){
    if(e.key==='Tab'){
      e.preventDefault();
      var s=area.selectionStart, en=area.selectionEnd;
      if(e.shiftKey){
        var ls=area.value.lastIndexOf('\n', s-1)+1;
        if(area.value.slice(ls,ls+2)==='  '){ area.value=area.value.slice(0,ls)+area.value.slice(ls+2); area.selectionStart=area.selectionEnd=Math.max(ls,s-2); }
      } else {
        area.value=area.value.slice(0,s)+'  '+area.value.slice(en);
        area.selectionStart=area.selectionEnd=s+2;
      }
      update();
    } else if(e.key==='Escape'){
      e.preventDefault(); tryCloseEditor();
    } else if((e.ctrlKey||e.metaKey)&&(e.key==='f'||e.key==='F')){
      e.preventDefault(); edToggleFind();
    } else if((e.ctrlKey||e.metaKey)&&(e.key==='s'||e.key==='S')){
      e.preventDefault(); var sv=document.querySelector('.modal-ft .pri'); if(sv) sv.click();
    }
  });
  if(!window.__edVarHandler){
    window.__edVarHandler=true;
    document.addEventListener('click', function(e){
      var m=$('edVarMenu'); if(!m) return;
      var t=e.target;
      if(t.closest && (t.closest('#edVarBtn')||t.closest('#edVarMenu'))) return;
      m.classList.remove('show');
    });
  }
  update();
}
function edUndo(){ if(window.__edUndo) window.__edUndo(); }
function edRedo(){ if(window.__edRedo) window.__edRedo(); }
function openEditor(title, content, headHtml, footHtml, onOpen){
  var body =
    (headHtml ? '<div class="ed-head">'+headHtml+'</div>' : '') +
    '<div class="ed-body">' +
      '<div class="ed-bar">' +
        '<span class="ed-dot" id="edDot"></span>' +
        '<span class="ed-stat" id="edStat">0 字 · 0 词 · 1 行</span>' +
        '<span class="ed-spacer"></span>' +
        '<button class="ed-btn" onclick="edUndo()" title="撤销上一步（快捷键 Ctrl+Z）"><ha-icon icon="mdi:undo"></ha-icon>撤销</button>' +
        '<button class="ed-btn" onclick="edRedo()" title="重做上一步（快捷键 Ctrl+Y）"><ha-icon icon="mdi:redo"></ha-icon>重做</button>' +
        '<button class="ed-btn" onclick="edToggleFind()" title="查找替换（快捷键 Ctrl+F）"><ha-icon icon="mdi:magnify"></ha-icon>查找</button>' +
        '<button class="ed-btn" id="edVarBtn" onclick="edToggleVar(event)"><ha-icon icon="mdi:code-braces"></ha-icon>插入变量</button>' +
        '<button class="ed-btn" onclick="edToggleFull()"><ha-icon icon="mdi:fullscreen"></ha-icon>全屏</button>' +
        '<div class="ed-var-menu" id="edVarMenu">'+edVarMenuHTML()+'</div>' +
      '</div>' +
      '<div class="ed-find" id="edFind">' +
        '<input id="edFindIn" placeholder="查找..." onkeyup="edCountMatches()" onkeydown="if(event.key===\'Enter\')edFindNext()">' +
        '<input id="edRepIn" placeholder="替换为...">' +
        '<span style="font-size:.74rem;color:var(--sec);font-family:monospace;flex:0 0 auto" id="edMatchCount"></span>' +
        '<button class="ed-btn" onclick="edFindNext()">下一个</button>' +
        '<button class="ed-btn" onclick="edReplaceAll()">全部替换</button>' +
      '</div>' +
      '<div class="code-wrap"><div class="code-gutter" id="codeGutter"></div><textarea class="code-area" id="codeArea" spellcheck="false"></textarea></div>' +
    '</div>';
  openModal(title, body, footHtml, true);
  var box=document.querySelector('.modal-box'); if(box) box.classList.add('editor-wide');
  var bd=document.querySelector('.modal-bd'); if(bd){ bd.style.padding='0'; bd.style.overflow='hidden'; bd.style.display='flex'; bd.style.flexDirection='column'; bd.style.minHeight='0'; }
  // 窗体化：脱离 flex 居中，改为 fixed 定位，可拖拽/缩放
  if(box){
    _edBox=box;
    box.style.position='fixed';
    var w=Math.round(window.innerWidth*0.94), h=Math.round(window.innerHeight*0.9);
    box.style.width=w+'px'; box.style.height=h+'px';
    box.style.left=Math.max(0,Math.round((window.innerWidth-w)/2))+'px';
    box.style.top=Math.max(0,Math.round((window.innerHeight-h)/2))+'px';
    box.style.margin='0';
    var hd=box.querySelector('.modal-hd'); if(hd){
      hd.addEventListener('mousedown',function(e){edWinDown('drag',e);});
      hd.addEventListener('dblclick',function(){edToggleFull();});
    }
    var rsz=document.createElement('div'); rsz.className='modal-rsz'; rsz.innerHTML='<span></span>'; box.appendChild(rsz);
    rsz.addEventListener('mousedown',function(e){edWinDown('rsz',e);});
  }
  var area=$('codeArea'); if(area) area.value=content;
  window.__edInitial=content;
  setupCodeEditor();
  if(typeof onOpen==='function') onOpen();
}
function openModal(title, bodyHtml, footHtml, wide) {
  var m = $('modal');
  if (!m) return;
  m.innerHTML = '<div class="modal-bg" onclick="if(event.target===this)tryCloseEditor()">'
    + '<div class="modal-box'+(wide?' wide':'')+'">'
    + '<div class="modal-hd"><span>'+title+'</span><button class="modal-x" onclick="tryCloseEditor()">&times;</button></div>'
    + '<div class="modal-bd">'+bodyHtml+'</div>'
    + (footHtml ? '<div class="modal-ft">'+footHtml+'</div>' : '')
    + '</div></div>';
}
function closeModal() { _edBox=null; _edDrag=false; _edRsz=false; var m = $('modal'); if (m) m.innerHTML = ''; }

// ── 编辑器窗体拖拽 / 缩放 ──
var _edBox=null, _edDrag=false, _edRsz=false, _edSX=0,_edSY=0,_edSL=0,_edST=0,_edSW=0,_edSH=0;
function edWinDown(which,e){
  if(!_edBox || _edBox.classList.contains('ed-full')) return;
  _edDrag = which==='drag'; _edRsz = which==='rsz';
  _edSX=e.clientX; _edSY=e.clientY;
  _edSL=_edBox.offsetLeft; _edST=_edBox.offsetTop; _edSW=_edBox.offsetWidth; _edSH=_edBox.offsetHeight;
  e.preventDefault();
  if(which==='rsz') e.stopPropagation();
}
function edWinMove(e){
  if(!_edBox) return;
  if(_edDrag){ _edBox.style.left=(_edSL+(e.clientX-_edSX))+'px'; _edBox.style.top=(_edST+(e.clientY-_edSY))+'px'; }
  else if(_edRsz){ _edBox.style.width=Math.max(360,_edSW+(e.clientX-_edSX))+'px'; _edBox.style.height=Math.max(240,_edSH+(e.clientY-_edSY))+'px'; }
}
function edWinUp(){ _edDrag=false; _edRsz=false; }
if(!window.__edWinBound){ window.__edWinBound=true; document.addEventListener('mousemove',edWinMove); document.addEventListener('mouseup',edWinUp); }

// ── 数据/工具 ──
// C3H3-AI ux-fix: auth-expired state. Set when the API returns 401 so the
// 30s poll can stop and the UI can show one clear message instead of spinning.
var _clawAuthExpired = false;
// C3H3-AI ux-fix: locate the HA object in the parent frame. In real HA the
// hass object is NOT at window.parent.hass — it lives on the <home-assistant>
// element. Support both so the sidebar iframe actually works.
function _parentHA() {
  try {
    var p = window.parent;
    if (!p || p === window) return null;
    if (p.hass && typeof p.hass.callApi === 'function') return p.hass;
    var haEl = p.document && p.document.querySelector('home-assistant');
    if (haEl && haEl.hass && typeof haEl.hass.callApi === 'function') return haEl.hass;
  } catch(e) {}
  return null;
}
function api(body) {
  // C3H3-AI b1-fix: all API calls go through the parent HA app's authenticated
  // same-origin channel. No token is injected into this page anymore. The
  // sidebar iframe has allow-same-origin; use the parent HA object (see _parentHA).
  var apiPath = API.replace(/^\/api\//, '');
  try {
    var ha = _parentHA();
    if (ha) {
      return ha.callApi('POST', apiPath, body).catch(function(e){
        var msg = String(e && e.message || e || '请求失败');
        // Preserve the auth-expired semantics used by refreshNow().
        if (msg.indexOf('401') >= 0 || msg.indexOf('Unauthorized') >= 0) {
          _clawAuthExpired = true;
          return {_clawAuthExpired:true, error:'会话已过期，请刷新页面'};
        }
        return {error: msg};
      });
    }
  } catch(e) {}
  // No parent HA channel (e.g. opened directly in a browser tab, bypassing the
  // sidebar): never fabricate credentials or do a bare fetch (it would 401).
  return Promise.resolve({error:'请在 Home Assistant 侧栏中打开本面板'});
}
function setStatus(on) {
  var pill = $('sPill'); if (pill) pill.className = 'si-pill' + (on ? '' : ' off');
  var t = $('sTxt'); if (t) t.textContent = on ? '在线' : '离线';
  // C3H3-AI ux-botbar: keep the collapsed summary in sync
  var s = $('botSummary'); if (s) s.textContent = 'Claw Assistant · ' + (on ? '在线' : '离线');
}
function toggleBotBar() {
  // C3H3-AI ux-botbar: collapse/expand the status bar; ids stay intact.
  var bar = $('botBar'); if (!bar) return;
  var collapsed = bar.classList.toggle('collapsed');
  var btn = bar.querySelector('.bot-toggle');
  if (btn) {
    var ic = btn.querySelector('ha-icon');
    if (ic) ic.setAttribute('icon', collapsed ? 'mdi:chevron-up' : 'mdi:chevron-down');
  }
}
function updateClock() {
  var c = $('sClock'); if (c) c.textContent = new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
}
// C3H3-AI ux-fix: first-load watchdog. If the panel hasn't rendered within
// 15s, replace the "正在加载数据..." placeholder with a retry button.
var _clawFirstLoadDone = false;
var _clawLoadTimer = null;
function _clawShowLoadError(msg) {
  var box = $('cardGrid');
  if (box) {
    box.innerHTML = '<div class="empty-state"><div class="es-icon"><ha-icon icon="mdi:alert-circle-outline"></ha-icon></div>'
      + '<div class="es-title">' + (msg||'加载失败') + '</div>'
      + '<div class="es-desc">点击重试，或重新打开侧边栏面板</div>'
      + '<button class="btn es-cta" onclick="clawRetryLoad()">重试</button></div>';
  }
  setStatus(false);
  var t=$('sTxt'); if(t) t.textContent='加载失败';
}
function clawRetryLoad() {
  _clawFirstLoadDone = false;
  _clawAuthExpired = false;
  if (_clawLoadTimer) { clearTimeout(_clawLoadTimer); _clawLoadTimer = null; }
  var box = $('cardGrid');
  if (box) box.innerHTML = '<div style="text-align:center;padding:40px;color:var(--sec)">正在加载数据...</div>';
  refreshNow();
}
function refreshNow() {
  // C3H3-AI ux-fix: expired token -> stop polling, show one clear message.
  if (_clawAuthExpired) { _clawShowLoadError('会话已过期，请刷新页面'); return; }
  setStatus(false);
  var txt=$('sTxt');if(txt)txt.textContent='刷新中...';
  // C3H3-AI ux-fix: arm the first-load watchdog on every fresh attempt.
  if (!_clawFirstLoadDone) {
    if (_clawLoadTimer) clearTimeout(_clawLoadTimer);
    _clawLoadTimer = setTimeout(function(){
      if (!_clawFirstLoadDone) { _clawShowLoadError('加载失败'); }
    }, 15000);
  }
  api({action:'read'}).then(function(d){
    // C3H3-AI ux-fix: recognize the 401 marker from api() — show expiry now.
    if (d && d._clawAuthExpired) { _clawShowLoadError('会话已过期，请刷新页面'); return; }
    if(!(d)){setStatus(false);var t=$('sTxt');if(t)t.textContent='无数据';return;}
    var attrs = d.attrs || d;  // 后端 read 返回扁平结构，兼容有无 attrs 包裹
    // 用实时 API 覆盖头部计数（传感器缓存可能过时）
    Promise.all([
      api({action:'get_skills'}), api({action:'get_plugins'}),
      api({action:'get_docs'}), api({action:'get_mappings'})
    ]).then(function(res){
      var sk=res[0].skills, pg=res[1].plugins, dc=res[2].docs, um=res[3].mappings;
      if(sk) attrs.skills=sk;
      if(pg) attrs.plugins=pg;
      if(dc) attrs.docs=dc;
      if(um) attrs.user_mappings=um;
      updateAll(attrs);
    }).catch(function(){ updateAll(attrs); });
  }).catch(function(){setStatus(false);var t=$('sTxt');if(t)t.textContent='失败'});
}
function setOpt(key, value) {
  api({action:'set_option',key:key,value:value}).then(function(){
    if (key === 'enable_voice_fab') {
      // 直接从父窗口注入/移除脚本，即时生效
      try {
        if (value) {
          // 清除父窗口的隐藏状态缓存，确保新注入的按钮显示
          try { parent.localStorage.removeItem('vf_enabled'); } catch(e){}
          // 移除旧的可能存在的脚本，再注入新脚本
          var old = parent.document.querySelector('script[src*="voice_fab"]');
          if (old) old.remove();
          var s = parent.document.createElement('script');
          s.src = '/api/claw_assistant/voice_fab.js?v='+Date.now();
          parent.document.head.appendChild(s);
          toast('语音悬浮已开启');
        } else {
          // 移除脚本 + 清除按钮元素
          var scripts = parent.document.querySelectorAll('script[src*="voice_fab"]');
          scripts.forEach(function(el){ el.remove(); });
          ['vf-wrap','vf-restore'].forEach(function(id){
            var el = parent.document.getElementById(id);
            if (el) el.remove();
          });
          toast('语音悬浮已关闭');
        }
      } catch(e) {
        toast('操作失败: '+e.message);
      }
    } else {
      toast(key+' = '+value);
    }
  });
}
function updateAll(o) {
  if (!o) return;
  var sk=(o.skills||[]), dc=(o.docs||[]), pg=(o.plugins||[]);
  var pa=$('svPa');if(pa)pa.textContent=agName(o.primary_agent);
  var fa=$('svFa');if(fa)fa.textContent=agName(o.fallback_agent);
  var on=$('svOn');
  if(on){
    var tks=['enable_web_search','continuous_conversation','enable_streaming_effect','enable_sidebar_dock','enable_sound_notifications','enable_file_upload','enable_rich_markdown','enable_activity_tracking','enable_tool_details','enable_tool_progress','enable_context_status_bar','enable_voice_fab'];
    on.textContent=tks.filter(function(k){return b(o[k])}).length+'/'+tks.length;
  }
  var e1=$('svSk');if(e1)e1.textContent=sk.length;
  var e2=$('svDc');if(e2)e2.textContent=dc.length;
  var e3=$('svPg');if(e3)e3.textContent=pg.length;
  var e4=$('svUm');if(e4)e4.textContent=(o.user_mappings||[]).length;
  var bt=$('btTime');if(bt)bt.textContent=new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});
  setStatus(true);
  // C3H3-AI ux-fix: first load succeeded — cancel the watchdog so it can't
  // show a false "加载失败" over a healthy panel later.
  _clawFirstLoadDone = true;
  if (_clawLoadTimer) { clearTimeout(_clawLoadTimer); _clawLoadTimer = null; }
  _data = {attrs:o};
  renderTabs();
  renderCurrentArea();
}
function reloadConversation() {
  api({action:'reload_conversation'}).then(function(d){ toast(d.ok?'对话已重载':'重载失败'); });
}
function toast(msg) {
  var t=$('toast'); if(t){t.textContent=msg;t.style.opacity='1';setTimeout(function(){t.style.opacity='0'},2200)}
}

// ── Init ──
// 面板 iframe 卸载时释放聊天 resume 绑定（尽力而为；agent 侧对失效绑定有自愈清理兜底）
window.addEventListener('pagehide', function(){
  if (_chat) {
    if (window._assistCloseHandler) {
      try { window.parent.document.removeEventListener('dialog-closed', window._assistCloseHandler); } catch(e) {}
      window._assistCloseHandler = null;
    }
    try { api({action:'conversation_release'}); } catch(e){} _chat = null;
  }
});
function init() {
  // Self-drawn SVG icons: rewrite any <ha-icon> (undefined custom element in
  // this iframe) into inline SVG, and keep watching for templates that render
  // icons after load (skill list, modals, …).
  startIconObserver();
  // C3H3-AI ux-fix: this panel authenticates via the parent HA app's
  // same-origin callApi (no token is embedded in the page for security).
  // When opened directly (no parent HA), show a clear hint instead of a
  // misleading "未找到该区域" or a spinner that never resolves.
  if (!_parentHA()) {
    var box = $('cardGrid');
    if (box) {
      box.innerHTML = '<div class="empty-state">'
        + '<div class="es-icon"><ha-icon icon="mdi:view-sidebar"></ha-icon></div>'
        + '<div class="es-title">请从 Home Assistant 侧栏打开</div>'
        + '<div class="es-desc">出于安全考虑，本面板需通过 HA 侧栏菜单打开才能加载数据。<br>直接访问此地址无法获取登录状态。请在 Home Assistant 左侧菜单中点击 Claw Assistant。</div>'
        + '</div>';
    }
    var t = $('sTxt'); if (t) t.textContent = '需在侧栏打开';
    setStatus(false);
    return;
  }
  api({action:'get_option_schema'}).then(function(d){
    // Accept when the payload actually carries a menu_tree; don't rely solely on
    // d.ok (callApi may wrap/strip it). A schema without menu_tree is unusable.
    if (d && d.menu_tree) { _schema = d; _agents = d.agents || []; }
    // C3H3-AI ux-fix: guard _schema — a failed get_option_schema leaves it null.
    var cv=$('caVersion'); if(cv) cv.textContent=(_schema && _schema.claw_assistant_version) || '?';
    refreshNow();
  }).catch(function(){ refreshNow(); });
}
  init();
setInterval(refreshNow, 30000);
setInterval(updateClock, 1000);
updateClock();
// 事件委托
document.addEventListener('click', function(e){
  var mb = e.target.closest('[data-claw-mode]');
  if (mb) {
    var m = mb.getAttribute('data-claw-mode');
    var bar = mb.parentElement;
    bar.querySelectorAll('.mbtn').forEach(function(b){b.classList.remove('on')});
    mb.classList.add('on');
    setOpt('conversation_mode', m);
    return;
  }
});
document.addEventListener('change', function(e){
  var el = e.target;
  var key = el.getAttribute('data-claw-key');
  if (!key) return;
  if (el.tagName==='SELECT') setOpt(key, el.value);
  else if (el.tagName==='INPUT' && el.type==='checkbox') setOpt(key, el.checked);
  else if (el.tagName==='INPUT' && (el.type==='range' || el.type==='number')) {
    var v = parseInt(el.value);
    if (key==='pipeline_timeout') v = v*60;
    setOpt(key, v);
  }
});
