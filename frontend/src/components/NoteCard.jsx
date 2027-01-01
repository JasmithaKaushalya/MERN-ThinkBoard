import { useState } from "react";
import { Link } from "react-router";
import { PenSquareIcon, Trash2Icon } from "lucide-react";
import { formatDate } from "../lib/utils";
import api, { errorMessage } from "../lib/axios";
import toast from "react-hot-toast";

const NoteCard = ({ note, setNotes }) => {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    setDeleting(true);
    try {
      await api.delete(`/notes/${note._id}`);
      setNotes((prev) => prev.filter((item) => item._id !== note._id));
      toast.success("Note deleted successfully!");
    } catch (error) {
      if (error.response?.status === 404) {
        setNotes((prev) => prev.filter((item) => item._id !== note._id));
      }
      toast.error(errorMessage(error, "Failed to delete note"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="card bg-base-100 hover:shadow-lg transition-all duration-200
      border-t-4 border-solid border-[#00FF9D]"
    >
      <div className="card-body [overflow-wrap:anywhere]">
        <h3 className="card-title text-base-content">
          <Link to={`/note/${note._id}`} className="after:absolute after:inset-0">
            {note.title}
          </Link>
        </h3>
        <p className="text-base-content/70 line-clamp-3">{note.content}</p>
        <div className="card-actions justify-between items-center mt-4">
          <span className="text-sm text-base-content/60">
            {formatDate(new Date(note.createdAt))}
          </span>
          <div className="flex items-center gap-1">
            <PenSquareIcon className="size-4" />
            <button
              className="relative btn btn-ghost btn-xs text-error"
              aria-label={`Delete ${note.title}`}
              disabled={deleting}
              onClick={handleDelete}
            >
              <Trash2Icon className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
