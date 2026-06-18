import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import RequestService from "../services/RequestService";

const statuses = ["Pending", "In Progress", "Resolved"];

const UpdateRequestComponent = () => {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [formData, setFormData] = useState({
    status: "Pending",
    assignedTo: "Unassigned",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchRequest = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await RequestService.getRequestById(id);
        setRequest(response.data);
        setFormData({
          status: response.data.status,
          assignedTo: response.data.assignedTo || "Unassigned",
        });
      } catch (apiError) {
        setError(apiError.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRequest();
  }, [id]);

  const allowedStatuses = useMemo(() => {
    if (!request) {
      return statuses;
    }

    const currentIndex = statuses.indexOf(request.status);
    return statuses.filter((status, index) => index === currentIndex || index === currentIndex + 1);
  }, [request]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await RequestService.updateRequest(id, {
        status: formData.status,
        assignedTo: formData.assignedTo,
      });

      setRequest(response.data);
      setFormData({
        status: response.data.status,
        assignedTo: response.data.assignedTo,
      });
      setSuccess("Service request updated successfully.");
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error && !request) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <section className="content-card mx-auto">
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
            <div>
              <p className="text-uppercase text-teal fw-semibold small mb-1">Admin Update</p>
              <h1 className="h3 mb-0">Update Request</h1>
            </div>
            <Link className="btn btn-outline-secondary" to="/requests">
              Back
            </Link>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <div className="request-summary mb-4">
            <span className="detail-label">Request</span>
            <strong>{request?.requestTitle}</strong>
            <p className="text-secondary mb-0">{request?.description}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="status">
                Status
              </label>
              <select className="form-select" id="status" name="status" value={formData.status} onChange={handleChange}>
                {allowedStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="form-label" htmlFor="assignedTo">
                Assigned Technician
              </label>
              <input
                className="form-control"
                id="assignedTo"
                name="assignedTo"
                type="text"
                value={formData.assignedTo}
                onChange={handleChange}
                placeholder="John Technician"
              />
            </div>

            <div className="d-flex justify-content-end gap-2">
              <Link className="btn btn-outline-secondary" to={`/view-request/${id}`}>
                View
              </Link>
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Saving
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default UpdateRequestComponent;
