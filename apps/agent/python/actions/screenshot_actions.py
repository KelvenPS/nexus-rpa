import sys
import os
import datetime
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from utils.result import ok, fail

try:
    import pyautogui
    pyautogui.FAILSAFE = False
except ImportError:
    pyautogui = None


def screenshot_capture(config: dict) -> None:
    mode = str(config.get("mode", "screen"))
    filename = str(config.get("filename", "")).strip()

    if not filename:
        ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"screenshot_{ts}.png"

    if not filename.endswith(".png"):
        filename += ".png"

    # Ensure screenshots directory exists
    screenshots_dir = os.path.join(os.getcwd(), "screenshots")
    os.makedirs(screenshots_dir, exist_ok=True)
    full_path = os.path.join(screenshots_dir, filename)

    if pyautogui is None:
        fail("pyautogui não está instalado.")
        return

    try:
        if mode == "screen":
            img = pyautogui.screenshot()
            img.save(full_path)
            ok({"path": full_path, "filename": filename, "mode": "screen"})

        elif mode == "window":
            # Capture foreground window region
            try:
                import win32gui
                hwnd = win32gui.GetForegroundWindow()
                rect = win32gui.GetWindowRect(hwnd)
                region = (rect[0], rect[1], rect[2] - rect[0], rect[3] - rect[1])
                img = pyautogui.screenshot(region=region)
                img.save(full_path)
                ok({"path": full_path, "filename": filename, "mode": "window"})
            except ImportError:
                # Fallback to full screen
                img = pyautogui.screenshot()
                img.save(full_path)
                ok({"path": full_path, "filename": filename, "mode": "screen-fallback"})

        else:
            # mode == "browser" or unknown: full screen
            img = pyautogui.screenshot()
            img.save(full_path)
            ok({"path": full_path, "filename": filename, "mode": mode})

    except Exception as e:
        fail(f"Erro ao capturar screenshot: {e}")
