# New Workspace on Window

A GNOME Shell extension that automatically creates a new workspace for each new application window and switches to it.

## Features

- Creates a new workspace when any application window opens
- Moves the new window to that workspace
- Switches focus to the new workspace
- Works with app launches from dock, overview, or "New Window" actions

## Requirements

- GNOME Shell 45, 46, 47, 48, or 49

## Installation

### Manual Installation

```bash
# Create extension directory
mkdir -p ~/.local/share/gnome-shell/extensions/new-workspace-on-window@local

# Copy extension files
cp metadata.json extension.js ~/.local/share/gnome-shell/extensions/new-workspace-on-window@local/
```

### Restart GNOME Shell

**Wayland:** Log out and log back in

**X11:** Press `Alt+F2`, type `r`, press `Enter`

### Enable the Extension

```bash
gnome-extensions enable new-workspace-on-window@local
```

## Usage

Once enabled, the extension works automatically. Every new application window will:

1. Trigger creation of a new workspace at the end
2. Be moved to that workspace
3. Receive focus on the new workspace

### What Gets Moved

- Normal application windows
- New browser windows
- New terminal windows
- Any top-level app window

### What Gets Ignored

- Dialogs and modal windows
- Tooltips and popups
- System menus
- Transient/child windows
- Windows without an associated application

## Disabling

```bash
gnome-extensions disable new-workspace-on-window@local
```

## Uninstalling

```bash
rm -rf ~/.local/share/gnome-shell/extensions/new-workspace-on-window@local
```

## Known Limitations

- **Overview workspace indicator:** When pressing Super immediately after a new workspace is created, the overview may incorrectly focus the last (blank) workspace instead of the current one where your window is. **Workaround:** Use `Super + mouse wheel down` to navigate to the correct workspace, or click any workspace other than the blank one. After this, pressing Super will correctly show the current workspace.

## Debugging

View extension logs:

```bash
journalctl -f -o cat /usr/bin/gnome-shell
```

Check extension status:

```bash
gnome-extensions show new-workspace-on-window@local
```
