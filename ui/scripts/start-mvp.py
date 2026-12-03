"""Run the built webcam MVP and its private local Qwen service on this Mac."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys
import time
from urllib.request import urlopen
import webbrowser

HOST = '127.0.0.1'
WEB_PORT, MODEL_PORT = 5190, 5191
ORIGIN = f'http://{HOST}:{WEB_PORT}'
URL = ORIGIN + '/?coach=local#/session/lat-pulldown'
UI = Path(__file__).resolve().parents[1]
DIST = UI / 'dist'
RUNTIME = UI.parent / '.local-coach'


class SiteHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        if len(args) > 1 and str(args[1]).startswith(('4', '5')):
            super().log_message(fmt, *args)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--no-open', action='store_true', help='Print the URL without opening a browser')
    args = parser.parse_args()
    if not (DIST / 'index.html').is_file() or not (DIST / 'mediapipe/pose_landmarker_full.task').is_file():
        print('缺少构建文件。请先在 ui/ 运行 npm run setup:pose 和 npm run build。', file=sys.stderr)
        return 1
    try:
        server = ThreadingHTTPServer((HOST, WEB_PORT), partial(SiteHandler, directory=str(DIST)))
    except OSError as exc:
        print(f'FitPal 网页未启动（{HOST}:{WEB_PORT}）：{exc}', file=sys.stderr)
        return 1

    qwen = None
    try:
        binary = RUNTIME / 'llama-b12633/llama-server'
        model = RUNTIME / 'qwen-q4_k_m.gguf'
        if binary.is_file() and model.is_file():
            try:
                qwen = subprocess.Popen([
                    str(binary), '-m', str(model), '--alias', 'fitpal-qwen',
                    '--host', HOST, '--port', str(MODEL_PORT), '--ctx-size', '2048',
                    '--parallel', '1', '--cors-origins', ORIGIN, '--no-webui', '--verbosity', '2',
                    '--device', 'none', '-ngl', '0', '--no-kv-offload', '--no-op-offload', '-t', '4',
                ], stdout=subprocess.DEVNULL)
            except OSError as exc:
                print(f'无法启动本地 Qwen：{exc}', file=sys.stderr)
        else:
            print('未找到本地 Qwen。网页仍可用规则反馈；模型安装见 docs/local-coach.md。', flush=True)

        if qwen is not None:
            print('正在加载 FitPal AI 教练…', flush=True)
            deadline = time.monotonic() + 25
            while time.monotonic() < deadline and qwen.poll() is None:
                try:
                    with urlopen(f'http://{HOST}:{MODEL_PORT}/health', timeout=0.4) as response:
                        if response.status == 200:
                            print('本地 Qwen 已就绪。', flush=True)
                            break
                except OSError:
                    pass
                time.sleep(.25)
            else:
                print('暂未确认 Qwen 就绪；网页仍可用，模型不可用时会显示规则提示。', flush=True)
        print(f'FitPal 直播网页 · {URL}\n关闭时在此窗口按 Ctrl+C。', flush=True)
        if not args.no_open:
            if sys.platform == 'darwin' and Path('/Applications/Google Chrome.app').exists():
                subprocess.run(['/usr/bin/open', '-a', 'Google Chrome', URL], check=False)
            else:
                webbrowser.open(URL)
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        if qwen is not None and qwen.poll() is None:
            qwen.terminate()
            try:
                qwen.wait(timeout=5)
            except subprocess.TimeoutExpired:
                qwen.kill()
                qwen.wait()
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
