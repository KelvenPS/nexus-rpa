import json
import sys


def ok(output: dict = None) -> None:
    """Print a success result and exit."""
    print(json.dumps({"success": True, "output": output or {}}))
    sys.exit(0)


def fail(message: str) -> None:
    """Print an error result and exit."""
    print(json.dumps({"success": False, "errorMessage": message}))
    sys.exit(0)
