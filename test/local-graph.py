"""Offline checks for NOMEN's agent entry points. No uv or network required."""
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
CLI = ROOT / 'tools/local-graph.py'
spec = importlib.util.spec_from_file_location('local_graph', CLI)
graph = importlib.util.module_from_spec(spec)
sys.dont_write_bytecode = True
spec.loader.exec_module(graph)


class LookupTests(unittest.TestCase):
    def test_topics_resolve(self):
        for title, refs, check in graph.topics():
            with self.subTest(topic=title):
                for ref in refs:
                    self.assertNotIn('[', graph.anchor(ref))
                if check.startswith('node '):
                    self.assertTrue((ROOT / check.split()[1]).is_file())
        for query, expected in [('sleeve clipping', 'surfaces.py'),
                                ('Smudge skill VFX', 'pigment.js:'),
                                ('VFX lab', 'dist/vfx-lab/forms.js:'),
                                ('hero balance', 'game-data.js'),
                                ('canon', 'Consultation_IV')]:
            self.assertIn(expected, '\n'.join(graph.focus(query)))

    def test_whole_roster(self):
        book = json.loads((ROOT / 'dist/js/codex.js').read_text(encoding='utf-8').split('=', 1)[1])
        self.assertGreaterEqual(len(book), 31)
        for name, entry in book.items():
            with self.subTest(hero=name):
                result = '\n'.join(graph.hero(name.lower(), 'R'))
                for field in ('Stats  ', 'Skills  ', 'Lab  ', 'Design  ', entry['att'][3][1]):
                    self.assertIn(field, result)
                self.assertLess(len(result), 1100)
        with self.assertRaises(SystemExit):
            list(graph.hero('missing hero'))

    def test_cli_budget_and_other_working_directory(self):
        result = subprocess.check_output(
            [sys.executable, CLI, 'hero', 'Pip & Gulp', '--chars', '180'],
            cwd=ROOT / 'test', encoding='utf-8')
        self.assertIn('Pip & Gulp', result)
        self.assertIn('--full', result)
        self.assertLessEqual(len(result), 180)

    def test_cache_scopes_and_deletions(self):
        def extract(*args, directory):
            (Path(directory) / 'graph.json').write_text('{"nodes":[{"id":"demo"}],"links":[]}')
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for scope in graph.SCOPES.values():
                (root / scope).mkdir(parents=True, exist_ok=True)
            for file in ('.gitignore', '.graphifyignore'):
                (root / file).touch()
            with patch.object(graph, 'ROOT', root), patch.object(graph, 'OUT', root/'graphify-out'), \
                 patch.object(graph, 'graphify', side_effect=extract) as run:
                graph.graph('game')
                self.assertEqual(graph.graph('game')[1], 'cached')
                (root / 'dist/vfx-lab/test.js').touch()
                (root / 'dist/js/maquettes.js').touch()
                self.assertEqual(graph.graph('game')[1], 'cached')
                sample = root / 'dist/js/example.js'
                sample.write_text('one')
                graph.graph('game')
                sample.write_text('two')
                graph.graph('game')
                sample.unlink()
                graph.graph('game')
                self.assertEqual(run.call_count, 4)

    def test_duplicate_names_and_edges(self):
        data = {'nodes': [
            {'id': 'a_x', 'label': 'x()', 'source_file': 'a.js', 'source_location': 'L12'},
            {'id': 'b_x', 'label': 'x()', 'source_file': 'b.js', 'source_location': 'L4'}],
            'links': [{'source': 'a_x', 'target': 'b_x', 'relation': 'calls'}]}
        self.assertIn('Choose', next(graph.explain('game', data, 'x')))
        self.assertIn('<- calls  dist/js/a.js:12 x()', list(graph.explain('game', data, 'b_x')))


if __name__ == '__main__':
    unittest.main()
