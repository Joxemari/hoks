/* hoks · escritura en el repo por la Contents API de GitHub
 *
 * Todo lo que escribe datos —el panel, el laboratorio al publicar, el índice
 * de uso— pasa por aquí. Antes cada uno pedía el `sha` del archivo justo antes
 * de escribir y mandaba su copia en memoria: así GitHub nunca veía un
 * conflicto y ganaba el último en escribir, aunque su copia fuera de hacía
 * una hora. Ahora el `sha` sale de lo mismo que se leyó, y si el archivo ha
 * cambiado entretanto GitHub responde 409 y no se pisa nada.
 *
 * Dos formas de escribir, según qué sea el cambio:
 *
 *   HOKSGH.update(path, fn, msg)  — el cambio es una operación (añadir piezas,
 *       borrar una, renombrar un lote). Se lee el archivo tal como está ahora,
 *       se le aplica `fn`, y si otro escribió entre medias se repite sobre lo
 *       nuevo. Nada se pierde.
 *   HOKSGH.put(path, data, msg, baseSha) — el cambio es "este es el archivo"
 *       (el formulario de familias, de paletas, de contenido). Se escribe solo
 *       si nadie lo ha tocado desde `baseSha`; si no, error 'conflict' y quien
 *       llama pide recargar.
 *
 * La lectura usa el tipo raw de la API, que sirve archivos de hasta 100 MB; el
 * JSON normal de la API deja `content` vacío a partir de 1 MB, y eso era una
 * forma silenciosa de reescribir un archivo entero con solo lo nuevo. El `sha`
 * se calcula aquí con el mismo algoritmo que git (sha1 de "blob <n>\0" + bytes).
 */
(function (global) {
'use strict';

const REPO = 'Joxemari/hoks';
const API = 'https://api.github.com/repos/' + REPO + '/contents/';
const TOKEN_KEY = 'hoks-gh-token';

function token() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }

function fail(code, message) { const e = new Error(message); e.code = code; return e; }

async function blobSha(bytes) {
  const head = new TextEncoder().encode('blob ' + bytes.byteLength + '\0');
  const all = new Uint8Array(head.length + bytes.byteLength);
  all.set(head, 0); all.set(new Uint8Array(bytes), head.length);
  const d = new Uint8Array(await crypto.subtle.digest('SHA-1', all));
  return Array.from(d, b => b.toString(16).padStart(2, '0')).join('');
}

// Utf-8 → base64 sin pasar por cadenas latin1 (las galerías pesan MB).
function b64(text) {
  const bytes = new TextEncoder().encode(text);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// → { text, sha }  ·  { text: null, sha: null } si el archivo no existe.
async function readText(path) {
  const t = token();
  if (!t) throw fail('token', 'sin token de GitHub — guárdalo en admin');
  const r = await fetch(API + path + '?ref=main', {
    headers: { Authorization: 'Bearer ' + t, Accept: 'application/vnd.github.raw+json' },
    cache: 'no-store',
  });
  if (r.status === 404) return { text: null, sha: null };
  if (!r.ok) throw fail('read', 'GitHub ' + r.status + ' al leer ' + path);
  const buf = await r.arrayBuffer();
  return { text: new TextDecoder().decode(buf), sha: await blobSha(buf) };
}

// → { data, sha }. Un archivo que existe y no se puede leer como JSON es un
// error, no un archivo vacío: escribir encima lo borraría.
async function read(path) {
  const { text, sha } = await readText(path);
  if (text == null) return { data: undefined, sha: null };
  try { return { data: JSON.parse(text), sha }; }
  catch (e) { throw fail('parse', path + ' no es JSON válido: no se escribe encima'); }
}

async function putText(path, text, msg, sha) {
  const body = { message: msg || ('update ' + path), content: b64(text), branch: 'main' };
  if (sha) body.sha = sha;
  const r = await fetch(API + path, {
    method: 'PUT',
    headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (r.status === 409 || (r.status === 422 && !sha)) throw fail('conflict', path + ' ha cambiado mientras tanto');
  if (!r.ok) {
    const d = await r.json().catch(() => ({}));
    throw fail('write', 'GitHub ' + r.status + (d.message ? ': ' + d.message : ''));
  }
  const d = await r.json().catch(() => ({}));
  return (d.content && d.content.sha) || null;
}

const json = data => JSON.stringify(data, null, 2);

async function put(path, data, msg, baseSha) {
  if (!token()) throw fail('token', 'sin token de GitHub — guárdalo en admin');
  return putText(path, json(data), msg, baseSha);
}

// fn(actual) → nuevo contenido, o undefined para no escribir nada.
// `actual` es undefined si el archivo no existe todavía.
async function update(path, fn, msg, tries) {
  tries = tries || 4;
  for (let i = 0; i < tries; i++) {
    const { data, sha } = await read(path);
    const next = await fn(data);
    if (next === undefined) return { data, sha, written: false };
    try {
      const nsha = await putText(path, json(next), msg, sha);
      return { data: next, sha: nsha, written: true };
    } catch (e) {
      if (e.code !== 'conflict' || i === tries - 1) throw e;
      await new Promise(res => setTimeout(res, 400 * (i + 1)));
    }
  }
}

// ── Varios archivos en un commit (la Git Data API) ─────────────────────────
// Publicar ya no mete las imágenes dentro del JSON de la galería (diciembre de
// 2026): 29 piezas de PLLS con grano eran 68 MB en un solo archivo, que la
// Contents API rechaza ("too large") y que la página tendría que bajar entero.
// Ahora cada pieza es su archivo y la galería, un índice. Imágenes e índice
// tienen que llegar juntos —un índice que apunta a una imagen que no está es
// una pieza rota en la web—, así que van en el mismo commit.
//
//   HOKSGH.commit({ files, json, del }, msg)
//     files: { ruta: Uint8Array }        binarios nuevos (se suben una vez)
//     json:  { ruta: fn(actual) → nuevo | undefined }   como update()
//     del:   [rutas] o fn() → [rutas]   se llama después de los json, así que
//            puede borrar lo que estos acaban de quitar del índice
//   Si main avanza entretanto, se repite sobre lo nuevo (las fn otra vez).
const GIT = 'https://api.github.com/repos/' + REPO + '/git/';
async function gh(url, opts) {
  const r = await fetch(url, Object.assign({ cache: 'no-store' }, opts, {
    headers: Object.assign({ Authorization: 'Bearer ' + token(), Accept: 'application/vnd.github+json' },
                           opts && opts.body ? { 'Content-Type': 'application/json' } : {}),
  }));
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = fail(r.status === 422 || r.status === 409 ? 'conflict' : 'write', 'GitHub ' + r.status + (d.message ? ': ' + d.message : '')); e.status = r.status; throw e; }
  return d;
}
function bytesB64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
async function readAt(path, ref) {
  const r = await fetch(API + path + '?ref=' + ref, {
    headers: { Authorization: 'Bearer ' + token(), Accept: 'application/vnd.github.raw+json' }, cache: 'no-store' });
  if (r.status === 404) return undefined;
  if (!r.ok) throw fail('read', 'GitHub ' + r.status + ' al leer ' + path);
  const text = await r.text();
  try { return JSON.parse(text); } catch (e) { throw fail('parse', path + ' no es JSON válido: no se escribe encima'); }
}
// Las rutas de `paths` que existen en `ref` (borrar una que no está rompe el árbol).
async function existing(paths, ref) {
  const dirs = {}, out = [];
  for (const p of paths) {
    const dir = p.slice(0, p.lastIndexOf('/'));
    if (!(dir in dirs)) {
      const r = await fetch(API + dir + '?ref=' + ref, { headers: { Authorization: 'Bearer ' + token() }, cache: 'no-store' });
      dirs[dir] = r.ok ? new Set((await r.json()).map(x => x.path)) : new Set();
    }
    if (dirs[dir].has(p)) out.push(p);
  }
  return out;
}
async function commit(spec, msg, tries) {
  if (!token()) throw fail('token', 'sin token de GitHub — guárdalo en admin');
  tries = tries || 4;
  const files = spec.files || {}, json = spec.json || {};
  const blobs = {};
  for (const p of Object.keys(files)) {
    blobs[p] = (await gh(GIT + 'blobs', { method: 'POST', body: JSON.stringify({ content: bytesB64(files[p]), encoding: 'base64' }) })).sha;
  }
  for (let i = 0; i < tries; i++) {
    const head = (await gh(GIT + 'ref/heads/main')).object.sha;
    const base = (await gh(GIT + 'commits/' + head)).tree.sha;
    const tree = Object.keys(blobs).map(p => ({ path: p, mode: '100644', type: 'blob', sha: blobs[p] }));
    const data = {};
    for (const p of Object.keys(json)) {
      const next = await json[p](await readAt(p, head));
      if (next === undefined) continue;
      data[p] = next;
      tree.push({ path: p, mode: '100644', type: 'blob', content: JSON.stringify(next, null, 2) });
    }
    const del = await existing(typeof spec.del === 'function' ? (spec.del() || []) : (spec.del || []), head);
    del.forEach(p => tree.push({ path: p, mode: '100644', type: 'blob', sha: null }));
    if (!tree.length) return { data, written: false };
    const t = (await gh(GIT + 'trees', { method: 'POST', body: JSON.stringify({ base_tree: base, tree }) })).sha;
    const c = (await gh(GIT + 'commits', { method: 'POST', body: JSON.stringify({ message: msg, tree: t, parents: [head] }) })).sha;
    try {
      await gh(GIT + 'refs/heads/main', { method: 'PATCH', body: JSON.stringify({ sha: c, force: false }) });
      return { data, written: true, commit: c, deleted: del };
    } catch (e) {
      if (e.code !== 'conflict' || i === tries - 1) throw e;
      await new Promise(res => setTimeout(res, 400 * (i + 1)));
    }
  }
}

// La URL de la imagen de una pieza publicada: las nuevas llevan `src` (ruta en
// el repo, servida desde raw como los JSON); las de antes, el PNG dentro.
const RAW = 'https://raw.githubusercontent.com/' + REPO + '/main/';
function pieceSrc(p) { return p && (p.src ? RAW + p.src : p.dataUrl) || ''; }
// La miniatura (desde el 12 de diciembre de 2026): 400 px de lado corto, para
// las rejillas. Sin ella, cada celda de 200 px bajaba la pieza entera de 760.
function pieceThumb(p) { return p && p.thumb ? RAW + p.thumb : pieceSrc(p); }
// Las imágenes de una entrada de galería (para borrarlas con ella).
function pieceFiles(p) { return p ? [p.src, p.thumb].filter(Boolean) : []; }
// Una miniatura desde una imagen ya dibujada: JPEG, lado corto `short`.
const THUMB_SHORT = 400, THUMB_Q = 0.85;
function thumbBytes(srcCanvasOrImg, w, h) {
  const k = THUMB_SHORT / Math.min(w, h);
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(srcCanvasOrImg, 0, 0, c.width, c.height);
  const bin = atob(c.toDataURL('image/jpeg', THUMB_Q).split(',')[1]);
  const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

global.HOKSGH = { token, read, readText, put, putText, update, blobSha, commit, pieceSrc, pieceThumb, pieceFiles, thumbBytes, RAW };
})(window);
