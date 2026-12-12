# Changelog

All notable changes to Orbit Desk are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). While the version is below 1.0, minor releases may include breaking changes.

## [Unreleased]

## [0.1.0] - 2026-12-03

First public release. Developed and tested on Linux.

### Added

- **Dashboard** with a preview card for each module.
- **Weather** module backed by the BMKG public API: current weather, humidity, wind speed and direction, feels-like, rainfall, cloud cover, visibility, sunrise and sunset, an hourly strip (3-hour steps) and a 3-day outlook. Up to 10 saved locations with a default, cached results with offline fallback, and a location picker with search and drill-down browsing.
- **Region data loader** that reads one JSON file per province from `src-tauri/resources/region_data/`, skips malformed entries and reports data issues in the location picker.
- **Music** module for local audio files: library scan, queue, shuffle, repeat, seek, volume, tags and cover art.
- **Notes** module with local, atomically saved notes.
- **Storage** module for keeping files and folders either as copies or as links, with open-with-default-app support.
- **System** module with CPU, memory, swap and disk usage and history graphs.
- **Desktop widgets** for System, Notes, Storage, Music and Weather: frameless, transparent, draggable, with a desktop layer and a floating layer.
- **Settings** module:
  - Widgets: background opacity, float above other windows, remember position, open at startup.
  - Appearance: accent color and interface size.
  - Weather: temperature unit (°C/°F), wind unit (km/h, m/s, knots) and check interval.
  - General: start at login, keep running in the system tray, system monitor refresh interval and a Quit button.
- Unit tests for the play queue, weather calculations, region data and BMKG parsing, and settings rules.

### Known issues

- Windows and macOS are untested.
- Region data covers only part of East Java.
- On Wayland, widget placement and the desktop layer may be restricted by the compositor.
- The tray requires AppIndicator support (on GNOME, the AppIndicator extension).

[Unreleased]: ../../compare/v0.1.0...HEAD
[0.1.0]: ../../releases/tag/v0.1.0