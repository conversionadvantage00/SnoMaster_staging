/* mini-dc.js: renders the prototype's page templates without any build step.
   Supports {{ value }} holes, <template data-for list as>, <template data-if value>,
   on* event bindings, boolean props (checked/disabled/selected) and setState re-renders. */
(function () {
  'use strict';
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var ONLY_HOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  var BOOL = { checked: 1, disabled: 1, selected: 1 };

  function lookup(path, scope) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  function interp(str, scope) {
    return str.replace(HOLE, function (_, p) { var v = lookup(p, scope); return v == null ? '' : String(v); });
  }

  function renderNodes(nodes, scope, out) {
    for (var i = 0; i < nodes.length; i++) renderNode(nodes[i], scope, out);
    return out;
  }
  function renderNode(n, scope, out) {
    if (n.nodeType === 3) { out.push(document.createTextNode(interp(n.data, scope))); return; }
    if (n.nodeType !== 1) return;
    if (n.localName === 'template' && n.hasAttribute('data-for')) {
      var m = ONLY_HOLE.exec(n.getAttribute('data-for'));
      var list = m ? lookup(m[1], scope) : null;
      var as = n.getAttribute('data-as') || 'item';
      (list || []).forEach(function (item, idx) {
        var s = Object.create(scope); s[as] = item; s.$index = idx;
        renderNodes(n.content.childNodes, s, out);
      });
      return;
    }
    if (n.localName === 'template' && n.hasAttribute('data-if')) {
      var mi = ONLY_HOLE.exec(n.getAttribute('data-if'));
      if (mi && lookup(mi[1], scope)) renderNodes(n.content.childNodes, scope, out);
      return;
    }
    var el = (n.namespaceURI && n.namespaceURI !== 'http://www.w3.org/1999/xhtml')
      ? document.createElementNS(n.namespaceURI, n.localName)
      : document.createElement(n.localName);
    el.__h = {};
    for (var a = 0; a < n.attributes.length; a++) {
      var name = n.attributes[a].name, val = n.attributes[a].value;
      if (name.indexOf('hint-') === 0) continue;
      var only = ONLY_HOLE.exec(val);
      if (name.length > 2 && name.indexOf('on') === 0 && only) {
        var fn = lookup(only[1], scope);
        if (typeof fn === 'function') el.__h[name.slice(2)] = fn;
        continue;
      }
      if (BOOL[name] && only) { el.__bool = el.__bool || {}; el.__bool[name] = !!lookup(only[1], scope); continue; }
      el.setAttribute(name, interp(val, scope));
    }
    var kids = renderNodes(n.childNodes, scope, []);
    for (var k = 0; k < kids.length; k++) el.appendChild(kids[k]);
    out.push(el);
  }

  function bindEvents(el) {
    if (!el.__bound) el.__bound = {};
    Object.keys(el.__h || {}).forEach(function (ev) {
      if (!el.__bound[ev]) {
        el.__bound[ev] = true;
        el.addEventListener(ev, function (e) { var f = el.__h && el.__h[ev]; if (f) f(e); });
      }
    });
    if (el.__bool) Object.keys(el.__bool).forEach(function (b) { el[b] = el.__bool[b]; });
  }
  function bindTree(root) {
    if (root.nodeType !== 1) return;
    bindEvents(root);
    for (var c = root.firstElementChild; c; c = c.nextElementSibling) bindTree(c);
  }

  /* Minimal DOM morph so re-renders keep focus, typed text and scroll position. */
  function morph(oldNode, newNode) {
    if (oldNode.nodeType !== newNode.nodeType || oldNode.nodeName !== newNode.nodeName) {
      bindTree(newNode); oldNode.parentNode.replaceChild(newNode, oldNode); return;
    }
    if (oldNode.nodeType === 3) { if (oldNode.data !== newNode.data) oldNode.data = newNode.data; return; }
    if (oldNode.nodeType !== 1) return;
    var i, at;
    for (i = oldNode.attributes.length - 1; i >= 0; i--) {
      at = oldNode.attributes[i].name;
      if (!newNode.hasAttribute(at)) oldNode.removeAttribute(at);
    }
    for (i = 0; i < newNode.attributes.length; i++) {
      at = newNode.attributes[i];
      if (oldNode.getAttribute(at.name) !== at.value) oldNode.setAttribute(at.name, at.value);
    }
    oldNode.__h = newNode.__h; oldNode.__bool = newNode.__bool; bindEvents(oldNode);
    morphChildren(oldNode, Array.prototype.slice.call(newNode.childNodes));
  }
  function morphChildren(parent, newKids) {
    var oldKids = Array.prototype.slice.call(parent.childNodes);
    for (var i = 0; i < newKids.length; i++) {
      if (i < oldKids.length) morph(oldKids[i], newKids[i]);
      else { bindTree(newKids[i]); parent.appendChild(newKids[i]); }
    }
    for (var j = oldKids.length - 1; j >= newKids.length; j--) parent.removeChild(oldKids[j]);
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var next = typeof patch === 'function' ? patch(this.state) : patch;
    for (var k in next) this.state[k] = next[k];
    if (this.__render) this.__render();
  };
  DCLogic.prototype.renderVals = function () { return {}; };

  function boot() {
    var tpl = document.getElementById('dc-tpl');
    var app = document.getElementById('app');
    var src = document.getElementById('dc-logic');
    var Comp = DCLogic;
    if (src) {
      // eslint-disable-next-line no-new-func
      Comp = new Function('DCLogic', src.textContent + '\n;return typeof Component !== "undefined" ? Component : DCLogic;')(DCLogic);
    }
    var inst = new Comp({});
    if (!inst.state) inst.state = {};
    inst.__render = function () {
      var nodes = renderNodes(tpl.content.childNodes, inst.renderVals() || {}, []);
      morphChildren(app, nodes);
    };
    inst.__render();
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
