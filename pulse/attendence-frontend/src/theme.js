import { createTheme } from "@mui/material/styles";

export function buildWorkspaceTheme(role = "student") {
  const isFaculty = role === "faculty";
  const accent = isFaculty ? "#0d9488" : "#2563eb";
  const accentDark = isFaculty ? "#0f766e" : "#1d4ed8";

  return createTheme({
    palette: {
      mode: "light",
      primary: {
        main: accent,
        dark: accentDark,
        light: isFaculty ? "#14b8a6" : "#3b82f6",
      },
      secondary: {
        main: "#0d9488",
      },
      success: { main: "#10b981" },
      warning: { main: "#f59e0b" },
      error: { main: "#ef4444" },
      background: {
        default: "#f8fafc",
        paper: "#ffffff",
      },
      text: {
        primary: "#0f172a",
        secondary: "#64748b",
      },
      divider: "#e2e8f0",
    },
    typography: {
      fontFamily:
        '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      h4: { fontWeight: 700, letterSpacing: "-0.02em" },
      h5: { fontWeight: 700, letterSpacing: "-0.01em" },
      h6: { fontWeight: 700, letterSpacing: "-0.01em" },
      button: { textTransform: "none", fontWeight: 600 },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: "1px solid #e2e8f0",
            boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
            transition:
              "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease, border-color 220ms ease",
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: "1px solid #e2e8f0",
            boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
            transition:
              "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease, border-color 220ms ease",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            boxShadow: "none",
            transition:
              "transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease, border-color 180ms ease, color 180ms ease",
            "&:hover": { boxShadow: "none" },
            "&:active": { transform: "scale(0.98)" },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            borderRadius: 8,
            transition: "transform 160ms ease, background-color 180ms ease, border-color 180ms ease",
            "&:active": { transform: "scale(0.97)" },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: "background-color 160ms ease",
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          bar: {
            transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            fontSize: "0.72rem",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "#64748b",
            backgroundColor: "#f8fafc",
          },
        },
      },
    },
  });
}
