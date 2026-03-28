// pages/team-b/ReportVersionPage.jsx
import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useReportVersion } from '../../hooks/team-b/useReportVersion';
import reportVersionApi from '../../api/team-b/reportVersion';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { projectApi } from '../../api/projects';
import AppLayout from '../../components/shared/AppLayout';
import Card from '../../components/shared/Card';
import Button from '../../components/shared/Button';
import Modal from '../../components/shared/Modal';
import { Input } from '../../components/shared/Input';
import Badge from '../../components/shared/Badge';
import Alert from '../../components/shared/Alert';
import { 
  FileText, 
  Upload, 
  Download, 
  Trash2, 
  Plus, 
  Edit,
  Calendar,
  HardDrive,
  File,
  FolderOpen,
  ChevronRight,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Hourglass,
  Eye,
  RefreshCw,
  Search,
  X,
  FileCheck,
  GraduationCap,
  Briefcase,
  Building2
} from 'lucide-react';

const ReportVersionPage = () => {
  const { projectId } = useParams();
  const [showUpload, setShowUpload] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportToDelete, setReportToDelete] = useState(null);
  const [replaceFile, setReplaceFile] = useState(null);
  const [notification, setNotification] = useState(null);
  const [project, setProject] = useState(null);
  const [loadingProject, setLoadingProject] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [validations, setValidations] = useState([]);
  const { user, token } = useAuthStore();
  
  const { 
    reportVersions, 
    setReportVersions,
    loading, 
    deleteReportVersion, 
    downloadReportVersion,
    updateReportVersion,
    replaceReportFile,
    refreshReportVersions 
  } = useReportVersion(projectId);

  const { addNotification } = useNotificationStore();

  const notifySupervisors = (type, actionText, fileName) => {
    if (!project || !user) return;
    const senderId = user._id || user.id;
    const projectTitle = project.title || 'Project';
    const message = `Student ${user.name || 'someone'} ${actionText} "${fileName}" in project "${projectTitle}".`;
    
    const notify = (supervisor) => {
      if (!supervisor) return;
      const id = supervisor._id || supervisor;
      addNotification({
        recipientId: id,
        senderId,
        projectId: project._id,
        type,
        message,
        link: `/supervised-projects/${project._id}/report-versions`
      });
    };

    notify(project.academicSupervisorId);
    notify(project.companySupervisorId);
  };

  const isStudent = user?.role === 'student';
  const canEdit = isStudent;
  const canDelete = isStudent;
  const [replacing, setReplacing] = useState(false);

  // Filtrer les rapports par titre ou nom de fichier
  const filteredReports = [...reportVersions]
    .sort((a, b) => b.versionNumber - a.versionNumber)
    .filter(report => 
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.fileName.toLowerCase().includes(searchTerm.toLowerCase())
    );

  useEffect(() => {
    const fetchProject = async () => {
      if (!projectId || !token) return;
      try {
        const projects = await projectApi.getAll(token);
        const currentProject = projects.find(p => p._id === projectId);
        setProject(currentProject);
      } catch (error) {
        console.error('Failed to load project:', error);
        setNotification({ message: 'Failed to load project information', type: 'error' });
      } finally {
        setLoadingProject(false);
      }
    };
    fetchProject();
  }, [projectId, token]);

  useEffect(() => {
    const fetchStudentValidations = async () => {
      if (!token || !user) return;

      const isStudent = user.role === 'student';
      // Si superviseur, extraire l'ID étudiant du projet. Si étudiant, utiliser son propre ID.
      let studentIdToFetch = isStudent ? (user?._id || user?.id) : (project?.studentId?._id || project?.studentId);

      if (!studentIdToFetch) return;

      try {
        const res = await reportVersionApi.getValidationsByStudent(studentIdToFetch, token);
        setValidations(Array.isArray(res?.model) ? res.model : []);
      } catch (error) {
        console.error('Failed to load validation history:', error);
        setValidations([]);
      }
    };
    fetchStudentValidations();
  }, [token, user?._id, user?.id, user?.role, project]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleDeleteClick = (report) => {
    setReportToDelete(report);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!reportToDelete) return;
    
    const result = await deleteReportVersion(reportToDelete._id);
    if (result.success) {
      showNotification(`"${reportToDelete.fileName}" deleted successfully`, 'success');
      notifySupervisors('REPORT_DELETED', 'deleted report', reportToDelete.fileName);
    } else {
      showNotification(result.error, 'error');
    }
    
    setShowDeleteModal(false);
    setReportToDelete(null);
  };

  const handleDownload = async (reportId, fileName) => {
    const result = await downloadReportVersion(reportId, fileName);
    if (!result.success) {
      showNotification(result.error, 'error');
    }
  };

  const handleEdit = (report) => {
    setSelectedReport(report);
    setShowEditModal(true);
  };

  const handleReplace = (report) => {
    setSelectedReport(report);
    setReplaceFile(null);
    setShowReplaceModal(true);
  };

  const handleUpdate = async (reportId, data) => {
    const result = await updateReportVersion(reportId, data);
    if (result.success) {
      setReportVersions(prevReports => 
        prevReports.map(report => 
          String(report._id) === String(reportId) 
            ? { ...report, ...data, ...(result.data || {}) }
            : report
        )
      );
      
      showNotification('Report updated successfully!', 'success');
      setShowEditModal(false);
      setSelectedReport(null);
    } else {
      showNotification(result.error || 'Update failed', 'error');
    }
  };

  // CORRECTION : Envoyer UNIQUEMENT le fichier, pas les métadonnées
  const handleReplaceSubmit = async (e) => {
    e.preventDefault();
    
    if (!replaceFile) {
      showNotification('Please select a PDF file', 'error');
      return;
    }

    // Créer FormData avec UNIQUEMENT le fichier
    const formData = new FormData();
    formData.append('file', replaceFile);
    
    // NE PAS envoyer title et fileName - le backend gardera les valeurs existantes

    setReplacing(true);
    try {
      const result = await replaceReportFile(selectedReport._id, formData);
      if (result.success) {
        showNotification('File replaced successfully!', 'success');
        notifySupervisors('REPORT_REPLACED', 'replaced report file', selectedReport.fileName);
        setShowReplaceModal(false);
        setReplaceFile(null);
        setSelectedReport(null);
        refreshReportVersions();
      } else {
        showNotification(result.error, 'error');
      }
    } catch (error) {
      console.error('Replace error:', error);
      showNotification(error.message || 'File replacement failed', 'error');
    } finally {
      setReplacing(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getVersionBadgeVariant = (versionNumber) => {
    if (reportVersions.length > 0 && versionNumber === reportVersions[0]?.versionNumber) return 'latest';
    return 'version';
  };

  const latestValidationByReportId = useMemo(() => {
    const byReport = new Map();
    const sorted = [...validations].sort((a, b) =>
      new Date(b.validationDate || b.createdAt || 0) - new Date(a.validationDate || a.createdAt || 0)
    );
    sorted.forEach((validation) => {
      const reportId = validation?.reportVersionId?._id || validation?.reportVersionId;
      if (!reportId) return;
      const key = String(reportId);
      if (!byReport.has(key)) {
        byReport.set(key, validation);
      }
    });
    return byReport;
  }, [validations]);

  /** Student-facing copy + colors for report validation, now includes comment for validated reports */
  const getReportValidationDisplay = (reportVersion) => {
    const latestValidation = latestValidationByReportId.get(String(reportVersion._id));
    if (!latestValidation) {
      return {
        variant: 'standby',
        label: 'Pending validation',
        badgeClassName: 'ring-2 ring-amber-200 shadow-sm border border-amber-100/80',
        icon: <Hourglass className="h-3.5 w-3.5 text-amber-700 shrink-0" />,
        feedback: null,
      };
    }
    const comment = typeof latestValidation.comment === 'string' ? latestValidation.comment.trim() : '';
    const isAcademic = !!latestValidation.academicSupervisorId;

    if (latestValidation.status) {
      return {
        variant: 'validated',
        label: 'Validated',
        badgeClassName: 'ring-2 ring-green-200 shadow-sm border border-green-100/80',
        icon: <CheckCircle2 className="h-3.5 w-3.5 text-green-700 shrink-0" />,
        feedback: comment || null,
        isAcademic
      };
    }
    return {
      variant: 'invalidated',
      label: 'Invalidated',
      badgeClassName: 'ring-2 ring-red-200 shadow-sm border border-red-100/80',
      icon: <AlertTriangle className="h-3.5 w-3.5 text-red-700 shrink-0" />,
      feedback: comment || null,
      isAcademic
    };
  };

  return (
    <AppLayout title={project ? `${project.title} - Report Versions` : "Report Versions"}>
      {/* Notification */}
      {notification && (
        <Alert
          message={notification.message}
          variant={notification.type}
          mode="toast"
          autoHide={true}
          duration={4000}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && selectedReport && (
        <Modal isOpen={true} onClose={() => setShowEditModal(false)} size="md">
          <Modal.Header title="Edit Report Version" onClose={() => setShowEditModal(false)} />
          <Modal.Body>
            <EditReportForm
              report={selectedReport}
              onUpdate={handleUpdate}
              onError={showNotification}
            />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit"
              form="edit-report-form"
            >
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Replace File Modal */}
      {showReplaceModal && selectedReport && (
        <Modal isOpen={true} onClose={() => setShowReplaceModal(false)} size="md">
          <Modal.Header title={`Replace File: ${selectedReport.title}`} onClose={() => setShowReplaceModal(false)} />
          <Modal.Body>
            <form id="replace-file-form" onSubmit={handleReplaceSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New PDF File *
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setReplaceFile(e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will replace the current file. The version number and metadata will stay the same.
                </p>
              </div>
              <div className="text-sm text-gray-500 pt-2">
                <p><strong>Current file:</strong> {selectedReport.fileName}</p>
                <p><strong>Version:</strong> v{selectedReport.versionNumber}</p>
                <p><strong>Title:</strong> {selectedReport.title}</p>
              </div>
            </form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" onClick={() => setShowReplaceModal(false)}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit"
              form="replace-file-form"
              loading={replacing}
            >
              {replacing ? 'Replacing...' : 'Replace File'}
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && reportToDelete && (
        <Modal isOpen={true} onClose={() => setShowDeleteModal(false)} size="sm">
          <Modal.Header title="Confirm Delete" onClose={() => setShowDeleteModal(false)} />
          <Modal.Body>
            <div className="py-4">
              <p className="text-gray-700">
                Are you sure you want to delete <strong className="text-red-600">"{reportToDelete.fileName}"</strong>?
              </p>
              <p className="text-sm text-gray-500 mt-2">
                This action cannot be undone. The file will be permanently removed from the server.
              </p>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button 
              variant="danger" 
              onClick={confirmDelete}
              iconLeft={<Trash2 className="h-4 w-4" />}
            >
              Delete
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Hero Section */}
      <div className="relative mb-10">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-50 via-transparent to-transparent rounded-3xl -z-10" />
        
        <div className="flex items-center gap-2 text-sm mb-4">
          <button 
            onClick={() => window.history.back()}
            className="text-gray-500 hover:text-primary-600 transition-colors flex items-center gap-1"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Projects</span>
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
          <span className="text-gray-900 font-medium truncate max-w-[200px]">
            {loadingProject ? 'Loading...' : project?.title || 'Project'}
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
          <span className="text-primary-600 font-medium">Report Versions</span>
        </div>

        {/* Main header avec recherche */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-primary-200 rounded-2xl blur-lg opacity-50" />
              <div className="relative p-3 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl shadow-lg">
                <FolderOpen className="h-7 w-7 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                {loadingProject ? (
                  <div className="h-10 w-64 bg-gray-200 rounded-lg animate-pulse" />
                ) : (
                  project?.title || 'Report Versions'
                )}
              </h1>
              <div className="flex items-center gap-3 mt-2">
                <p className="text-sm text-gray-500">
                  Manage and track all report submissions
                </p>
                {reportVersions.length > 0 && (
                  <Badge variant="latest" label={`${reportVersions.length} version${reportVersions.length > 1 ? 's' : ''}`} size="sm" />
                )}
              </div>
              {project?.description && (
                <p className="text-sm text-gray-400 mt-1 max-w-2xl">
                  {project.description}
                </p>
              )}
            </div>
          </div>
          
          {/* Barre de recherche */}
          <div className="flex gap-3">
            <div className="relative">
              <Input
                placeholder="Search by title or filename..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                iconLeft={<Search className="h-4 w-4" />}
                iconRight={searchTerm ? <X className="h-4 w-4 cursor-pointer" onClick={() => setSearchTerm('')} /> : undefined}
                className="w-64"
              />
            </div>
            
            {isStudent && (
              <Button
                variant="primary"
                size="lg"
                iconLeft={showUpload ? null : <Plus className="h-4 w-4" />}
                onClick={() => setShowUpload(!showUpload)}
                className="shadow-lg hover:shadow-xl transition-shadow"
              >
                {showUpload ? 'Cancel' : 'Upload New Version'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Upload Form */}
      {showUpload && isStudent && (
        <div className="mb-8 animate-in slide-in-from-top-4 fade-in duration-300">
          <Card variant="default" padding="none" className="border-2 border-primary-100 shadow-xl overflow-hidden">
            <Card.Header className="bg-gradient-to-r from-primary-50/50 to-white">
              <div>
                <Card.Title className="text-xl flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary-500" />
                  Upload New Report Version
                </Card.Title>
                <Card.Subtitle>Upload a PDF file with optional custom filename</Card.Subtitle>
              </div>
            </Card.Header>
            <Card.Body padding="lg">
              <UploadForm
                projectId={projectId}
                onSuccess={() => {
                  setShowUpload(false);
                  refreshReportVersions();
                  showNotification('Report uploaded successfully!', 'success');
                  notifySupervisors('REPORT_UPLOADED', 'uploaded a new report', 'version');
                }}
                onError={showNotification}
              />
            </Card.Body>
          </Card>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="relative">
            <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-primary-600"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <FileText className="h-6 w-6 text-primary-400 animate-pulse" />
            </div>
          </div>
          <p className="text-gray-500 mt-4 text-sm font-medium">Loading reports...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && (!reportVersions || reportVersions.length === 0) && (
        <Card variant="flat" className="text-center py-16 border-2 border-dashed border-gray-200 bg-gray-50/30">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="absolute inset-0 bg-primary-100 rounded-full blur-xl opacity-50" />
              <div className="relative w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
                <FileText className="h-12 w-12 text-gray-400" />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No reports yet</h3>
            <p className="text-sm text-gray-500 max-w-sm">
              {isStudent 
                ? 'Ready to share your work? Click "Upload New Version" to submit your first report.'
                : 'No reports have been uploaded for this project yet.'}
            </p>
          </div>
        </Card>
      )}

      {/* Reports List */}
      {!loading && reportVersions && reportVersions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold text-gray-900">
                {searchTerm ? 'Search Results' : 'All Versions'}
              </h2>
              <div className="px-2.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                {filteredReports.length} / {reportVersions.length}
              </div>
              {searchTerm && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchTerm('')}
                  iconLeft={<X className="h-3 w-3" />}
                  className="text-primary-600 hover:text-primary-700"
                >
                  Clear
                </Button>
              )}
            </div>
            <div className="text-xs text-gray-400 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              <span>Latest version first</span>
            </div>
          </div>
          
          {filteredReports.length === 0 && searchTerm ? (
            <Card variant="flat" className="text-center py-12">
              <div className="flex flex-col items-center">
                <Search className="h-12 w-12 text-gray-300 mb-3" />
                <p className="text-gray-500">No reports match "{searchTerm}"</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchTerm('')}
                  className="mt-2"
                >
                  Clear search
                </Button>
              </div>
            </Card>
          ) : (
            filteredReports.map((reportVersion, index) => {
              const validationDisplay = getReportValidationDisplay(reportVersion);
              return (
              <Card 
                key={reportVersion._id} 
                variant="default" 
                padding="none"
                className="group hover:shadow-xl transition-all duration-300 hover:border-primary-200 overflow-hidden"
              >
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${index === 0 ? 'bg-gradient-to-b from-primary-500 to-primary-600' : 'bg-gray-200'}`} />
                <Card.Body padding="lg">
                  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    {/* Left side - report details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col gap-2 mb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge 
                            variant={getVersionBadgeVariant(reportVersion.versionNumber)}
                            label={`Version ${reportVersion.versionNumber}`}
                            size="md"
                          />
                          {index === 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 text-xs font-medium rounded-full">
                              <Sparkles className="h-3 w-3" />
                              Latest
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <h3 className="font-semibold text-gray-900 text-lg lg:text-xl mb-2 group-hover:text-primary-700 transition-colors">
                        {reportVersion.title}
                      </h3>
                      
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg">
                          <File className="h-3.5 w-3.5 text-gray-400" />
                          <span className="font-mono text-xs">{reportVersion.fileName}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-400">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{formatDate(reportVersion.submissionDate)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <HardDrive className="h-3.5 w-3.5" />
                          <span>{formatFileSize(reportVersion.fileSize)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Eye className="h-3.5 w-3.5" />
                          <span>{reportVersion.downloadCount || 0} download{reportVersion.downloadCount !== 1 ? 's' : ''}</span>
                        </div>
                      </div>

                      {/* Feedback (comment) with conditional styling */}
                      {validationDisplay.feedback && (
                        <div className={`rounded-lg border px-3 py-2 text-sm max-w-2xl mt-3 ${
                          validationDisplay.variant === 'validated'
                            ? 'border-green-200 bg-green-50 text-green-900'
                            : 'border-red-200 bg-red-50 text-red-900'
                        }`}>
                          <span className={`font-semibold flex items-center gap-1.5 ${
                            validationDisplay.variant === 'validated' ? 'text-green-800' : 'text-red-800'
                          }`}>
                            {validationDisplay.isAcademic ? <GraduationCap className="h-3.5 w-3.5" /> : <Briefcase className="h-3.5 w-3.5" />}
                            <span>Supervisor note · </span>
                          </span>
                          {validationDisplay.feedback}
                        </div>
                      )}
                    </div>
                    
                    {/* Right side - action buttons + validation badge */}
                    <div className="flex flex-col items-end gap-3">
                      {/* Validation badge placed on the right */}
                      <Badge
                        variant={validationDisplay.variant}
                        label={validationDisplay.label}
                        size="md"
                        icon={validationDisplay.icon}
                        className={validationDisplay.badgeClassName}
                      />
                      
                      {/* Action buttons */}
                      <div className="flex gap-2 lg:gap-1 flex-wrap">
                        <Button
                          variant="ghost"
                          size="sm"
                          iconLeft={<Download className="h-4 w-4" />}
                          onClick={() => handleDownload(reportVersion._id, `${reportVersion.fileName}_v${reportVersion.versionNumber}.pdf`)}
                          className="hover:bg-primary-50 hover:text-primary-600"
                        >
                          <span className="hidden sm:inline">Download</span>
                        </Button>
                        {canEdit && (
                          <Button
                            variant="ghost"
                            size="sm"
                            iconLeft={<Edit className="h-4 w-4" />}
                            onClick={() => handleEdit(reportVersion)}
                            className="hover:bg-amber-50 hover:text-amber-600"
                          >
                            <span className="hidden sm:inline">Edit</span>
                          </Button>
                        )}
                        {canEdit && (
                          <Button
                            variant="ghost"
                            size="sm"
                            iconLeft={<RefreshCw className="h-4 w-4" />}
                            onClick={() => handleReplace(reportVersion)}
                            className="hover:bg-blue-50 hover:text-blue-600"
                          >
                            <span className="hidden sm:inline">Replace File</span>
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            variant="ghost"
                            size="sm"
                            iconLeft={<Trash2 className="h-4 w-4" />}
                            onClick={() => handleDeleteClick(reportVersion)}
                            className="hover:bg-red-50 hover:text-red-600"
                          >
                            <span className="hidden sm:inline">Delete</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
              );
            })
          )}
        </div>
      )}
    </AppLayout>
  );
};

// Edit Report Form
const EditReportForm = ({ report, onUpdate, onError }) => {
  const [title, setTitle] = useState(report?.title || '');
  const [fileName, setFileName] = useState(report?.fileName || '');
  const [updating, setUpdating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      onError('Title is required', 'error');
      return;
    }

    setUpdating(true);
    try {
      const updateData = { title: title.trim() };
      if (fileName.trim() && fileName.trim() !== report.fileName) {
        updateData.fileName = fileName.trim();
      }
      await onUpdate(report._id, updateData);
    } catch (error) {
      onError(error.message || 'Update failed', 'error');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <form id="edit-report-form" onSubmit={handleSubmit} className="space-y-6">
      <Input
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Enter report title"
        required
      />
      
      <Input
        label="Display Filename"
        value={fileName}
        onChange={(e) => setFileName(e.target.value)}
        placeholder="custom-filename"
      />
      
      <div className="pt-4 border-t border-gray-100">
        <div className="flex gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Badge variant="version" label={`v${report.versionNumber}`} size="sm" />
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>Submitted: {new Date(report.submissionDate).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </form>
  );
};

// Upload Form
const UploadForm = ({ projectId, onSuccess, onError }) => {
  const [title, setTitle] = useState('');
  const [fileName, setFileName] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const { uploadReportVersion } = useReportVersion(projectId);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'application/pdf') {
        setFile(droppedFile);
      } else {
        onError('Only PDF files are allowed', 'error');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      onError('Please select a PDF file', 'error');
      return;
    }
    
    if (!title.trim()) {
      onError('Please enter a title', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('projectId', projectId);
    if (fileName.trim()) formData.append('fileName', fileName.trim());

    setUploading(true);
    try {
      const result = await uploadReportVersion(formData);
      if (result.success) {
        setTitle('');
        setFileName('');
        setFile(null);
        const fileInput = document.getElementById('pdf-file');
        if (fileInput) fileInput.value = '';
        onSuccess();
      } else {
        onError(result.error, 'error');
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Input
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g., Final PFE Report"
        required
      />
      
      <Input
        label="Custom Filename (optional)"
        value={fileName}
        onChange={(e) => setFileName(e.target.value)}
        placeholder="my-custom-filename"
        hint="If left empty, the original filename will be used"
      />
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          PDF File *
        </label>
        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer
            ${dragActive 
              ? 'border-primary-500 bg-primary-50' 
              : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
            }
            ${file ? 'bg-green-50 border-green-300' : ''}
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById('pdf-file').click()}
        >
          <input
            id="pdf-file"
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-3">
            {file ? (
              <>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <FileCheck className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-green-600">{file.name}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {(file.size / 1024).toFixed(1)} KB • Click to change
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                  <Upload className={`h-6 w-6 ${dragActive ? 'text-primary-500' : 'text-gray-400'}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    Drag and drop your PDF here, or <span className="text-primary-600 font-medium">browse</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-1">Maximum size: 10 MB</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={uploading}
          iconLeft={<Upload className="h-4 w-4" />}
          className="min-w-[140px]"
        >
          {uploading ? 'Uploading...' : 'Upload Report'}
        </Button>
      </div>
    </form>
  );
};

export default ReportVersionPage;