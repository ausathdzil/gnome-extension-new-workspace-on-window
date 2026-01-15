---
name: GNOME Workspace Extension
overview: Create a GNOME Shell extension that automatically creates a new workspace for each new top-level application window and switches to it. The extension targets GNOME 45+ using modern ESM modules and proper Mutter/Meta APIs.
todos:
  - id: create-metadata
    content: Create metadata.json with extension info and shell version compatibility
    status: completed
  - id: create-extension
    content: Create extension.js with ESM imports, window filtering, and workspace logic
    status: in_progress
  - id: document-install
    content: Provide clear installation and enable/disable instructions
    status: pending
---

# New Workspace on Window GNOME Extension

## Overview

Build a production-quality GNOME Shell extension that intercepts new window creation events, creates a fresh workspace, moves the window there, and activates it. The extension will use modern GNOME 45+ ESM module syntax and proper signal management.

## Architecture

```mermaid
flowchart TD
    subgraph signals [Signal Flow]
        A[global.display] -->|window-created| B[onWindowCreated handler]
    end
    
    subgraph filter [Window Filtering]
        B --> C{Is NORMAL window?}
        C -->|No| D[Ignore]
        C -->|Yes| E{Has real app?}
        E -->|No| D
        E -->|Yes| F{Is transient?}
        F -->|Yes| D
        F -->|No| G[Process window]
    end
    
    subgraph action [Workspace Actions]
        G --> H[append_new_workspace]
        H --> I[window.change_workspace]
        I --> J[workspace.activate]
    end
```

## Files to Create

### 1. `metadata.json`

Standard extension metadata file with:

- UUID: `new-workspace-on-window@local`
- Name and description
- Shell versions: `["45", "46", "47", "48"]`
- Settings schema (none needed for this simple extension)

### 2. `extension.js`

Main extension code using GNOME 45+ ESM module format:

**Key implementation details:**

1. **Signal handling**: Connect to `global.display.connect('window-created', ...)` on enable, store handler ID, disconnect on disable

2. **Window filtering logic** (critical for correctness):
   ```javascript
   // Filter criteria - window must pass ALL:
   // - window.get_window_type() === Meta.WindowType.NORMAL
   // - window.get_transient_for() === null (not a dialog/child)
   // - Shell.WindowTracker.get_default().get_window_app(window) !== null
   // - !window.is_skip_taskbar() (not a special window)
   ```

3. **Workspace creation flow**:
   ```javascript
   const workspaceManager = global.workspace_manager;
   const newWorkspace = workspaceManager.append_new_workspace(false, global.get_current_time());
   window.change_workspace(newWorkspace);
   newWorkspace.activate(global.get_current_time());
   ```

4. **Edge case handling**:

   - Use `GLib.idle_add()` to defer workspace operations until window is fully realized
   - Check `window.get_compositor_private()` exists before processing
   - Ignore windows that are already on a workspace alone (reused windows)

## Install Instructions (to be included in output)

1. Create extension directory:
   ```bash
   mkdir -p ~/.local/share/gnome-shell/extensions/new-workspace-on-window@local
   ```

2. Copy files to the directory

3. Enable the extension:
   ```bash
   gnome-extensions enable new-workspace-on-window@local
   ```

4. Restart GNOME Shell:

   - **Wayland**: Log out and log back in
   - **X11**: Press `Alt+F2`, type `r`, press Enter

## Technical Notes

- GNOME 45+ requires ESM imports: `import Meta from 'gi://Meta'`
- The `Extension` class must be exported as default with `enable()` and `disable()` methods
- `GLib.PRIORITY_DEFAULT_IDLE` ensures the window is mapped before we move it
- No deprecated APIs used (no `Lang.bind`, no `imports.*` syntax)