"""
Cong cu 1-cham tu dong cap nhat GAME_ABC len GitHub & GitHub Pages:
1. Tang ma phien ban (version.json) theo thoi gian thuc
2. Tu dong gan ?v=<version> chong cache vao index.html cho toan bo CSS/JS -> nguoi choi tren iPad/iPhone/Android nhan ban moi ngay lap tuc!
3. Tu dong git add -> git commit -> git push origin main -> GitHub Actions tu dong deploy trong ~35 giay!
"""

import datetime
import json
import os
import re
import shutil
import subprocess
import sys

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def find_git() -> str:
    found = shutil.which("git")
    if found:
        return found
    for candidate in (
        os.path.join(os.path.expanduser("~"), "tools", "mingit", "cmd", "git.exe"),
        r"C:\Program Files\Git\cmd\git.exe",
        r"C:\Program Files\Git\bin\git.exe",
        r"C:\Program Files (x86)\Git\cmd\git.exe",
    ):
        if os.path.exists(candidate):
            return candidate
    raise RuntimeError("Khong tim thay Git! Hay cai Git truoc khi chay.")


def bump_version(note: str) -> str:
    ver = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    ver_path = os.path.join(ROOT_DIR, "version.json")
    with open(ver_path, "w", encoding="utf-8") as f:
        json.dump({"version": ver, "note": note}, f, ensure_ascii=False, indent=2)

    # Tu dong gan ?v=<ver> cho css/style.css va toan bo js/*.js trong index.html de chong kẹt cache trinh duyet!
    idx_path = os.path.join(ROOT_DIR, "index.html")
    with open(idx_path, "r", encoding="utf-8") as f:
        html = f.read()

    html = re.sub(r'(href="css/[^"?]+)(\?v=[^"]*)?(")', rf'\1?v={ver}\3', html)
    html = re.sub(r'(src="js/[^"?]+)(\?v=[^"]*)?(")', rf'\1?v={ver}\3', html)

    with open(idx_path, "w", encoding="utf-8") as f:
        f.write(html)

    # Cap nhat CACHE_VERSION trong sw.js de Service Worker tu dong lam moi cache core khi len ban moi
    sw_path = os.path.join(ROOT_DIR, "sw.js")
    if os.path.exists(sw_path):
        with open(sw_path, "r", encoding="utf-8") as f:
            sw_code = f.read()
        sw_code = re.sub(
            r'(const\s+CACHE_VERSION\s*=\s*")[^"]*(")',
            rf'\g<1>{ver}\g<2>',
            sw_code,
            count=1,
        )
        with open(sw_path, "w", encoding="utf-8") as f:
            f.write(sw_code)

    return ver


def run_git(git_exe: str, args: list, check: bool = True):
    env = os.environ.copy()
    gh_bin = os.path.join(os.path.expanduser("~"), "tools", "gh", "bin")
    git_cmd = os.path.dirname(git_exe)
    env["PATH"] = f"{git_cmd};{gh_bin};{env.get('PATH', '')}"
    proc = subprocess.run([git_exe] + args, cwd=ROOT_DIR, env=env, text=True, capture_output=True)
    if proc.stdout.strip():
        print(proc.stdout.strip())
    if proc.stderr.strip():
        print(proc.stderr.strip())
    if check and proc.returncode != 0:
        raise RuntimeError(f"Git lenh loi ({' '.join(args)}): exit {proc.returncode}")
    return proc


def main():
    note = " ".join(sys.argv[1:]).strip() or "Cap nhat tinh nang & noi dung moi cho GAME_ABC"
    git_exe = find_git()

    # Kiem tra xem co thay doi gi khong (hoac ep bump version neu user chu dong chay)
    ver = bump_version(note)
    print(f"=== Dong goi phien ban moi: v{ver} ===")

    run_git(git_exe, ["add", "-A"])
    status = run_git(git_exe, ["status", "--porcelain"], check=False)
    if not status.stdout.strip():
        print("Khong co thay doi moi nao de day len GitHub.")
        return

    run_git(git_exe, ["commit", "-m", f"v{ver}: {note}"])
    print("=== Dang day ban cap nhat len GitHub (origin main) ===")
    run_git(git_exe, ["push", "origin", "main"])
    print("\nTHANH CONG! GitHub Pages se tu dong cap nhat cho moi thiet bi trong ~30-45 giay!")


if __name__ == "__main__":
    main()
