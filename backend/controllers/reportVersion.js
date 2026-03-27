import { ReportVersion } from "../models/ReportVersion.js";
import { Project } from "../models/Project.js";
import { Log } from "../models/Log.js";
import { NotFoundError } from "../middlewares/errorHandler.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.join(__dirname, "../uploads/reports");

// Helper function to generate unique filename
const generateUniqueFilename = (baseName, versionNumber) => {
  const sanitizedBaseName = baseName
    .replace(/[^a-z0-9]/gi, '_')
    .toLowerCase()
    .trim();
  
  const timestamp = Date.now();
  const uniqueId = Math.random().toString(36).substring(2, 10);
  
  return `${sanitizedBaseName}_v${versionNumber}_${timestamp}_${uniqueId}.pdf`;
};

export const uploadReportVersion = async (req, res, next) => {
  let uploadedFilePath = null;
  
  try {
    const { title, projectId, fileName } = req.body;

    if (!req.file) {
      return res.status(400).json({ 
        status: "error",
        message: "PDF file is required" 
      });
    }

    uploadedFilePath = req.file.path;

    const project = await Project.findById(projectId);
    if (!project) {
      throw new NotFoundError("Project");
    }

    const lastVersion = await ReportVersion.findOne({ projectId })
      .sort({ versionNumber: -1 })
      .limit(1);

    const versionNumber = lastVersion ? lastVersion.versionNumber + 1 : 1;

    let baseFileName;
    if (fileName && fileName.trim()) {
      baseFileName = fileName.trim();
    } else {
      const originalName = req.file.originalname;
      baseFileName = path.parse(originalName).name;
    }

    const finalFileName = generateUniqueFilename(baseFileName, versionNumber);
    const finalFilePath = path.join(UPLOAD_DIR, finalFileName);

    await fs.promises.rename(uploadedFilePath, finalFilePath);
    uploadedFilePath = finalFilePath;

    const fileStats = await fs.promises.stat(finalFilePath);

    const reportVersion = new ReportVersion({
      title,
      fileName: baseFileName,
      storedFileName: finalFileName,
      path: finalFilePath,
      versionNumber,
      projectId,
      submissionDate: new Date(),
      fileSize: fileStats.size,
      mimeType: "application/pdf",
      downloadCount: 0
    });

    await reportVersion.save();

    await Log.create({
      eventType: "REPORT_SUBMISSION",
      eventDate: new Date(),
      description: `New report version "${title}" (v${versionNumber}) uploaded - File: ${finalFileName}`,
      projectId,
      userId: req.auth?.userId,
      metadata: {
        fileName: baseFileName,
        storedFileName: finalFileName,
        fileSize: fileStats.size,
        versionNumber
      }
    });

    res.status(201).json({
      status: "success",
      data: {
        report: reportVersion,
        fileUrl: `/uploads/reports/${finalFileName}`,
        downloadUrl: `/api/report-versions/${reportVersion._id}/download`
      },
      message: "Report version uploaded successfully"
    });
  } catch (error) {
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
      try {
        await fs.promises.unlink(uploadedFilePath);
      } catch (unlinkError) {
        console.error("Error cleaning up file:", unlinkError);
      }
    }
    next(error);
  }
};

export const getReportVersionsByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const reportVersions = await ReportVersion.find({ projectId })
      .populate("projectId", "title description")
      .sort({ versionNumber: -1 });

    res.status(200).json({
      status: "success",
      data: {
        reports: reportVersions,
        count: reportVersions.length
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getReportVersionById = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    const reportVersion = await ReportVersion.findById(reportId)
      .populate("projectId", "title description");

    if (!reportVersion) {
      throw new NotFoundError("ReportVersion");
    }

    res.status(200).json({
      status: "success",
      data: reportVersion
    });
  } catch (error) {
    next(error);
  }
};

export const downloadReportFile = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    const reportVersion = await ReportVersion.findById(reportId);
    if (!reportVersion) {
      throw new NotFoundError("ReportVersion");
    }

    const filePath = path.join(UPLOAD_DIR, reportVersion.storedFileName || path.basename(reportVersion.path));
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        status: "error",
        message: "File not found on server"
      });
    }

    await ReportVersion.findByIdAndUpdate(reportId, {
      $inc: { downloadCount: 1 }
    });

    await Log.create({
      eventType: "REPORT_DOWNLOAD",
      eventDate: new Date(),
      description: `Report "${reportVersion.title}" (v${reportVersion.versionNumber}) downloaded`,
      projectId: reportVersion.projectId,
      userId: req.auth?.userId,
      metadata: {
        fileName: reportVersion.fileName,
        storedFileName: reportVersion.storedFileName,
        versionNumber: reportVersion.versionNumber
      }
    });

    res.download(
      filePath,
      `${reportVersion.fileName}_v${reportVersion.versionNumber}.pdf`,
      (err) => {
        if (err) {
          console.error("Download error:", err);
        }
      }
    );
  } catch (error) {
    next(error);
  }
};

export const updateReportVersion = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    const { title, fileName } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (fileName && fileName.trim()) {
      updateData.fileName = fileName.trim();
    }

    const reportVersion = await ReportVersion.findByIdAndUpdate(
      reportId,
      updateData,
      { new: true, runValidators: true }
    ).populate("projectId", "title");

    if (!reportVersion) {
      throw new NotFoundError("ReportVersion");
    }

    await Log.create({
      eventType: "REPORT_UPDATE",
      eventDate: new Date(),
      description: `Report "${reportVersion.title}" (v${reportVersion.versionNumber}) updated`,
      projectId: reportVersion.projectId,
      userId: req.auth?.userId,
      metadata: updateData
    });

    res.status(200).json({
      status: "success",
      data: reportVersion,
      message: "Report version updated successfully"
    });
  } catch (error) {
    next(error);
  }
};

export const replaceReportFile = async (req, res, next) => {
  let uploadedFilePath = null;
  
  try {
    const { reportId } = req.params;
    const { title, fileName } = req.body;

    if (!req.file) {
      return res.status(400).json({ 
        status: "error",
        message: "PDF file is required" 
      });
    }

    uploadedFilePath = req.file.path;

    const existingReport = await ReportVersion.findById(reportId);
    if (!existingReport) {
      throw new NotFoundError("ReportVersion");
    }

    let baseFileName;
    if (fileName && fileName.trim()) {
      baseFileName = fileName.trim();
    } else if (title && title.trim()) {
      baseFileName = title.trim();
    } else {
      baseFileName = existingReport.fileName;
    }

    const sanitizedBaseName = baseFileName
      .replace(/[^a-z0-9]/gi, '_')
      .toLowerCase()
      .trim();
    
    const timestamp = Date.now();
    const uniqueId = Math.random().toString(36).substring(2, 10);
    const newFileName = `${sanitizedBaseName}_v${existingReport.versionNumber}_${timestamp}_${uniqueId}.pdf`;
    const newFilePath = path.join(UPLOAD_DIR, newFileName);

    await fs.promises.rename(uploadedFilePath, newFilePath);
    uploadedFilePath = newFilePath;

    const fileStats = await fs.promises.stat(newFilePath);

    // Delete old file
    if (existingReport.path && fs.existsSync(existingReport.path)) {
      try {
        await fs.promises.unlink(existingReport.path);
        console.log(`Deleted old file: ${existingReport.path}`);
      } catch (unlinkError) {
        console.error(`Error deleting old file:`, unlinkError);
      }
    }

    const updateData = {
      storedFileName: newFileName,
      path: newFilePath,
      fileSize: fileStats.size,
      mimeType: "application/pdf"
    };
    
    if (title && title.trim()) updateData.title = title.trim();
    if (fileName && fileName.trim()) updateData.fileName = fileName.trim();

    const updatedReport = await ReportVersion.findByIdAndUpdate(
      reportId,
      updateData,
      { new: true, runValidators: true }
    ).populate("projectId", "title description");

    await Log.create({
      eventType: "REPORT_REPLACEMENT",
      eventDate: new Date(),
      description: `Report "${updatedReport.title}" (v${updatedReport.versionNumber}) file replaced`,
      projectId: updatedReport.projectId._id,
      userId: req.auth?.userId,
      metadata: {
        oldFileName: existingReport.storedFileName,
        newFileName: newFileName,
        fileSize: fileStats.size,
        versionNumber: updatedReport.versionNumber
      }
    });

    res.status(200).json({
      status: "success",
      data: updatedReport,
      fileUrl: `/uploads/reports/${newFileName}`,
      message: "File replaced successfully"
    });
  } catch (error) {
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
      try {
        await fs.promises.unlink(uploadedFilePath);
      } catch (unlinkError) {
        console.error("Error cleaning up file:", unlinkError);
      }
    }
    next(error);
  }
};

export const deleteReportVersion = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    const reportVersion = await ReportVersion.findById(reportId);
    if (!reportVersion) {
      throw new NotFoundError("ReportVersion");
    }

    const filePath = path.join(UPLOAD_DIR, reportVersion.storedFileName || path.basename(reportVersion.path));
    if (fs.existsSync(filePath)) {
      try {
        await fs.promises.unlink(filePath);
        console.log(`Deleted file: ${filePath}`);
      } catch (unlinkError) {
        console.error(`Error deleting file:`, unlinkError);
      }
    }

    await ReportVersion.findByIdAndDelete(reportId);

    await Log.create({
      eventType: "REPORT_DELETION",
      eventDate: new Date(),
      description: `Report "${reportVersion.title}" (v${reportVersion.versionNumber}) deleted`,
      projectId: reportVersion.projectId,
      userId: req.auth?.userId,
      metadata: {
        fileName: reportVersion.fileName,
        storedFileName: reportVersion.storedFileName,
        versionNumber: reportVersion.versionNumber
      }
    });

    res.status(200).json({
      status: "success",
      message: "Report version deleted successfully",
      deletedFile: reportVersion.fileName
    });
  } catch (error) {
    next(error);
  }
};