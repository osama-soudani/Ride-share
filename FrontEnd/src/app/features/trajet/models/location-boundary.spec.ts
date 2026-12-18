import {
  isPointInLocationScope,
  LocationScope,
} from './location-boundary';

describe('LocationBoundary', () => {
  it('includes Tunis and La Marsa in Tunis governorate mode', () => {
    expect(isPointInLocationScope('TUNIS_GOVERNORATE', 10.1815, 36.8008)).toBe(true);
    expect(isPointInLocationScope('TUNIS_GOVERNORATE', 10.3247, 36.8781)).toBe(true);
  });

  it('excludes Ariana and Ben Arous in Tunis governorate mode', () => {
    expect(isPointInLocationScope('TUNIS_GOVERNORATE', 10.1956, 36.8625)).toBe(false);
    expect(isPointInLocationScope('TUNIS_GOVERNORATE', 10.2065617, 36.73848)).toBe(false);
  });

  it('includes Greater Tunis locations in Greater Tunis mode', () => {
    const scope: LocationScope = 'GREATER_TUNIS';
    expect(isPointInLocationScope(scope, 10.2065617, 36.73848)).toBe(true);
    expect(isPointInLocationScope(scope, 10.1956, 36.8625)).toBe(true);
    expect(isPointInLocationScope(scope, 10.1005, 36.809)).toBe(true);
  });

  it('excludes locations outside Greater Tunis', () => {
    expect(isPointInLocationScope('GREATER_TUNIS', 10.63699, 35.8256)).toBe(false);
  });
});
