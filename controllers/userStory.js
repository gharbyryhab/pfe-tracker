import { UserStory } from "../models/UserStory.js";
import { NotFoundError } from "../middlewares/errorHandler.js";

export const createUserStory = async (req, res, next) => {
  try {
    const model = await UserStory.create(req.body);
    res.status(201).json({ model, message: "User Story created successfully" });
  } catch (e) {
    next(e);
  }
};


export const getUserStoryById = async (req, res, next) => {
  try {
    const model = await UserStory.findById(req.params.userStoryId).populate("sprintId");

    if (!model) throw new NotFoundError("UserStory");
    res.status(200).json({ model });
  } catch (e) {
    next(e);
  }
};

export const updateUserStory = async (req, res, next) => {
  try {
    const model = await UserStory.findByIdAndUpdate(
      req.params.userStoryId,
      req.body,
      { new: true, runValidators: true }
    );

    if (!model) throw new NotFoundError("UserStory");

    res.status(200).json({ model, message: "User Story updated successfully" });
  } catch (e) {
    next(e);
  }
};

export const deleteUserStory = async (req, res, next) => {
  try {
    const model = await UserStory.findByIdAndDelete(req.params.userStoryId);

    if (!model) throw new NotFoundError("UserStory");

    res.status(200).json({ message: "User Story deleted successfully" });
  } catch (e) {
    next(e);
  }
};


export const getUserStoriesBySprint = async (req, res, next) => {
  try {
    const models = await UserStory.find({
      sprintId: req.params.sprintId,
    }).populate("sprintId");

    res.status(200).json({ models });
  } catch (e) {
    next(e);
  }
};
