---
name: Open in New Workspace Refactor
overview: Refactor the extension from automatically moving all new windows to new workspaces, to instead adding an "Open in New Workspace" context menu option to app icons in the dash and app grid.
todos:
  - id: rewrite-extension
    content: Rewrite extension.js with new AppIconMenu injection approach
    status: completed
  - id: update-metadata
    content: Update metadata.json with new name and description
    status: completed
  - id: update-readme
    content: Update README.md to document new usage and behavior
    status: completed
---

# Open in New Workspace Context Menu Refactor

## Current vs New Behavior

**Current**: Listens to `window-created` signal and automatically moves every new window to a new workspace.

**New**: Adds an "Open in New Workspace" menu item to app icon context menus (right-click). When selected, creates a new workspace, switches to it, and launches the app there.

## Architecture

```mermaid
flowchart LR
    subgraph OldArch [Current Architecture]
        WC[window-created signal] --> PW[Process Window]
        PW --> MV[Move to New Workspace]
    end
    
    subgraph NewArch [New Architecture]
        AI[AppIcon Context Menu] --> MI[Menu Item Click]
        MI --> CW[Create New Workspace]
        CW --> SW[Switch to Workspace]
        SW --> LA[Launch App]
    end
```

## Implementation Details

### 1. Remove Existing Window Tracking Logic

Remove the `window-created` signal handler and all window processing code from [extension.js](extension.js). The new approach doesn't need to track windows - it simply launches apps in a pre-created workspace.

### 2. Inject Menu Item into AppIconMenu

In GNOME Shell 45+, app icons use `AppIconMenu` (from `js/ui/appDisplay.js`). We'll monkey-patch `AppIcon.prototype` to inject our menu item when the menu is created.

**Key imports needed**:

```javascript
import * as AppDisplay from 'resource:///org/gnome/shell/ui/appDisplay.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
```

**Injection approach**: Override `AppIcon.prototype._init` or hook into menu creation to add our item via `menu.addAction()`.

### 3. Menu Action Implementation

When "Open in New Workspace" is clicked:

```javascript
// Pseudocode
const workspaceManager = global.workspace_manager;
const numWorkspaces = workspaceManager.get_n_workspaces();
workspaceManager.append_new_workspace(false, global.get_current_time());
const newWorkspace = workspaceManager.get_workspace_by_index(numWorkspaces);
newWorkspace.activate(global.get_current_time());
app.open_new_window(-1);  // -1 means current workspace (which is now the new one)
```

### 4. Clean Disable

Store references to any patches/connections made in `enable()` and properly restore them in `disable()`.

## File Changes

**[extension.js](extension.js)** - Complete rewrite:

- Remove: `_windowCreatedId`, `_pendingWindows`, `_recentApps`, `_onWindowCreated`, `_processWindow`, `_moveWindowToNewWorkspace`
- Add: `_originalAppIconInit` (to store original method), menu injection logic, `_launchInNewWorkspace` method

**[metadata.json](metadata.json)** - Update:

- Change `name` to "Open in New Workspace"
- Update `description` to reflect new behavior

**[README.md](README.md)** - Rewrite to document new usage

## Considerations

- **Third-party docks** (Dash to Dock, Ubuntu Dock): These may have their own menu systems. The extension will work with the native GNOME dash and app grid, but may not affect third-party docks. This is acceptable for initial scope.
- **App already running**: `app.open_new_window(-1)` works even if the app is already running - it opens a new window.
- **Single-instance apps**: Some apps only allow one window. The extension will still create the workspace and attempt to open; the app will handle it appropriately.