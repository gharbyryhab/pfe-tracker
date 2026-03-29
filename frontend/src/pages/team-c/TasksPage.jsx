import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppLayout from '../../components/shared/AppLayout';
import Alert from '../../components/shared/Alert';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import Toast from '../../components/shared/Toast';
import { useProjects } from '../../hooks/useProjects';
import { useSprints } from '../../hooks/useSprints';
import { useUserStories } from '../../hooks/team-b/useUserStories';
import { useTasks } from '../../hooks/team-c/useTasks';
import { reportApi } from '../../api/team-c/reports';
import { useAuthStore } from '../../store/authStore';
import TaskDetailsModal from '../../components/team-c/tasks/TaskDetailsModal';
import TaskFilters from '../../components/team-c/tasks/TaskFilters';
import TaskFormModal from '../../components/team-c/tasks/TaskFormModal';
import TaskPageHeader from '../../components/team-c/tasks/TaskPageHeader';
import TaskProgressBar from '../../components/team-c/tasks/TaskProgressBar';
import TaskReportModal from '../../components/team-c/tasks/TaskReportModal';
import TaskReportsSection from '../../components/team-c/tasks/TaskReportsSection';
import TasksContent from '../../components/team-c/tasks/TasksContent';
import TaskWorkflowModal from '../../components/team-c/tasks/TaskWorkflowModal';
import { getEntityState, getTaskDateValue } from '../../components/team-c/tasks/taskUtils';

const emptyTaskForm = {
  title: '',
  description: '',
  priority: 'LOW',
  startDate: '',
  endDate: '',
};

export default function TasksPage() {
  const navigate = useNavigate();
  const { projectId, sprintId, userStoryId } = useParams();
  const { user } = useAuthStore();

  const isSupervisor =
    user?.role === 'academic_supervisor' || user?.role === 'company_supervisor';
  const currentUserId = user?._id || user?.id;

  const { projects } = useProjects();

  const [selectedProjectId, setSelectedProjectId] = useState(projectId || '');
  const { sprints } = useSprints(selectedProjectId);

  const [selectedSprintId, setSelectedSprintId] = useState(sprintId || '');
  const { userStories } = useUserStories(selectedSprintId);

  const [selectedUserStoryId, setSelectedUserStoryId] = useState(userStoryId || '');
  const {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    changeTaskStatus,
    getTaskHistory,
  } = useTasks(selectedUserStoryId);

  useEffect(() => {
    if (projectId) setSelectedProjectId(projectId);
  }, [projectId]);

  useEffect(() => {
    if (sprintId) setSelectedSprintId(sprintId);
  }, [sprintId]);

  useEffect(() => {
    if (userStoryId) setSelectedUserStoryId(userStoryId);
  }, [userStoryId]);

  const selectedProject = useMemo(
    () => projects.find((project) => project._id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  const selectedSprint = useMemo(
    () => sprints.find((sprint) => sprint._id === selectedSprintId) || null,
    [sprints, selectedSprintId]
  );

  const selectedUserStory = useMemo(
    () => userStories.find((story) => story._id === selectedUserStoryId) || null,
    [userStories, selectedUserStoryId]
  );

  const userStoryState = useMemo(
    () => getEntityState(selectedUserStory?.startDate, selectedUserStory?.endDate),
    [selectedUserStory]
  );

  const userStoryStart = getTaskDateValue(selectedUserStory?.startDate);
  const userStoryEnd = getTaskDateValue(selectedUserStory?.endDate);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);
  const [historyModel, setHistoryModel] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const [createForm, setCreateForm] = useState(emptyTaskForm);
  const [editForm, setEditForm] = useState(emptyTaskForm);
  const [statusForm, setStatusForm] = useState({ newStatus: 'IN_PROGRESS', reason: '' });

  const [searchTerm, setSearchTerm] = useState('');
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const [projectReportSelection, setProjectReportSelection] = useState(projectId || '');
  const [sprintReportSelection, setSprintReportSelection] = useState(sprintId || '');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportType, setReportType] = useState('');
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    if (projectId) setProjectReportSelection(projectId);
  }, [projectId]);

  useEffect(() => {
    if (sprintId) setSprintReportSelection(sprintId);
  }, [sprintId]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesTitle = (task.title || '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesPriority = priorityFilter === '' || task.priority === priorityFilter;

      const taskStart = task.startDate ? task.startDate.split('T')[0] : null;
      const taskEnd = task.endDate ? task.endDate.split('T')[0] : null;

      let matchesDates = true;
      if (startDateFilter && (!taskStart || taskStart < startDateFilter)) matchesDates = false;
      if (endDateFilter && (!taskEnd || taskEnd > endDateFilter)) matchesDates = false;

      return matchesTitle && matchesPriority && matchesDates;
    });
  }, [tasks, searchTerm, priorityFilter, startDateFilter, endDateFilter]);

  const doneTasksCount = useMemo(
    () => tasks.filter((task) => task.status === 'DONE').length,
    [tasks]
  );

  const progressPercentage = tasks.length
    ? Math.round((doneTasksCount / tasks.length) * 100)
    : 0;

  const currentProjectOptions = selectedProject
    ? [{ value: selectedProject._id, label: selectedProject.title }]
    : [];

  const currentSprintOptions = sprints.map((sprint) => ({
    value: sprint._id,
    label: sprint.name,
  }));

  const workflowSubtitle = isSupervisor
    ? 'View task history'
    : 'Change status and view task history';

  const clearFilters = () => {
    setSearchTerm('');
    setStartDateFilter('');
    setEndDateFilter('');
    setPriorityFilter('');
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const resetCreateForm = () => {
    setCreateForm(emptyTaskForm);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setFormError('');
    resetCreateForm();
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setFormError('');
  };

  const closeDeleteDialog = () => {
    setShowDeleteDialog(false);
    setDeleteLoading(false);
  };

  const closeReportModal = () => {
    setReportModalOpen(false);
    setReportError('');
  };

  const hasEditFormChanges = () => {
    if (!selectedTask) return false;

    return ['title', 'description', 'priority', 'startDate', 'endDate'].some((key) => {
      const currentValue = selectedTask?.[key]?.split?.('T')?.[0] ?? (selectedTask?.[key] ?? '');
      const nextValue = editForm?.[key] ?? '';
      return currentValue !== nextValue;
    });
  };

  const openTaskDetails = async (task) => {
    setSelectedTask(task);
    setShowDetailModal(true);
    setFormError('');

    try {
      const history = await getTaskHistory(task._id);
      setHistoryModel(history);
    } catch (err) {
      setHistoryModel(null);
      setFormError(err.message);
    }
  };

  const openEditModal = (task) => {
    setSelectedTask(task);
    setEditForm({
      title: task.title || '',
      description: task.description || '',
      priority: task.priority || 'LOW',
      startDate: getTaskDateValue(task.startDate),
      endDate: getTaskDateValue(task.endDate),
    });
    setShowDetailModal(false);
    setShowEditModal(true);
    setFormError('');
  };

  const openWorkflowModal = async (task) => {
    setSelectedTask(task);
    setShowDetailModal(false);
    setShowWorkflowModal(true);
    setFormError('');
    setStatusForm({
      newStatus: task.status === 'DONE' ? 'DONE' : 'IN_PROGRESS',
      reason: '',
    });

    try {
      const history = await getTaskHistory(task._id);
      setHistoryModel(history);
    } catch (err) {
      setHistoryModel(null);
      setFormError(err.message);
    }
  };

  const openDeleteDialog = (task) => {
    setSelectedTask(task);
    setShowDetailModal(false);
    setShowWorkflowModal(false);
    setShowDeleteDialog(true);
    setFormError('');
  };

  const handleCreate = async () => {
    if (isSupervisor || !selectedUserStoryId || !currentUserId) return;

    setSubmitting(true);
    setFormError('');

    try {
      await createTask({
        ...createForm,
        userStory: selectedUserStoryId,
        assignedTo: currentUserId,
      });
      closeCreateModal();
      showToast('Task created successfully');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (isSupervisor || !selectedTask) return;

    if (!hasEditFormChanges()) {
      closeEditModal();
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await updateTask(selectedTask._id, {
        ...editForm,
        assignedTo: currentUserId,
      });
      closeEditModal();
      showToast('Task updated successfully');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (isSupervisor || !selectedTask?._id) return;

    setDeleteLoading(true);
    setFormError('');

    try {
      await deleteTask(selectedTask._id);
      closeDeleteDialog();
      setSelectedTask(null);
      setHistoryModel(null);
      showToast('Task deleted successfully');
    } catch (err) {
      closeDeleteDialog();
      showToast(err.message || 'Failed to delete task', 'error');
    }
  };

  const handleStatusChange = async () => {
    if (isSupervisor || !selectedTask) return;

    try {
      const updated = await changeTaskStatus(selectedTask._id, statusForm);
      setSelectedTask(updated);
      const history = await getTaskHistory(selectedTask._id);
      setHistoryModel(history);
      setStatusForm((prev) => ({ ...prev, reason: '' }));
    } catch (err) {
      setFormError(err.message);
    }
  };

  const openSprintReport = async () => {
    if (!sprintReportSelection) return;

    try {
      setReportLoading(true);
      setReportError('');
      setReportType('sprint');
      setReportModalOpen(true);
      const data = await reportApi.getSprintReport(sprintReportSelection);
      setReportData(data);
    } catch (err) {
      setReportError(err.message || 'Failed to load sprint report');
      setReportData(null);
    } finally {
      setReportLoading(false);
    }
  };

  const openProjectReport = async () => {
    if (!projectReportSelection) return;

    try {
      setReportLoading(true);
      setReportError('');
      setReportType('project');
      setReportModalOpen(true);
      const data = await reportApi.getProjectReport(projectReportSelection);
      setReportData(data);
    } catch (err) {
      setReportError(err.message || 'Failed to load project report');
      setReportData(null);
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <AppLayout title="Tasks">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <TaskPageHeader
        selectedUserStory={selectedUserStory}
        userStoryState={userStoryState}
        selectedProjectId={selectedProjectId}
        selectedSprintId={selectedSprintId}
        isSupervisor={isSupervisor}
        onBack={() => navigate(`/projects/${selectedProjectId}/sprints/${selectedSprintId}/userstories`)}
        onCreate={() => setShowCreateModal(true)}
      />

      {error && <Alert message={error} />}
      {formError && <Alert message={formError} />}

      <TaskFilters
        searchTerm={searchTerm}
        startDateFilter={startDateFilter}
        endDateFilter={endDateFilter}
        priorityFilter={priorityFilter}
        onSearchTermChange={setSearchTerm}
        onStartDateChange={setStartDateFilter}
        onEndDateChange={setEndDateFilter}
        onPriorityChange={setPriorityFilter}
        onClear={clearFilters}
      />

      {selectedUserStory && tasks.length > 0 && (
        <TaskProgressBar progressPercentage={progressPercentage} />
      )}

      <TasksContent
        loading={loading}
        selectedUserStoryId={selectedUserStoryId}
        tasks={tasks}
        filteredTasks={filteredTasks}
        isSupervisor={isSupervisor}
        onCreate={() => setShowCreateModal(true)}
        onClearFilters={clearFilters}
        onOpenTask={openTaskDetails}
      />

      <TaskReportsSection
        projectReportSelection={projectReportSelection}
        sprintReportSelection={sprintReportSelection}
        currentProjectOptions={currentProjectOptions}
        currentSprintOptions={currentSprintOptions}
        onProjectChange={setProjectReportSelection}
        onSprintChange={setSprintReportSelection}
        onOpenProjectReport={openProjectReport}
        onOpenSprintReport={openSprintReport}
      />

      {!isSupervisor && (
        <TaskFormModal
          mode="create"
          isOpen={showCreateModal}
          onClose={closeCreateModal}
          form={createForm}
          setForm={setCreateForm}
          formError={formError}
          submitting={submitting}
          userStoryStart={userStoryStart}
          userStoryEnd={userStoryEnd}
          onSubmit={handleCreate}
        />
      )}

      <TaskDetailsModal
        task={selectedTask}
        isOpen={showDetailModal}
        isSupervisor={isSupervisor}
        onClose={() => setShowDetailModal(false)}
        onEdit={() => openEditModal(selectedTask)}
        onWorkflow={() => openWorkflowModal(selectedTask)}
        onDelete={() => openDeleteDialog(selectedTask)}
      />

      {!isSupervisor && selectedTask && (
        <TaskFormModal
          mode="edit"
          isOpen={showEditModal}
          onClose={closeEditModal}
          form={editForm}
          setForm={setEditForm}
          formError={formError}
          submitting={submitting}
          userStoryStart={userStoryStart}
          userStoryEnd={userStoryEnd}
          onSubmit={handleEdit}
        />
      )}

      <TaskWorkflowModal
        task={selectedTask}
        isOpen={showWorkflowModal}
        isSupervisor={isSupervisor}
        workflowSubtitle={workflowSubtitle}
        formError={formError}
        statusForm={statusForm}
        setStatusForm={setStatusForm}
        historyModel={historyModel}
        onClose={() => setShowWorkflowModal(false)}
        onStatusChange={handleStatusChange}
      />

      {!isSupervisor && (
        <ConfirmDialog
          isOpen={showDeleteDialog}
          onClose={closeDeleteDialog}
          onConfirm={handleDelete}
          loading={deleteLoading}
          title="Delete Task"
          description={`Are you sure you want to delete "${selectedTask?.title || 'this task'}"? This action cannot be undone.`}
          confirmLabel="Delete Task"
          cancelLabel="Cancel"
        />
      )}

      <TaskReportModal
        isOpen={reportModalOpen}
        onClose={closeReportModal}
        reportType={reportType}
        reportLoading={reportLoading}
        reportError={reportError}
        reportData={reportData}
      />
    </AppLayout>
  );
}
