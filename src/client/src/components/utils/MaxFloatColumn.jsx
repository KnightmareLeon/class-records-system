import { createTextColumn } from "react-datasheet-grid";

export const maxFloatColumn = (maxValue) =>
  createTextColumn({
    alignRight: true,
    formatBlurredInput: (value) =>
      typeof value === "number"
        ? new Intl.NumberFormat().format(value)
        : "",
    parseUserInput: (value) => {
      const number = parseFloat(value);
      if (isNaN(number)) return null;
      return Math.min(number, maxValue);
    },
    parsePastedValue: (value) => {
      const number = parseFloat(value);
      if (isNaN(number)) return null;
      return Math.min(number, maxValue);
    },
  });