"""Serves the game and processes webcam frames sent by the browser.
The browser asks for camera permission, grabs small frames and sends them here over
localhost. Frames are never saved or sent anywhere else.
Run:  uvicorn server:app --host 127.0.0.1 --port 8000
"""
import asyncio
from pathlib import Path

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles

import counter

app = FastAPI()
print("Golden Minutes server v16 started")


@app.middleware("http")
async def no_cache(request, call_next):  # stop the browser showing old copies of the game files
    r = await call_next(request)
    r.headers["Cache-Control"] = "no-store"
    return r


@app.websocket("/ws")
async def ws(sock: WebSocket):
    await sock.accept()
    try:
        await sock.send_json({"status": "loading"})
        pose = await asyncio.to_thread(counter.Pose)  # first run downloads and exports the model
        await sock.send_json({"status": "ready", "device": pose.device})
        while True:
            data = await sock.receive_bytes()
            await sock.send_json(await asyncio.to_thread(pose.process, data))
    except WebSocketDisconnect:
        pass
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"[server] error: {e}")
        try:
            await sock.send_json({"status": "error", "message": str(e)[:160]})
        except Exception:
            pass


@app.get("/health")
def health():
    import importlib.util as u
    return {"version": 16, "missing": [m for m in ("openvino", "ultralytics", "cv2", "numpy") if u.find_spec(m) is None]}


app.mount("/", StaticFiles(directory=Path(__file__).parent / "web", html=True), name="web")
