import { useEffect, useState, type ChangeEvent } from "react";
import { ChevronRight, MapPin, Search, X } from "lucide-react";

import { useWeatherStore, wilayahApi } from "../../stores/weatherStore";
import type { WilayahHit, WilayahInfo, WilayahItem } from "../../types";

interface PlacePickerProps {
  onClose: () => void;
}

const LEVEL_NAMES: Record<string, string> = {
  provinsi: "Province",
  kabkota: "City / regency",
  kecamatan: "District",
  desa: "Village",
};

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// Panel untuk menambahkan lokasi: 
// Mencari berdasarkan nama, atau telusuri per tingkat (dari provinsi ke desa / kelurahan).
export function PlacePicker({ onClose }: PlacePickerProps) {
  const savedCodes = useWeatherStore((s) => s.places.places.map((p) => p.code).join("|"));
  const addPlace = useWeatherStore((s) => s.addPlace);

  const [info, setInfo] = useState<WilayahInfo | null>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<WilayahHit[]>([]);
  const [path, setPath] = useState<WilayahItem[]>([]);
  const [items, setItems] = useState<WilayahItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const saved = new Set(savedCodes ? savedCodes.split("|") : []);
  const parent = path.length ? path[path.length - 1].code : "";
  const searching = query.trim() !== "";

  useEffect(() => {
    wilayahApi.info().then(setInfo).catch((e) => setError(errorText(e)));
  }, []);

  // Daftar tingkat yang sedang ditelusuri. 
  // `cancelled` mencegah jawaban lama untuk menimpa jawaban tingkat yang baru dipilih.
  useEffect(() => {
    let cancelled = false;

    wilayahApi
      .children(parent)
      .then((result) => !cancelled && setItems(result))
      .catch((e) => !cancelled && setError(errorText(e)));

    return () => {
      cancelled = true;
    };
  }, [parent]);

  // Pencarian dengan jeda singkat supaya tidak memanggil backend tiap ketikan.
  useEffect(() => {
    const text = query.trim();
    if (text === "") {
      setHits([]);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      wilayahApi
        .search(text)
        .then((result) => !cancelled && setHits(result))
        .catch((e) => !cancelled && setError(errorText(e)));
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  async function choose(code: string) {
    if (saved.has(code)) return;
    if (await addPlace(code)) onClose();
  }

  const empty = info !== null && info.desa === 0;

  return (
    <>
      <div className="widget place-picker">
        <div className="place-picker-top">
          <span className="widget-label">ADD LOCATION</span>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <label className="place-search">
          <Search size={14} />
          <input
            autoFocus
            value={query}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            placeholder="Search a village, e.g. “ploso pacitan”"
            disabled={empty}
          />
        </label>

        {error && <p className="place-note is-error">{error}</p>}

        {empty && (
          <p className="place-note is-error">
            No region data found. Put a province file (.json) in <code>{info?.dir}</code>.
          </p>
        )}

        {searching ? (
          <ul className="place-list">
            {hits.length === 0 && <li className="place-empty">No village matches</li>}
            {hits.map((hit) => (
              <li key={hit.code}>
                <button onClick={() => void choose(hit.code)} disabled={saved.has(hit.code)}>
                  <MapPin size={14} />
                  <span>
                    <strong>
                      {hit.desa} <small>{hit.jenis}</small>
                    </strong>
                    <em>
                      {hit.kecamatan}, {hit.kotkab}, {hit.provinsi}
                    </em>
                  </span>
                  {saved.has(hit.code) && <small className="place-saved">Saved</small>}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          !empty && (
            <>
              <div className="place-crumbs">
                <button onClick={() => setPath([])} disabled={path.length === 0}>
                  All
                </button>
                {path.map((step, index) => (
                  <span key={step.code}>
                    <ChevronRight size={12} />
                    <button
                      onClick={() => setPath(path.slice(0, index + 1))}
                      disabled={index === path.length - 1}
                    >
                      {step.name}
                    </button>
                  </span>
                ))}
              </div>

              <ul className="place-list">
                {items.map((item) => {
                  const isVillage = item.level === "desa";
                  const disabled = isVillage ? saved.has(item.code) : !item.hasChildren;

                  return (
                    <li key={item.code}>
                      <button
                        disabled={disabled}
                        title={!isVillage && !item.hasChildren ? "No data for this area yet" : undefined}
                        onClick={() =>
                          isVillage ? void choose(item.code) : setPath([...path, item])
                        }
                      >
                        {isVillage ? <MapPin size={14} /> : <ChevronRight size={14} />}
                        <span>
                          <strong>
                            {item.name} {item.jenis && <small>{item.jenis}</small>}
                          </strong>
                          <em>{LEVEL_NAMES[item.level]}</em>
                        </span>
                        {isVillage && saved.has(item.code) && (
                          <small className="place-saved">Saved</small>
                        )}
                        {!isVillage && !item.hasChildren && (
                          <small className="place-saved">No data</small>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )
        )}

        {info && (
          <details className="place-info">
            <summary>
              {info.desa} villages in {info.provinces}{" "}
              {info.provinces === 1 ? "province" : "provinces"}
              {info.problems.length > 0 && ` · ${info.problems.length} data issues`}
            </summary>
            {info.problems.length > 0 && (
              <ul>
                {info.problems.map((problem, index) => (
                  <li key={index}>{problem}</li>
                ))}
              </ul>
            )}
          </details>
        )}
      </div>
    </>
  );
}