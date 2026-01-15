/**
 * New Workspace on Window - GNOME Shell Extension
 * 
 * Creates a new workspace for each new application window and switches to it.
 * Compatible with GNOME Shell 45+
 */

import GLib from 'gi://GLib';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';

import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

export default class NewWorkspaceOnWindowExtension extends Extension {
    _windowCreatedId = null;
    _pendingWindows = new Set();

    enable() {
        this._windowCreatedId = global.display.connect(
            'window-created',
            this._onWindowCreated.bind(this)
        );
    }

    disable() {
        if (this._windowCreatedId) {
            global.display.disconnect(this._windowCreatedId);
            this._windowCreatedId = null;
        }

        // Remove all pending idle sources to prevent callbacks after disable
        for (const sourceId of this._pendingWindows) {
            GLib.Source.remove(sourceId);
        }
        this._pendingWindows.clear();
    }

    _onWindowCreated(_display, window) {
        // Quick filter: only handle NORMAL windows
        if (window.get_window_type() !== Meta.WindowType.NORMAL) {
            return;
        }

        // Defer processing to ensure window is fully realized
        const sourceId = GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
            this._processWindow(window);
            this._pendingWindows.delete(sourceId);
            return GLib.SOURCE_REMOVE;
        });

        this._pendingWindows.add(sourceId);
    }

    _processWindow(window) {
        // Ensure window still exists and is valid
        if (!window || !window.get_compositor_private()) {
            return;
        }

        // Must be a NORMAL window type
        if (window.get_window_type() !== Meta.WindowType.NORMAL) {
            return;
        }

        // Skip transient windows (dialogs, child windows)
        if (window.get_transient_for() !== null) {
            return;
        }

        // Skip windows marked to be skipped in taskbar (special windows)
        if (window.is_skip_taskbar()) {
            return;
        }

        // Must be associated with a real application
        const tracker = Shell.WindowTracker.get_default();
        const app = tracker.get_window_app(window);
        if (!app) {
            return;
        }

        // Skip if window is override-redirect (tooltips, menus, etc.)
        if (window.is_override_redirect()) {
            return;
        }

        // All checks passed - create new workspace and move window
        this._moveWindowToNewWorkspace(window);
    }

    _moveWindowToNewWorkspace(window) {
        const workspaceManager = global.workspace_manager;
        const currentTime = global.get_current_time();

        // append_new_workspace() returns void in GJS, so we must retrieve
        // the workspace by index after creating it
        const numWorkspaces = workspaceManager.get_n_workspaces();
        workspaceManager.append_new_workspace(false, currentTime);

        // Get the newly created workspace (it's at the end)
        const newWorkspace = workspaceManager.get_workspace_by_index(numWorkspaces);

        if (!newWorkspace) {
            return;
        }

        // Move the window to the new workspace
        window.change_workspace(newWorkspace);

        // Activate the new workspace
        newWorkspace.activate(currentTime);

        // Ensure the window gets focus on the new workspace
        window.activate(currentTime);
    }
}
