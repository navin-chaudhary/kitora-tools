"use client";

import { useCallback, useRef, useState } from "react";
import QRCode from "qrcode";
import JsBarcode from "jsbarcode";
import type { Tool } from "@/lib/tools/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { downloadDataUrl } from "@/lib/utils";
import {
  ActionBar,
  CodeInput,
  ErrorBox,
  PanelLabel,
  ToolPanel,
  useCopyDownload,
} from "./shared";

export function ImageTools({ tool }: { tool: Tool }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barcodeRef = useRef<SVGSVGElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [outputUrl, setOutputUrl] = useState("");
  const [barcodeSvg, setBarcodeSvg] = useState("");
  const [error, setError] = useState("");
  const [text, setText] = useState("https://kitora.app");
  const [quality, setQuality] = useState(0.8);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [blurAmount, setBlurAmount] = useState(4);
  const [rotateDeg, setRotateDeg] = useState(90);
  const { copy } = useCopyDownload(`${tool.slug}.png`);

  const action = String(tool.config?.action ?? "compress");
  const toFormat = String(tool.config?.to ?? "image/jpeg");

  const loadImage = useCallback((f: File) => {
    setFile(f);
    setError("");
    const url = URL.createObjectURL(f);
    setPreview(url);
    setOutputUrl("");
  }, []);

  const processImage = useCallback(async () => {
    if (!file || !canvasRef.current) {
      setError("Please upload an image first.");
      return;
    }
    setError("");
    const img = new Image();
    img.src = preview;
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("Failed to load image"));
    });
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = img.width;
    let h = img.height;
    if (action === "resize") {
      w = width;
      h = height;
    }
    canvas.width = w;
    canvas.height = h;

    if (action === "blur") {
      ctx.filter = `blur(${blurAmount}px)`;
    } else {
      ctx.filter = "none";
    }

    if (action === "rotate") {
      canvas.width = h;
      canvas.height = w;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotateDeg * Math.PI) / 180);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
    } else if (action === "flip") {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w, h);
    } else {
      ctx.drawImage(img, 0, 0, w, h);
    }

    const mime = action === "convert" ? (toFormat.startsWith("image/") ? toFormat : `image/${toFormat}`) : "image/jpeg";
    const q = action === "compress" ? quality : 0.92;
    const dataUrl = canvas.toDataURL(mime, q);
    setOutputUrl(dataUrl);
  }, [file, preview, action, width, height, quality, blurAmount, rotateDeg, toFormat]);

  const generateQr = useCallback(async () => {
    setError("");
    try {
      const url = await QRCode.toDataURL(text, { width: 256, margin: 2 });
      setOutputUrl(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "QR generation failed");
    }
  }, [text]);

  const generateBarcode = useCallback(() => {
    setError("");
    try {
      if (!barcodeRef.current) return;
      JsBarcode(barcodeRef.current, text || "123456789", {
        format: "CODE128",
        displayValue: true,
        width: 2,
        height: 80,
      });
      const svg = barcodeRef.current.outerHTML;
      setBarcodeSvg(svg);
      const blob = new Blob([svg], { type: "image/svg+xml" });
      setOutputUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Barcode generation failed");
    }
  }, [text]);

  const impl = tool.implementation;

  return (
    <ToolPanel className="space-y-4">
      {impl === "image-basic" && (
        <>
          <div className="space-y-2">
            <Label>Upload image</Label>
            <Input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && loadImage(e.target.files[0])} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {action === "resize" && (
              <>
                <div className="space-y-2"><Label>Width</Label><Input type="number" value={width} onChange={(e) => setWidth(+e.target.value)} placeholder="800" /></div>
                <div className="space-y-2"><Label>Height</Label><Input type="number" value={height} onChange={(e) => setHeight(+e.target.value)} placeholder="600" /></div>
              </>
            )}
            {action === "compress" && (
              <div className="space-y-2"><Label>Quality ({quality})</Label><Input type="range" min={0.1} max={1} step={0.05} value={quality} onChange={(e) => setQuality(+e.target.value)} /></div>
            )}
            {action === "blur" && (
              <div className="space-y-2"><Label>Blur ({blurAmount}px)</Label><Input type="range" min={1} max={20} value={blurAmount} onChange={(e) => setBlurAmount(+e.target.value)} /></div>
            )}
            {action === "rotate" && (
              <div className="space-y-2"><Label>Degrees</Label><Input type="number" value={rotateDeg} onChange={(e) => setRotateDeg(+e.target.value)} placeholder="90" /></div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" />
          <div className="grid gap-4 sm:grid-cols-2">
            {preview && <img src={preview} alt="Input" className="max-h-64 rounded-xl border border-border object-contain" />}
            {outputUrl && <img src={outputUrl} alt="Output" className="max-h-64 rounded-xl border border-border object-contain" />}
          </div>
          <ActionBar onRun={processImage} onDownload={() => outputUrl && downloadDataUrl(`${tool.slug}.png`, outputUrl)} hideCopy />
        </>
      )}

      {(impl === "qr" || impl === "barcode") && (
        <>
          <div className="space-y-2">
            <PanelLabel>{impl === "qr" ? "QR content" : "Barcode value"}</PanelLabel>
            <CodeInput value={text} onChange={setText} />
          </div>
          {impl === "barcode" && <svg ref={barcodeRef} className="hidden" />}
          {outputUrl && (
            <div className="flex justify-center">
              {impl === "qr" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={outputUrl} alt="QR code" className="rounded-xl border border-border" />
              ) : (
                <div dangerouslySetInnerHTML={{ __html: barcodeSvg }} />
              )}
            </div>
          )}
          <ActionBar
            onRun={impl === "qr" ? generateQr : generateBarcode}
            onDownload={() => outputUrl && downloadDataUrl(`${tool.slug}.${impl === "qr" ? "png" : "svg"}`, outputUrl)}
            onCopy={() => copy(text)}
          />
        </>
      )}

      {error && <ErrorBox message={error} />}
    </ToolPanel>
  );
}
