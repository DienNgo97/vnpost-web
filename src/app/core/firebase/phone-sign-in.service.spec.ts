import { PhoneSignInService } from './phone-sign-in.service';

describe('PhoneSignInService.toE164', () => {
  it('turns local Vietnamese numbers into +84 form', () => {
    expect(PhoneSignInService.toE164('0901 234 567')).toBe('+84901234567');
    expect(PhoneSignInService.toE164('901234567')).toBe('+84901234567');
    expect(PhoneSignInService.toE164('84901234567')).toBe('+84901234567');
    expect(PhoneSignInService.toE164('+84901234567')).toBe('+84901234567');
  });
});
