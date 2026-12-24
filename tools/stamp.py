"""Đóng dấu phiên bản: python tools/stamp.py
Gắn ?v=<mã nội dung> vào mọi js/css trong index.html để trình duyệt không trộn file cũ với file mới.
Chạy trước mỗi lần commit có sửa js hoặc css (tools/test_server.py sẽ báo nếu quên)."""
import hashlib, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, "index.html")

def stamped(html):
    def one(m):
        data = open(os.path.join(ROOT, m[2]), "rb").read().replace(b"\r\n", b"\n")
        return f'{m[1]}="{m[2]}?v={hashlib.sha1(data).hexdigest()[:8]}"'
    return re.sub(r'(src|href)="((?:js|css)/[\w./-]+?\.(?:js|css))(?:\?v=\w*)?"', one, html)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    old = open(PAGE, encoding="utf-8").read()
    new = stamped(old)
    if new != old:
        open(PAGE, "w", encoding="utf-8", newline="\n").write(new)
    print("index.html:", "đã đóng dấu lại" if new != old else "đã đúng sẵn")
