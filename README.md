<div align="center">
  <img src="public/logo_orbit_desk.png" alt="Orbit Desk Logo" width="120" />

  <h1>Orbit Desk</h1>

  <p>
    <strong>All-in-one modular desktop workspace &amp; dashboard utility.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Version-0.1.0--alpha-blue" alt="Version" />
    <img src="https://img.shields.io/badge/status-pre--release-f59e0b?style=flat-square" alt="Status" />
    <img src="https://img.shields.io/badge/license-GPL--3.0-green" alt="License" />
    <img src="https://img.shields.io/badge/-Linux-grey?logo=linux" alt="Platform" />
  </p>
</div>

<br />

![Orbit Desk dashboard](docs/screenshots/1.png)

<p align="center">
  <img src="docs/screenshots/2.png" alt="Storage module" width="49%">
  <img src="docs/screenshots/3.png" alt="Weather module" width="49%">
  <img src="docs/screenshots/4.png" alt="Music module" width="49%">
  <img src="docs/screenshots/5.png" alt="Notes module" width="49%">
  <img src="docs/screenshots/6.png" alt="System module" width="49%">
  <img src="docs/screenshots/7.png" alt="Settings module" width="49%">
  <img src="docs/screenshots/widgets.png" alt="Desktop widgets" width="49%">
</p>

A lightweight desktop companion built with Tauri, React and Rust. Orbit Desk puts the things you check all day (weather, notes, files, music and system stats) in one small app, and lets you pin any of them to your desktop as a transparent widget.

It is designed to be gentle on memory, so it stays comfortable on older machines (it is developed on a 4 GB RAM laptop).

> **Status: v0.1.0, early release.** Developed and tested on Linux. Windows and macOS have not been tried yet. See [Known limitations](#known-limitations).

## Features

| Module | What it does |
|---|---|
| **Dashboard** | Overview of every module at a glance. |
| **Weather** | Village-level forecast from BMKG (Indonesia): current conditions, humidity, wind, feels-like, rainfall, visibility, sunrise and sunset, the next hours and a 3-day outlook. Multiple saved locations, offline fallback to the last forecast. |
| **Music** | Play local audio files with queue, shuffle, repeat and volume. Reads tags and cover art. |
| **Notes** | Quick notes saved on your machine. |
| **Storage** | A shelf for important files and folders. Keep a copy inside the app or just link to the original, and open items with your default app. |
| **System** | Live CPU, memory, swap and disk usage with history graphs. |
| **Settings** | Widget opacity, accent color, interface size, weather units, refresh intervals, start at login and tray behavior. |

### Desktop widgets

System, Notes, Storage, Music and Weather can each be opened as a frameless, transparent widget on your desktop. Widgets can sit on the desktop or float above other windows, remember where you left them, and open automatically when Orbit Desk starts. Widget windows load a much smaller bundle than the main window to keep memory use low.

### Privacy

Everything is stored locally. The only network request Orbit Desk makes is to the public BMKG weather API, and only when you have added a weather location. There are no accounts, no telemetry and no API keys.

## Install

Download the latest `.deb` or `.AppImage` from the [Releases](../../releases) page.

```bash
# Debian / Ubuntu
sudo apt install ./orbit-desk_0.1.0_amd64.deb

# AppImage
chmod +x orbit-desk_0.1.0_amd64.AppImage
./orbit-desk_0.1.0_amd64.AppImage
```

File names may differ slightly per release; use the names shown on the Releases page.

## Build from source

### Prerequisites

- [Rust](https://rustup.rs/) (stable) and [Node.js](https://nodejs.org/) with [pnpm](https://pnpm.io/)
- The [Tauri v2 system prerequisites](https://tauri.app/start/prerequisites/) for your platform
- On Debian/Ubuntu, in addition to the Tauri packages:

```bash
sudo apt install libasound2-dev libayatana-appindicator3-dev
```

`libasound2-dev` is needed for audio playback and `libayatana-appindicator3-dev` for the system tray.

### Run

```bash
pnpm install
pnpm tauri dev        # development
pnpm tauri build      # release build (.deb / .AppImage on Linux)
```

### Test

```bash
cd src-tauri
cargo test
```

## Weather data and attribution

Forecasts come from the public API of **BMKG** (Badan Meteorologi, Klimatologi, dan Geofisika, Indonesia). BMKG is credited inside the app, and its data is **not** covered by this project's license. Please read [BMKG's terms of use](https://data.bmkg.go.id/) before redistributing or building commercial products on top of this data.

- BMKG forecasts are per village, every 3 hours for 3 days, and are updated about twice a day. Orbit Desk caches results and spaces out requests to stay well inside BMKG's rate limit.
- BMKG does not provide UV index, air pressure, sunrise/sunset or rain probability. In Orbit Desk, **feels-like**, **sunrise** and **sunset** are calculated locally and labeled as such. See [`docs/weather_calc.md`](docs/weather_calc.md) for the formulas.

### Region data

To pick a location, Orbit Desk needs a list of administrative regions (province, city/regency, district, village) with BMKG's level-IV codes. Each province is one JSON file placed in `src-tauri/resources/region_data/`; adding a province means adding a file, with no code changes.

Coverage in this release is **incomplete**: only part of East Java is included so far. Contributions of other provinces are very welcome; see [CONTRIBUTING.md](CONTRIBUTING.md#adding-a-province) for the file format.

## Project layout

```
src/                     React + TypeScript frontend
  modules/               One folder per module (weather, music, notes, ...)
  widgets/               Desktop widget windows
  stores/                Zustand stores
  hooks/                 Shared React hooks
  constants/             Shared constants
  lib/                   Shared helpers and utilities
  types/                 Shared TypeScript types
  components/, styles/   Shared UI
src-tauri/               Rust backend
  src/core/              Errors and small shared helpers
  src/models/            Data types sent to the frontend
  src/services/          Application logic (no Tauri IPC)
  src/commands/          Tauri commands called by the frontend
  src/repositories/      Atomic JSON persistence
  src/tests/             Unit tests
  resources/region_data/ Region data files
```

## Known limitations

- Only tested on Linux so far. Windows and macOS builds are planned but untested.
- On Wayland, positioning a window and keeping it below other windows is restricted by the compositor, so widget placement and the "on the desktop" layer may not behave as on X11.
- The system tray needs AppIndicator support. On GNOME this means the AppIndicator extension; without it, "Keep running in the tray" is disabled.
- Music is local files only. Streaming services are not supported.
- Region data covers only part of East Java for now.

## Roadmap

Ideas for upcoming versions: a News module, a Football module, a single all-in-one widget, media-key and MPRIS integration, and Windows/macOS builds. Nothing here is a promise or a schedule.

## Contributing

Bug reports, region files and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Orbit Desk is free software, released under the [GNU General Public License v3.0](LICENSE). You may use, study, modify and share it, and if you distribute a modified version you must do so under the same license and make its source available. Weather data belongs to BMKG and is subject to BMKG's own terms.