import clsx from "clsx";

export const buttonColor = "bg-primary text-white";
export const buttonHover = "hover:bg-primaryHover";
export const buttonSize = "px-6 py-3 max-w-max";
export const buttonAlignment = "flex items-center justify-center gap-2";
export const buttonTransition = "transition duration-300";
export const buttonBorder = "rounded-full";

export const buttonStyle = clsx([
  buttonSize,
  buttonAlignment,
  buttonTransition,
  buttonBorder,
  buttonColor,
  buttonHover,
]);
