// pages/team-b/SupervisorReportsPage.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { projectApi } from '../../api/projects';
import reportVersionApi from '../../api/team-b/reportVersion';
import AppLayout from '../../components/shared/AppLayout';
import Card from '../../components/shared/Card';
import Button from '../../components/shared/Button';
import Badge from '../../components/shared/Badge';
import Alert from '../../components/shared/Alert';
import {
  FileText,
  Download,
  Eye,
  Calendar,
  HardDrive,
  File,
  FolderOpen,
  ChevronRight,
  Clock,
  Sparkles,
  Search,
  X,
  Building2,
  GraduationCap,
  Briefcase,
  History,
  Hourglass,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useMemo } from 'react';

const SupervisorReportsPage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [projects, setProjects] = useState([]);
  const [projectsWithReports, setProjectsWithReports] = useState([]);
  const [validations, setValidations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState(null);

  const isAcademicSupervisor = user?.role === 'academic_supervisor';
  const isCompanySupervisor = user?.role === 'company_supervisor';

  useEffect(() => {
    const currentUserId = user?._id || user?.id;
    if (userId && currentUserId && userId !== String(currentUserId)) {
      showNotification('You can only view your own supervised projects', 'error');
      navigate('/dashboard');
    }
  }, [userId, user]);

  useEffect(() => {
    fetchSupervisedProjects();
  }, [token, user]);

  const fetchSupervisedProjects = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const allProjects = await projectApi.getAll(token);

      const supervised = allProjects.filter(project => {
        if (!user) return false;
        const currentUserId = String(user._id || user.id);
        if (isAcademicSupervisor) {
          const acId = project.academicSupervisorId?._id || project.academicSupervisorId;
          return String(acId) === currentUserId;
        } else if (isCompanySupervisor) {
          const coId = project.companySupervisorId?._id || project.companySupervisorId;
          return String(coId) === currentUserId;
        }
        return false;
      });

      setProjects(supervised);

      const projectsWithLastReport = await Promise.all(
        supervised.map(async (project) => {
          try {
            const response = await reportVersionApi.getReportVersionsByProject(project._id, token);
            const reports = response.data?.reports || [];
            const latestReport = reports.length > 0 ? reports[0] : null;
            return {
              ...project,
              latestReport,
              reportsCount: reports.length
            };
          } catch (error) {
            console.error(`Failed to load reports for project ${project._id}:`, error);
            return {
              ...project,
              latestReport: null,
              reportsCount: 0
            };
          }
        })
      );

      setProjectsWithReports(projectsWithLastReport);

      // Fetch all validations for supervised students
      const studentIds = [...new Set(supervised.map(p => p.studentId?._id || p.studentId).filter(Boolean))];
      const allValidationsResults = await Promise.all(
        studentIds.map(async (sid) => {
          try {
            const res = await reportVersionApi.getValidationsByStudent(sid, token);
            return Array.isArray(res?.model) ? res.model : [];
          } catch (e) {
            return [];
          }
        })
      );
      setValidations(allValidationsResults.flat());
    } catch (error) {
      console.error('Failed to load projects:', error);
      showNotification('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleDownloadLatest = async (report) => {
    if (!report) return;
    try {
      const fileName = `${report.fileName}_v${report.versionNumber}.pdf`;
      await reportVersionApi.downloadReportVersion(report._id, fileName, token);
    } catch (error) {
      showNotification('Download failed', 'error');
    }
  };

  const handleViewAllVersions = (projectId) => {
    navigate(`/supervised-projects/${projectId}/report-versions`);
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

  const getSupervisorIcon = () => {
    if (isAcademicSupervisor) {
      return <GraduationCap className="h-7 w-7 text-white" />;
    }
    return <Briefcase className="h-7 w-7 text-white" />;
  };

  const getSupervisorTitle = () => {
    if (isAcademicSupervisor) {
      return "Academic Supervisor";
    }
    return "Company Supervisor";
  };

  const filteredProjects = projectsWithReports.filter(project =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  const getReportStatusDisplay = (report) => {
    if (!report) return null;
    const latestValidation = latestValidationByReportId.get(String(report._id));
    if (!latestValidation) {
      return {
        variant: 'standby',
        label: 'Pending validation',
        icon: <Hourglass className="h-3 w-3 text-amber-600" />
      };
    }
    if (latestValidation.status) {
      return {
        variant: 'validated',
        label: 'Validated',
        icon: <CheckCircle2 className="h-3 w-3 text-green-600" />
      };
    }
    return {
      variant: 'invalidated',
      label: 'Invalidated',
      icon: <AlertTriangle className="h-3 w-3 text-red-600" />
    };
  };

  return (
    <AppLayout title="Supervised Projects - Reports">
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

      <div className="relative mb-10">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-50 via-transparent to-transparent rounded-3xl -z-10" />

        <div className="flex items-center gap-2 text-sm mb-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-500 hover:text-primary-600 transition-colors flex items-center gap-1"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
          <span className="text-primary-600 font-medium">Supervised Projects</span>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-primary-200 rounded-2xl blur-lg opacity-50" />
              <div className="relative p-3 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl shadow-lg">
                {getSupervisorIcon()}
              </div>
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                Supervised Projects
              </h1>
              <div className="flex items-center gap-3 mt-2">
                <p className="text-sm text-gray-500">
                  View latest reports from projects you supervise
                </p>
                {projects.length > 0 && (
                  <Badge variant="latest" label={`${projects.length} project${projects.length > 1 ? 's' : ''}`} size="sm" />
                )}
              </div>
              <p className="text-sm text-gray-400 mt-1">
                {user?.name} • {getSupervisorTitle()}
              </p>
            </div>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300 w-64"
            />
            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            {searchTerm && (
              <X
                className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer hover:text-gray-600"
                onClick={() => setSearchTerm('')}
              />
            )}
          </div>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="relative">
            <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-primary-600"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <FileText className="h-6 w-6 text-primary-400 animate-pulse" />
            </div>
          </div>
          <p className="text-gray-500 mt-4 text-sm font-medium">Loading projects...</p>
        </div>
      )}

      {!loading && projects.length === 0 && (
        <Card variant="flat" className="text-center py-16 border-2 border-dashed border-gray-200 bg-gray-50/30">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="absolute inset-0 bg-primary-100 rounded-full blur-xl opacity-50" />
              <div className="relative w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
                <Building2 className="h-12 w-12 text-gray-400" />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No supervised projects</h3>
            <p className="text-sm text-gray-500 max-w-sm">
              You are not currently supervising any projects. When students add you as a supervisor, their projects will appear here.
            </p>
          </div>
        </Card>
      )}

      {!loading && projects.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold text-gray-900">
                {searchTerm ? 'Search Results' : 'Your Projects'}
              </h2>
              <div className="px-2.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                {filteredProjects.length} / {projects.length}
              </div>
            </div>
            <div className="text-xs text-gray-400 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              <span>Latest version shown</span>
            </div>
          </div>

          {filteredProjects.length === 0 && searchTerm ? (
            <Card variant="flat" className="text-center py-12">
              <div className="flex flex-col items-center">
                <Search className="h-12 w-12 text-gray-300 mb-3" />
                <p className="text-gray-500">No projects match "{searchTerm}"</p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProjects.map((project) => (
                <Card
                  key={project._id}
                  variant="default"
                  className="hover:shadow-xl transition-all duration-300 hover:border-primary-200 overflow-hidden"
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${project.latestReport ? 'bg-gradient-to-b from-primary-500 to-primary-600' : 'bg-gray-200'}`} />
                  <Card.Body padding="lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="p-2 bg-primary-50 rounded-lg">
                        <FolderOpen className="h-5 w-5 text-primary-600" />
                      </div>
                      {project.reportsCount > 0 && (
                        <Badge variant="version" label={`${project.reportsCount} version${project.reportsCount > 1 ? 's' : ''}`} size="sm" />
                      )}
                    </div>

                    <h3 className="font-semibold text-gray-900 text-lg mb-2">
                      {project.title}
                    </h3>

                    {project.description && (
                      <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                        {project.description}
                      </p>
                    )}

                    {project.latestReport ? (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-amber-500" />
                            <span className="text-xs font-medium text-gray-700">Latest Version</span>
                          </div>
                          {getReportStatusDisplay(project.latestReport) && (
                            <Badge
                              {...getReportStatusDisplay(project.latestReport)}
                              size="sm"
                              className="text-[10px] py-0 px-2 h-5"
                            />
                          )}
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 mb-3">
                          <p className="font-medium text-gray-800 text-sm truncate">
                            {project.latestReport.title}
                          </p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <File className="h-3 w-3" />
                              <span className="truncate max-w-[120px]">{project.latestReport.fileName}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <HardDrive className="h-3 w-3" />
                              <span>{formatFileSize(project.latestReport.fileSize)}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(project.latestReport.submissionDate)}</span>
                            <span className="mx-1">•</span>
                            <Eye className="h-3 w-3" />
                            <span>{project.latestReport.downloadCount || 0} downloads</span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            iconLeft={<Download className="h-4 w-4" />}
                            onClick={() => handleDownloadLatest(project.latestReport)}
                            className="flex-1"
                          >
                            Download
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            iconLeft={<History className="h-4 w-4" />}
                            onClick={() => handleViewAllVersions(project._id)}
                            className="flex-1"
                          >
                            View All
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 pt-3 border-t border-gray-100 text-center py-4">
                        <FileText className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-xs text-gray-500">No reports uploaded yet</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewAllVersions(project._id)}
                          className="mt-2"
                        >
                          Check Later
                        </Button>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
};

export default SupervisorReportsPage;