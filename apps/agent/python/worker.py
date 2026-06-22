#!/usr/bin/env python3
"""
Nexus RPA Python Worker

Receives a JSON payload via command-line argument, dispatches to the correct
action handler, and prints a JSON result to stdout.

Usage:
    python worker.py '{"actionType":"mouse.click","config":{"x":100,"y":200}}'

Output (success):
    {"success": true, "output": {...}}

Output (error):
    {"success": false, "errorMessage": "..."}
"""

import sys
import json
import os

# Add the python directory to path so imports work from any CWD
sys.path.insert(0, os.path.dirname(__file__))

from utils.result import fail


def dispatch(action_type: str, config: dict) -> None:
    if action_type == "keyboard.press":
        from actions.keyboard_actions import keyboard_press
        keyboard_press(config)

    elif action_type == "keyboard.shortcut":
        from actions.keyboard_actions import keyboard_shortcut
        keyboard_shortcut(config)

    elif action_type == "keyboard.type":
        from actions.keyboard_actions import keyboard_type
        keyboard_type(config)

    elif action_type == "mouse.click":
        from actions.mouse_actions import mouse_click
        mouse_click(config)

    elif action_type == "window.focus":
        from actions.window_actions import window_focus
        window_focus(config)

    elif action_type == "window.maximize":
        from actions.window_actions import window_maximize
        window_maximize(config)

    elif action_type == "screenshot.capture":
        from actions.screenshot_actions import screenshot_capture
        screenshot_capture(config)

    else:
        fail(f"Ação desconhecida no Python worker: '{action_type}'")


def main():
    if len(sys.argv) < 2:
        fail("Argumento JSON ausente. Use: python worker.py '<json>'")
        return

    raw = sys.argv[1]
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError as e:
        fail(f"JSON inválido: {e}")
        return

    action_type = payload.get("actionType", "")
    config = payload.get("config", {})

    if not action_type:
        fail("Campo 'actionType' é obrigatório.")
        return

    dispatch(action_type, config)


if __name__ == "__main__":
    main()
