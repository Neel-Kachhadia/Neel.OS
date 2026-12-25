# The runner seen from behind (rb.webp, shared with the old film, which stays as it is): a copy for the opening with the investigator's brown hat.
import cv2, numpy as np
a = cv2.imread('public/lab/witness/rb.webp', -1).astype(np.float32); n = 8; w = a.shape[1] // n
for i in range(n):
    f = a[:, i * w:(i + 1) * w]; top = np.argmax((f[..., 3] > 128).any(1)); r = f[top:top + 42, :, :3]; sat = r.max(2) - r.min(2); k = np.clip((70 - sat) / 25, 0, 1)[..., None] * np.clip((r.max(2) - 50) / 30, 0, 1)[..., None]
    r[:] = r * (1 - k) + np.clip(r * np.array([0.52, 0.69, 0.88], np.float32), 0, 255) * k
cv2.imwrite('public/lab/witness/petal2/rb.webp', a.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
