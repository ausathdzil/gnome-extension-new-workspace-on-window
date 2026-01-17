/**
 * Open in New Workspace - GNOME Shell Extension
 *
 * Adds an "Open in New Workspace" context menu option to app icons
 * in the dash and app grid.
 * Compatible with GNOME Shell 45+
 */

import GLib from 'gi://GLib';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as AppDisplay from 'resource:///org/gnome/shell/ui/appDisplay.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

export default class OpenInNewWorkspaceExtension extends Extension {
    _originalPopupMenu = null;
    _injectedMenuItems = new Set();

    enable() {
        // Store the original _popupMenu method from AppIcon prototype
        this._originalPopupMenu = AppDisplay.AppIcon.prototype.popupMenu;

        // Create a reference to the extension instance for use in the patched method
        const extensionInstance = this;

        // Override the popupMenu method to inject our menu item
        AppDisplay.AppIcon.prototype.popupMenu = function(side = null) {
            // Call the original method first
            extensionInstance._originalPopupMenu.call(this, side);

            // Get the menu (it's created by the original popupMenu call)
            const menu = this._menu;
            if (!menu) {
                return;
            }

            // Check if we already added our menu item (avoid duplicates)
            if (menu._openInNewWorkspaceItem) {
                return;
            }

            // Add a separator before our item
            const separator = new PopupMenu.PopupSeparatorMenuItem();
            menu.addMenuItem(separator);

            // Add our custom menu item
            const menuItem = menu.addAction(
                'Open in New Workspace',
                () => extensionInstance._launchInNewWorkspace(this.app)
            );

            // Mark the menu as having our item
            menu._openInNewWorkspaceItem = menuItem;
            menu._openInNewWorkspaceSeparator = separator;

            // Track for cleanup
            extensionInstance._injectedMenuItems.add(menu);
        };
    }

    disable() {
        // Restore the original popupMenu method
        if (this._originalPopupMenu) {
            AppDisplay.AppIcon.prototype.popupMenu = this._originalPopupMenu;
            this._originalPopupMenu = null;
        }

        // Clean up any injected menu items from existing menus
        for (const menu of this._injectedMenuItems) {
            if (menu._openInNewWorkspaceItem) {
                menu._openInNewWorkspaceItem.destroy();
                menu._openInNewWorkspaceItem = null;
            }
            if (menu._openInNewWorkspaceSeparator) {
                menu._openInNewWorkspaceSeparator.destroy();
                menu._openInNewWorkspaceSeparator = null;
            }
        }
        this._injectedMenuItems.clear();
    }

    _launchInNewWorkspace(app) {
        const workspaceManager = global.workspace_manager;
        const currentTime = global.get_current_time();

        // Get current number of workspaces before adding
        const numWorkspaces = workspaceManager.get_n_workspaces();

        // Create a new workspace at the end
        workspaceManager.append_new_workspace(false, currentTime);

        // Get the newly created workspace (it's at the end)
        const newWorkspace = workspaceManager.get_workspace_by_index(numWorkspaces);

        if (!newWorkspace) {
            // Fallback: just launch the app normally
            app.open_new_window(-1);
            return;
        }

        // Activate the new workspace
        newWorkspace.activate(currentTime);

        // Close the overview before launching (provides cleaner UX)
        if (Main.overview.visible) {
            Main.overview.hide();
        }

        // Launch the app in the new workspace after a brief delay
        // to ensure the workspace switch is complete
        GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
            app.open_new_window(-1);
            return GLib.SOURCE_REMOVE;
        });
    }
}
