# Open in New Workspace

A GNOME Shell extension that adds an "Open in New Workspace" option to app icon context menus.

## Features

- Adds a context menu option when right-clicking app icons
- Works in the dash (favorites bar) and app grid (Show Applications view)
- Creates a new workspace, switches to it, and launches the app there
- Clean integration with GNOME Shell's native menu system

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

1. Right-click any app icon in the dash or app grid
2. Select "Open in New Workspace" from the context menu
3. A new workspace is created and the app launches there

### Where It Works

- **Dash** (favorites bar at the bottom/side of overview)
- **App Grid** (Show Applications view)

### Limitations

- Does not add menu options to third-party docks (Dash to Dock, Ubuntu Dock, etc.) - these have their own menu systems
- Does not affect search results in the overview (they don't have native context menus)

## Disabling

```bash
gnome-extensions disable new-workspace-on-window@local
```

## Uninstalling

```bash
rm -rf ~/.local/share/gnome-shell/extensions/new-workspace-on-window@local
```

## Debugging

View extension logs:

```bash
journalctl -f -o cat /usr/bin/gnome-shell
```

Check extension status:

```bash
gnome-extensions show new-workspace-on-window@local
```
