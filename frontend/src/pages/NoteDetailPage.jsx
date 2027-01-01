import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import api, { errorMessage } from "../lib/axios";
import { ArrowLeftIcon, LoaderIcon, Trash2Icon } from "lucide-react";

const NoteDetailPage = () => {
  const [note, setNote] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  const { id } = useParams();

  useEffect(() => {
    const controller = new AbortController();
    const fetchNote = async () => {
      try {
        const res = await api.get(`/notes/${encodeURIComponent(id)}`, { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (res.data?._id !== id.toLowerCase()) {
          setLoadError({ id, message: "Invalid note link." });
          return;
        }
        setLoadError(null);
        setNote({ ...res.data, title: res.data.title ?? "", content: res.data.content ?? "" });
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error.response?.status === 400
          ? "Invalid note link."
          : errorMessage(error, "Failed to load note.");
        setLoadError({ id, message });
      }
    };
    fetchNote();
    return () => controller.abort();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    setDeleting(true);
    try {
      await api.delete(`/notes/${id}`);
      toast.success("Note deleted");
      navigate("/");
    } catch (error) {
      toast.error(errorMessage(error, "Failed to delete note"));
      if (error.response?.status === 404) navigate("/");
    } finally {
      setDeleting(false);
    }
  };

  const handleSave = async () => {
    if (!note.title.trim() || !note.content.trim()) {
      toast.error("Please add a title and content");
      return;
    }

    setSaving(true);

    try {
      await api.put(`/notes/${id}`, { title: note.title, content: note.content });
      toast.success("Note updated successfully");
      navigate("/");
    } catch (error) {
      toast.error(errorMessage(error, "Failed to update note"));
    } finally {
      setSaving(false);
    }
  };

  if (loadError?.id === id) {
    return (
      <div className="min-h-screen bg-base-200 flex flex-col items-center justify-center gap-4">
        <p role="alert">{loadError.message}</p>
        <Link to="/" className="btn btn-ghost">
          <ArrowLeftIcon className="size-5" /> Back to Notes
        </Link>
      </div>
    );
  }

  if (!note || note._id !== id.toLowerCase()) {
    return (
      <div className="min-h-screen bg-base-200 flex items-center justify-center">
        <LoaderIcon className="animate-spin size-10" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="btn btn-ghost">
              <ArrowLeftIcon className="h-5 w-5" />
              Back to Notes
            </Link>
            <button
              onClick={handleDelete}
              disabled={saving || deleting}
              className="btn btn-error btn-outline"
            >
              <Trash2Icon className="h-5 w-5" />
              Delete Note
            </button>
          </div>

          <div className="card bg-base-100">
            <div className="card-body">
              <div className="form-control mb-4">
                <label className="label" htmlFor="title">
                  <span className="label-text">Title</span>
                </label>
                <input
                  type="text"
                  placeholder="Note title"
                  className="input input-bordered"
                  id="title"
                  disabled={saving || deleting}
                  value={note.title}
                  onChange={(e) => setNote({ ...note, title: e.target.value })}
                />
              </div>

              <div className="form-control mb-4">
                <label className="label" htmlFor="content">
                  <span className="label-text">Content</span>
                </label>
                <textarea
                  placeholder="Write Your note here..."
                  className="textarea textarea-bordered h-32"
                  id="content"
                  disabled={saving || deleting}
                  value={note.content}
                  onChange={(e) =>
                    setNote({ ...note, content: e.target.value })
                  }
                />
              </div>

              <div className="card-actions justify-end">
                <button
                  className="btn btn-primary"
                  disabled={saving || deleting}
                  onClick={handleSave}
                >
                  {saving ? "saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteDetailPage;
