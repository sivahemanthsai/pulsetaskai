import React, { useEffect, useState, useCallback } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  Button,
  Chip,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Alert,
  FormControlLabel,
  Switch,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { useNavigate } from "react-router-dom";
import { getTasks, updateTask, deleteTask, exportAttendance, getSubjects } from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";

export default function FacultyTasks({ onOpenChat }) {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [statusTab, setStatusTab] = useState("All tasks");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "Database Systems",
    class_name: "B.Sc CS - Sem 5",
    priority: "Normal",
    status: "Active",
    max_score: 20,
    rubric: "",
    due_date: "",
    allow_late: true,
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      const [tRes, sRes] = await Promise.all([getTasks(), getSubjects()]);
      setTasks(tRes.data || []);
      setSubjects(sRes.data || []);
    } catch {}
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const openEditModal = (t) => {
    const dt = t.due_date ? new Date(t.due_date) : new Date();
    const localIso = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setEditingTask(t);
    setEditForm({
      title: t.title || "",
      description: t.description || "",
      category: t.category || "Database Systems",
      class_name: t.class_name || "B.Sc CS - Sem 5",
      priority: t.priority || "Normal",
      status: t.status || "Active",
      max_score: t.max_score || 20,
      rubric: t.rubric || "",
      due_date: localIso,
      allow_late: t.allow_late !== false,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingTask) return;
    setSavingEdit(true);
    try {
      await updateTask(editingTask.id, {
        ...editForm,
        due_date: editForm.due_date
          ? new Date(editForm.due_date).toISOString()
          : undefined,
      });
      setEditingTask(null);
      setNotice("Task updated successfully.");
      await loadTasks();
    } catch (err) {
      setNotice(err.response?.data?.error || "Failed to update task.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task and its submissions?")) return;
    await deleteTask(id);
    loadTasks();
  };

  const handleExport = async (taskId) => {
    const res = await exportAttendance(taskId);
    const blob = new Blob([res.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `attendance_task_${taskId}.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const activeCount = tasks.filter((t) => (t.status || "Active") === "Active").length;
  const draftCount = tasks.filter((t) => t.status === "Draft").length;
  const pendingReviews = tasks.reduce(
    (acc, t) => acc + Math.max(0, (t.present_count || 0) - (t.reviewed_count || 0)),
    0
  );

  const filtered = tasks.filter((t) => {
    const matchSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.category || "").toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (statusTab !== "All tasks") return (t.status || "Active") === statusTab;
    return true;
  });

  return (
    <WorkspaceShell
      title="Manage Tasks"
      subtitle="Create, publish and track class assignments"
      searchValue={search}
      onSearchChange={setSearch}
      onOpenChat={onOpenChat}
    >
      <Stack direction="row" justifyContent="flex-end" mb={2.5}>
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={() => navigate("/faculty/task/create")}
        >
          Create new task
        </Button>
      </Stack>

      {notice && (
        <Alert severity="info" onClose={() => setNotice("")} sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}

      <Grid container spacing={2} mb={3} className="pt-stagger">
        {[
          { label: "TOTAL TASKS", val: tasks.length, sub: "This semester", color: "#0f172a" },
          { label: "ACTIVE", val: activeCount, sub: "Accepting submissions", color: "#10b981" },
          { label: "SAVED DRAFTS", val: draftCount, sub: "Not published yet", color: "#2563eb" },
          { label: "PENDING REVIEWS", val: pendingReviews, sub: "Awaiting your marks", color: "#f59e0b" },
        ].map((k) => (
          <Grid key={k.label} size={{ xs: 6, md: 3 }}>
            <Paper className="pt-card-interactive" sx={{ p: 2.25 }}>
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                {k.label}
              </Typography>
              <Typography variant="h4" fontWeight={800} sx={{ color: k.color, mt: 0.75 }}>
                {k.val}
              </Typography>
              <Typography fontSize="0.74rem" color="text.secondary" mt={0.5}>
                {k.sub}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: 2.75 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", sm: "center" }}
          spacing={1.5}
          mb={2.5}
        >
          <TextField
            size="small"
            placeholder="Search tasks by title or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: { sm: 260 } }}
          />
          <Stack direction="row" spacing={0.75}>
            {["All tasks", "Active", "Draft", "Closed"].map((tab) => (
              <Chip
                key={tab}
                label={tab}
                size="small"
                clickable
                onClick={() => setStatusTab(tab)}
                sx={{
                  bgcolor: statusTab === tab ? "#0d9488" : "#f1f5f9",
                  color: statusTab === tab ? "#fff" : "#475569",
                }}
              />
            ))}
          </Stack>
        </Stack>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Task</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Submissions</TableCell>
                <TableCell>Reviewed</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.id} hover>
                  <TableCell>
                    <Typography fontWeight={700} fontSize="0.86rem">
                      {t.title}
                    </Typography>
                    <Typography fontSize="0.72rem" color="text.secondary">
                      {t.category}
                    </Typography>
                  </TableCell>
                  <TableCell>{t.class_name || "B.Sc CS - Sem 5"}</TableCell>
                  <TableCell>{new Date(t.due_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {t.present_count || 0}/{t.total_students || 10}
                  </TableCell>
                  <TableCell>
                    {t.reviewed_count || 0}/{t.present_count || 0}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={t.status || "Active"}
                      size="small"
                      sx={{
                        bgcolor:
                          t.status === "Draft"
                            ? "#eff6ff"
                            : t.status === "Closed"
                            ? "#f1f5f9"
                            : "#ecfdf5",
                        color:
                          t.status === "Draft"
                            ? "#2563eb"
                            : t.status === "Closed"
                            ? "#64748b"
                            : "#059669",
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: "inline-flex", gap: 0.5 }}>
                      <Tooltip title="View submissions & roster">
                        <IconButton size="small" onClick={() => navigate(`/tasks/${t.id}`)}>
                          <VisibilityOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit task">
                        <IconButton size="small" color="primary" onClick={() => openEditModal(t)}>
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Export Excel">
                        <IconButton size="small" onClick={() => handleExport(t.id)}>
                          <DownloadOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete task">
                        <IconButton size="small" color="error" onClick={() => handleDelete(t.id)}>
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

      <Dialog open={Boolean(editingTask)} onClose={() => setEditingTask(null)} maxWidth="sm" fullWidth>
        <Box component="form" onSubmit={handleSaveEdit}>
          <DialogTitle fontWeight={800}>Edit Task</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} pt={0.5}>
              <TextField
                label="Task Title"
                required
                fullWidth
                size="small"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              />
              <TextField
                label="Description"
                fullWidth
                multiline
                rows={3}
                size="small"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <TextField
                  select
                  label="Subject / Category"
                  fullWidth
                  size="small"
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                >
                  {(subjects.length
                    ? subjects.map((s) => s.name)
                    : ["Database Systems", "Full Stack Development", "Operating Systems", "Software Engineering", "Computer Networks", "General"]
                  ).map((name) => (
                    <MenuItem key={name} value={name}>
                      {name}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Class"
                  fullWidth
                  size="small"
                  value={editForm.class_name}
                  onChange={(e) => setEditForm({ ...editForm, class_name: e.target.value })}
                />
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <TextField
                  select
                  label="Priority"
                  fullWidth
                  size="small"
                  value={editForm.priority}
                  onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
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
                  fullWidth
                  size="small"
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  {["Active", "Draft", "Closed"].map((st) => (
                    <MenuItem key={st} value={st}>
                      {st}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Max Marks"
                  type="number"
                  fullWidth
                  size="small"
                  value={editForm.max_score}
                  onChange={(e) => setEditForm({ ...editForm, max_score: e.target.value })}
                />
              </Stack>
              <TextField
                label="Due Date & Time"
                type="datetime-local"
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                value={editForm.due_date}
                onChange={(e) => setEditForm({ ...editForm, due_date: e.target.value })}
              />
              <TextField
                label="Grading Rubric"
                fullWidth
                size="small"
                value={editForm.rubric}
                onChange={(e) => setEditForm({ ...editForm, rubric: e.target.value })}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(editForm.allow_late)}
                    onChange={(e) => setEditForm({ ...editForm, allow_late: e.target.checked })}
                  />
                }
                label="Allow late submissions"
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setEditingTask(null)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={savingEdit}>
              {savingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </WorkspaceShell>
  );
}
