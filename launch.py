import json
import shutil
import socket
import subprocess
import sys
import time
import webbrowser
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
FRONT = ROOT / "frontend"
env_python = ROOT / ".venv" / ("Scripts/python.exe" if sys.platform == "win32" else "bin/python")
python = str(env_python) if env_python.exists() else sys.executable


def check_setup():
    if subprocess.call([python, "-c", "import fastapi, uvicorn, pydantic; assert pydantic.VERSION.startswith('2.')"]):
        sys.exit(f'Install Python packages with "{python}" -m pip install -r requirements.txt')
    if not shutil.which("node"):
        sys.exit("Install Node.js 22 or newer and restart your terminal.")
    dependencies = json.loads((FRONT / "package.json").read_text())["dependencies"]
    if any(not (FRONT / "node_modules" / name / "package.json").exists() for name in dependencies):
        sys.exit("Install frontend packages with npm install --prefix frontend")
    for port in (8000, 5173):
        with socket.socket() as sock:
            try:
                sock.bind(("127.0.0.1", port))
            except OSError:
                sys.exit(f"Port {port} unavailable. Close the other server and try again.")


def main():
    check_setup()
    processes = []
    try:
        print("Starting FastAPI on 8000 and Vite on 5173...", flush=True)
        processes.append(subprocess.Popen([python, "-m", "uvicorn", "backend.main:app",
                                           "--port", "8000"], cwd=ROOT))
        processes.append(subprocess.Popen(["node", "node_modules/vite/bin/vite.js",
                                           "--host", "127.0.0.1", "--port", "5173",
                                           "--strictPort"], cwd=FRONT))
        site = "http://127.0.0.1:5173"
        deadline = time.monotonic() + 40
        for url in ("http://127.0.0.1:8000/rooms", site):
            while time.monotonic() < deadline:
                if any(p.poll() is not None for p in processes):
                    sys.exit("Startup failed. Check the errors above.")
                try:
                    with urlopen(url, timeout=1):
                        break
                except OSError:
                    time.sleep(0.3)
            else:
                sys.exit(f"Timed out waiting for {url}")
        print(f"HoneyNest ready at {site} — press Ctrl+C to stop.", flush=True)
        webbrowser.open(site)
        while all(p.poll() is None for p in processes):
            time.sleep(0.5)
    except KeyboardInterrupt:
        print("Stopping HoneyNest...")
    finally:
        for process in processes:
            if process.poll() is None:
                process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()


if __name__ == "__main__":
    main()
