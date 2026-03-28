// pages/team-b/SupervisorReportHistoryPage.jsx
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
  Calendar,
  HardDrive,
  File,
  FolderOpen,
  ChevronRight,
  Clock,
  FileCheck,
  Eye,
  Search,
  X,
  ArrowLeft,
  Hourglass,
  CheckCircle2,
  AlertTriangle,
  GraduationCap,
  Briefcase,
  Sparkles
} from 'lucide-react';
import { useMemo } from 'react';

const SupervisorReportHistoryPage = () => {
  const { userId, projectId } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [project, setProject] = useState(null);
  const [reports, setReports] = useState([]);
  const [validations, setValidations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const currentUserId = user?._id || user?.id;
    if (userId && currentUserId && userId !== String(currentUserId)) {
      showNotification('Access denied', 'error');
      navigate('/dashboard');
    }
  }, [userId, user]);

  useEffect(() => {
    fetchProjectAndReports();
  }, [projectId, token]);

  const fetchProjectAndReports = async () => {
    if (!projectId || !token) return;
    setLoading(true);
    try {
      const projects = await projectApi.getAll(token);
      const currentProject = projects.find(p => p._id === projectId);
      setProject(currentProject);

      const response = await reportVersionApi.getReportVersionsByProject(projectId, token);
      const allReports = response.data?.reports || [];
      const sortedReports = [...allReports].sort((a, b) => b.versionNumber - a.versionNumber);
      setReports(sortedReports);

      // Fetch validations for the student of this project
      const studentId = currentProject?.studentId?._id || currentProject?.studentId;
      if (studentId) {
        const valRes = await reportVersionApi.getValidationsByStudent(studentId, token);
        setValidations(Array.isArray(valRes?.model) ? valRes.model : []);
      }
    } catch (error) {
      console.error('Failed to load project or reports:', error);
      showNotification('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleDownload = async (reportId, fileName) => {
    try {
      await reportVersionApi.downloadReportVersion(reportId, fileName, token);
    } catch (error) {
      showNotification('Download failed', 'error');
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

  const filteredReports = reports.filter(report =>
    report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.fileName.toLowerCase().includes(searchTerm.toLowerCase())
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
    <AppLayout title={project ? `${project.title} - Report History` : "Report History"}>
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
            onClick={() => navigate(`/supervised-projects`)}
            className="text-gray-500 hover:text-primary-600 transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Projects</span>
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
          <span className="text-gray-900 font-medium truncate max-w-[200px]">
            {project?.title || 'Project'}
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
          <span className="text-primary-600 font-medium">All Versions</span>
        </div>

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
                {project?.title || 'Report History'}
              </h1>
              <div className="flex items-center gap-3 mt-2">
                <p className="text-sm text-gray-500">
                  All report versions for this project
                </p>
                {reports.length > 0 && (
                  <Badge variant="latest" label={`${reports.length} version${reports.length > 1 ? 's' : ''}`} size="sm" />
                )}
              </div>
              {project?.description && (
                <p className="text-sm text-gray-400 mt-1 max-w-2xl">
                  {project.description}
                </p>
              )}
            </div>
          </div>
          
          <div className="relative">
            <input
              type="text"
              placeholder="Search reports..."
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
          <p className="text-gray-500 mt-4 text-sm font-medium">Loading reports...</p>
        </div>
      )}

      {!loading && reports.length === 0 && (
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
              No reports have been uploaded for this project yet.
            </p>
          </div>
        </Card>
      )}

      {!loading && reports.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold text-gray-900">
                {searchTerm ? 'Search Results' : 'All Versions'}
              </h2>
              <div className="px-2.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                {filteredReports.length} / {reports.length}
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
              <span>Sorted by version (newest first)</span>
            </div>
          </div>

          {filteredReports.length === 0 && searchTerm ? (
            <Card variant="flat" className="text-center py-12">
              <div className="flex flex-col items-center">
                <Search className="h-12 w-12 text-gray-300 mb-3" />
                <p className="text-gray-500">No reports match "{searchTerm}"</p>
              </div>
            </Card>
          ) : (
             filteredReports.map((report, index) => {
               const validationDisplay = getReportValidationDisplay(report);
               return (
               <Card 
                 key={report._id} 
                 variant="default" 
                 padding="none"
                 className="group hover:shadow-xl transition-all duration-300 hover:border-primary-200 overflow-hidden"
               >
                 <div className={`absolute left-0 top-0 bottom-0 w-1 ${index === 0 ? 'bg-gradient-to-b from-primary-500 to-primary-600' : 'bg-gray-200'}`} />
                 <Card.Body padding="lg">
                   <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                     <div className="flex-1 min-w-0">
                       <div className="flex flex-wrap items-center gap-2 mb-3">
                         <Badge 
                           variant={index === 0 ? 'latest' : 'version'}
                           label={`Version ${report.versionNumber}`}
                           size="md"
                         />
                         {index === 0 && (
                           <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 text-xs font-medium rounded-full">
                             <Sparkles className="h-3 w-3" />
                             Latest
                           </span>
                         )}
                       </div>
                       
                       <h3 className="font-semibold text-gray-900 text-lg lg:text-xl mb-2">
                         {report.title}
                       </h3>
                       
                       <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                         <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg">
                           <File className="h-3.5 w-3.5 text-gray-400" />
                           <span className="font-mono text-xs">{report.fileName}</span>
                         </div>
                       </div>
                       
                       <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-400">
                         <div className="flex items-center gap-1.5">
                           <Calendar className="h-3.5 w-3.5" />
                           <span>{formatDate(report.submissionDate)}</span>
                         </div>
                         <div className="flex items-center gap-1.5">
                           <HardDrive className="h-3.5 w-3.5" />
                           <span>{formatFileSize(report.fileSize)}</span>
                         </div>
                         <div className="flex items-center gap-1.5">
                           <Eye className="h-3.5 w-3.5" />
                           <span>{report.downloadCount || 0} download{report.downloadCount !== 1 ? 's' : ''}</span>
                         </div>
                       </div>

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
                     
                     <div className="flex flex-col items-end gap-3">
                       <Badge
                         variant={validationDisplay.variant}
                         label={validationDisplay.label}
                         size="md"
                         icon={validationDisplay.icon}
                         className={validationDisplay.badgeClassName}
                       />
                       
                       <Button
                         variant="primary"
                         size="sm"
                         iconLeft={<Download className="h-4 w-4" />}
                         onClick={() => handleDownload(report._id, `${report.fileName}_v${report.versionNumber}.pdf`)}
                       >
                         Download
                       </Button>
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

export default SupervisorReportHistoryPage;