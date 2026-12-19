import React, { useEffect, useState, useCallback } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  Button,
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  getTasks,
  getFacultyAnalytics,
  getStudents,
  updateStudent,
  deleteStudent,
  updateTask,
  deleteTask,
} from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";

export default function DashboardFaculty({ onOpenChat }) {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [tasks, setTasks] = useState([]);
  const [students, setStudents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const [editingStudent, setEditingStudent] = useState(null);
  const [studentForm, setStudentForm] = useState({
    name: "",
    id_number: "",
    email: "",
    department: "",
    semester: "",
    phone: "",
  });
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: "",
    category: "Database Systems",
    priority: "Normal",
    status: "Active",
    max_score: 20,
    due_date: "",
  });

  const loadAll = useCallback(async () => {
    try {
      const [tRes, aRes, sRes] = await Promise.all([
        getTasks(),
        getFacultyAnalytics(),
        getStudents(),
      ]);
      setTasks(tRes.data || []);
      setAnalytics(aRes.data || null);
      setStudents(sRes.data || []);
    } catch (err) {
      console.error("Faculty dashboard load failed:", err);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleOpenEditStudent = (st) => {
    setEditingStudent(st);
    setStudentForm({
      name: st.name || "",
      id_number: st.id_number || "",
      email: st.email || "",
      department: st.department || "Computer Science",
      semester: st.semester || "Semester 5",
      phone: st.phone || "",
    });
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    try {
      await updateStudent(editingStudent.id, studentForm);
      setEditingStudent(null);
      setNotice("Student updated.");
      await loadAll();
    } catch (err) {
      setNotice(err.response?.data?.error || "Failed to update student.");
    }
  };

  const handleRemoveStudent = async (st) => {
    if (!window.confirm(`Remove student "${st.name}" (${st.id_number}) and their records?`)) return;
    try {
      await deleteStudent(st.id);
      setNotice(`Removed ${st.name}.`);
      await loadAll();
    } catch (err) {
      setNotice(err.response?.data?.error || "Failed to remove student.");
    }
  };

  const handleOpenEditTask = (t) => {
    const dt = t.due_date ? new Date(t.due_date) : new Date();
    const localIso = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setEditingTask(t);
    setTaskForm({
      title: t.title || "",
      category: t.category || "Database Systems",
      priority: t.priority || "Normal",
      status: t.status || "Active",
      max_score: t.max_score || 20,
      due_date: localIso,
    });
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!editingTask) return;
    try {
      await updateTask(editingTask.id, {
        ...taskForm,
        due_date: taskForm.due_date ? new Date(taskForm.due_date).toISOString() : undefined,
      });
      setEditingTask(null);
      setNotice("Task updated.");
      await loadAll();
    } catch (err) {
      setNotice(err.response?.data?.error || "Failed to update task.");
    }
  };

  const handleDeleteTask = async (t) => {
    if (!window.confirm(`Delete task "${t.title}" and its submissions?`)) return;
    try {
      await deleteTask(t.id);
      setNotice(`Deleted "${t.title}".`);
      await loadAll();
    } catch (err) {
      setNotice(err.response?.data?.error || "Failed to delete task.");
    }
  };

  const summary = analytics?.summary || {
    totalStudents: 0,
    activeTasksCount: 0,
    totalSubmissions: 0,
    pendingReviewCount: 0,
    overallAttendanceRate: 0,
    atRiskCount: 0,
  };

  const atRiskNames = (analytics?.atRiskStudents || [])
    .slice(0, 3)
    .map((s) => s.name)
    .join(", ");

  const filteredTasks = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.category || "").toLowerCase().includes(search.toLowerCase())
  );

  const filteredStudents = students.filter(
    (s) =>
      (s.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.id_number || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <WorkspaceShell
      title="Faculty Dashboard"
      subtitle={`${user?.department || "Computer Science"} · ${user?.cabin || "Faculty Workspace"}`}
      searchValue={search}
      onSearchChange={setSearch}
      onOpenChat={onOpenChat}
    >
      {notice && (
        <Alert severity="info" onClose={() => setNotice("")} sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}
      {/* Hero Banner */}
      <Paper sx={{ p: { xs: 2.5, md: 3 }, mb: 3 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
          spacing={2}
        >
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" mb={0.75}>
              <Box className="pt-live-dot" sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#0d9488" }} />
              <Typography fontSize="0.76rem" color="text.secondary" fontWeight={600}>
                Class Advisor · B.Sc CS - Sem 5
              </Typography>
            </Stack>
            <Typography variant="h4" color="#0f172a">
              Welcome back, {user?.name || "Faculty"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              You have <strong>{summary.activeTasksCount} active tasks</strong> and{" "}
              <strong>{summary.pendingReviewCount} submissions</strong> waiting for review.
              Average class attendance is <strong>{summary.overallAttendanceRate}%</strong>.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.25}>
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => navigate("/faculty/task/create")}
              sx={{ bgcolor: "#0d9488", "&:hover": { bgcolor: "#0f766e" } }}
            >
              Create task
            </Button>
            <Button
              variant="outlined"
              startIcon={<RateReviewOutlinedIcon />}
              onClick={() => navigate("/faculty/submissions")}
              sx={{ color: "#334155", borderColor: "#cbd5e1" }}
            >
              Review submissions
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* 4 KPI Cards */}
      <Grid container spacing={2} mb={2.5} className="pt-stagger">
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper className="pt-card-interactive" sx={{ p: 2.25 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                TOTAL STUDENTS
              </Typography>
              <GroupsOutlinedIcon sx={{ fontSize: 18, color: "#0d9488" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {summary.totalStudents}
            </Typography>
            <Typography fontSize="0.74rem" color="text.secondary" mt={0.5}>
              B.Sc CS Sem 5
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper className="pt-card-interactive" sx={{ p: 2.25 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                ACTIVE TASKS
              </Typography>
              <AssignmentOutlinedIcon sx={{ fontSize: 18, color: "#2563eb" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {summary.activeTasksCount}
            </Typography>
            <Typography fontSize="0.74rem" color="#2563eb" fontWeight={600} mt={0.5}>
              {tasks.length} total checkpoints
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper className="pt-card-interactive" sx={{ p: 2.25 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                SUBMISSIONS RECEIVED
              </Typography>
              <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18, color: "#10b981" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {summary.totalSubmissions}
            </Typography>
            <Typography fontSize="0.74rem" color="#059669" fontWeight={600} mt={0.5}>
              {summary.pendingReviewCount} pending grading
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper className="pt-card-interactive" sx={{ p: 2.25 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                AVERAGE ATTENDANCE
              </Typography>
              <InsightsOutlinedIcon sx={{ fontSize: 18, color: "#0d9488" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {summary.overallAttendanceRate}%
            </Typography>
            <Typography fontSize="0.74rem" color="#0d9488" fontWeight={600} mt={0.5}>
              +2% this month · Class average
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Workspace Quick Shortcut Strip */}
      <Stack direction="row" spacing={1} mb={2.5} flexWrap="wrap" gap={1}>
        <Chip
          label="Tasks"
          onClick={() => navigate("/faculty/tasks")}
          sx={{ bgcolor: "#0d9488", color: "#fff" }}
        />
        <Chip
          label="AI Analytics"
          variant="outlined"
          onClick={() => navigate("/faculty/analytics")}
        />
        <Chip
          label="Attendance Register"
          variant="outlined"
          onClick={() => navigate("/faculty/attendance")}
        />
      </Stack>

      {/* Bottom Split: Recent Tasks Table + Quick Actions & AI Class Summary */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ p: 2.75 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Recent tasks
                </Typography>
                <Typography fontSize="0.78rem" color="text.secondary">
                  Assignments published to your classes this month
                </Typography>
              </Box>
              <Button size="small" onClick={() => navigate("/faculty/tasks")}>
                Manage all →
              </Button>
            </Stack>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Task</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Submitted</TableCell>
                    <TableCell>Due</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredTasks.slice(0, 5).map((t) => (
                    <TableRow
                      key={t.id}
                      hover
                      sx={{ cursor: "pointer" }}
                      onClick={() => navigate(`/tasks/${t.id}`)}
                    >
                      <TableCell>
                        <Typography fontWeight={700} fontSize="0.85rem">
                          {t.title}
                        </Typography>
                        <Typography fontSize="0.72rem" color="text.secondary">
                          {t.category}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography fontSize="0.8rem">
                          {t.class_name || "B.Sc CS - Sem 5"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography fontSize="0.8rem" fontWeight={600}>
                          {t.present_count || 0}/{t.total_students || summary.totalStudents}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography fontSize="0.78rem">
                          {new Date(t.due_date).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={t.status || "Active"}
                          size="small"
                          sx={{
                            bgcolor: t.status === "Closed" ? "#f1f5f9" : "#ecfdf5",
                            color: t.status === "Closed" ? "#64748b" : "#059669",
                          }}
                        />
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Box sx={{ display: "inline-flex", gap: 0.25 }}>
                          <Tooltip title="Edit task">
                            <IconButton size="small" color="primary" onClick={() => handleOpenEditTask(t)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete task">
                            <IconButton size="small" color="error" onClick={() => handleDeleteTask(t)}>
                              <DeleteOutlineRoundedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          {/* Enrolled / Signed-Up Students Roster with Edit & Remove */}
          <Paper sx={{ p: 2.75, mt: 2.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Registered Students ({filteredStudents.length})
                </Typography>
                <Typography fontSize="0.78rem" color="text.secondary">
                  Live student accounts synced from database — edit details or remove students
                </Typography>
              </Box>
              <Button size="small" onClick={() => navigate("/faculty/attendance")}>
                Attendance register →
              </Button>
            </Stack>

            {filteredStudents.length === 0 ? (
              <Alert severity="info">
                No students registered yet. When a student signs up, they will appear here immediately.
              </Alert>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Student</TableCell>
                      <TableCell>Semester</TableCell>
                      <TableCell>Attendance</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredStudents.map((st) => {
                      const matrixRow = (analytics?.studentMatrix || []).find(
                        (m) => Number(m.id) === Number(st.id)
                      );
                      const pct = matrixRow ? matrixRow.attendancePercentage : 0;
                      return (
                        <TableRow key={st.id} hover>
                          <TableCell>
                            <Typography fontSize="0.8rem" fontWeight={700}>
                              {st.id_number}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography fontWeight={700} fontSize="0.85rem">
                              {st.name}
                            </Typography>
                            <Typography fontSize="0.72rem" color="text.secondary">
                              {st.email}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography fontSize="0.78rem">
                              {st.semester || "Semester 5"}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={`${pct}%`}
                              size="small"
                              sx={{
                                bgcolor: pct >= 75 ? "#ecfdf5" : "#fef2f2",
                                color: pct >= 75 ? "#059669" : "#dc2626",
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: "inline-flex", gap: 0.25 }}>
                              <Tooltip title="Edit student">
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => handleOpenEditStudent(st)}
                                >
                                  <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Remove student">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleRemoveStudent(st)}
                                >
                                  <DeleteOutlineRoundedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2.5}>
            <Paper sx={{ p: 2.75 }}>
              <Typography fontSize="1rem" fontWeight={700} mb={1.75}>
                Quick actions
              </Typography>
              <Grid container spacing={1.25}>
                {[
                  {
                    label: "New task",
                    icon: <AddRoundedIcon fontSize="small" sx={{ color: "#0d9488" }} />,
                    path: "/faculty/task/create",
                  },
                  {
                    label: "Mark attendance",
                    icon: <EventAvailableOutlinedIcon fontSize="small" sx={{ color: "#2563eb" }} />,
                    path: "/faculty/attendance",
                  },
                  {
                    label: "Review work",
                    icon: <RateReviewOutlinedIcon fontSize="small" sx={{ color: "#7c3aed" }} />,
                    path: "/faculty/submissions",
                  },
                  {
                    label: "Analytics",
                    icon: <InsightsOutlinedIcon fontSize="small" sx={{ color: "#d97706" }} />,
                    path: "/faculty/analytics",
                  },
                ].map((act) => (
                  <Grid key={act.label} size={{ xs: 6 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={act.icon}
                      onClick={() => navigate(act.path)}
                      sx={{
                        justifyContent: "flex-start",
                        py: 1.25,
                        borderColor: "#e2e8f0",
                        color: "#0f172a",
                        bgcolor: "#f8fafc",
                      }}
                    >
                      {act.label}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </Paper>

            <Paper sx={{ p: 2.75 }}>
              <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                <AutoAwesomeOutlinedIcon sx={{ color: "#0d9488" }} fontSize="small" />
                <Typography fontSize="1rem" fontWeight={700}>
                  AI class summary
                </Typography>
              </Stack>
              <Typography fontSize="0.76rem" color="text.secondary" mb={1.5}>
                Generated from this week's submission and attendance data.
              </Typography>

              <Stack spacing={1.25} mb={2}>
                <Alert severity="success" icon={false} sx={{ py: 0.75 }}>
                  <Typography fontSize="0.78rem" fontWeight={700}>
                    Submission rate improved this week
                  </Typography>
                  <Typography fontSize="0.74rem">
                    On-time uploads remain steady with high AI quality scores across Database Systems.
                  </Typography>
                </Alert>

                <Alert severity="warning" icon={false} sx={{ py: 0.75 }}>
                  <Typography fontSize="0.78rem" fontWeight={700}>
                    {summary.atRiskCount} students below 75% attendance
                  </Typography>
                  <Typography fontSize="0.74rem">
                    {atRiskNames
                      ? `${atRiskNames} need an early attendance warning notice.`
                      : "All students currently above the minimum threshold."}
                  </Typography>
                </Alert>
              </Stack>

              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate("/faculty/analytics")}
                sx={{ color: "#0f172a", borderColor: "#cbd5e1" }}
              >
                Open AI analytics
              </Button>
            </Paper>
          </Stack>
        </Grid>
      </Grid>

      {/* Edit Student Dialog */}
      <Dialog open={Boolean(editingStudent)} onClose={() => setEditingStudent(null)} maxWidth="xs" fullWidth>
        <Box component="form" onSubmit={handleSaveStudent}>
          <DialogTitle fontWeight={800}>Edit Student</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={1.75} pt={0.5}>
              <TextField
                label="Student ID"
                required
                size="small"
                fullWidth
                value={studentForm.id_number}
                onChange={(e) => setStudentForm({ ...studentForm, id_number: e.target.value })}
              />
              <TextField
                label="Full Name"
                required
                size="small"
                fullWidth
                value={studentForm.name}
                onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
              />
              <TextField
                label="Email"
                type="email"
                required
                size="small"
                fullWidth
                value={studentForm.email}
                onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
              />
              <TextField
                label="Department"
                size="small"
                fullWidth
                value={studentForm.department}
                onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}
              />
              <TextField
                label="Semester"
                size="small"
                fullWidth
                value={studentForm.semester}
                onChange={(e) => setStudentForm({ ...studentForm, semester: e.target.value })}
              />
              <TextField
                label="Phone"
                size="small"
                fullWidth
                value={studentForm.phone}
                onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setEditingStudent(null)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Quick Edit Task Dialog */}
      <Dialog open={Boolean(editingTask)} onClose={() => setEditingTask(null)} maxWidth="xs" fullWidth>
        <Box component="form" onSubmit={handleSaveTask}>
          <DialogTitle fontWeight={800}>Edit Task</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={1.75} pt={0.5}>
              <TextField
                label="Title"
                required
                size="small"
                fullWidth
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              />
              <TextField
                label="Subject / Category"
                size="small"
                fullWidth
                value={taskForm.category}
                onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
              />
              <Stack direction="row" spacing={1.5}>
                <TextField
                  select
                  label="Priority"
                  size="small"
                  fullWidth
                  value={taskForm.priority}
                  onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                >
                  {["Low", "Normal", "Medium", "High"].map((p) => (
                    <MenuItem key={p} value={p}>
                      {p}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  label="Status"
                  size="small"
                  fullWidth
                  value={taskForm.status}
                  onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                >
                  {["Active", "Draft", "Closed"].map((st) => (
                    <MenuItem key={st} value={st}>
                      {st}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
              <TextField
                label="Max Marks"
                type="number"
                size="small"
                fullWidth
                value={taskForm.max_score}
                onChange={(e) => setTaskForm({ ...taskForm, max_score: e.target.value })}
              />
              <TextField
                label="Due Date & Time"
                type="datetime-local"
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={taskForm.due_date}
                onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setEditingTask(null)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </WorkspaceShell>
  );
}
