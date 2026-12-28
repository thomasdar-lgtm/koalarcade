"""Imite la base Firebase (GET, PUT, DELETE, ETag, if-match) pour l'essai sur téléphone virtuel."""
import json, sys, hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
N = {}
def etag(p): return hashlib.md5(N[p].encode()).hexdigest() if p in N else 'null_etag'
class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.0' # ferme chaque connexion : couper le réseau coupe vraiment
    def log_message(self, *a): pass
    def rep(self, code, t, p):
        t = t.encode(); self.send_response(code); self.send_header('ETag', etag(p)); self.send_header('Content-Length', str(len(t))); self.end_headers(); self.wfile.write(t)
    def p(self): return self.path.split('.json')[0].strip('/')
    def do_GET(self):
        p = self.p()
        if p == 'journal': return self.rep(200, json.dumps({k: len(v) for k, v in N.items()}), p)
        if p in N: return self.rep(200, N[p], p)
        f = {k.rsplit('/', 1)[1]: json.loads(v) for k, v in N.items() if k.rsplit('/', 1)[0] == p}
        self.rep(200, json.dumps(f) if f else 'null', p)
    def do_PUT(self):
        p = self.p(); c = self.rfile.read(int(self.headers['Content-Length'])).decode(); m = self.headers.get('if-match')
        if m and 'print=silent' in self.path: return self.rep(400, '{}', p)
        if m and m != etag(p): return self.rep(412, '{}', p)
        N[p] = c; self.send_response(204); self.send_header('ETag', etag(p)); self.end_headers()
    def do_DELETE(self): N.pop(self.p(), None); self.rep(200, 'null', self.p())
ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), H).serve_forever()
