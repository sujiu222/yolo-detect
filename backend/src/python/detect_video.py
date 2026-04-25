#!/usr/bin/env python3
"""
用法: python detect_video.py <video_path> <output_path> [model]
stdout 逐行输出:
  {"progress": 45}
  {"progress": 100, "success": true, "frame_count": 120, "result_video": "<output_path>"}
"""
import sys
import json
import os

def main():
    if len(sys.argv) < 3:
        print(json.dumps({"success": False, "error": "Usage: detect_video.py <video_path> <output_path> [model]"}))
        sys.exit(1)

    video_path = sys.argv[1]
    output_path = sys.argv[2]
    model_name = sys.argv[3] if len(sys.argv) > 3 else "yolov8n"

    if not os.path.exists(video_path):
        print(json.dumps({"success": False, "error": f"Video not found: {video_path}"}))
        sys.exit(1)

    try:
        import cv2
        from ultralytics import YOLO
        import logging
        logging.getLogger('ultralytics').setLevel(logging.WARNING)
        model = YOLO(f"{model_name}.pt", verbose=False)
        cap = cv2.VideoCapture(video_path)

        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS) or 25
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))

        frame_count = 0
        last_progress = -1

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            results = model(frame, verbose=False)
            annotated = results[0].plot()
            out.write(annotated)

            frame_count += 1
            if total_frames > 0:
                progress = int(frame_count / total_frames * 99)
            else:
                progress = 0

            if progress != last_progress:
                print(json.dumps({"progress": progress}), flush=True)
                last_progress = progress

        cap.release()
        out.release()

        print(json.dumps({
            "progress": 100,
            "success": True,
            "frame_count": frame_count,
            "result_video": output_path
        }), flush=True)

    except ImportError as e:
        print(json.dumps({"success": False, "error": f"Missing dependency: {e}. Run: pip install ultralytics opencv-python"}))
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"success": False, "error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    main()
