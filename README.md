# Open in New Workspace

A GNOME Shell extension that adds an "Open in New Workspace" option to app icon context menus.

> **Disclaimer:** This repository is purely vibecoded.

## Features

- Adds a context menu option when right-clicking app icons
- Works in the dash, app grid, and search results
- Creates a new workspace, switches to it, and launches the app there
- Clean integration with GNOME Shell's native menu system

## Requirements

- GNOME Shell 45, 46, 47, 48, or 49

## Installation

### Manual Installation

```bash
# Create extension directory
mkdir -p ~/.local/share/gnome-shell/extensions/open-in-new-workspace@local

# Copy extension files
cp metadata.json extension.js ~/.local/share/gnome-shell/extensions/open-in-new-workspace@local/
```

### Restart GNOME Shell

**Wayland:** Log out and log back in

**X11:** Press `Alt+F2`, type `r`, press `Enter`

### Enable the Extension

```bash
gnome-extensions enable open-in-new-workspace@local
```

## Usage

1. Right-click any app icon in the dash, app grid, or search results
2. Select "Open in New Workspace" from the context menu
3. A new workspace is created and the app launches there

### Where It Works

- **Dash** (favorites bar at the bottom/side of overview)
- **App Grid** (Show Applications view)
- **Search Results** (when searching for apps in the overview)

### Limitations

- Does not add menu options to third-party docks (Dash to Dock, Ubuntu Dock, etc.) - these have their own menu systems

## Disabling

```bash
gnome-extensions disable open-in-new-workspace@local
```

## Uninstalling

```bash
rm -rf ~/.local/share/gnome-shell/extensions/open-in-new-workspace@local
```

## Debugging

View extension logs:

```bash
journalctl -f -o cat /usr/bin/gnome-shell
```

Check extension status:

```bash
gnome-extensions show open-in-new-workspace@local
```
