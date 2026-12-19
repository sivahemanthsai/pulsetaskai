import React from "react";
import { Backdrop, Box, Typography } from "@mui/material";

export default function PulseWaveLoader({
  open = true,
  variant = "overlay",
  label = "PulseTask AI",
  sublabel = "Syncing workspace...",
}) {
  if (!open) return null;

  const content = (
    <Box
      className="pt-scale-in"
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        px: 3,
        py: 3.5,
        borderRadius: 4,
        bgcolor: variant === "splash" ? "transparent" : "rgba(8, 12, 21, 0.92)",
        border:
          variant === "splash" ? "none" : "1px solid rgba(255, 255, 255, 0.14)",
        boxShadow:
          variant === "splash" ? "none" : "0 24px 64px rgba(0, 0, 0, 0.5)",
        minWidth: { xs: 270, sm: 320 },
      }}
    >
      {/* Brand Logo Emblem */}
      <Box
        sx={{
          width: 84,
          height: 84,
          borderRadius: 4,
          bgcolor: "#ffffff",
          p: 1,
          mb: 2,
          display: "grid",
          placeItems: "center",
          boxShadow: "0 12px 32px rgba(99, 102, 241, 0.28)",
          position: "relative",
        }}
        className="pt-hero-float"
      >
        <Box
          component="img"
          src="/logo.png"
          alt="PulseTask AI"
          sx={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </Box>

      {/* Traveling Logo Pulse Wave into Checkmark */}
      <Box sx={{ width: 220, height: 54, mb: 1.25 }}>
        <svg
          viewBox="0 0 220 54"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: "100%", height: "100%", overflow: "visible" }}
        >
          <defs>
            <linearGradient id="ptWaveGrad" x1="0" y1="27" x2="220" y2="27" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="45%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#14b8a6" />
            </linearGradient>
            <filter id="ptWaveGlow" x="-20%" y="-40%" width="140%" height="180%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle base track matching the pulse + loop */}
          <path
            d="M 8 30 L 48 30 L 58 20 L 68 41 L 80 10 L 92 44 L 103 24 L 112 30 L 142 30 C 155 30 162 18 174 18 C 188 18 196 28 196 34 C 196 42 188 47 178 47 C 167 47 160 39 162 30 L 173 36 L 204 14"
            stroke="rgba(255, 255, 255, 0.14)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Active traveling pulse wave */}
          <path
            className="pt-wave-runner"
            d="M 8 30 L 48 30 L 58 20 L 68 41 L 80 10 L 92 44 L 103 24 L 112 30 L 142 30 C 155 30 162 18 174 18 C 188 18 196 28 196 34 C 196 42 188 47 178 47 C 167 47 160 39 162 30 L 173 36 L 204 14"
            stroke="url(#ptWaveGrad)"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#ptWaveGlow)"
          />
        </svg>
      </Box>

      <Typography fontWeight={800} fontSize="1.05rem" color="#ffffff" letterSpacing="-0.01em">
        {label}
      </Typography>
      {sublabel && (
        <Typography fontSize="0.78rem" color="#94a3b8" mt={0.5}>
          {sublabel}
        </Typography>
      )}
    </Box>
  );

  if (variant === "splash") {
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
        backgroundColor: "rgba(8, 12, 21, 0.58)",
      }}
    >
      {content}
    </Backdrop>
  );
}
