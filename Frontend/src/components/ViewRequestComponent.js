import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import RequestService from "../services/RequestService";

const statusBadgeClass = {
  Pending: "text-bg-warning",
  "In Progress": "text-bg-primary",
  Resolved: "text-bg-success",
};

const priorityBadgeClass = {
  Low: "text-bg-success",
  Medium: "text-bg-warning",
  High: "text-bg-danger",
};

const ViewRequestComponent = () => {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRequest = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await RequestService.getRequestById(id);
        setRequest(response.data);
      } catch (apiError) {
        setError(apiError.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRequest();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (!request) {
    return <div className="alert alert-warning">Service request not found.</div>;
  }

  const createdDate = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(request.createdAt));

  return (
    <section className="content-card mx-auto">
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex flex-column flex-md-row justify-content-between gap-3 mb-4">
            <div>
              <p className="text-uppercase text-teal fw-semibold small mb-1">Service Request</p>
              <h1 className="h3 mb-2">{request.requestTitle}</h1>
              <div className="d-flex flex-wrap gap-2">
                <span className={`badge ${priorityBadgeClass[request.priority] || "text-bg-secondary"}`}>{request.priority}</span>
                <span className={`badge ${statusBadgeClass[request.status] || "text-bg-secondary"}`}>{request.status}</span>
              </div>
            </div>
            <Link className="btn btn-outline-secondary align-self-start" to="/requests">
              Back to List
            </Link>
          </div>

          <div className="detail-grid">
            <div>
              <span className="detail-label">Category</span>
              <strong>{request.category}</strong>
            </div>
            <div>
              <span className="detail-label">Assigned Technician</span>
              <strong>{request.assignedTo}</strong>
            </div>
            <div>
              <span className="detail-label">Created Date</span>
              <strong>{createdDate}</strong>
            </div>
          </div>

          <hr className="my-4" />

          <h2 className="h5">Description</h2>
          <p className="text-secondary mb-4">{request.description}</p>

          <div className="d-flex justify-content-end">
            <Link className="btn btn-primary" to={`/update-request/${request._id}`}>
              Update Request
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ViewRequestComponent;
