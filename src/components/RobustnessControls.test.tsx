import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { RobustnessControls } from "./RobustnessControls";

it("exposes slider units and a reset action to keyboard and assistive technology", () => {
  const level = vi.fn(),
    kind = vi.fn();
  render(
    <RobustnessControls
      kind="gaussian_noise"
      level={0.2}
      onKind={kind}
      onLevel={level}
    />,
  );
  expect(
    screen.getByRole("slider", { name: "Intensitas gangguan" }),
  ).toHaveAttribute("aria-valuetext", "Gaussian noise, 0.2 σ");
  fireEvent.click(
    screen.getByRole("button", { name: "Reset intensitas gangguan" }),
  );
  expect(level).toHaveBeenCalledWith(0);
  fireEvent.click(screen.getByRole("button", { name: "Blur" }));
  expect(kind).toHaveBeenCalledWith("gaussian_blur");
});
