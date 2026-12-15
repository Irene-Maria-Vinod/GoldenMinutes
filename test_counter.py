"""Checks CompressionCounter with realistic & subtle shoulder signals (no webcam needed)."""
import math
from counter import CompressionCounter

def run(bpm, secs=20, fps=30, amp=0.14):
    c, n = CompressionCounter(), int(secs * fps)
    for i in range(n):
        t = i / fps
        y = 5 + amp * math.sin(2 * math.pi * bpm / 60 * t)
        c.update(y * 100, 100, t)
    return c, secs

for bpm in (60, 110, 120):
    c, secs = run(bpm)
    exp = bpm / 60 * secs
    assert abs(c.count - exp) <= 2, (bpm, c.count, exp)
    assert abs(c.rate(secs - 0.01) - bpm) <= 6, (bpm, c.rate(secs - 0.01))
    print(f"{bpm} bpm: counted {c.count} (expected ~{exp:.0f}), rate {c.rate(secs - 0.01)}")

# Subtle realistic pillow motion (amp=0.045 shoulder widths) must still count reliably
c, secs = run(110, secs=15, amp=0.045)
assert abs(c.count - (110 / 60 * 15)) <= 3, c.count
print(f"Subtle pillow 110 bpm: counted {c.count}, rate {c.rate(secs - 0.01)}")

# Tiny jitter must not count
c = CompressionCounter()
for i in range(300):
    c.update(5 + 0.008 * math.sin(i), 1, i / 30)
assert c.count == 0, c.count

c, secs = run(110, 10)
assert c.rate(secs + 3) == 0
print("All counter tests passed")
