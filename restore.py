"""Restore the multipart assets after cloning. Requires only Python 3."""
from pathlib import Path
import hashlib, shutil
root=Path(__file__).resolve().parent
for line in (root/'ORIGINAL_SHA256SUMS').read_text(encoding='utf8').splitlines():
    digest,name=line.split('  ',1)
    dest=root/name
    parts=sorted(dest.parent.glob(dest.name+'.part[0-9][0-9]'))
    if not parts: continue
    if dest.exists():
        if hashlib.sha256(dest.read_bytes()).hexdigest()!=digest:
            raise FileExistsError('Preserving modified file '+str(dest))
        continue
    tmp=dest.with_suffix(dest.suffix+'.assembling')
    with tmp.open('wb') as out:
        for part in parts:
            with part.open('rb') as inp: shutil.copyfileobj(inp,out)
    if hashlib.sha256(tmp.read_bytes()).hexdigest()!=digest:
        tmp.unlink()
        raise ValueError('Missing or damaged parts for '+str(dest))
    tmp.replace(dest)
    print('Restored',dest.relative_to(root))
