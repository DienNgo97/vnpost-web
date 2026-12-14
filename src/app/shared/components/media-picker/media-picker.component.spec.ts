import { MediaPickerComponent } from './media-picker.component';

function file(name: string, type: string, size: number): File {
  const f = new File(['x'], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
}

describe('MediaPickerComponent.validate', () => {
  it('accepts small images and videos', () => {
    expect(MediaPickerComponent.validate([file('a.jpg', 'image/jpeg', 1000), file('b.mp4', 'video/mp4', 20e6)])).toBe('');
  });

  it('rejects other file types', () => {
    expect(MediaPickerComponent.validate([file('a.pdf', 'application/pdf', 10)])).toContain('a.pdf');
  });

  it('rejects images over 5 MB', () => {
    expect(MediaPickerComponent.validate([file('big.png', 'image/png', 6 * 1024 * 1024)])).toContain('big.png');
  });

  it('rejects more than 10 files', () => {
    const many = Array.from({ length: 11 }, (_, i) => file(`${i}.jpg`, 'image/jpeg', 10));
    expect(MediaPickerComponent.validate(many)).toContain('10');
  });
});
