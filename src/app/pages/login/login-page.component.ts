import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/auth/auth.service';
import { PhoneSignInService } from '../../core/firebase/phone-sign-in.service';

type Method = 'email' | 'phone';
type Step = 'enter' | 'code';

@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.component.html',
  styleUrls: ['./login-page.component.scss'],
})
export class LoginPageComponent {
  method: Method = 'email';
  step: Step = 'enter';
  identifier = '';
  code = '';
  busy = false;
  error = '';
  info = '';

  constructor(
    private readonly auth: AuthService,
    readonly phone: PhoneSignInService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}

  choose(method: Method): void {
    this.method = method;
    this.step = 'enter';
    this.identifier = '';
    this.code = '';
    this.error = '';
    this.info = '';
  }

  async sendCode(): Promise<void> {
    this.error = '';
    this.busy = true;
    try {
      if (this.method === 'email') {
        await new Promise<void>((resolve, reject) =>
          this.auth.requestEmailCode(this.identifier.trim()).subscribe({ next: () => resolve(), error: reject }),
        );
        this.info = `Đã gửi mã 6 số tới ${this.identifier.trim()}. Mã có hiệu lực 5 phút.`;
      } else {
        await this.phone.sendCode(PhoneSignInService.toE164(this.identifier), 'recaptcha-container');
        this.info = 'Đã gửi mã qua SMS.';
      }
      this.step = 'code';
    } catch (err) {
      this.error = describe(err);
    } finally {
      this.busy = false;
    }
  }

  async verify(): Promise<void> {
    this.error = '';
    this.busy = true;
    try {
      if (this.method === 'email') {
        await new Promise((resolve, reject) =>
          this.auth.verifyEmail(this.identifier.trim(), this.code.trim()).subscribe({ next: resolve, error: reject }),
        );
      } else {
        const idToken = await this.phone.confirm(this.code.trim());
        await new Promise((resolve, reject) => this.auth.verifyPhone(idToken).subscribe({ next: resolve, error: reject }));
      }
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/map';
      await this.router.navigateByUrl(returnUrl);
    } catch (err) {
      this.error = describe(err);
    } finally {
      this.busy = false;
    }
  }
}

function describe(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    switch (err.status) {
      case 400:
        return 'Thông tin chưa hợp lệ, vui lòng kiểm tra lại.';
      case 401:
        return 'Mã không đúng hoặc đã hết hạn.';
      case 429:
        return 'Bạn đã thử quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.';
      case 503:
        return 'Đăng nhập bằng số điện thoại chưa được cấu hình.';
      case 0:
        return 'Không kết nối được máy chủ.';
    }
  }
  return 'Có lỗi xảy ra, vui lòng thử lại.';
}
