import { createTheme } from "flowbite-react";

/*
 * Flowbite's stock dark theme puts modals on gray-700 and inputs on the same
 * gray-700, so fields vanish into the panel behind them, and its alerts switch
 * to pastel boxes that glare in dark mode. These overrides keep three clear
 * layers in both modes: page (gray-50 / gray-900), surface (white / gray-800)
 * and field (white / gray-950), with text that stays at 4.5:1 or better.
 */

const field = {
  gray: "border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:border-blue-600 focus:ring-blue-600 dark:border-gray-600 dark:bg-gray-950 dark:text-gray-50 dark:placeholder-gray-400 dark:focus:border-blue-400 dark:focus:ring-blue-400",
  failure:
    "border-red-500 bg-white text-gray-900 placeholder-gray-500 focus:border-red-600 focus:ring-red-600 dark:border-red-400 dark:bg-gray-950 dark:text-gray-50 dark:placeholder-gray-400 dark:focus:border-red-400 dark:focus:ring-red-400",
  success:
    "border-mint-600 bg-white text-gray-900 placeholder-gray-500 focus:border-mint-600 focus:ring-mint-600 dark:border-mint-400 dark:bg-gray-950 dark:text-gray-50 dark:placeholder-gray-400",
};

const alertColor = {
  info: "border-blue-500 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100",
  blue: "border-blue-500 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100",
  cyan: "border-blue-500 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100",
  failure:
    "border-red-500 bg-red-50 text-red-900 dark:border-red-400 dark:bg-red-950/50 dark:text-red-100",
  red: "border-red-500 bg-red-50 text-red-900 dark:border-red-400 dark:bg-red-950/50 dark:text-red-100",
  success:
    "border-mint-600 bg-mint-50 text-mint-700 dark:border-mint-400 dark:bg-mint-700/20 dark:text-mint-100",
  green:
    "border-mint-600 bg-mint-50 text-mint-700 dark:border-mint-400 dark:bg-mint-700/20 dark:text-mint-100",
  warning:
    "border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-400 dark:bg-amber-900/30 dark:text-amber-100",
  yellow:
    "border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-400 dark:bg-amber-900/30 dark:text-amber-100",
  gray: "border-gray-400 bg-gray-100 text-gray-800 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-100",
};

export const tapiroTheme = createTheme({
  modal: {
    root: {
      show: {
        on: "flex bg-gray-950/60 backdrop-blur-sm dark:bg-gray-950/80",
      },
    },
    content: {
      inner:
        "relative flex max-h-[90dvh] flex-col rounded-2xl bg-white shadow-2xl ring-1 ring-gray-900/5 dark:bg-gray-800 dark:ring-white/10",
    },
    header: {
      base: "flex items-start justify-between rounded-t-2xl border-b border-gray-200 p-5 dark:border-gray-700",
      title:
        "font-display text-xl font-semibold text-gray-900 dark:text-gray-50",
      close: {
        base: "ml-auto inline-flex items-center rounded-lg bg-transparent p-1.5 text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white",
      },
    },
    footer: {
      base: "flex items-center gap-2 space-x-0 rounded-b-2xl border-gray-200 p-5 dark:border-gray-700",
    },
  },
  textInput: { field: { input: { colors: field } } },
  select: { field: { select: { colors: field } } },
  textarea: { colors: field },
  label: {
    root: {
      colors: {
        default: "text-gray-800 dark:text-gray-100",
        failure: "text-red-700 dark:text-red-400",
        success: "text-mint-700 dark:text-mint-400",
      },
    },
  },
  helperText: {
    root: {
      colors: {
        gray: "text-gray-600 dark:text-gray-400",
        failure: "text-red-700 dark:text-red-400",
        success: "text-mint-700 dark:text-mint-400",
      },
    },
  },
  checkbox: {
    base: "checked:bg-check-icon h-4 w-4 appearance-none rounded border border-gray-400 bg-white bg-[length:0.55em_0.55em] bg-center bg-no-repeat checked:border-transparent checked:bg-current focus:ring-2 focus:ring-offset-2 focus:outline-none dark:border-gray-500 dark:bg-gray-950 dark:checked:border-transparent dark:checked:bg-current",
    color: {
      default:
        "text-blue-600 focus:ring-blue-600 dark:text-blue-500 dark:ring-offset-gray-800 dark:focus:ring-blue-400",
    },
  },
  card: {
    root: {
      base: "flex rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700/80 dark:bg-gray-800",
    },
  },
  button: {
    base: "relative flex items-center justify-center rounded-full text-center font-semibold transition-colors focus:ring-4 focus:outline-none",
    disabled:
      "pointer-events-none cursor-not-allowed !border-transparent !bg-gray-200 !text-gray-500 dark:!bg-gray-700 dark:!text-gray-400",
    color: {
      default:
        "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-300 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus:ring-blue-800",
      blue: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-300 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus:ring-blue-800",
      alternative:
        "border border-gray-300 bg-white text-gray-800 hover:bg-gray-100 hover:text-gray-900 focus:ring-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 dark:hover:text-white dark:focus:ring-gray-700",
      light:
        "border border-gray-300 bg-white text-gray-800 hover:bg-gray-100 focus:ring-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus:ring-gray-700",
      gray: "border border-gray-300 bg-white text-gray-800 hover:bg-gray-100 focus:ring-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus:ring-gray-700",
      failure:
        "bg-red-600 text-white hover:bg-red-700 focus:ring-red-300 dark:bg-red-600 dark:hover:bg-red-500 dark:focus:ring-red-900",
      red: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-300 dark:bg-red-600 dark:hover:bg-red-500 dark:focus:ring-red-900",
      success:
        "bg-mint-600 hover:bg-mint-700 focus:ring-mint-300 dark:bg-mint-600 dark:hover:bg-mint-500 text-white",
      green:
        "bg-mint-600 hover:bg-mint-700 focus:ring-mint-300 dark:bg-mint-600 dark:hover:bg-mint-500 text-white",
    },
    outlineColor: {
      default:
        "border border-blue-600 text-blue-700 hover:bg-blue-50 focus:ring-blue-300 dark:border-blue-400 dark:text-blue-200 dark:hover:bg-blue-950/60",
      blue: "border border-blue-600 text-blue-700 hover:bg-blue-50 focus:ring-blue-300 dark:border-blue-400 dark:text-blue-200 dark:hover:bg-blue-950/60",
      failure:
        "border border-red-600 text-red-700 hover:bg-red-50 focus:ring-red-300 dark:border-red-400 dark:text-red-300 dark:hover:bg-red-950/50",
      red: "border border-red-600 text-red-700 hover:bg-red-50 focus:ring-red-300 dark:border-red-400 dark:text-red-300 dark:hover:bg-red-950/50",
      success:
        "border-mint-600 text-mint-700 hover:bg-mint-50 focus:ring-mint-300 dark:border-mint-400 dark:text-mint-300 dark:hover:bg-mint-700/20 border",
      green:
        "border-mint-600 text-mint-700 hover:bg-mint-50 focus:ring-mint-300 dark:border-mint-400 dark:text-mint-300 dark:hover:bg-mint-700/20 border",
    },
  },
  alert: { color: alertColor },
  tabs: {
    tablist: {
      variant: {
        underline:
          "-mb-px flex-wrap gap-1 border-b border-gray-200 dark:border-gray-700",
      },
      tabitem: {
        base: "flex items-center justify-center rounded-t-lg px-4 py-3 text-sm font-semibold first:ml-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:text-gray-400",
        variant: {
          underline: {
            active: {
              on: "border-b-2 border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300",
              off: "border-b-2 border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:text-white",
            },
          },
        },
      },
    },
  },
  table: {
    root: {
      base: "w-full text-left text-sm text-gray-700 dark:text-gray-300",
      shadow:
        "absolute top-0 left-0 -z-10 h-full w-full rounded-lg bg-white drop-shadow-sm dark:bg-gray-800",
    },
    head: {
      base: "group/head text-xs tracking-wide text-gray-600 uppercase dark:text-gray-300",
      cell: {
        base: "bg-gray-100 px-6 py-3 group-first/head:first:rounded-tl-lg group-first/head:last:rounded-tr-lg dark:bg-gray-900",
      },
    },
    row: {
      hovered: "hover:bg-gray-50 dark:hover:bg-gray-700/60",
      striped:
        "odd:bg-white even:bg-gray-50 odd:dark:bg-gray-800 even:dark:bg-gray-800/60",
    },
  },
  badge: {
    root: {
      color: {
        info: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
        gray: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100",
        failure: "bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-200",
        success:
          "bg-mint-100 text-mint-700 dark:bg-mint-700/25 dark:text-mint-100",
        warning:
          "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100",
      },
    },
  },
  toast: {
    root: {
      base: "flex w-full max-w-xs items-center rounded-xl bg-white p-4 text-gray-800 shadow-lg ring-1 ring-gray-900/5 dark:bg-gray-800 dark:text-gray-100 dark:ring-white/10",
    },
  },
  dropdown: {
    floating: {
      style: {
        auto: "border border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100",
      },
      item: {
        base: "flex w-full cursor-pointer items-center justify-start px-4 py-2 text-sm text-gray-800 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none dark:text-gray-100 dark:hover:bg-gray-700 dark:focus:bg-gray-700",
      },
    },
  },
  popover: {
    base: "absolute z-20 inline-block w-max max-w-[100vw] rounded-xl border border-gray-200 bg-white text-gray-800 shadow-lg outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100",
  },
  list: {
    root: { base: "list-inside space-y-1 text-gray-700 dark:text-gray-300" },
  },
  timeline: {
    item: {
      content: {
        body: {
          base: "mb-4 text-base font-normal text-gray-700 dark:text-gray-300",
        },
        time: {
          base: "mb-1 text-sm leading-none font-normal text-gray-600 dark:text-gray-400",
        },
      },
    },
  },
  toggleSwitch: {
    root: {
      label:
        "ms-3 mt-0.5 text-start text-sm font-medium text-gray-900 dark:text-gray-100",
    },
    toggle: {
      checked: {
        color: {
          default: "bg-blue-600 group-focus:ring-blue-300",
          blue: "bg-blue-600 group-focus:ring-blue-300",
        },
      },
    },
  },
});
