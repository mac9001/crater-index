export type CrosslinkSite = 'dino' | 'landmark' | 'volcano' | 'mountain';

export interface Region {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface ImpactType {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Era {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Structure {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  region_id: string;
}

export interface ImpactCrosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export interface Impact {
  rank: number;
  id: string;
  name: string;
  country_id: string;
  country_name: string;
  country_iso2: string;
  region_id: string;
  region_name: string;
  locality: string;
  type_id: string;
  era_id: string;
  structure_id: string;
  lat: number;
  lon: number;
  diameter_km: number;
  depth_m: number;
  age_ma: number;
  year_or_age_display: string;
  composition: string;
  impactor_size_m: number;
  mass_kg: number;
  energy_mt_tnt: number;
  exposed_status: string;
  wikipedia_slug: string;
  summary: string;
  geology_note: string;
  significance_note: string;
  diameter_rank: number | null;
  age_rank: number;
  energy_rank: number | null;
  mass_rank: number | null;
  crosslinks: ImpactCrosslink[];
}

export interface ImpactsDataset {
  generatedAt: string;
  counts: {
    impacts: number;
    craters: number;
    meteorites: number;
    airbursts: number;
    regions: number;
    types: number;
    eras: number;
    structures: number;
    countries: number;
    crosslinks: number;
  };
  regions: Region[];
  types: ImpactType[];
  eras: Era[];
  structures: Structure[];
  countries: Country[];
  impacts: Impact[];
}

export interface ListDef {
  id: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  description: string;
  metricLabel: string;
  getMetric: (x: Impact) => string;
  filterSort: (impacts: Impact[]) => Impact[];
}

export interface CityFootprint {
  id: string;
  name: string;
  subtitle: string;
  widthKm: number;
  heightKm: number;
  metroRadiusKm: number;
  coreRadiusKm: number;
  riverPath?: string;
  coastPath?: string;
  landmarks: Array<{ name: string; xKm: number; yKm: number }>;
  note: string;
}
