import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from utils.result import ok, fail

try:
    import pyautogui
    pyautogui.FAILSAFE = False
    pyautogui.PAUSE = 0
except ImportError:
    pyautogui = None


def keyboard_press(config: dict) -> None:
    key = str(config.get("key", "")).strip().lower()
    if not key:
        fail("'key' é obrigatório.")
        return

    if pyautogui is None:
        fail("pyautogui não está instalado. Execute: pip install pyautogui")
        return

    try:
        pyautogui.press(key)
        ok({"key": key})
    except Exception as e:
        fail(f"Erro ao pressionar tecla '{key}': {e}")


def keyboard_shortcut(config: dict) -> None:
    keys = config.get("keys", [])
    mode = str(config.get("mode", "combination"))
    interval_ms = float(config.get("intervalMs", 100)) / 1000

    if not keys:
        fail("'keys' é obrigatório e não pode estar vazio.")
        return

    if pyautogui is None:
        fail("pyautogui não está instalado.")
        return

    try:
        normalized = [str(k).lower() for k in keys]
        if mode == "combination":
            pyautogui.hotkey(*normalized)
        else:
            from time import sleep
            for k in normalized:
                pyautogui.press(k)
                if interval_ms > 0:
                    sleep(interval_ms)
        ok({"keys": keys, "mode": mode})
    except Exception as e:
        fail(f"Erro ao executar atalho {keys}: {e}")


def keyboard_type(config: dict) -> None:
    text = str(config.get("text", ""))
    interval_ms = float(config.get("intervalMs", 20)) / 1000

    if not text:
        fail("'text' é obrigatório.")
        return

    if pyautogui is None:
        fail("pyautogui não está instalado.")
        return

    try:
        pyautogui.write(text, interval=max(interval_ms, 0))
        ok({"text_length": len(text)})
    except Exception as e:
        fail(f"Erro ao digitar texto: {e}")
