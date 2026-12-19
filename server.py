import json
import os
import posixpath
import socket
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote

PORT = 8000
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

AUDIO_EXTS = {'.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', '.mp4', '.m4v', '.webm'}
VIDEO_EXTS = {'.mp4', '.webm', '.ogg', '.mov', '.m4v'}
CONTENT_EXTS = {'.txt', '.md'}

def read_text_file(path):
    try:
        with open(path, 'r', encoding='utf-8', errors='replace') as f:
            return f.read().strip()
    except Exception:
        return ''

def list_media():
    def scan(folder, allowed_exts):
        folder_path = os.path.join(BASE_DIR, folder)
        items = []
        if not os.path.isdir(folder_path):
            return items
        for name in sorted(os.listdir(folder_path), key=lambda s: s.lower()):
            full = os.path.join(folder_path, name)
            if not os.path.isfile(full):
                continue
            ext = os.path.splitext(name)[1].lower()
            if ext not in allowed_exts:
                continue
            title = os.path.splitext(name)[0]
            # Clean up common separators for display
            display_title = title.replace('_', ' ').replace('-', ' ').strip()
            display_title = ' '.join(display_title.split())
            # URL-encode filename for safe browser/src use
            from urllib.parse import quote
            safe_name = quote(name)
            items.append({
                'title': display_title,
                'artist': 'Local audio file' if folder == 'audio' else '',
                'description': 'Local video file from the videos folder.' if folder == 'videos' else '',
                'src': folder + '/' + safe_name,
                'filename': name,
                'size': os.path.getsize(full)
            })
        return items
    def scan_content():
        folder = 'content'
        folder_path = os.path.join(BASE_DIR, folder)
        items = []
        if not os.path.isdir(folder_path):
            return items
        for name in sorted(os.listdir(folder_path), key=lambda s: s.lower()):
            full = os.path.join(folder_path, name)
            if not os.path.isfile(full):
                continue
            ext = os.path.splitext(name)[1].lower()
            if ext not in CONTENT_EXTS:
                continue
            if name.lower() == 'readme.md':
                continue
            raw = read_text_file(full)
            if not raw:
                continue
            lines = [line.strip() for line in raw.splitlines()]
            # Title: first markdown heading or filename
            title = os.path.splitext(name)[0].replace('_', ' ').replace('-', ' ').strip()
            body_lines = []
            for line in raw.splitlines():
                if line.startswith('# '):
                    title = line[2:].strip()
                else:
                    body_lines.append(line.rstrip())
            # Split into paragraphs by blank lines
            paragraphs = []
            chunk = []
            for line in body_lines:
                if line.strip() == '':
                    if chunk:
                        paragraphs.append(' '.join(chunk).strip())
                        chunk = []
                else:
                    chunk.append(line.strip())
            if chunk:
                paragraphs.append(' '.join(chunk).strip())
            if not paragraphs:
                paragraphs = [raw]
            summary = paragraphs[0][:160] + ('...' if len(paragraphs[0]) > 160 else '')
            items.append({
                'id': os.path.splitext(name)[0].lower().replace(' ', '-'),
                'tag': 'Local Info',
                'title': title,
                'date': 'Local content file',
                'summary': summary,
                'body': paragraphs,
                'filename': name
            })
        return items

    return {
        'audio': scan('audio', AUDIO_EXTS),
        'videos': scan('videos', VIDEO_EXTS),
        'news': scan_content()
    }

class PortalHandler(SimpleHTTPRequestHandler):
    # Use HTTP/1.0 behavior (connection closes per request) for reliability with threaded server.

    def end_headers(self):
        # Helps avoid stale media lists and makes connections close cleanly.
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Connection', 'close')
        super().end_headers()

    def do_GET(self):
        path = unquote(self.path.split('?', 1)[0])
        if path == '/api/media':
            payload = json.dumps(list_media()).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        if path == '/api/info':
            info = {
                'port': PORT,
                'ips': get_local_ips(),
                'urls': [f'http://{ip}:{PORT}' for ip in get_local_ips()]
            }
            payload = json.dumps(info).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        if path == '/health':
            payload = b'{"status":"ok"}'
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        return super().do_GET()

    def log_message(self, format, *args):
        # Keep default logging
        super().log_message(format, *args)

def get_local_ips():
    ips = []
    # Method 1: UDP socket trick (no actual network traffic)
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.connect(('8.8.8.8', 80))
        ip = sock.getsockname()[0]
        sock.close()
        if ip and not ip.startswith('127.'):
            ips.append(ip)
    except Exception:
        pass
    # Method 2: hostname resolution
    try:
        host = socket.gethostname()
        for info in socket.getaddrinfo(host, None, socket.AF_INET):
            ip = info[4][0]
            if ip and not ip.startswith('127.') and ip not in ips:
                ips.append(ip)
    except Exception:
        pass
    return ips

if __name__ == '__main__':
    os.chdir(BASE_DIR)
    ThreadingHTTPServer.allow_reuse_address = True
    ThreadingHTTPServer.daemon_threads = True
    server = ThreadingHTTPServer(('0.0.0.0', PORT), PortalHandler)
    server.request_queue_size = 20
    ips = get_local_ips()
    print('=====================================================')
    print('  TEN RUPEES A RIDE - Offline Portal Server')
    print('=====================================================')
    print(f'Serving folder : {BASE_DIR}')
    print(f'Local URL      : http://localhost:{PORT}')
    if ips:
        print('Phone/other device URL(s) (same Wi-Fi):')
        for ip in ips:
            print(f'  -> http://{ip}:{PORT}')
    else:
        print(f'Network URL    : http://YOUR-LAPTOP-IP:{PORT}')
        print('  (Could not auto-detect IP. Run: ipconfig)')
    print('')
    print('Media auto-scan is ON.')
    print('Add files to /audio or /videos and refresh the browser.')
    print('Press Ctrl+C to stop the server.')
    print('')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nServer stopped.')
    finally:
        server.server_close()
