"""Copies the crew's answers word for word out of this session's own record, so nothing is retyped.
usage: words.py <session.jsonl> <tabId> <after-text> <before-text> <out.md>
Takes the latest page text of that tab that holds <after-text>, and keeps what stands between the two markers."""
import json, sys
rec, tab, a, b, out = sys.argv[1:6]
best = None
for line in open(rec, encoding='utf8'):
    if 'Source element' not in line: continue
    try: m = json.loads(line).get('message', {})
    except Exception: continue
    for c in (m.get('content') or []):
        if not isinstance(c, dict) or c.get('type') != 'tool_result': continue
        parts = c['content'] if isinstance(c.get('content'), list) else [{'text': c.get('content') or ''}]
        t = '\n'.join(p.get('text', '') for p in parts if isinstance(p, dict))
        if f'Executed on tabId: {tab}' in t or a in t:
            body = t.split('\n\nTab Context:')[0]
            if a in body: best = body
if best is None: sys.exit('not found')
s = best[best.rfind(a) + len(a):] if a else best
if b and b in s: s = s[:s.rfind(b)]
open(out, 'w', encoding='utf8').write(s.strip() + '\n'); print(len(s.split()), 'words ->', out)
