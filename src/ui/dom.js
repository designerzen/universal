// h('p.note', {id:'x'}, 'text', child) builds an element. Strings become text nodes.
export function h (sel, ...rest) {
  const [tag, ...cls] = sel.split('.')
  const el = document.createElement(tag || 'div')
  if (cls.length) el.className = cls.join(' ')
  let kids = rest
  if (rest[0] && typeof rest[0] === 'object' && !(rest[0] instanceof Node) && !Array.isArray(rest[0])) {
    for (const [k, v] of Object.entries(rest[0])) {
      if (v === null || v === undefined || v === false) continue
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v)
      else if (k === 'style') for (const [p, x] of Object.entries(v)) el.style.setProperty(p, x)
      else el.setAttribute(k, v === true ? '' : v)
    }
    kids = rest.slice(1)
  }
  el.append(...kids.flat(3).filter((k) => k !== null && k !== undefined && k !== false))
  return el
}
const NS = 'http://www.w3.org/2000/svg'
export function s (tag, attrs = {}, ...kids) {
  const el = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) el.setAttribute(k, v)
  el.append(...kids.flat())
  return el
}
