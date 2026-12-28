"""Build NOMEN code maps locally. Requires Python 3 and uv."""
import os
from pathlib import Path
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
uv = shutil.which("uv")
if not uv:
    sys.exit("Install uv from https://docs.astral.sh/uv/ and run again.")
command = [uv, "tool", "run", "--from", "graphifyy==0.9.137", "graphify"]
output = root / "graphify-out"
# Graphify normally skips dist. NOMEN keeps hand-written game code there.
sources = {"game": "dist/js", "art": "."}
args = sys.argv[1:]
if not args:
    for key, directory in sources.items():
        env = dict(os.environ, GRAPHIFY_OUT=str(output / key))
        subprocess.run(command + ["extract", directory, "--code-only"],
                       cwd=root, env=env, check=True)
else:
    if args[0] not in sources or len(args)<3 or args[1] not in ("explain", "path"):
        sys.exit("Use game|art explain NAME or game|art path FROM TO")
    graph = output / args[0] / "graph.json"
    if not graph.is_file():
        sys.exit("Build the maps first with python tools/local-graph.py")
    sys.exit(subprocess.call(command + args[1:] + ["--graph", str(graph)], cwd=root))
