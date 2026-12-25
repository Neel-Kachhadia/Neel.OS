# A gentle depth map for one painted, cut-out piece (used by petal2-kit.py): a small open model (Depth Anything V2 Small, Apache 2.0) runs here on this PC,
# nothing is sent anywhere. 1 is nearest, 0 is furthest, only inside the piece.   python scripts/witness/depth.py in.png out.png     to look at one
import sys, cv2, numpy as np
_m = None
def depth(c, size=518, smooth=0.006):
    """c: BGRA 0..1, straight alpha"""
    global _m; import torch, torch.nn.functional as F
    if _m is None:
        from transformers import AutoModelForDepthEstimation; torch.set_num_threads(4); _m = AutoModelForDepthEstimation.from_pretrained('depth-anything/Depth-Anything-V2-Small-hf').eval()
    H, W = c.shape[:2]; a = c[..., 3:]; im = c[..., :3] * a + np.array([0.30, 0.30, 0.28]) * (1 - a); k = size / max(H, W); h, w = (max(14, round(v * k / 14) * 14) for v in (H, W))
    x = torch.from_numpy(cv2.resize(im[..., ::-1].astype(np.float32), (w, h), interpolation=cv2.INTER_AREA).copy()).permute(2, 0, 1)[None]; x = (x - torch.tensor([.485, .456, .406])[None, :, None, None]) / torch.tensor([.229, .224, .225])[None, :, None, None]
    with torch.no_grad(): d = _m(pixel_values=x).predicted_depth[0].numpy()
    d = cv2.resize(d, (W, H), interpolation=cv2.INTER_CUBIC); m = a[..., 0] > 0.6; lo, hi = np.percentile(d[m], (2, 98)); d = np.clip((d - lo) / (hi - lo + 1e-6), 0, 1).astype(np.float32)
    # inside the piece only: its edge must not fall off to the ground behind it
    s = max(1.0, smooth * max(H, W)); e = cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=max(1, int(s * 0.8))).astype(np.float32); n = cv2.GaussianBlur(d * e, (0, 0), s) / np.maximum(cv2.GaussianBlur(e, (0, 0), s), 1e-4); far = cv2.GaussianBlur(d * e, (0, 0), s * 6) / np.maximum(cv2.GaussianBlur(e, (0, 0), s * 6), 1e-6); t = np.clip(cv2.GaussianBlur(e, (0, 0), s) * 4, 0, 1); return np.clip(n * t + far * (1 - t), 0, 1)
if __name__ == '__main__':
    im = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; im = im if im.shape[2] == 4 else np.dstack([im, np.ones(im.shape[:2], np.float32)]); cv2.imwrite(sys.argv[2], (depth(im) * 255).astype(np.uint8))
