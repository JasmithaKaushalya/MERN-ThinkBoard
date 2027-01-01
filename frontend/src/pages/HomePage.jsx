import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import RateLimitedUI from "../components/RateLimitedUI";
import NoteCard from "../components/NoteCard";
import api from "../lib/axios";
import NotesNotFound from "../components/NotesNotFound";

const HomePage = () => {
  const [notes, setNotes] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    const fetchNotes = async () => {
      try {
        const res = await api.get("/notes", { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (!Array.isArray(res.data)) {
          setStatus("error");
          return;
        }
        setNotes(res.data);
        setStatus("ready");
      } catch (error) {
        if (controller.signal.aborted) return;
        setStatus(error.response?.status === 429 ? "limited" : "error");
      }
    };
    fetchNotes();
    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />

      {status === "limited" && <RateLimitedUI />}

      <div className="max-w-7xl mx-auto p-4 mt-6">
        {status === "loading" && (
          <div className="text-center text-primary py-10">Loading notes...</div>
        )}
        {status === "error" && (
          <p role="alert" className="text-center py-10">Failed to load notes. Check your connection and refresh.</p>
        )}
        {status === "ready" && notes.length === 0 && <NotesNotFound />}
        {status === "ready" && notes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.map((note) => (
              <NoteCard key={note._id} note={note} setNotes={setNotes} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
