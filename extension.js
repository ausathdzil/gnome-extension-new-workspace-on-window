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

// Time window (ms) to ignore subsequent windows from the same app
// Handles splash screens, updaters, etc. that appear before main window
const APP_DEBOUNCE_MS = 3000;

export default class NewWorkspaceOnWindowExtension extends Extension {
    _windowCreatedId = null;
    _pendingWindows = new Set();
    _recentApps = new Map();  // app ID -> timestamp of last workspace creation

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
        this._recentApps.clear();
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

        // Debounce: skip if this app recently created a workspace
        // Handles apps with splash/updater windows (e.g., Discord, Electron apps)
        const appId = app.get_id();
        const now = GLib.get_monotonic_time() / 1000;  // Convert to ms
        const lastTime = this._recentApps.get(appId);

        if (lastTime !== undefined && (now - lastTime) < APP_DEBOUNCE_MS) {
            return;
        }

        // All checks passed - create new workspace and move window
        this._recentApps.set(appId, now);
        this._moveWindowToNewWorkspace(window);
    }

    _moveWindowToNewWorkspace(window) {
        const workspaceManager = global.workspace_manager;
        const currentTime = global.get_current_time();

        // Get the workspace where the window actually is (may differ from active)
        const windowWorkspace = window.get_workspace();
        if (!windowWorkspace) {
            return;
        }

        // Check if the window's workspace is empty (no other real app windows)
        // If so, just let the window stay here - no need to create a new workspace
        const windowsOnWorkspace = windowWorkspace.list_windows().filter(w => {
            return w !== window &&
                   w.get_window_type() === Meta.WindowType.NORMAL &&
                   !w.is_skip_taskbar() &&
                   w.get_transient_for() === null;
        });

        if (windowsOnWorkspace.length === 0) {
            // Workspace is empty, just focus the window here
            // Only switch workspace if window is on a different workspace
            const activeWorkspace = workspaceManager.get_active_workspace();
            if (windowWorkspace !== activeWorkspace) {
                windowWorkspace.activate(currentTime);
            }
            window.activate(currentTime);
            return;
        }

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

        // Use timeout to let GNOME's workspace state fully settle
        // idle_add isn't enough - the overview needs more time to sync
        const sourceId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 300, () => {
            this._pendingWindows.delete(sourceId);
            if (window.get_compositor_private()) {
                window.activate(global.get_current_time());
            }
            return GLib.SOURCE_REMOVE;
        });
        this._pendingWindows.add(sourceId);
    }
}
