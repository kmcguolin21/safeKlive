// Claude 밖(GitHub Pages, 내 컴퓨터)에서 열었을 때 기록을 이 브라우저에 저장한다.
if (!window.claude?.use) {
  const KEY = 'diary:' + document.title;
  const read = () => JSON.parse(localStorage.getItem(KEY) || '{}');
  const listeners = [];
  const fire = () => listeners.forEach(f => f());
  const change = fn => { const all = read(); fn(all); localStorage.setItem(KEY, JSON.stringify(all)); fire(); };
  const snap = (id, body) => ({ id, exists: !!body, data: () => body, metadata: { fromCache: false, hasPendingWrites: false } });
  const listen = f => { listeners.push(f); setTimeout(f); };
  const doc = path => ({
    set: async d => change(a => { a[path] = d; }),
    update: async d => change(a => { a[path] = { ...a[path], ...d }; }),
    delete: async () => change(a => { delete a[path]; }),
    onSnapshot: next => listen(() => next(snap(path.split('/').pop(), read()[path])))
  });
  const collection = name => ({
    limit() { return this; },
    onSnapshot: next => listen(() => {
      const all = read();
      next({ docs: Object.keys(all).filter(k => k.startsWith(name + '/')).map(k => snap(k.split('/').pop(), all[k])), metadata: { fromCache: false } });
    })
  });
  addEventListener('storage', e => { if (e.key === KEY) fire(); });
  window.claude = { use: async n => n === 'db' ? { doc, collection } : null };
}
