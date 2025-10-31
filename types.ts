
export interface BoundingBox {
  x_min: number;
  y_min: number;
  x_max: number;
  y_max: number;
}

export interface Detection {
  label: string;
  box: BoundingBox;
}

export interface GeminiResponse {
  person_detected: boolean;
  detections: Detection[];
}

export interface VerificationItem {
  item: string;
  found: boolean;
}

export interface AnalysisResult {
  detections: Detection[];
  verification: VerificationItem[];
  status: 'PASS' | 'FAIL';
}
