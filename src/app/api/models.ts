export type PlaceStatus = 'OPEN' | 'TEMPORARILY_CLOSED' | 'PERMANENTLY_CLOSED';

export const PLACE_STATUS_LABELS: Record<PlaceStatus, string> = {
  OPEN: 'Đang hoạt động',
  TEMPORARILY_CLOSED: 'Tạm đóng cửa',
  PERMANENTLY_CLOSED: 'Đóng cửa vĩnh viễn',
};

export const DAY_LABELS = ['', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

export interface PlaceMarker {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  status: PlaceStatus;
}

export interface OpeningSlot {
  day: number;
  open: string;
  close: string;
}

export interface PlaceDetail extends PlaceMarker {
  phone: string | null;
  website: string | null;
  houseNumber: string | null;
  street: string | null;
  wardName: string | null;
  provinceCode: string;
  country: string;
  openingHours: OpeningSlot[];
  mediaIds: number[];
  ratingAverage: number;
  ratingCount: number;
  updatedAt: string;
}

export interface Province {
  code: string;
  name: string;
  city: boolean;
  centerLat: number;
  centerLng: number;
}

export interface Review {
  id: number;
  author: string;
  rating: number;
  text: string | null;
  mediaIds: number[];
  createdAt: string;
}

export interface User {
  id: number;
  displayName: string;
  email: string | null;
  phone: string | null;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface NewPlace {
  name: string;
  category: string;
  phone?: string | null;
  website?: string | null;
  lat: number;
  lng: number;
  houseNumber?: string | null;
  street?: string | null;
  wardName?: string | null;
  provinceCode: string;
  openingHours?: OpeningSlot[];
  status?: PlaceStatus;
  mediaIds?: number[];
}

export type PlaceChanges = Partial<Omit<NewPlace, 'mediaIds'>>;

export interface Submitted {
  id: string | number;
  state: 'PENDING';
}

export interface UploadTicket {
  mediaId: number;
  uploadUrl: string;
  contentType: string;
}

export interface Ping {
  service: string;
  time: string;
}
