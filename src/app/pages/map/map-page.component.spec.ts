import { diffChanges } from './map-page.component';
import { NewPlace, PlaceDetail } from '../../api/models';

describe('diffChanges', () => {
  const place: PlaceDetail = {
    id: 'VNP-000001',
    name: 'Bưu cục Hoàn Kiếm',
    category: 'POST_OFFICE',
    lat: 21.028511,
    lng: 105.854165,
    status: 'OPEN',
    phone: null,
    website: null,
    houseNumber: '75',
    street: 'Đinh Tiên Hoàng',
    wardName: null,
    provinceCode: 'HN',
    country: 'Việt Nam',
    openingHours: [{ day: 1, open: '08:00', close: '17:00' }],
    mediaIds: [],
    ratingAverage: 0,
    ratingCount: 0,
    updatedAt: '2026-12-14T00:00:00Z',
  };
  const same: NewPlace = {
    name: place.name,
    category: place.category,
    phone: null,
    website: null,
    lat: place.lat,
    lng: place.lng,
    houseNumber: '75',
    street: 'Đinh Tiên Hoàng',
    wardName: null,
    provinceCode: 'HN',
    openingHours: [{ day: 1, open: '08:00', close: '17:00' }],
    status: 'OPEN',
  };

  it('is empty when nothing changed', () => {
    expect(diffChanges(place, same)).toEqual({});
  });

  it('keeps only changed fields', () => {
    const changes = diffChanges(place, { ...same, phone: '0241234567', status: 'TEMPORARILY_CLOSED', lat: 21.03 });
    expect(changes).toEqual({ phone: '0241234567', status: 'TEMPORARILY_CLOSED', lat: 21.03, lng: place.lng });
  });

  it('reports new opening hours', () => {
    const hours = [{ day: 1, open: '07:00', close: '17:00' }];
    expect(diffChanges(place, { ...same, openingHours: hours })).toEqual({ openingHours: hours });
  });
});
