export type PlaceStatus = 'OPEN' | 'TEMPORARILY_CLOSED' | 'PERMANENTLY_CLOSED';

export interface PlaceMarker {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  status: PlaceStatus;
}

export interface PlaceDetail extends PlaceMarker {
  phone: string | null;
  website: string | null;
  houseNumber: string | null;
  street: string | null;
  wardName: string | null;
  provinceCode: string;
  country: string;
  updatedAt: string;
}

export interface Province {
  code: string;
  name: string;
  city: boolean;
  centerLat: number;
  centerLng: number;
}

export interface Ping {
  service: string;
  time: string;
}
