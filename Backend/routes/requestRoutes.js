const express = require("express");
const {
  createRequest,
  getAllRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
} = require("../controllers/requestController");

const router = express.Router();

router.route("/").post(createRequest).get(getAllRequests);
router.route("/:id").get(getRequestById).put(updateRequest).delete(deleteRequest);

module.exports = router;
