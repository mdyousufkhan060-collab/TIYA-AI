import { describe, expect, it } from 'vitest';
import { audienceSpec, fits, GROUPS } from '../../supabase/functions/_shared/adAudience';
import { ADS_TARGET } from '../utils/roseFiles/adsTarget';
import { buildManageAdsTool } from './manageAds';
describe('who sees the ad', () => {
  it('takes only names that carry the asked word', () => { expect(fits('E-commerce', 'E-commerce')).toBe(true); expect(fits('parenting', 'Parenting (children)')).toBe(true); expect(fits('online shopping seller', 'Consumer electronics retailers')).toBe(false); });
  it('joins groups and interests with OR, keeps the country without cities', () => {
    const s = audienceSpec({ behaviors: [{ id: '1', name: 'a' }], interests: [{ id: '2', name: 'b' }], cities: [], missing: [] }) as any;
    expect(s.flexible_spec).toHaveLength(1); expect(s.geo_locations).toEqual({ countries: ['BD'] }); expect(audienceSpec(null)).toEqual({ geo_locations: { countries: ['BD'] } });
    expect((audienceSpec({ behaviors: [], interests: [], cities: [{ key: '9', name: 'Dhaka', radius: 17 }], missing: [], gender: 'women' }) as any)).toMatchObject({ genders: [2], geo_locations: { cities: [{ key: '9' }] } });
  });
  it('tool, guide and server speak of the same groups', () => { const e = (buildManageAdsTool() as any).parameters.properties.audience.properties.groups.items.enum; expect(e).toEqual(Object.keys(GROUPS)); for (const g of e) expect(ADS_TARGET).toContain(g); });
});
