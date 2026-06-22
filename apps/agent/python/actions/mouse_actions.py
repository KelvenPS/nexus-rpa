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


def mouse_click(config: dict) -> None:
    x = config.get("x")
    y = config.get("y")
    button = str(config.get("button", "left"))
    clicks = int(config.get("clicks", 1))

    if x is None or y is None:
        fail("'x' e 'y' são obrigatórios.")
        return

    if button not in ("left", "right", "middle"):
        fail(f"Botão inválido: '{button}'. Use left, right ou middle.")
        return

    if pyautogui is None:
        fail("pyautogui não está instalado.")
        return

    try:
        pyautogui.click(x=int(x), y=int(y), clicks=clicks, button=button)
        ok({"x": x, "y": y, "button": button, "clicks": clicks})
    except Exception as e:
        fail(f"Erro ao clicar em ({x}, {y}): {e}")
