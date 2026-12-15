"""Camera frame (sent by the browser) -> pose model (OpenVINO) -> compression counter.

The model finds body keypoints on-device via Intel OpenVINO (NPU / GPU / CPU).
CompressionCounter turns shoulder/torso vertical motion into compressions and rate.
Also returns normalized keypoints so the browser can render a live pose skeleton.
"""
import os
import sys
import time

MODEL_NAMES = ("yolo26n-pose", "yolo11n-pose")  # first that works is used
NOSE, LEFT_EYE, RIGHT_EYE, LEFT_EAR, RIGHT_EAR = 0, 1, 2, 3, 4
LEFT_SHOULDER, RIGHT_SHOULDER = 5, 6
LEFT_ELBOW, RIGHT_ELBOW, LEFT_WRIST, RIGHT_WRIST = 7, 8, 9, 10


class CompressionCounter:
    """Counts one compression each time shoulders/upper-torso push down, then recoil up.

    Vertical position is normalized by shoulder width (scale), so distance from the
    camera affects sensitivity less. Includes gentle baseline drift adaptation so
    shifting posture never locks the state machine.
    """

    def __init__(self, thr=0.028, smooth=0.55, min_dt=0.24):
        self.thr, self.a, self.min_dt = thr, smooth, min_dt
        self.v = None
        self.state = "top"  # top = waiting for downward push, bottom = waiting for recoil
        self.ref = None
        self.count = 0
        self.times = []
        self.last_count_t = -10.0

    def update(self, y, scale, t):
        v = y / max(scale, 1.0)
        self.v = v if self.v is None else self.a * v + (1.0 - self.a) * self.v
        v = self.v
        if self.ref is None:
            self.ref = v
        # Gentle drift toward current position so slow posture shifts don't stall counting
        self.ref += (v - self.ref) * 0.018
        if self.state == "top":
            if v > self.ref + self.thr:  # image y grows downward
                self.state, self.ref = "bottom", v
            else:
                self.ref = min(self.ref, v)
        else:
            if v < self.ref - self.thr:
                self.state, self.ref = "top", v
                if t - self.last_count_t >= self.min_dt:
                    self.last_count_t = t
                    self.count += 1
                    self.times.append(t)
                    return True
            else:
                self.ref = max(self.ref, v)
        return False

    def rate(self, now, window=8):
        """Compressions per minute from recent compressions; 0 if paused > 2.2 s."""
        if len(self.times) < 2 or now - self.times[-1] > 2.2:
            return 0
        r = self.times[-window:]
        dt = r[-1] - r[0]
        return round(60 * (len(r) - 1) / dt) if dt > 0.05 else 0


def pick_devices():
    """OpenVINO devices in order of preference: NPU, then Intel GPU, then CPU."""
    from openvino import Core
    found = Core().available_devices
    return [d for d in ("NPU", "GPU") if d in found] + ["CPU"]


def load_model():
    from ultralytics import YOLO
    for name in MODEL_NAMES:
        try:
            folder = f"{name}_openvino_model"
            if not os.path.isdir(folder):
                YOLO(f"{name}.pt").export(format="openvino")
            return YOLO(folder, task="pose"), name
        except Exception as e:
            print(f"[counter] could not load {name}: {e}", file=sys.stderr)
    raise RuntimeError("No pose model could be loaded. See README, step 'Export the model'.")


_CACHE = {}


def _setup():
    import logging
    import numpy as np
    logging.getLogger("ultralytics").addFilter(lambda r: "deprecated" not in r.getMessage())
    model, name = load_model()
    names = {"NPU": ["npu", "intel:npu"], "GPU": ["xpu", "intel:gpu"], "CPU": ["cpu", "intel:cpu"]}
    dummy = np.zeros((320, 320, 3), dtype=np.uint8)
    for dev in pick_devices():
        for arg in names[dev]:
            try:
                model.predict(dummy, imgsz=320, verbose=False, device=arg)
                print(f"[counter] model={name} device={dev} (arg '{arg}')")
                return model, dev, arg
            except Exception as e:
                print(f"[counter] {dev} with '{arg}' failed: {e}", file=sys.stderr)
    raise RuntimeError("No OpenVINO device worked.")


class Pose:
    """One per connection. process(jpeg_bytes) -> dict for the game. Nothing is saved."""

    def __init__(self):
        if not _CACHE:
            _CACHE["m"] = _setup()
        self.model, self.device, self.arg = _CACHE["m"]
        self.counter = CompressionCounter()
        self.t0 = time.time()
        self.ema_width = None

    def process(self, data):
        import cv2
        import numpy as np
        frame = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
        now, visible, latency, kps = time.time() - self.t0, False, 0, []
        if frame is not None:
            fh, fw = frame.shape[:2]
            s = time.perf_counter()
            res = self.model.predict(frame, imgsz=320, verbose=False, device=self.arg)[0]
            latency = round((time.perf_counter() - s) * 1000)
            if res.keypoints is not None and len(res.boxes):
                best = int(res.boxes.conf.argmax())
                xy = res.keypoints.xy[best].cpu().numpy()
                cf = res.keypoints.conf[best].cpu().numpy() if res.keypoints.conf is not None else [1.0] * 17
                # Normalized upper-body keypoints (0..10) for live skeleton overlay
                for idx in range(min(11, len(xy))):
                    if cf[idx] > 0.25:
                        kps.append([round(float(xy[idx][0]) / fw, 3), round(float(xy[idx][1]) / fh, 3)])
                    else:
                        kps.append(None)

                ls_ok, rs_ok = cf[LEFT_SHOULDER] > 0.28, cf[RIGHT_SHOULDER] > 0.28
                if ls_ok and rs_ok:
                    w = abs(float(xy[LEFT_SHOULDER][0] - xy[RIGHT_SHOULDER][0]))
                    if w > 8:
                        self.ema_width = w if self.ema_width is None else 0.3 * w + 0.7 * self.ema_width
                    y = float(xy[LEFT_SHOULDER][1] + xy[RIGHT_SHOULDER][1]) / 2.0
                    if self.ema_width and self.ema_width > 8:
                        visible = True
                        self.counter.update(y, self.ema_width, now)
                elif (ls_ok or rs_ok) and self.ema_width and self.ema_width > 8:
                    # Single visible shoulder fallback when leaning forward over a pillow
                    y = float(xy[LEFT_SHOULDER][1] if ls_ok else xy[RIGHT_SHOULDER][1])
                    visible = True
                    self.counter.update(y, self.ema_width, now)
                elif cf[NOSE] > 0.35 and self.ema_width and self.ema_width > 8:
                    # Nose vertical tracking fallback if arms occlude shoulders
                    visible = True
                    self.counter.update(float(xy[NOSE][1]), self.ema_width, now)
        return {
            "count": self.counter.count,
            "rate": self.counter.rate(now),
            "device": self.device,
            "latency_ms": latency,
            "visible": visible,
            "state": self.counter.state,
            "kps": kps,
        }
