from pathlib import Path
src = Path('reference/max_shankha.ts').read_text(encoding='utf-8')
start = src.index('const TEST_PHOTO')
end = src.index('const browser = await chromium.launch();')
body = src[start:end]
out = "import type { DocLocale } from '../src/lib/biodata.ts';\n\n" + body.replace('function maxData', 'export function maxData')
Path('reference/max-data.ts').write_text(out, encoding='utf-8')
print(out[:200])
print('...')
print(out[-200:])
