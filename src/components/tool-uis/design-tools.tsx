"use client";

import { useMemo, useState } from "react";
import type { Tool } from "@/lib/tools/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ActionBar, CodeOutput, PanelLabel, ToolPanel, useCopyDownload } from "./shared";

function PreviewBox({ css, children }: { css: React.CSSProperties; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-border bg-muted/30 p-6">
      <div style={css} className="h-32 w-32 transition-all">
        {children}
      </div>
    </div>
  );
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function luminance(r: number, g: number, b: number) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(c1: string, c2: string) {
  const a = hexToRgb(c1);
  const b = hexToRgb(c2);
  const l1 = luminance(a.r, a.g, a.b);
  const l2 = luminance(b.r, b.g, b.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return ((lighter + 0.05) / (darker + 0.05)).toFixed(2);
}

export function DesignTools({ tool }: { tool: Tool }) {
  const { copy, download } = useCopyDownload(`${tool.slug}.css`);
  const impl = tool.implementation;

  const [color1, setColor1] = useState("#0d9488");
  const [color2, setColor2] = useState("#6366f1");
  const [angle, setAngle] = useState(135);
  const [shadowX, setShadowX] = useState(0);
  const [shadowY, setShadowY] = useState(8);
  const [shadowBlur, setShadowBlur] = useState(24);
  const [shadowSpread] = useState(0);
  const [shadowColor] = useState("rgba(0,0,0,0.25)");
  const [radius] = useState(16);
  const [tl, setTl] = useState(16);
  const [tr, setTr] = useState(16);
  const [br, setBr] = useState(16);
  const [bl, setBl] = useState(16);
  const [glassBlur, setGlassBlur] = useState(12);
  const [glassOpacity, setGlassOpacity] = useState(0.2);
  const [neuLight] = useState("#ffffff");
  const [neuDark] = useState("#d1d9e6");
  const [clipShape, setClipShape] = useState("polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)");
  const [baseSize, setBaseSize] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const [steps, setSteps] = useState(5);
  const [hexInput, setHexInput] = useState("#0d9488");
  const [paletteCount, setPaletteCount] = useState(5);

  const css = useMemo(() => {
    switch (impl) {
      case "gradient":
        return `background: linear-gradient(${angle}deg, ${color1}, ${color2});`;
      case "box-shadow":
        return `box-shadow: ${shadowX}px ${shadowY}px ${shadowBlur}px ${shadowSpread}px ${shadowColor};`;
      case "border-radius":
        return `border-radius: ${tl}px ${tr}px ${br}px ${bl}px;`;
      case "glassmorphism":
        return `background: rgba(255, 255, 255, ${glassOpacity});\nbackdrop-filter: blur(${glassBlur}px);\n-webkit-backdrop-filter: blur(${glassBlur}px);\nborder: 1px solid rgba(255, 255, 255, 0.3);`;
      case "neumorphism":
        return `background: ${neuDark};\nbox-shadow: 8px 8px 16px ${neuDark}, -8px -8px 16px ${neuLight};`;
      case "clip-path":
        return `clip-path: ${clipShape};`;
      case "svg-wave":
        return `<svg viewBox="0 0 1200 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">\n  <path d="M0,64 C300,120 900,0 1200,64 L1200,120 L0,120 Z" fill="${color1}"/>\n</svg>`;
      case "svg-blob":
        return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">\n  <path fill="${color1}" d="M45,-49 C58,-35 58,-12 52,8 C46,28 35,45 16,52 C-3,59 -29,56 -44,42 C-59,28 -63,3 -58,-18 C-53,-39 -39,-56 -20,-61 C-1,-66 32,-63 45,-49 Z" transform="translate(100 100)"/>\n</svg>`;
      case "contrast":
        return `/* Contrast ratio: ${contrastRatio(color1, color2)}:1 */\ncolor: ${color1};\nbackground: ${color2};`;
      case "typography-scale": {
        const sizes = Array.from({ length: steps }, (_, i) => {
          const size = baseSize * Math.pow(ratio, i);
          return `  --step-${i}: ${size.toFixed(2)}px;`;
        });
        return `:root {\n${sizes.join("\n")}\n}`;
      }
      case "color":
      case "color-picker": {
        const { r, g, b } = hexToRgb(hexInput.startsWith("#") ? hexInput : `#${hexInput}`);
        return `hex: ${hexInput}\nrgb: rgb(${r}, ${g}, ${b})\nhsl: /* use color picker for full conversion */`;
      }
      case "palette": {
        const base = hexToRgb(hexInput.startsWith("#") ? hexInput : `#${hexInput}`);
        const lines = Array.from({ length: paletteCount }, (_, i) => {
          const f = 0.5 + (i / paletteCount) * 0.5;
          const r = Math.min(255, Math.round(base.r * f));
          const g = Math.min(255, Math.round(base.g * f));
          const b = Math.min(255, Math.round(base.b * f));
          const hex = `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
          return `--palette-${i}: ${hex};`;
        });
        return `:root {\n${lines.join("\n")}\n}`;
      }
      default:
        return "";
    }
  }, [
    impl, color1, color2, angle, shadowX, shadowY, shadowBlur, shadowSpread, shadowColor,
    tl, tr, br, bl, glassBlur, glassOpacity, neuLight, neuDark, clipShape, baseSize, ratio, steps,
    hexInput, paletteCount,
  ]);

  const previewStyle: React.CSSProperties = useMemo(() => {
    switch (impl) {
      case "gradient":
        return { background: `linear-gradient(${angle}deg, ${color1}, ${color2})`, borderRadius: 12 };
      case "box-shadow":
        return { background: "#fff", boxShadow: `${shadowX}px ${shadowY}px ${shadowBlur}px ${shadowSpread}px ${shadowColor}`, borderRadius: 12 };
      case "border-radius":
        return { background: color1, borderRadius: `${tl}px ${tr}px ${br}px ${bl}px` };
      case "glassmorphism":
        return {
          background: `rgba(255,255,255,${glassOpacity})`,
          backdropFilter: `blur(${glassBlur}px)`,
          border: "1px solid rgba(255,255,255,0.3)",
          borderRadius: 12,
        };
      case "neumorphism":
        return { background: neuDark, boxShadow: `8px 8px 16px ${neuDark}, -8px -8px 16px ${neuLight}`, borderRadius: 12 };
      case "clip-path":
        return { background: color1, clipPath: clipShape };
      case "contrast":
        return { background: color2, color: color1, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, borderRadius: 8 };
      default:
        return { background: color1, borderRadius: 12 };
    }
  }, [impl, color1, color2, angle, shadowX, shadowY, shadowBlur, shadowSpread, shadowColor, tl, tr, br, bl, glassBlur, glassOpacity, neuLight, neuDark, clipShape]);

  return (
    <ToolPanel className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(impl === "gradient" || impl === "contrast" || impl === "svg-wave" || impl === "svg-blob" || impl === "clip-path" || impl === "border-radius" || impl === "neumorphism") && (
          <>
            <div className="space-y-2">
              <Label>Color 1</Label>
              <Input type="color" value={color1} onChange={(e) => setColor1(e.target.value)} />
            </div>
            {(impl === "gradient" || impl === "contrast") && (
              <div className="space-y-2">
                <Label>Color 2</Label>
                <Input type="color" value={color2} onChange={(e) => setColor2(e.target.value)} />
              </div>
            )}
          </>
        )}
        {impl === "gradient" && (
          <div className="space-y-2">
            <Label>Angle ({angle}°)</Label>
            <Input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(+e.target.value)} />
          </div>
        )}
        {impl === "box-shadow" && (
          <>
            <div className="space-y-2"><Label>X</Label><Input type="number" value={shadowX} onChange={(e) => setShadowX(+e.target.value)} placeholder="0" /></div>
            <div className="space-y-2"><Label>Y</Label><Input type="number" value={shadowY} onChange={(e) => setShadowY(+e.target.value)} placeholder="4" /></div>
            <div className="space-y-2"><Label>Blur</Label><Input type="number" value={shadowBlur} onChange={(e) => setShadowBlur(+e.target.value)} placeholder="8" /></div>
          </>
        )}
        {impl === "border-radius" && (
          <>
            <div className="space-y-2"><Label>Top-left</Label><Input type="number" value={tl} onChange={(e) => setTl(+e.target.value)} placeholder="16" /></div>
            <div className="space-y-2"><Label>Top-right</Label><Input type="number" value={tr} onChange={(e) => setTr(+e.target.value)} placeholder="16" /></div>
            <div className="space-y-2"><Label>Bottom-right</Label><Input type="number" value={br} onChange={(e) => setBr(+e.target.value)} placeholder="16" /></div>
            <div className="space-y-2"><Label>Bottom-left</Label><Input type="number" value={bl} onChange={(e) => setBl(+e.target.value)} placeholder="16" /></div>
          </>
        )}
        {impl === "glassmorphism" && (
          <>
            <div className="space-y-2"><Label>Blur</Label><Input type="range" min={0} max={40} value={glassBlur} onChange={(e) => setGlassBlur(+e.target.value)} /></div>
            <div className="space-y-2"><Label>Opacity</Label><Input type="range" min={0} max={1} step={0.05} value={glassOpacity} onChange={(e) => setGlassOpacity(+e.target.value)} /></div>
          </>
        )}
        {(impl === "color" || impl === "color-picker" || impl === "palette") && (
          <>
            <div className="space-y-2">
              <Label>Base color</Label>
              <Input type="color" value={hexInput.startsWith("#") ? hexInput : `#${hexInput}`} onChange={(e) => setHexInput(e.target.value)} />
            </div>
            {impl === "palette" && (
              <div className="space-y-2">
                <Label>Swatches</Label>
                <Input type="number" min={2} max={10} value={paletteCount} onChange={(e) => setPaletteCount(+e.target.value)} placeholder="5" />
              </div>
            )}
          </>
        )}
        {impl === "typography-scale" && (
          <>
            <div className="space-y-2"><Label>Base (px)</Label><Input type="number" value={baseSize} onChange={(e) => setBaseSize(+e.target.value)} placeholder="16" /></div>
            <div className="space-y-2"><Label>Ratio</Label><Input type="number" step={0.05} value={ratio} onChange={(e) => setRatio(+e.target.value)} placeholder="1.25" /></div>
            <div className="space-y-2"><Label>Steps</Label><Input type="number" min={3} max={8} value={steps} onChange={(e) => setSteps(+e.target.value)} placeholder="5" /></div>
          </>
        )}
        {impl === "clip-path" && (
          <div className="space-y-2 sm:col-span-2">
            <Label>clip-path</Label>
            <Input value={clipShape} onChange={(e) => setClipShape(e.target.value)} className="font-mono text-xs" placeholder="polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" />
          </div>
        )}
      </div>

      {(impl === "svg-wave" || impl === "svg-blob") ? (
        <div className="overflow-hidden rounded-xl border border-border" dangerouslySetInnerHTML={{ __html: css }} />
      ) : (
        <PreviewBox css={previewStyle}>
          {impl === "contrast" && <span>Aa</span>}
        </PreviewBox>
      )}

      {(impl === "color" || impl === "color-picker" || impl === "palette") && (
        <div className="flex gap-2">
          {css.match(/#[0-9a-f]{6}/gi)?.map((c) => (
            <div key={c} className="h-10 w-10 rounded-lg border border-border" style={{ background: c }} title={c} />
          ))}
        </div>
      )}

      <PanelLabel>CSS / Markup</PanelLabel>
      <CodeOutput value={css} className="min-h-[120px]" />

      <ActionBar
        hideRun
        onCopy={() => copy(css)}
        onDownload={() => download(css, "text/css")}
        onClear={() => {
          setColor1("#0d9488");
          setColor2("#6366f1");
          setHexInput("#0d9488");
        }}
      />
    </ToolPanel>
  );
}
