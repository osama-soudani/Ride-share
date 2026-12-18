export interface LocationSuggestion {
  label: string;
  fullLabel: string;
  detail: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  district: string | null;
  postcode: string | null;
  state: string | null;
  country: string | null;
}
