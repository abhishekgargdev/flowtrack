# Theme Engine & Customization

## 1. Overview

FlowTrack features a live theme engine with 6 curated engineering themes accessible from the topbar and settings (`/settings`).

## 2. Available Themes

1. **Obsidian Slate (Default)**
   - Minimalist engineering dark canvas (`#090d16`) with electric cyan accents (`#0ea5e9`).
2. **Midnight Linear**
   - Deep space dark navy (`#080a14`) with electric indigo highlights (`#6366f1`).
3. **Cyber Mint & Emerald**
   - High-contrast charcoal matrix (`#050d0a`) with vibrant mint emerald indicators (`#10b981`).
4. **Carbon Warm Amber**
   - Warm industrial console (`#0d0c0a`) with glowing solar amber accents (`#f59e0b`).
5. **Crimson Velocity**
   - High-urgency dark graphite (`#0e090b`) with vivid rose and coral (`#f43f5e`).
6. **Studio White (Day Mode)**
   - Clean porcelain daytime canvas (`#f8fafc`) with cobalt blue focus points (`#2563eb`).

## 3. Persistence & Implementation

- Selection is stored in `localStorage` key `flowtrack_theme`.
- DOM attribute `data-theme="<id>"` is toggled on `<html>`.
- Dynamic CSS variables (`--bg-app`, `--bg-surface`, `--brand-primary`, `--border-subtle`) update instantly across the entire application without page reload.
