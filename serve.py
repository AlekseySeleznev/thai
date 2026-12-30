"""Opens the Thai app on this Mac:           python3 serve.py
Only writes the lists, before an upload:  python3 serve.py --list

record.html saves the voices of your colleagues through this server.
Only this Mac may save."""
import hashlib, json, re, sys, webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
PORT = next((int(a) for a in sys.argv[1:] if a.isdigit()), 8123)


def code(f):
    """A short code of the content: it changes only when the file changes."""
    return hashlib.sha1(f.read_bytes()).hexdigest()[:8]


def write_list(public=False):
    """recordings.js tells the app which sound files exist, files.js what to keep for offline use.
    public = without the voices recorded here (audio/a, audio/b): they stay on this Mac."""
    found = {}
    for folder in sorted((HERE / 'audio').iterdir()):
        ours = public and folder.name in ('a', 'b')
        files = sorted(folder.glob('*.wav')) if folder.is_dir() and not ours else []
        if files:
            found[folder.name] = {f.stem: f'audio/{folder.name}/{f.name}?{code(f)}' for f in files}
    (HERE / 'recordings.js').write_text(
        '/* Made by serve.py from the folder audio/. Do not edit. */\n'
        f'window.RECORDINGS = {json.dumps(found, indent=1)};\n', encoding='utf-8')
    names = ['index.html', 'credits.html', 'manifest.webmanifest', 'recordings.js']
    names += [src.split('?')[0] for files in found.values() for src in files.values()]
    for pattern in ('css/*.css', 'js/*.js', 'img/*.jpg', 'img/*.png'):
        names += [f.relative_to(HERE).as_posix() for f in sorted(HERE.glob(pattern))]
    files = {n: code(HERE / n) for n in names if (HERE / n).exists()}
    version = hashlib.sha1(json.dumps(files).encode()).hexdigest()[:8]
    (HERE / 'files.js').write_text(
        '/* Made by serve.py --list. Do not edit. */\n'
        f'self.VERSION = "{version}";\nself.FILES = {json.dumps(files, indent=1)};\n', encoding='utf-8')


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):
        pass

    def do_POST(self):
        m = re.fullmatch(r'/save/([ab])/([A-Za-z0-9-]{1,40})', self.path)
        size = int(self.headers.get('Content-Length') or 0)
        local = self.client_address[0] in ('127.0.0.1', '::1')
        same = (self.headers.get('Origin') or '').split('//')[-1] == self.headers.get('Host')
        if not (m and local and same and 44 < size < 3_000_000):
            return self.send_error(400)
        data = self.rfile.read(size)
        if data[:4] != b'RIFF':
            return self.send_error(400)
        folder = HERE / 'audio' / m[1]
        folder.mkdir(parents=True, exist_ok=True)
        (folder / f'{m[2]}.wav').write_bytes(data)
        write_list()
        self.send_response(204)
        self.end_headers()


if __name__ == '__main__':
    write_list(public='--list' in sys.argv)
    if '--list' in sys.argv:
        sys.exit()
    server = ThreadingHTTPServer(('127.0.0.1', PORT), partial(Handler, directory=str(HERE)))
    print(f'On this Mac:   http://localhost:{PORT}')
    print('Close this window to stop.')
    if '--quiet' not in sys.argv:
        webbrowser.open(f'http://localhost:{PORT}')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
