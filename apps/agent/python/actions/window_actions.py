import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from utils.result import ok, fail


def _find_window(title: str, match_mode: str):
    """
    Attempts to find and return a window handle using pywinauto or win32gui.
    Returns None if not found.
    """
    # Strategy 1: pywinauto
    try:
        from pywinauto import Desktop
        desktop = Desktop(backend="uia")
        windows = desktop.windows()
        for w in windows:
            wt = ""
            try:
                wt = w.window_text()
            except Exception:
                continue

            if match_mode == "exact" and wt == title:
                return ("pywinauto", w)
            elif match_mode == "startsWith" and wt.startswith(title):
                return ("pywinauto", w)
            elif match_mode == "contains" and title.lower() in wt.lower():
                return ("pywinauto", w)
        return None
    except ImportError:
        pass

    # Strategy 2: win32gui (Windows only)
    try:
        import win32gui
        result = [None]

        def callback(hwnd, extra):
            wt = win32gui.GetWindowText(hwnd)
            if not win32gui.IsWindowVisible(hwnd):
                return
            matched = (
                (match_mode == "exact" and wt == title)
                or (match_mode == "startsWith" and wt.startswith(title))
                or (match_mode == "contains" and title.lower() in wt.lower())
            )
            if matched:
                result[0] = ("win32", hwnd)

        win32gui.EnumWindows(callback, None)
        return result[0]
    except ImportError:
        pass

    return None


def window_focus(config: dict) -> None:
    title = str(config.get("windowTitle", "")).strip()
    match_mode = str(config.get("matchMode", "contains"))

    if not title or len(title) < 2:
        fail("'windowTitle' é obrigatório e deve ter pelo menos 2 caracteres.")
        return

    found = _find_window(title, match_mode)
    if not found:
        fail(f"Janela não encontrada: '{title}' (modo: {match_mode})")
        return

    kind, handle = found
    try:
        if kind == "pywinauto":
            handle.set_focus()
            ok({"windowTitle": title, "via": "pywinauto", "windowFound": True})
        else:
            import win32gui
            import win32con
            win32gui.ShowWindow(handle, win32con.SW_RESTORE)
            win32gui.SetForegroundWindow(handle)
            ok({"windowTitle": title, "via": "win32gui", "windowFound": True})
    except Exception as e:
        fail(f"Erro ao focar janela '{title}': {e}")


def window_maximize(config: dict) -> None:
    title = config.get("windowTitle") or None
    if title:
        title = str(title).strip() or None

    if title:
        found = _find_window(title, "contains")
        if not found:
            fail(f"Janela não encontrada: '{title}'")
            return

        kind, handle = found
        try:
            if kind == "pywinauto":
                handle.maximize()
                ok({"windowTitle": title, "via": "pywinauto"})
            else:
                import win32gui, win32con
                win32gui.ShowWindow(handle, win32con.SW_MAXIMIZE)
                ok({"windowTitle": title, "via": "win32gui"})
            return
        except Exception as e:
            fail(f"Erro ao maximizar janela '{title}': {e}")
            return

    # Maximize foreground window
    try:
        import win32gui, win32con
        hwnd = win32gui.GetForegroundWindow()
        win32gui.ShowWindow(hwnd, win32con.SW_MAXIMIZE)
        ok({"windowTitle": None, "via": "win32gui-foreground"})
        return
    except ImportError:
        pass

    try:
        from pywinauto import Desktop
        desktop = Desktop(backend="uia")
        fg = desktop.from_handle(None)
        fg.maximize()
        ok({"windowTitle": None, "via": "pywinauto"})
    except Exception as e:
        fail(f"Erro ao maximizar janela ativa: {e}")
