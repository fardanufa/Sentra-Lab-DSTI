const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const CAPTCHA_LENGTH = 5;

export function generateCaptchaChallenge() {
  const chars = [];
  for (let i = 0; i < CAPTCHA_LENGTH; i += 1) {
    const idx = Math.floor(Math.random() * CAPTCHA_CHARS.length);
    chars.push({
      char: CAPTCHA_CHARS[idx],
      rotate: Math.round((Math.random() - 0.5) * 28),
      yOffset: Math.round((Math.random() - 0.5) * 8),
    });
  }
  const lines = [0, 1, 2].map(() => ({
    x1: Math.round(Math.random() * 24),
    y1: Math.round(8 + Math.random() * 28),
    x2: Math.round(116 + Math.random() * 24),
    y2: Math.round(8 + Math.random() * 28),
    cx: Math.round(50 + Math.random() * 40),
    cy: Math.round(6 + Math.random() * 32),
  }));
  return {
    code: chars.map((c) => c.char).join(''),
    chars,
    lines,
  };
}
