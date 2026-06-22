import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { executeControlWait } from "./control.wait.js";
import { executeControlCondition } from "./control.condition.js";
import { executeBrowserOpen } from "./browser.open.js";
import { executeKeyboardPress } from "./keyboard.press.js";
import { executeKeyboardShortcut } from "./keyboard.shortcut.js";
import { executeKeyboardType } from "./keyboard.type.js";
import { executeMouseClick } from "./mouse.click.js";
import { executeWindowFocus } from "./window.focus.js";
import { executeWindowMaximize } from "./window.maximize.js";
import { executeScreenshotCapture } from "./screenshot.capture.js";
import { executeSystemLog } from "./system.log.js";
import { executeDataSetVariable } from "./data.setVariable.js";

export type AgentActionHandler = {
  type: string;
  execute: (context: ActionContext) => Promise<ActionResult>;
};

export const actionHandlers: AgentActionHandler[] = [
  { type: "control.wait",       execute: executeControlWait },
  { type: "control.condition",  execute: executeControlCondition },
  { type: "data.setVariable",   execute: executeDataSetVariable },
  { type: "browser.open",       execute: executeBrowserOpen },
  { type: "keyboard.press",     execute: executeKeyboardPress },
  { type: "keyboard.shortcut",  execute: executeKeyboardShortcut },
  { type: "keyboard.type",      execute: executeKeyboardType },
  { type: "mouse.click",        execute: executeMouseClick },
  { type: "window.focus",       execute: executeWindowFocus },
  { type: "window.maximize",    execute: executeWindowMaximize },
  { type: "screenshot.capture", execute: executeScreenshotCapture },
  { type: "system.log",         execute: executeSystemLog },
];

export function findHandler(actionType: string): AgentActionHandler | undefined {
  return actionHandlers.find((h) => h.type === actionType);
}
