import React from "react";
import { Backdrop, Box, Typography } from "@mui/material";

const WAVE_PATH =
  "M 5 68.4 L 20.5 68.4 L 26.3 53.2 L 33.2 79.5 L 39.2 64.5 L 43.5 68.4 L 50.5 68.4 C 54 68.4 58 48 73 48 C 85 48 91 58 91 69 C 91 81 82 89 72 89 C 61 89 54 79 56 68 L 64 68 L 72.5 76.5 L 95 52";

export default function PulseWaveLoader({
  open = true,
  variant = "overlay",
  label = "PulseTask AI",
  sublabel = "Syncing workspace...",
}) {
  if (!open) return null;

  const isInline = variant === "inline";
  const isSplash = variant === "splash";
  const emblemSize = isInline ? 96 : 124;

  const content = (
    <Box
      className="pt-scale-in"
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        px: isInline ? 2 : 4,
        py: isInline ? 2.5 : 3.5,
        borderRadius: 4,
        bgcolor: isSplash || isInline ? "transparent" : "rgba(8, 12, 21, 0.92)",
        border:
          isSplash || isInline ? "none" : "1px solid rgba(255, 255, 255, 0.14)",
        boxShadow:
          isSplash || isInline ? "none" : "0 24px 64px rgba(0, 0, 0, 0.52)",
        minWidth: isInline ? 200 : { xs: 280, sm: 340 },
      }}
    >
      {/* Logo Emblem with Active Wave Passing Through It */}
      <Box
        sx={{
          width: emblemSize,
          height: emblemSize,
          borderRadius: 4,
          bgcolor: "#ffffff",
          p: 1.1,
          mb: 2,
          position: "relative",
          display: "grid",
          placeItems: "center",
          boxShadow: isInline
            ? "0 8px 24px rgba(15, 23, 42, 0.1)"
            : "0 14px 36px rgba(99, 102, 241, 0.32)",
        }}
      >
        <Box sx={{ position: "relative", width: "100%", height: "100%" }}>
          <Box
            component="img"
            src="/logo-mark.png"
            alt="PulseTask AI"
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
            }}
          />
          <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
            }}
          >
            <defs>
              <linearGradient
                id="ptLogoWaveGrad"
                x1="5"
                y1="68"
                x2="95"
                y2="52"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#ff5a5f" />
                <stop offset="48%" stopColor="#f43f5e" />
                <stop offset="72%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#14b8a6" />
              </linearGradient>
              <filter id="ptLogoWaveGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <path
              d={WAVE_PATH}
              pathLength="100"
              className="pt-wave-runner"
              stroke="url(#ptLogoWaveGrad)"
              strokeWidth="4.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#ptLogoWaveGlow)"
            />
          </svg>
        </Box>
      </Box>

      <Typography
        fontWeight={800}
        fontSize={isInline ? "0.95rem" : "1.08rem"}
        color={isInline ? "#0f172a" : "#ffffff"}
        letterSpacing="-0.01em"
      >
        {label}
      </Typography>
      {sublabel && (
        <Typography
          fontSize="0.78rem"
          color={isInline ? "#64748b" : "#94a3b8"}
          mt={0.5}
        >
          {sublabel}
        </Typography>
      )}
    </Box>
  );

  if (isInline) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="40vh">
        {content}
      </Box>
    );
  }

  if (isSplash) {
    return (
      <Box
        sx={{
          position: "fixed",
          inset: 0,
          zIndex: 2000,
          bgcolor: "#080c15",
          backgroundImage:
            "radial-gradient(ellipse 65% 50% at 50% 42%, rgba(99, 102, 241, 0.22), transparent 75%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 48px 48px, 48px 48px",
          display: "grid",
          placeItems: "center",
        }}
      >
        {content}
      </Box>
    );
  }

  return (
    <Backdrop
      open={open}
      sx={{
        zIndex: 1600,
        backdropFilter: "blur(6px)",
        backgroundColor: "rgba(8, 12, 21, 0.62)",
      }}
    >
      {content}
    </Backdrop>
  );
}
