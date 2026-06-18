const mongoose = require("mongoose");
const Request = require("../models/Request");

const statusOrder = ["Pending", "In Progress", "Resolved"];

const asyncHandler = (controller) => (req, res, next) => {
  Promise.resolve(controller(req, res, next)).catch(next);
};

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const ensureValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, "Invalid request ID.");
  }
};

const isValidStatusTransition = (currentStatus, nextStatus) => {
  if (!nextStatus || currentStatus === nextStatus) {
    return true;
  }

  const currentIndex = statusOrder.indexOf(currentStatus);
  const nextIndex = statusOrder.indexOf(nextStatus);

  return nextIndex === currentIndex + 1;
};

const createRequest = asyncHandler(async (req, res) => {
  const { requestTitle, description, category, priority } = req.body;

  const serviceRequest = await Request.create({
    requestTitle,
    description,
    category,
    priority,
  });

  res.status(201).json({
    success: true,
    message: "Service request created successfully.",
    data: serviceRequest,
  });
});

const getAllRequests = asyncHandler(async (req, res) => {
  const serviceRequests = await Request.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: serviceRequests.length,
    data: serviceRequests,
  });
});

const getRequestById = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id);

  const serviceRequest = await Request.findById(req.params.id);

  if (!serviceRequest) {
    throw createHttpError(404, "Service request not found.");
  }

  res.status(200).json({
    success: true,
    data: serviceRequest,
  });
});

const updateRequest = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id);

  const { status, assignedTo } = req.body;

  const serviceRequest = await Request.findById(req.params.id);

  if (!serviceRequest) {
    throw createHttpError(404, "Service request not found.");
  }

  if (status && !isValidStatusTransition(serviceRequest.status, status)) {
    throw createHttpError(
      400,
      `Invalid status transition. Move requests in order: ${statusOrder.join(" -> ")}.`
    );
  }

  if (status) {
    serviceRequest.status = status;
  }

  if (typeof assignedTo === "string") {
    serviceRequest.assignedTo = assignedTo.trim() || "Unassigned";
  }

  const updatedRequest = await serviceRequest.save();

  res.status(200).json({
    success: true,
    message: "Service request updated successfully.",
    data: updatedRequest,
  });
});

const deleteRequest = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id);

  const serviceRequest = await Request.findById(req.params.id);

  if (!serviceRequest) {
    throw createHttpError(404, "Service request not found.");
  }

  await serviceRequest.deleteOne();

  res.status(200).json({
    success: true,
    message: "Service request deleted successfully.",
  });
});

module.exports = {
  createRequest,
  getAllRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
};
