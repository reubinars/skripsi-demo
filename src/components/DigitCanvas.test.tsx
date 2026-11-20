import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { DigitCanvas } from "./DigitCanvas";

const stroke = {
  fillRect: vi.fn(),
  beginPath: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
};
const begin = vi.fn(),
  complete = vi.fn();
const props = {
  clearKey: 0,
  sample: null,
  hasDrawing: true,
  onBegin: begin,
  onComplete: complete,
};
beforeEach(() => {
  vi.clearAllMocks();
  class TestPointerEvent extends MouseEvent {
    pointerId: number;
    isPrimary: boolean;
    constructor(type: string, options: PointerEventInit = {}) {
      super(type, options);
      this.pointerId = options.pointerId ?? 1;
      this.isPrimary = options.isPrimary ?? true;
    }
  }
  vi.stubGlobal("PointerEvent", TestPointerEvent);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    stroke as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
    "data:image/png;base64,stroke",
  );
  HTMLCanvasElement.prototype.setPointerCapture = vi.fn();
  HTMLCanvasElement.prototype.hasPointerCapture = vi.fn().mockReturnValue(true);
  HTMLCanvasElement.prototype.releasePointerCapture = vi.fn();
});
const pointer = (id: number, primary = true) => ({
  pointerId: id,
  isPrimary: primary,
  button: 0,
  clientX: 20,
  clientY: 40,
});

it("ignores secondary pointers without ending the active stroke", () => {
  render(<DigitCanvas {...props} />);
  const canvas = screen.getByLabelText(/Kanvas untuk/);
  fireEvent.pointerDown(canvas, pointer(1));
  fireEvent.pointerMove(canvas, pointer(1));
  fireEvent.pointerDown(canvas, pointer(2, false));
  fireEvent.pointerMove(canvas, pointer(2, false));
  fireEvent.pointerUp(canvas, pointer(2, false));
  expect(begin).toHaveBeenCalledTimes(1);
  expect(complete).not.toHaveBeenCalled();
  expect(stroke.lineTo).toHaveBeenCalledTimes(1);
  fireEvent.pointerMove(canvas, pointer(1));
  fireEvent.pointerUp(canvas, pointer(1));
  expect(stroke.lineTo).toHaveBeenCalledTimes(2);
  expect(complete).toHaveBeenCalledTimes(1);
});

it.each(["pointerCancel", "lostPointerCapture", "blur"])(
  "ends cleanly on %s and accepts a new stroke",
  (event) => {
    render(<DigitCanvas {...props} />);
    const canvas = screen.getByLabelText(/Kanvas untuk/);
    fireEvent.pointerDown(canvas, pointer(1));
    if (event === "blur") fireEvent.blur(window);
    else if (event === "pointerCancel")
      fireEvent.pointerCancel(canvas, pointer(1));
    else fireEvent.lostPointerCapture(canvas, pointer(1));
    expect(complete).toHaveBeenCalledTimes(1);
    fireEvent.pointerUp(canvas, pointer(1));
    expect(complete).toHaveBeenCalledTimes(1);
    fireEvent.pointerDown(canvas, pointer(3));
    fireEvent.pointerUp(canvas, pointer(3));
    expect(complete).toHaveBeenCalledTimes(2);
  },
);

it("clearing an active stroke discards it without submitting a blank image", () => {
  const { rerender } = render(<DigitCanvas {...props} />);
  const canvas = screen.getByLabelText(/Kanvas untuk/);
  fireEvent.pointerDown(canvas, pointer(1));
  rerender(<DigitCanvas {...props} clearKey={1} />);
  fireEvent.pointerUp(canvas, pointer(1));
  expect(complete).not.toHaveBeenCalled();
  fireEvent.pointerDown(canvas, pointer(3));
  fireEvent.pointerUp(canvas, pointer(3));
  expect(complete).toHaveBeenCalledTimes(1);
});
