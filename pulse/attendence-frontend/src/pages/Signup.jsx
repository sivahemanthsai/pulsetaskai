import React, { useState } from "react";
import { signup } from "../api/api";
import { useNavigate } from "react-router-dom";
import { Alert, Container, Box, Button, Stack, Typography } from "@mui/material";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../store/authSlice";
import AuthForm from "../components/AuthForm";

export default function Signup() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async (form) => {
    setLoading(true);
    setError("");
    if (String(form.password || "").length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }
    try {
      const { data } = await signup(form);
      if (data?.token && data?.role) {
        dispatch(
          loginSuccess({
            token: data.token,
            role: data.role,
            id: data.id,
            user: data.user,
          })
        );
        navigate(data.role === "faculty" ? "/faculty" : "/student", { replace: true });
      } else if (typeof data === "string") {
        setError("Unexpected response from authentication server. Please verify the API backend.");
      } else {
        navigate("/login", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.error || err.response?.data?.message || "Signup failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
        bgcolor: "#080c15",
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        display: "flex",
        alignItems: "center",
        py: 5,
      }}
    >
      <Box
        className="pt-ambient-glow"
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 65% 50% at 50% 25%, rgba(99, 102, 241, 0.2), transparent 75%)",
          pointerEvents: "none",
        }}
      />
      <Container maxWidth="sm" className="pt-page-enter" sx={{ position: "relative", zIndex: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
          <Button
            startIcon={<ArrowBackRounded />}
            onClick={() => navigate("/")}
            sx={{ color: "#cbd5e1", textTransform: "none" }}
          >
            Back to Home
          </Button>
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                bgcolor: "#ffffff",
                p: 0.35,
                display: "grid",
                placeItems: "center",
              }}
            >
              <Box
                component="img"
                src="/logo-mark.png"
                alt="PulseTask AI"
                sx={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </Box>
            <Typography variant="subtitle2" fontWeight={700} color="#fff">
              PulseTask AI
            </Typography>
          </Stack>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <AuthForm onSubmit={handleSignup} loading={loading} />
      </Container>
    </Box>
  );
}
