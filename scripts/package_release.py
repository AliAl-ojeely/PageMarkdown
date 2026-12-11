#!/usr/bin/env python3
"""Package the unpacked extension and essential notices; no network or npm needed."""
import argparse
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
EXT = ROOT / 'extension'

def package(output_dir: Path, expected_version: str | None = None) -> Path:
    manifest = json.loads((EXT / 'manifest.json').read_text(encoding='utf-8'))
    version = manifest['version']
    if not re.fullmatch(r'\d+\.\d+\.\d+', version):
        raise ValueError(f'Unexpected version: {version}')
    if expected_version is not None and expected_version != 'v' + version:
        raise ValueError(f'Tag {expected_version} does not match manifest v{version}')
    if set(manifest['permissions']) != {'activeTab', 'scripting', 'storage'} or manifest.get('host_permissions') or manifest.get('optional_host_permissions'):
        raise ValueError('Permission set changed; review the release before packaging.')
    for name in ['popup.html', 'editor.html', 'extract.js', 'popup.js', 'editor.js', 'preview.js', 'i18n.js', 'common.css', 'popup.css', 'editor.css', 'vendor/marked.js', 'vendor/MARKED-LICENSE.md', *manifest['icons'].values()]:
        if not (EXT / name).is_file():
            raise FileNotFoundError(name)
    if f'v{version}</span>' not in (EXT / 'popup.html').read_text(encoding='utf-8'):
        raise ValueError('Popup version does not match manifest.')
    output_dir.mkdir(parents=True, exist_ok=True)
    output = output_dir / f'PageMarkdown-v{version}.zip'
    prefix = f'PageMarkdown-{version}'
    files = sorted([p for p in EXT.rglob('*') if p.is_file()] + [ROOT / n for n in ('LICENSE', 'PRIVACY.md', 'CHANGELOG.md', 'INSTALL_AR.md', 'docs/TEST_REPORT.md')])
    with ZipFile(output, 'w', compression=ZIP_DEFLATED, compresslevel=9) as z:
        for path in files:
            if path.is_symlink():
                raise ValueError(f'Unexpected symlink: {path}')
            info = ZipInfo(f'{prefix}/{path.relative_to(ROOT).as_posix()}', (2026, 1, 1, 0, 0, 0))
            info.compress_type = ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            z.writestr(info, path.read_bytes(), compresslevel=9)
    with ZipFile(output) as z:
        if z.testzip() is not None or f'{prefix}/extension/manifest.json' not in z.namelist():
            raise RuntimeError('ZIP integrity check failed.')
    return output

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output-dir', type=Path, default=ROOT / 'dist')
    parser.add_argument('--expected-tag', default=None)
    args = parser.parse_args()
    print(package(args.output_dir, args.expected_tag))
