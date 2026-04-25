#!/usr/bin/env python3
"""
用法: python detect_camera.py [model]
从 stdin 读取 base64 帧（每行一帧），stdout 输出:
  {"detections": [{"label": "person", "confidence": 0.92, "bbox": [x1,y1,x2,y2]}], "annotated_frame": "<base64>"}
"""
import sys
import json
import base64
import numpy as np

def main():
    model_name = sys.argv[1] if len(sys.argv) > 1 else "yolov8n"

    try:
        import cv2
        from ultralytics import YOLO
        import logging
        logging.getLogger('ultralytics').setLevel(logging.WARNING)
        model = YOLO(f"{model_name}.pt", verbose=False)

        for line in sys.stdin:
            line = line.strip()
            if not line:
                continue

            try:
                img_data = base64.b64decode(line)
                nparr = np.frombuffer(img_data, np.uint8)
                frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

                if frame is None:
                    print(json.dumps({"error": "Failed to decode frame"}), flush=True)
                    continue

                results = model(frame, verbose=False)
                annotated = results[0].plot()

                detections = []
                for box in results[0].boxes:
                    label = results[0].names[int(box.cls[0])]
                    confidence = float(box.conf[0])
                    bbox = [round(float(x), 2) for x in box.xyxy[0].tolist()]
                    detections.append({
                        "label": label,
                        "confidence": round(confidence, 4),
                        "bbox": bbox
                    })

                _, buffer = cv2.imencode('.jpg', annotated, [cv2.IMWRITE_JPEG_QUALITY, 80])
                annotated_b64 = base64.b64encode(buffer).decode('utf-8')

                print(json.dumps({
                    "detections": detections,
                    "annotated_frame": annotated_b64
                }), flush=True)

            except Exception as e:
                print(json.dumps({"error": str(e)}), flush=True)

    except ImportError as e:
        print(json.dumps({"error": f"Missing dependency: {e}. Run: pip install ultralytics opencv-python"}), flush=True)
        sys.exit(1)

if __name__ == "__main__":
    main()
