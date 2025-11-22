import { ReportVersion } from "../models/ReportVersion.js";
import { Project } from "../models/Project.js";
import { Log } from "../models/Log.js";
import { NotFoundError } from "../middlewares/errorHandler.js";

export const uploadReportVersion = async (req, res, next) => {
  try {
    const { title, projectId } = req.body;

    // Vérifier si le projet existe
    const project = await Project.findById(projectId);
    if (!project) {
      throw new NotFoundError("Project");
    }

    // Trouver le numéro de version le plus récent
    const lastVersion = await ReportVersion.findOne({ projectId })
      .sort({ versionNumber: -1 })
      .limit(1);

    const versionNumber = lastVersion ? lastVersion.versionNumber + 1 : 1;

    // Créer la nouvelle version du rapport avec les champs existants seulement
    const reportVersion = new ReportVersion({
      title,
      fileName: `${title}_v${versionNumber}.pdf`,
      path: `uploads/reports/${title}_v${versionNumber}.pdf`,
      versionNumber,
      projectId,
      submissionDate: new Date(),
    });

    await reportVersion.save();

    // Log de l'événement
    await Log.create({
      eventType: "REPORT_SUBMISSION",
      eventDate: new Date(),
      description: `Nouvelle version du rapport "${title}" (v${versionNumber}) uploadée`,
      projectId,
    });

    res.status(201).json({
      model: reportVersion,
      message: "Report version uploaded successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getReportVersionsByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const reportVersions = await ReportVersion.find({ projectId })
      .populate("projectId", "title description")
      .sort({ versionNumber: -1 });

    res.status(200).json({ models: reportVersions });
  } catch (error) {
    next(error);
  }
};

export const getReportVersionById = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    const reportVersion = await ReportVersion.findById(reportId).populate(
      "projectId",
      "title description"
    );

    if (!reportVersion) {
      throw new NotFoundError("ReportVersion");
    }

    res.status(200).json({ model: reportVersion });
  } catch (error) {
    next(error);
  }
};

export const updateReportVersion = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    const { title } = req.body;

    const reportVersion = await ReportVersion.findByIdAndUpdate(
      reportId,
      { title },
      { new: true, runValidators: true }
    ).populate("projectId", "title");

    if (!reportVersion) {
      throw new NotFoundError("ReportVersion");
    }

    res.status(200).json({
      model: reportVersion,
      message: "Report version updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReportVersion = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    const reportVersion = await ReportVersion.findByIdAndDelete(reportId);

    if (!reportVersion) {
      throw new NotFoundError("ReportVersion");
    }

    res.status(200).json({ message: "Report version deleted successfully" });
  } catch (error) {
    next(error);
  }
};
