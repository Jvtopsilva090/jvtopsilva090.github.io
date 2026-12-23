"""Report suspected credentials by location only. Never print matched values."""
import re
import subprocess
from pathlib import Path

PATTERNS = {
    "google_api_key": re.compile(rb"AIza[0-9A-Za-z_-]{35}"),
    "google_client_secret": re.compile(rb"GOCSPX-[0-9A-Za-z_-]{20,}"),
    "github_token": re.compile(rb"(?:gh[pousr]_|github_pat_)[A-Za-z0-9_]{20,}"),
    "supabase_secret": re.compile(rb"sb_secret_[A-Za-z0-9_-]{16,}"),
    "private_key": re.compile(rb"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
    "jwt": re.compile(rb"eyJ[A-Za-z0-9_-]{12,}\.eyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{16,}"),
}

def git(*args):
    return subprocess.check_output(["git", *args])

def kinds(line):
    return [name for name, pattern in PATTERNS.items() if pattern.search(line)]

current = []
for name in git("ls-files", "-z").split(b"\0"):
    if not name:
        continue
    path = Path(name.decode("utf-8", errors="replace"))
    if not path.is_file():
        continue
    for number, line in enumerate(path.read_bytes().splitlines(), 1):
        for kind in kinds(line):
            current.append((str(path), number, kind))
print("Suspeitas no código rastreado atual:", len(current))
for item in current:
    print(*item)

history = set()
commit = path = ""
for line in git("log", "--all", "--no-renames", "--format=COMMIT:%H", "-p", "--no-ext-diff").splitlines():
    if line.startswith(b"COMMIT:"):
        commit = line[7:].decode()
    elif line.startswith(b"+++ b/"):
        path = line[6:].decode("utf-8", errors="replace")
    elif line[:1] in (b"+", b"-") and not line.startswith((b"+++", b"---")):
        for kind in kinds(line):
            history.add((commit, path, kind))
print("Ocorrências históricas por commit/arquivo:", len(history))
for item in sorted(history):
    print(*item)
raise SystemExit(1 if current else 0)
