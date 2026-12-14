import { Injectable } from '@angular/core';

import { environment } from '../../../environments/environment';

type ConfirmationResult = import('firebase/auth').ConfirmationResult;

/**
 * Phone sign-in through Firebase Auth (SMS code). The Firebase SDK is loaded only when used.
 * The resulting Firebase ID token is sent to map-service, which verifies it with Firebase Admin.
 */
@Injectable({ providedIn: 'root' })
export class PhoneSignInService {
  private confirmation: ConfirmationResult | null = null;

  get configured(): boolean {
    return !!environment.firebase.apiKey;
  }

  /** @param phone in E.164 form, e.g. +84901234567 */
  async sendCode(phone: string, recaptchaContainerId: string): Promise<void> {
    const { initializeApp, getApps } = await import('firebase/app');
    const { getAuth, RecaptchaVerifier, signInWithPhoneNumber } = await import('firebase/auth');
    const app = getApps()[0] ?? initializeApp(environment.firebase);
    const auth = getAuth(app);
    auth.languageCode = 'vi';
    const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, { size: 'invisible' });
    this.confirmation = await signInWithPhoneNumber(auth, phone, verifier);
  }

  /** @returns the Firebase ID token for map-service */
  async confirm(code: string): Promise<string> {
    if (!this.confirmation) {
      throw new Error('Request a code first');
    }
    const credential = await this.confirmation.confirm(code);
    return credential.user.getIdToken();
  }

  /** Accepts 0901234567, 901234567 or +84901234567 and returns +84901234567. */
  static toE164(input: string): string {
    const digits = input.replace(/[^\d+]/g, '');
    if (digits.startsWith('+')) {
      return digits;
    }
    if (digits.startsWith('84')) {
      return `+${digits}`;
    }
    return `+84${digits.replace(/^0/, '')}`;
  }
}
