import { FileText, FolderOpen, Layers3, Sparkles } from 'lucide-react';
import { Card } from '../../shared/Card';
import { Button } from '../../shared/Button';
import { Select } from '../../shared/Input';

export default function TaskReportsSection({
  projectReportSelection,
  sprintReportSelection,
  currentProjectOptions,
  currentSprintOptions,
  onProjectChange,
  onSprintChange,
  onOpenProjectReport,
  onOpenSprintReport,
}) {
  return (
    <div className="mt-12 border-t border-gray-200 pt-8">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-800">Reports</h3>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="border border-primary-300 bg-primary-100/70 shadow-sm">
          <Card.Header>
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary-200 flex items-center justify-center">
                <FolderOpen className="h-5 w-5 text-primary-700" />
              </div>
              <div>
                <Card.Title>Project Report</Card.Title>
              </div>
            </div>
          </Card.Header>

          <Card.Body>
            <div className="space-y-4">
              <Select
                label="Choose a project"
                value={projectReportSelection}
                onChange={(e) => onProjectChange(e.target.value)}
                options={currentProjectOptions}
              />

              <Button
                variant="secondary"
                iconLeft={<FileText className="h-4 w-4" />}
                onClick={onOpenProjectReport}
                disabled={!projectReportSelection}
              >
                Generate Report
              </Button>
            </div>
          </Card.Body>
        </Card>

        <Card className="border border-primary-300 bg-primary-100/70 shadow-sm">
          <Card.Header>
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary-200 flex items-center justify-center">
                <Layers3 className="h-5 w-5 text-primary-700" />
              </div>
              <div>
                <Card.Title>Sprint Report</Card.Title>
              </div>
            </div>
          </Card.Header>

          <Card.Body>
            <div className="space-y-4">
              <Select
                label="Choose a sprint"
                value={sprintReportSelection}
                onChange={(e) => onSprintChange(e.target.value)}
                options={currentSprintOptions}
              />

              <Button
                variant="secondary"
                iconLeft={<Sparkles className="h-4 w-4" />}
                onClick={onOpenSprintReport}
                disabled={!sprintReportSelection}
              >
                Generate Report
              </Button>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
