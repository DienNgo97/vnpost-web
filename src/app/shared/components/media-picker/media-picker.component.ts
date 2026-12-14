import { Component, EventEmitter, Output } from '@angular/core';
import { concatMap, from, map, toArray } from 'rxjs';

import { MapApiService } from '../../../api/map-api.service';

const IMAGE_MAX = 5 * 1024 * 1024;
const VIDEO_MAX = 30 * 1024 * 1024;
const ACCEPT = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];

/** Uploads photos and short videos to MinIO and emits their media ids. */
@Component({
  selector: 'app-media-picker',
  template: `
    <label class="picker">
      Ảnh / video ngắn (tối đa 10 tệp; ảnh 5 MB, video 30 MB)
      <input type="file" multiple [attr.accept]="accept" (change)="onFiles($any($event.target).files)" [disabled]="uploading" />
    </label>
    <p class="status" *ngIf="uploading">Đang tải lên…</p>
    <p class="status" *ngIf="!uploading && ids.length">Đã tải lên {{ ids.length }} tệp.</p>
    <p class="error" *ngIf="error">{{ error }}</p>
  `,
  styles: [
    `
      .picker { display: flex; flex-direction: column; gap: 4px; }
      .status { margin: 4px 0 0; color: var(--text-secondary); }
      .error { margin: 4px 0 0; color: var(--danger); }
    `,
  ],
})
export class MediaPickerComponent {
  @Output() readonly mediaIds = new EventEmitter<number[]>();
  readonly accept = ACCEPT.join(',');
  ids: number[] = [];
  uploading = false;
  error = '';

  constructor(private readonly api: MapApiService) {}

  onFiles(list: FileList | null): void {
    const files = Array.from(list ?? []);
    this.error = MediaPickerComponent.validate(files);
    if (this.error || files.length === 0) {
      return;
    }
    this.uploading = true;
    from(files)
      .pipe(
        concatMap((file) =>
          this.api.createUpload(file.type, file.size).pipe(
            concatMap((ticket) => this.api.uploadFile(ticket, file).pipe(map(() => ticket.mediaId))),
          ),
        ),
        toArray(),
      )
      .subscribe({
        next: (ids) => {
          this.ids = ids;
          this.mediaIds.emit(ids);
          this.uploading = false;
        },
        error: () => {
          this.error = 'Tải tệp lên không thành công.';
          this.uploading = false;
        },
      });
  }

  static validate(files: File[]): string {
    if (files.length > 10) {
      return 'Chỉ chọn tối đa 10 tệp.';
    }
    for (const f of files) {
      if (!ACCEPT.includes(f.type)) {
        return `Không hỗ trợ tệp ${f.name}.`;
      }
      const max = f.type.startsWith('video/') ? VIDEO_MAX : IMAGE_MAX;
      if (f.size > max) {
        return `Tệp ${f.name} quá lớn.`;
      }
    }
    return '';
  }
}
