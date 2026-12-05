import { useState } from "react";
import { ALargeSmall, Eraser, Minus, MousePointer2, Pencil, Redo2, Ruler, Save, Shapes, TextCursorInput, Trash2, Type, Undo2 } from "lucide-react";

const TOOLS = [
  ["select", "Select", MousePointer2],
  ["pencil", "Pencil", Pencil],
  ["line", "Line", Minus],
  ["eraser", "Eraser", Eraser],
  ["text", "Text", TextCursorInput],
];

const SHAPE_TOOLS = ["rectangle", "ellipse", "triangle", "diamond", "arrow"];
const FONTS = ["Arial", "Georgia", "Courier New", "Verdana", "Trebuchet MS"];
const SWATCHES = ["#111111", "#7C5CFF", "#22D3EE", "#FF6B8A", "#FFB547"];

const MIN_FONT_SIZE = 10;
const MAX_FONT_SIZE = 72;
const MIN_STROKE_WIDTH = 1;
const MAX_STROKE_WIDTH = 12;

const buttonBase = "rounded-lg p-2 transition";
const buttonIdle = "text-slate-300 hover:bg-white/10 hover:text-white";
const buttonActive = "bg-brand-violet text-white shadow-md shadow-brand-violet/30";

function Divider() {
  return <span className="mx-1 hidden h-6 w-px bg-white/10 sm:block" />;
}

function ToolButton({ label, active = false, className = "", children, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`${buttonBase} ${active ? buttonActive : buttonIdle} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

function SliderPopover({ label, unit = "px", value, min, max, onChange }) {
  return (
    <div className="absolute left-0 top-full z-30 mt-3 flex w-52 flex-col gap-2 rounded-xl border border-white/10 bg-ink-800 p-3 shadow-2xl">
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span>{label}</span>
        <span>
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="accent-brand-violet"
        aria-label={`Choose ${label.toLowerCase()}`}
      />
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Math.min(max, Math.max(min, Number(event.target.value) || min)))}
        className="w-full rounded-md bg-ink-600 px-2 py-1 text-sm text-white outline-none focus:ring-1 focus:ring-brand-violet"
        aria-label={`Enter ${label.toLowerCase()} in pixels`}
      />
      <span className="text-[11px] text-slate-500">
        Allowed: {min}-{max}
        {unit}
      </span>
    </div>
  );
}

export function Toolbar({
  onClear,
  onSave,
  selectedTool,
  onToolChange,
  color,
  onColorChange,
  strokeWidth,
  onStrokeWidthChange,
  onUndo,
  onRedo,
  fontFamily,
  onFontFamilyChange,
  fontSize,
  onFontSizeChange,
}) {
  const [openControl, setOpenControl] = useState(null);
  const isShapeTool = SHAPE_TOOLS.includes(selectedTool);

  const toggleControl = (name) => setOpenControl((current) => (current === name ? null : name));

  return (
    <div className="panel-in relative z-40 flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-white/10 bg-ink/90 p-2 text-slate-100 shadow-2xl shadow-black/40 backdrop-blur">
      {TOOLS.map(([value, label, Icon]) => (
        <ToolButton key={value} label={label} active={selectedTool === value} onClick={() => onToolChange(value)}>
          <Icon size={17} aria-hidden="true" />
        </ToolButton>
      ))}

      <label
        className={`${buttonBase} flex items-center gap-1.5 ${isShapeTool ? buttonActive : buttonIdle}`}
        title="Choose shape"
      >
        <Shapes size={17} aria-hidden="true" />
        <select
          value={isShapeTool ? selectedTool : ""}
          onChange={(event) => onToolChange(event.target.value)}
          className="cursor-pointer rounded bg-transparent text-sm font-medium outline-none"
          aria-label="Choose a shape"
        >
          <option value="" disabled className="bg-ink-800 text-white">
            Shapes
          </option>
          {SHAPE_TOOLS.map((shape) => (
            <option key={shape} value={shape} className="bg-ink-800 capitalize text-white">
              {shape.charAt(0).toUpperCase() + shape.slice(1)}
            </option>
          ))}
        </select>
      </label>

      <Divider />

      <div className="flex items-center gap-1.5 px-1" title="Choose color">
        {SWATCHES.map((swatch) => (
          <button
            key={swatch}
            type="button"
            onClick={() => onColorChange(swatch)}
            style={{ backgroundColor: swatch }}
            className={`h-5 w-5 rounded-full border border-white/20 transition hover:scale-110 ${
              color.toLowerCase() === swatch.toLowerCase() ? "ring-2 ring-white ring-offset-2 ring-offset-ink" : ""
            }`}
            aria-label={`Use color ${swatch}`}
          />
        ))}
        <input
          type="color"
          value={color}
          onChange={(event) => onColorChange(event.target.value)}
          className="h-6 w-6 cursor-pointer ring-1 ring-white/30 rounded-full"
          aria-label="Pick a custom color"
        />
      </div>

      <Divider />

      <label className={`${buttonBase} flex items-center gap-1.5 ${buttonIdle}`} title="Choose font">
        <Type size={17} aria-hidden="true" />
        <select
          value={fontFamily}
          onChange={(event) => onFontFamilyChange(event.target.value)}
          className="max-w-[110px] cursor-pointer rounded bg-transparent text-sm font-medium outline-none"
          aria-label="Choose text font"
        >
          {FONTS.map((font) => (
            <option key={font} value={font} className="bg-ink-800 text-white">
              {font}
            </option>
          ))}
        </select>
      </label>

      <div className="relative">
        <ToolButton
          label={`Text size: ${fontSize}px`}
          active={openControl === "fontSize"}
          onClick={() => toggleControl("fontSize")}
          aria-expanded={openControl === "fontSize"}
        >
          <ALargeSmall size={17} aria-hidden="true" />
        </ToolButton>
        {openControl === "fontSize" ? (
          <SliderPopover label="Text size" value={fontSize} min={MIN_FONT_SIZE} max={MAX_FONT_SIZE} onChange={onFontSizeChange} />
        ) : null}
      </div>

      <div className="relative">
        <ToolButton
          label={`Stroke width: ${strokeWidth}px`}
          active={openControl === "strokeWidth"}
          onClick={() => toggleControl("strokeWidth")}
          aria-expanded={openControl === "strokeWidth"}
        >
          <Ruler size={17} aria-hidden="true" />
        </ToolButton>
        {openControl === "strokeWidth" ? (
          <SliderPopover
            label="Stroke width"
            value={strokeWidth}
            min={MIN_STROKE_WIDTH}
            max={MAX_STROKE_WIDTH}
            onChange={onStrokeWidthChange}
          />
        ) : null}
      </div>

      <Divider />

      <ToolButton label="Undo" onClick={onUndo}>
        <Undo2 size={17} aria-hidden="true" />
      </ToolButton>
      <ToolButton label="Redo" onClick={onRedo}>
        <Redo2 size={17} aria-hidden="true" />
      </ToolButton>
      <ToolButton label="Clear whiteboard" onClick={onClear} className="text-brand-pink hover:bg-brand-pink/15 hover:text-brand-pink">
        <Trash2 size={17} aria-hidden="true" />
      </ToolButton>
      <ToolButton label="Save whiteboard" onClick={onSave} className="bg-brand-cyan text-ink hover:bg-brand-cyan/80 hover:text-ink">
        <Save size={17} aria-hidden="true" />
      </ToolButton>
    </div>
  );
}
