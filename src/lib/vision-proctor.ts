import {
  FaceLandmarker,
  FilesetResolver,
  ObjectDetector,
} from "@mediapipe/tasks-vision";

export interface VisionFrameStatus {
  faceDetected: boolean;
  faceCount: number;
  faceTarget: { x: number; y: number } | null;
  gazeOffScreen: boolean;
  gazeLabel: string;
  detectedDevices: { label: string; score: number }[];
  personCount: number;
}

const PROHIBITED_OBJECTS = new Set([
  "cell phone",
  "laptop",
  "remote",
  "book",
  "tv",
  "keyboard",
]);

export class VisionProctorEngine {
  private faceLandmarker: FaceLandmarker | null = null;
  private objectDetector: ObjectDetector | null = null;
  private lastObjectCheckAt = 0;
  private lastObjects: { label: string; score: number }[] = [];
  private lastPersonCount = 1;

  async init(): Promise<void> {
    const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");

    const [face, obj] = await Promise.all([
      FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "/mediapipe/models/face_landmarker.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numFaces: 2,
        minFaceDetectionConfidence: 0.5,
        minFacePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: true,
      }).catch(() =>
        FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/mediapipe/models/face_landmarker.task",
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          numFaces: 2,
          outputFaceBlendshapes: true,
          outputFacialTransformationMatrixes: true,
        })
      ),
      ObjectDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "/mediapipe/models/efficientdet_lite0.tflite",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        scoreThreshold: 0.48,
        maxResults: 6,
      }).catch(() =>
        ObjectDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/mediapipe/models/efficientdet_lite0.tflite",
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          scoreThreshold: 0.48,
          maxResults: 6,
        })
      ),
    ]);

    this.faceLandmarker = face;
    this.objectDetector = obj;
  }

  analyzeFrame(video: HTMLVideoElement, timestampMs: number): VisionFrameStatus {
    if (!this.faceLandmarker || video.readyState < 2) {
      return {
        faceDetected: true,
        faceCount: 1,
        faceTarget: null,
        gazeOffScreen: false,
        gazeLabel: "Initializing",
        detectedDevices: [],
        personCount: 1,
      };
    }

    const faceResult = this.faceLandmarker.detectForVideo(video, timestampMs);
    const faceCount = faceResult.faceLandmarks?.length ?? 0;

    let faceTarget: { x: number; y: number } | null = null;
    let gazeOffScreen = false;
    let gazeLabel = "Centered";

    if (faceCount === 0) {
      gazeOffScreen = true;
      gazeLabel = "No Face Visible";
    } else {
      const landmarks = faceResult.faceLandmarks[0];
      const nose = landmarks[1] ?? landmarks[4];
      if (nose) {
        // Mirror X so moving right in webcam maps to +1 (character looks right)
        faceTarget = {
          x: Math.max(-1, Math.min(1, (0.5 - nose.x) * 2.4)),
          y: Math.max(-1, Math.min(1, (0.5 - nose.y) * 2.4)),
        };
      }

      // Check 3D head orientation from transformation matrix (column-major Z forward axis m[8..10])
      const matrixData = faceResult.facialTransformationMatrixes?.[0]?.data;
      let headTurnedDir = "";
      if (matrixData && matrixData.length >= 11) {
        const forwardX = matrixData[8];
        const forwardY = matrixData[9];
        if (forwardX > 0.42) headTurnedDir = "Head Turned Right";
        else if (forwardX < -0.42) headTurnedDir = "Head Turned Left";
        else if (forwardY > 0.36) headTurnedDir = "Head Tilted Up";
        else if (forwardY < -0.34) headTurnedDir = "Head Looking Down";
      }

      // Check eye iris gaze blendshapes
      const shapes = faceResult.faceBlendshapes?.[0]?.categories;
      let eyeGazeDir = "";
      if (shapes && shapes.length > 0) {
        const scoreOf = (name: string) =>
          shapes.find((c) => c.categoryName === name)?.score ?? 0;

        const lookLeft = Math.max(
          scoreOf("eyeLookOutLeft"),
          scoreOf("eyeLookInRight")
        );
        const lookRight = Math.max(
          scoreOf("eyeLookInLeft"),
          scoreOf("eyeLookOutRight")
        );
        const lookUp = Math.max(
          scoreOf("eyeLookUpLeft"),
          scoreOf("eyeLookUpRight")
        );
        const lookDown = Math.max(
          scoreOf("eyeLookDownLeft"),
          scoreOf("eyeLookDownRight")
        );

        if (lookLeft > 0.62) eyeGazeDir = "Eyes Off-Screen (Left)";
        else if (lookRight > 0.62) eyeGazeDir = "Eyes Off-Screen (Right)";
        else if (lookUp > 0.65) eyeGazeDir = "Eyes Off-Screen (Up)";
        else if (lookDown > 0.68) eyeGazeDir = "Eyes Off-Screen (Down)";
      }

      if (headTurnedDir || eyeGazeDir) {
        gazeOffScreen = true;
        gazeLabel = eyeGazeDir || headTurnedDir;
      }
    }

    // Run ObjectDetector every ~850ms to detect phones, laptops, books, or multiple people
    if (this.objectDetector && timestampMs - this.lastObjectCheckAt >= 850) {
      this.lastObjectCheckAt = timestampMs;
      const objResult = this.objectDetector.detectForVideo(video, timestampMs);
      const devices: { label: string; score: number }[] = [];
      let people = 0;

      for (const det of objResult.detections ?? []) {
        const cat = det.categories?.[0];
        if (!cat) continue;
        const name = cat.categoryName.toLowerCase();
        const score = cat.score ?? 0;
        if (name === "person" && score >= 0.55) {
          people += 1;
        } else if (PROHIBITED_OBJECTS.has(name) && score >= 0.48) {
          devices.push({ label: name, score: Math.round(score * 100) });
        }
      }

      this.lastObjects = devices;
      this.lastPersonCount = Math.max(1, people);
    }

    return {
      faceDetected: faceCount > 0,
      faceCount,
      faceTarget,
      gazeOffScreen,
      gazeLabel,
      detectedDevices: this.lastObjects,
      personCount: this.lastPersonCount,
    };
  }

  dispose(): void {
    this.faceLandmarker?.close();
    this.objectDetector?.close();
    this.faceLandmarker = null;
    this.objectDetector = null;
  }
}
