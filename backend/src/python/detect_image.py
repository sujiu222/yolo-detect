#!/usr/bin/env python3
"""
用法: python detect_image.py <image_path> <output_path> [model]
stdout 输出 JSON:
{
  "success": true,
  "detections": [{"label": "person", "confidence": 0.92, "bbox": [x1,y1,x2,y2]}],
  "count": 1,
  "result_image": "<output_path>"
}
"""
import sys
import json
import os

def main():
    if len(sys.argv) < 3:
        print(json.dumps({"success": False, "error": "Usage: detect_image.py <image_path> <output_path> [model]"}))
        sys.exit(1)

    image_path = sys.argv[1]
    output_path = sys.argv[2]
    model_name = sys.argv[3] if len(sys.argv) > 3 else "yolov8n"

    if not os.path.exists(image_path):
        print(json.dumps({"success": False, "error": f"Image not found: {image_path}"}))
        sys.exit(1)

    try:
        from ultralytics import YOLO
        import logging
        logging.getLogger('ultralytics').setLevel(logging.WARNING)
        model = YOLO(f"{model_name}.pt", verbose=False)
        results = model(image_path, verbose=False)

        detections = []
        for result in results:
            for box in result.boxes:
                label = result.names[int(box.cls[0])]
                confidence = float(box.conf[0])
                bbox = [float(x) for x in box.xyxy[0].tolist()]
                detections.append({
                    "label": label,
                    "confidence": round(confidence, 4),
                    "bbox": [round(x, 2) for x in bbox]
                })
            result.save(filename=output_path)

        print(json.dumps({
            "success": True,
            "detections": detections,
            "count": len(detections),
            "result_image": output_path
        }))

    except ImportError:
        print(json.dumps({"success": False, "error": "ultralytics not installed. Run: pip install ultralytics"}))
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"success": False, "error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    main()
