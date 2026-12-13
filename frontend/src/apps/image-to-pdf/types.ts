export type PageSizePreset = "a4" | "letter" | "legal" | "fit";
export type OrientationMode = "auto" | "portrait" | "landscape";
export type ImageFitMode = "contain" | "cover";
export type WatermarkStyle = "diagonal-tiled" | "center-emblem" | "dual-stamp";
export type BrandFrameTheme = "ocean" | "midnight";

export interface ImagePageItem {
  id: string;
  file: File;
  fileName: string;
  title: string;
  previewUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  rotation: 0 | 90 | 180 | 270;
}

export interface PdfExportSettings {
  pageSize: PageSizePreset;
  orientation: OrientationMode;
  imageFit: ImageFitMode;
  marginPt: number;
  watermarkStyle: WatermarkStyle;
  watermarkOpacity: number;
  outputFileName: string;
  brandTheme: BrandFrameTheme;
}

export interface GeneratedPdfResult {
  bytes: Uint8Array;
  pageCount: number;
  sizeBytes: number;
  fileName: string;
}
