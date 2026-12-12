# Contributing to Orbit Desk

Thanks for your interest. Orbit Desk is a small personal project, so contributions are reviewed as time allows. Bug reports, region data files and focused pull requests are all welcome.

## Reporting a bug

Open an issue and include:

- Your OS and desktop environment (and X11 or Wayland on Linux)
- Orbit Desk version (shown in the app footer)
- What you did, what you expected and what happened instead
- Any error text shown in the app, or terminal output if you ran `pnpm tauri dev`

For widget problems, please say which widget and whether it was set to float or to stay on the desktop.

## Development setup

See [Build from source](README.md#build-from-source) for prerequisites, then:

```bash
pnpm install
pnpm tauri dev
```

Before opening a pull request, please make sure these pass:

```bash
# Rust
cd src-tauri
cargo fmt --check
cargo test

# Frontend (type check)
cd ..
pnpm exec tsc --noEmit
```

Existing code comments are mostly in Indonesian. Comments and docs in either Indonesian or English are fine for new code.

## How the code is organized

The Rust side is layered so logic can be tested without the UI:

| Folder | Responsibility |
|---|---|
| `core/` | Shared error type and small helpers |
| `models/` | Data types sent to the frontend (`serde`, camelCase) |
| `services/` | Application logic. No Tauri IPC in here |
| `commands/` | Thin Tauri commands that call services |
| `repositories/` | Persistence (atomic JSON files) |
| `tests/` | Unit tests, wired in `lib.rs` with `#[cfg(test)]` |

Prefer putting new logic in a pure function (no disk, no network, no Tauri) and testing it. The weather calculations and the settings rules are examples.

On the frontend each module lives in `src/modules/<name>/`, state lives in `src/stores/`, and desktop widgets live in `src/widgets/`. Code shared between modules goes in `src/hooks/` (React hooks), `src/constants/`, `src/lib/` (helpers and utilities) and `src/types/` (TypeScript types). Keep code that only one module uses inside that module's folder.

### Adding a module

1. Add the id to `ModuleId` in `src/types/module.ts`.
2. Create `src/modules/<name>/` with the page component.
3. Add one entry to the `modules` array in `src/modules/registry.ts`.
4. For a desktop widget, add a `WidgetSpec` in `src-tauri/src/services/widget_window.rs`, a widget component in `src/widgets/`, and an entry in `src/widgets/WidgetApp.tsx`.

## Adding a province

Region files power the Weather location picker. Each province is one JSON file in `src-tauri/resources/region_data/`, for example `jatim_wilayah.json`. No code changes are needed.

### Format

```json
{
  "kode_provinsi": "35",
  "nama_provinsi": "JAWA TIMUR",
  "kabupaten_kota": [
    {
      "kode_kabkota": "35.01",
      "nama_kabkota": "KABUPATEN PACITAN",
      "kecamatan": [
        {
          "kode_kecamatan": "35.01.04",
          "nama_kecamatan": "Pacitan",
          "desa_kelurahan": [
            {
              "kode_wilayah": "35.01.04.1013",
              "jenis_wilayah": "Kelurahan",
              "nama_desakel": "Ploso"
            }
          ]
        }
      ]
    }
  ]
}
```

- `kode_wilayah` is the level-IV (village) code that the BMKG API takes as `adm4`.
- Codes must nest: a village code starts with its district code, a district code with its city/regency code, and that with the province code. Entries that do not match their parent are skipped.
- Every village code must be unique across all files. Duplicates are skipped.
- `jenis_wilayah` is `Desa` or `Kelurahan`.

### Checking your file

Run the app and open Weather, then Add location. The picker shows how many villages were loaded and, under "data issues", every entry that was skipped and why (duplicate codes, wrong parent, regencies without districts). Please fix those before submitting.

Official region codes are published by the Indonesian government (Kemendagri). Please only submit data you are allowed to share and mention your source in the pull request.

## Pull requests

- Keep each pull request focused on one change.
- Describe what changed and how you tested it. For UI changes, a screenshot helps.
- Add or update tests when you change logic.
- Update `CHANGELOG.md` under **Unreleased**.
- Do not commit secrets, personal paths or personal data.

## License

By contributing you agree that your contribution is licensed under the [GNU General Public License v3.0](LICENSE), the same license as the rest of the project.