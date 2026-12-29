"""Small NOMEN lookups and scoped Graphify extraction. See README.md."""
import argparse
from collections import Counter
from hashlib import sha256
from math import log
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'graphify-out'
SCOPES = {'game': 'dist/js', 'lab': 'dist/vfx-lab', 'art': '.'}
PACKAGE = 'graphifyy==0.9.137'


def lines(path):
    return (ROOT / path).read_text(encoding='utf-8').splitlines()


def locate(path, pattern):
    for number, line in enumerate(lines(path), 1):
        if re.search(pattern, line):
            return f'{path}:{number}'
    return None


def anchor(ref):
    path, _, symbol = ref.partition('#')
    if not (ROOT / path).is_file():
        return ref + ' [missing file]'
    if not symbol:
        return path
    location = locate(path, rf'\b(?:function|def|class|const)\s+{re.escape(symbol)}\b')
    return f'{location} {symbol}' if location else ref + ' [symbol moved]'


def topics():
    for row in lines('docs/agent-map.md'):
        if row.startswith('| ') and not row.startswith(('| Topic ', '| ---')):
            title, refs, check = (field.strip() for field in row.strip('|').split('|'))
            yield title, refs.split(), check


def terms(text):
    words = re.findall('[a-z0-9]+', text.lower())
    return {w[:-1] if len(w)>3 and w.endswith('s') and not w.endswith('ss') else w
            for w in words}


def focus(query):
    rows = list(topics())
    counts = Counter(word for title, _, _ in rows for word in terms(title))
    query_words = terms(query)
    def score(row):
        # Prefer a task matching several terms, downweighting repeated names.
        return sum(1 + log(len(rows) / counts[w]) for w in sorted(terms(row[0]) & query_words))
    ranked = sorted(rows, key=score, reverse=True)
    if not score(ranked[0]):
        raise SystemExit('No topic matched. Try hero NAME, find SYMBOL or docs/agent-map.md.')
    for row in ranked[:2]:
        if score(row) < .65 * score(ranked[0]):
            break
        title, refs, check = row
        yield title
        yield from map(anchor, refs)
        yield 'Check  ' + check


def hero(query, detail=None):
    # BOOK is exported JSON. Never evaluate JavaScript or print an entire data line.
    source = (ROOT / 'dist/js/codex.js').read_text(encoding='utf-8')
    book = json.loads(source.partition('=')[2].strip().rstrip(';'))
    name = next((n for n in book if n.casefold() == query.casefold()), None)
    if not name:
        raise SystemExit('Unknown hero. Choose from ' + ', '.join(book))
    entry = book[name]
    abilities = [entry['att'][0], entry['attack'], *entry['att'][1:]]
    yield f"{name} · {entry['role']} · dist/js/codex.js BOOK[{name!r}]"
    yield ' | '.join(f'{key} {skill[0]}' for key, skill in zip('PAQER', abilities))
    if detail:
        skill = abilities['PAQER'.index(detail)]
        yield f'{skill[0]}  {skill[1]}'
    quoted = rf"""['"]?{re.escape(name)}['"]?"""
    for label, path, pattern in [
        ('Stats', 'dist/js/game-data.js', rf'^\s*{quoted}\s*:'),
        ('Skills', 'dist/js/game-skills.js', rf'\bcase\s+{quoted}\s*:'),
        ('Skills', 'dist/js/game-ensemble.js', rf'\bcase\s+{quoted}\s*:'),
        ('Lab', 'dist/vfx-lab/direction.js', rf'^\s*{quoted}\s*:'),
        ('Design', 'docs/vfx/Roster.md', rf'^##\s+{re.escape(name)}\s*$'),
    ]:
        hits = [str(i) for i, line in enumerate(lines(path), 1) if re.search(pattern, line)]
        if hits:
            yield f'{label}  {path}:' + ','.join(hits)
    if name == 'Smudge':
        yield 'Rig  dist/js/smudge.js   Ink  dist/js/pigment.js   Blender  models/Smudge/v11/'
    yield 'Check  node test/controls.mjs'


def fingerprint(scope):
    """Include working tree edits and deletions, even between commits."""
    base = ROOT / SCOPES[scope]
    digest = sha256(PACKAGE.encode())
    digest.update(Path(__file__).read_bytes())
    files = [ROOT / '.graphifyignore', ROOT / '.gitignore']
    for directory, dirs, names in os.walk(base):
        dirs[:] = sorted(d for d in dirs if not d.startswith('.') and d not in
                         {'node_modules', 'archive', 'dist', 'build', 'graphify-out', '__pycache__'})
        for name in sorted(names):
            path = Path(directory) / name
            if name != 'maquettes.js' and (name == 'package.json' or path.suffix in
                    {'.js', '.ts', '.cjs', '.mjs', '.py', '.sh', '.css', '.jsx', '.tsx'}):
                files.append(path)
    for path in files:
        digest.update(path.relative_to(ROOT).as_posix().encode() + b'\0')
        digest.update(sha256(path.read_bytes()).digest())
    return digest.hexdigest()


def graphify(*args, directory=OUT):
    uv = shutil.which('uv')
    if not uv:
        raise SystemExit('Graphify needs uv. For offline help run focus TOPIC or hero NAME.')
    run = subprocess.run([uv, 'tool', 'run', '--from', PACKAGE, 'graphify', *args],
                         env=dict(os.environ, GRAPHIFY_OUT=str(directory)), cwd=ROOT,
                         stdout=subprocess.PIPE, stderr=subprocess.STDOUT, encoding='utf-8',
                         errors='replace')
    if run.returncode:
        raise SystemExit(run.stdout.strip()[-1000:] or 'Graphify failed.')
    return run.stdout.strip()


def current(scope, signature):
    folder = OUT / scope
    stamp = folder / 'source.sha256'
    return ((folder / 'graph.json').is_file() and stamp.is_file()
            and stamp.read_text().strip() == signature)


def graph(scope, force=False):
    signature = fingerprint(scope)
    folder = OUT / scope
    path = folder / 'graph.json'
    if not force and current(scope, signature):
        try:
            data = json.loads(path.read_text(encoding='utf-8'))
            if isinstance(data, dict) and data.get('nodes') and 'links' in data:
                return data, 'cached'
        except (json.JSONDecodeError, UnicodeError):
            pass
    # Extract into a fresh directory to remove deleted symbols and avoid
    # mixing scopes. A failed extraction leaves the previous map intact.
    folder.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=folder) as temp:
        # A subdirectory scan does not inherit the root .graphifyignore.
        graphify('extract', SCOPES[scope], '--code-only', '--exclude', 'maquettes.js',
                 directory=temp)
        result = Path(temp) / 'graph.json'
        data = json.loads(result.read_text(encoding='utf-8'))
        if not data.get('nodes') or 'links' not in data:
            raise SystemExit(f'{scope} has no usable graph.')
        if fingerprint(scope) != signature:
            raise SystemExit(f'{scope} changed during indexing. Run again.')
        result.replace(path)
        (folder / 'source.sha256').write_text(signature + '\n')
    return data, 'built'


def reference(scope, node):
    file = node.get('source_file')
    if not file:
        return node['label']
    path = (Path(SCOPES[scope]) / file).as_posix()
    line = node.get('source_location', '').lstrip('L')
    return path + (':' + line if line else '') + ' ' + node['label']


def name_of(node):
    # Graphify prefixes class methods with a dot and suffixes callables with ().
    return node['label'].casefold().lstrip('.').removesuffix('()')


def matches(data, query):
    key = query.casefold().removesuffix('()')
    def score(node):
        label = name_of(node)
        if key == node['id'].casefold() or key == label:
            return 0
        if label.startswith(key):
            return 1
        if key in label or key in node['id'].casefold():
            return 2
        return 3
    return sorted((n for n in data['nodes'] if n.get('source_file') and score(n)<3),
                  key=lambda n: (score(n), n['id']))


def find(query, scopes):
    groups = []
    for scope in scopes:
        data, _ = graph(scope)
        for n in matches(data, query):
            exact = query.casefold().removesuffix('()') in (name_of(n), n['id'].casefold())
            groups.append((not exact, f"{scope} {n['id']}  {reference(scope, n)}"))
    if not groups:
        raise SystemExit('No matching symbol. Try focus TOPIC or hero NAME.')
    for _, row in sorted(groups, key=lambda pair: pair[0]):
        yield row


def explain(scope, data, query):
    nodes = {n['id']: n for n in data['nodes']}
    hits = matches(data, query)
    if query in nodes:
        hits = [nodes[query]]
    else:
        exact = [n for n in hits if name_of(n) == query.casefold().removesuffix('()')]
        hits = exact or hits
    if len(hits) != 1:
        if not hits:
            raise SystemExit('No matching symbol. Try find SYMBOL.')
        yield 'Choose a Graphify ID'
        for n in hits:
            yield f"{n['id']}  {reference(scope, n)}"
        return
    node = hits[0]
    yield f"{reference(scope, node)}  [{node['id']}]"
    # Keep the edge direction. Show callers first, then cross-file edges.
    rows = []
    for edge in data['links']:
        if node['id'] not in (edge['source'], edge['target']):
            continue
        incoming = edge['target'] == node['id']
        peer = nodes.get(edge['source'] if incoming else edge['target'])
        if not peer:
            continue
        relation = edge['relation']
        priority = (relation == 'contains', not incoming,
                    peer.get('source_file') == node.get('source_file'), relation)
        arrow = '<-' if incoming else '->'
        rows.append((priority, f"{arrow} {relation}  {reference(scope, peer)}"))
    for _, row in sorted(rows):
        yield row


def dispatch(args):
    action, rest = args.action, args.words
    scope = args.scope
    if action in SCOPES:
        scope = action
        if not rest or rest[0] not in ('find', 'path', 'explain'):
            raise SystemExit('Use explain SYMBOL, path FROM TO or find NAME.')
        action, *rest = rest
    scopes = [scope] if scope else list(SCOPES)
    if action in ('build', 'status'):
        if rest:
            raise SystemExit('Select one map with --scope game, lab or art.')
        for key in scopes:
            if action == 'status':
                state = 'current' if current(key, fingerprint(key)) else 'missing or stale'
                yield f'{key}  {state}'
            else:
                data, state = graph(key, args.force)
                yield f"{key}  {state}  {len(data['nodes'])} nodes, {len(data['links'])} edges"
        return
    query = ' '.join(rest).strip()
    if not query:
        raise SystemExit('Supply a search term or symbol.')
    if action == 'focus':
        yield from focus(query)
    elif action == 'hero':
        yield from hero(query, args.ability)
    elif action == 'find':
        yield from find(query, scopes)
    elif scope and ((action == 'explain' and len(rest)==1) or (action == 'path' and len(rest)==2)):
        data, _ = graph(scope)
        if action == 'explain' and not args.full and '::' not in query:
            yield from explain(scope, data, query)
        else:
            yield from graphify(action, *rest, '--graph', str(OUT / scope / 'graph.json')).splitlines()
    else:
        raise SystemExit('Use SCOPE explain SYMBOL or SCOPE path FROM TO.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', nargs='?', default='build',
                        choices=['focus', 'hero', 'find', 'build', 'status', *SCOPES])
    parser.add_argument('words', nargs='*')
    parser.add_argument('--ability', type=str.upper, choices=list('PAQER'),
                        help='show the selected hero’s passive, basic attack, Q, E or R description')
    parser.add_argument('--scope', choices=SCOPES, help='restrict build, status or find')
    parser.add_argument('--force', action='store_true', help='rebuild even if current')
    size = parser.add_mutually_exclusive_group()
    size.add_argument('--chars', type=int, default=1100, help='output character cap (minimum 120)')
    size.add_argument('--full', action='store_true', help='uncapped output and native Graphify explain')
    args = parser.parse_intermixed_args()
    if args.scope and args.action not in ('build', 'status', 'find'):
        parser.error('--scope applies to build, status or find')
    if args.ability and args.action != 'hero':
        parser.error('--ability applies to hero')
    if args.force and args.action != 'build':
        parser.error('--force applies to build')
    if args.chars < 120:
        parser.error('--chars must be at least 120')
    result = '\n'.join(dispatch(args))
    if not args.full and len(result) + 1 > args.chars:
        hint = '\n... use --full for more'
        result = result[:args.chars - len(hint) - 1].rsplit('\n', 1)[0] + hint
    print(result)


if __name__ == '__main__':
    main()
