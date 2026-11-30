import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSun,
  Moon,
  Sun,
  type LucideProps,
} from "lucide-react";

import type { WeatherKind } from "../../types";

interface WeatherIconProps extends LucideProps {
  kind: WeatherKind;
  night?: boolean;
}

// Ikon untuk satu golongan cuaca. 
// Malam hari akan mengganti icon matahari ke icon bulan.
export function WeatherIcon({ kind, night = false, ...props }: WeatherIconProps) {
  switch (kind) {
    case "clear":
      return night ? <Moon {...props} /> : <Sun {...props} />;
    case "partly":
      return night ? <CloudMoon {...props} /> : <CloudSun {...props} />;
    case "drizzle":
      return <CloudDrizzle {...props} />;
    case "rain":
    case "heavy_rain":
      return <CloudRain {...props} />;
    case "thunder":
      return <CloudLightning {...props} />;
    case "fog":
    case "haze":
      return <CloudFog {...props} />;
    default:
      return <Cloud {...props} />;
  }
}