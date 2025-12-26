function TicketViewPage() {
 const [showImage, setShowImage] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [loadingConvo, setLoadingConvo] = useState(false);
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState("ALL"); // ALL | PUBLIC | INTERNAL
  const [note, setNote] = useState({ techteamtouser: "", techteamtomember: "", comment: "" });

  const t = selected;

  const scrollRef = useRef(null);

  useEffect(() => {
    if (t?.id) loadConversation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t?.id]);

  const API_BASE = "https://sb.rivotmotors.com"; // base used in your code

  async function loadConversation() {
    if (!t?.id) return;
    setLoadingConvo(true);
    try {
      const res = await fetch(`${API_BASE}/api/tickets/${t.id}/conversation`);
      if (!res.ok) throw new Error(`Failed to load (${res.status})`);
      const data = await res.json();
      setConversations(Array.isArray(data) ? data : []);
      // scroll to bottom after data arrives
      setTimeout(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }, 60);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingConvo(false);
    }
  }

  function visibleConversations() {
    if (filter === "ALL") return conversations;
    if (filter === "PUBLIC") {
      return conversations.filter(
        (c) => (c.techteamtouser && c.techteamtouser.trim() !== "") || (c.comment && c.comment.trim() !== "")
      );
    }
    return conversations.filter((c) => c.techteamtomember && c.techteamtomember.trim() !== "");
  }

  async function sendNote() {
    if (!t?.id) return;
    if (!(note.techteamtouser.trim() || note.techteamtomember.trim() || note.comment.trim())) {
      alert("Please enter a message in one of the fields.");
      return;
    }
    setSending(true);
    try {
      const body = new URLSearchParams();
      body.append("techteamtouser", note.techteamtouser || "");
      body.append("techteamtomember", note.techteamtomember || "");
      body.append("comment", note.comment || "");

      const res = await fetch(`${API_BASE}/api/tickets/${t.id}/conversation/add`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString()
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to send note: ${res.status} ${text}`);
      }

      setNote({ techteamtouser: "", techteamtomember: "", comment: "" });
      await loadConversation();
    } catch (err) {
      console.error(err);
      alert("Failed to add note: " + (err.message || err));
    } finally {
      setSending(false);
    }
  }

  function ConvoItem({ c }) {
    const isInternal = c.techteamtomember && c.techteamtomember.trim() !== "";
    const hasPublic = (c.techteamtouser && c.techteamtouser.trim() !== "") || (c.comment && c.comment.trim() !== "");
    const timeStr = c.created_time ? new Date(c.created_time).toLocaleString() : "";

    return (
      <div
        className={`mb-3 flex gap-4 items-start p-4 rounded-lg shadow-sm border ${
          isInternal ? "bg-gradient-to-b from-yellow-900 to-yellow-800 border-yellow-600" : "bg-gray-900 border-gray-800"
        }`}
      >
        <div
          className={`min-w-[44px] h-11 rounded-md flex items-center justify-center font-bold text-sm ${
            isInternal ? "bg-yellow-400 text-yellow-900" : "bg-orange-600 text-white"
          }`}
        >
          {isInternal ? "IN" : "TU"}
        </div>

        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div className={`font-semibold ${isInternal ? "text-yellow-200" : "text-orange-300"}`}>
              {isInternal ? "Internal Note" : hasPublic ? "Tech → User / Comment" : "Note"}
            </div>
            <div className="text-xs text-gray-400">{timeStr}</div>
          </div>

          <div className="mt-2 leading-relaxed text-gray-100">
            {c.techteamtouser && (
              <div className="mb-2"><span className="font-semibold text-orange-300">To User:</span> <span>{c.techteamtouser}</span></div>
            )}
            {c.techteamtomember && (
              <div className="mb-2"><span className="font-semibold text-yellow-200">To Member:</span> <span>{c.techteamtomember}</span></div>
            )}
            {c.comment && (
              <div><span className="font-semibold text-sky-300">Comment:</span> <span>{c.comment}</span></div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!t)
    return (
      <div className="p-6 text-gray-400">Ticket not selected</div>
    );

   return (
    <div className="p-6 flex flex-col gap-6 text-gray-100">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-gray-800 pb-4">
        <div>
          <h2 className="text-2xl font-extrabold text-orange-400">Ticket #{t.id}</h2>
          <div className="text-sm text-gray-400 mt-1">{t.username || "-"} • {t.phonenum || "-"}</div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              className="appearance-none pr-10 pl-4 py-2 rounded-lg bg-gray-900 border border-orange-500 text-orange-300 font-semibold"
              value={(t.status || "NEW").toString().toUpperCase()}
              onClick={(e) => e.stopPropagation()}
              onChange={async (e) => {
                const newStatus = e.target.value;
                setTickets((prev) => prev.map((x) => String(x.id) === String(t.id) ? ({ ...x, status: newStatus }) : x));
                setSelected((prev) => prev ? ({ ...prev, status: newStatus }) : prev);
                try {
                  await updateTicket(t.id, { status: newStatus });
                  setTimeout(() => loadTickets(), 800);
                } catch (err) {
                  alert("Status update failed: " + (err.message || err));
                  await loadTickets();
                }
              }}
            >
              <option value="NEW">NEW</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="ON_HOLD">ON_HOLD</option>
              <option value="CLOSED">CLOSED</option>
            </select>
            <svg className="pointer-events-none absolute right-3 top-2.5 w-5 h-5 text-orange-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <button
            onClick={() => { setScreen("list"); setSelected(null); }}
            className="px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-sm font-semibold hover:bg-gray-700"
          >
            Back
          </button>

          <button
            onClick={() => deleteTicket(t.id)}
            className="px-4 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-500"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Left column: Customer & description */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/70 border border-gray-800 p-6 rounded-2xl shadow-lg">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-orange-300">Customer Info</h3>
                <p className="text-sm text-gray-400 mt-1">Details about the customer and ticket</p>
              </div>
              <div className="text-sm text-gray-400">{smallDate ? smallDate(t.ticketraisedtime || t.createdAt) : (t.ticketraisedtime || t.createdAt)}</div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-y-3 gap-x-6 text-sm">
              <div className="text-gray-400">Customer name</div>
              <div className="font-medium text-gray-100">{t.username || "-"}</div>

              <div className="text-gray-400">Phone number</div>
              <div className="font-medium text-gray-100">{t.phonenum || "-"}</div>

              <div className="text-gray-400">VIN number</div>
              <div className="font-medium text-gray-100">{t.vinnumber || "-"}</div>

              <div className="text-gray-400">Priority</div>
              <div className="font-medium text-gray-100">{t.priority || "-"}</div>

            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/70 border border-gray-800 p-6 rounded-2xl shadow-lg">
            <h3 className="text-lg font-bold text-orange-300">Description</h3>
            <div className="mt-3 text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{t.issuedescription || t.description || "-"}</div>
          </div>
        </div>

        {/* Right column: Image + Conversation */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/70 border border-gray-800 p-6 rounded-2xl shadow-lg flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-orange-300">Ticket Image</h3>
              <div className="text-sm text-gray-400">Click image to enlarge</div>
            </div>

            <div className="mt-4">
              {t.image ? (
                <img
                  src={t.image ? (t.image.startsWith("data:image") ? t.image : `${API_BASE}/images/${t.image}`) : undefined}
                  alt="Ticket"
                  onClick={() => setShowImage(true)}
                  className="w-full h-60 object-contain bg-gray-900 p-3 rounded-lg cursor-pointer shadow-inner"
                />
              ) : (
                <div className="text-gray-500">No Image</div>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/70 border border-gray-800 p-6 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-orange-300">Notes</h3>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => loadConversation()}
                  className="px-3 py-1 rounded-md bg-gray-800 border border-gray-700 text-sm text-gray-200"
                >
                  {loadingConvo ? "Refreshing..." : "Refresh"}
                </button>

                <div className="flex bg-gray-900/60 p-1 rounded-lg border border-gray-800">
                  <button
                    onClick={() => setFilter("ALL")}
                    className={`px-3 py-1 rounded-md text-sm font-semibold ${filter === "ALL" ? "bg-orange-400 text-black" : "text-gray-400"}`}
                  >All</button>
                  <button
                    onClick={() => setFilter("PUBLIC")}
                    className={`px-3 py-1 rounded-md text-sm font-semibold ${filter === "PUBLIC" ? "bg-orange-400 text-black" : "text-gray-400"}`}
                  >User</button>
                  <button
                    onClick={() => setFilter("INTERNAL")}
                    className={`px-3 py-1 rounded-md text-sm font-semibold ${filter === "INTERNAL" ? "bg-orange-400 text-black" : "text-gray-400"}`}
                  >Member</button>
                </div>
              </div>
            </div>

            <div ref={scrollRef} className="max-h-60 overflow-y-auto pr-2">
              {loadingConvo ? (
                <div className="text-gray-400">Loading conversation...</div>
              ) : visibleConversations().length === 0 ? (
                <div className="text-gray-400">No conversation yet</div>
              ) : (
                visibleConversations().map((c, idx) => <ConvoItem key={idx} c={c} />)
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 text-sm font-medium">Technical team → User</label>
                  <textarea
                    value={note.techteamtouser}
                    onChange={(e) => setNote(prev => ({ ...prev, techteamtouser: e.target.value }))}
                    placeholder="Message for the user"
                    className="mt-2 w-full min-h-[96px] p-3 rounded-md bg-gray-900 border border-gray-800 text-sm text-gray-200 resize-vertical"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm font-medium">Technical team → Member</label>
                  <textarea
                    value={note.techteamtomember}
                    onChange={(e) => setNote(prev => ({ ...prev, techteamtomember: e.target.value }))}
                    placeholder="Internal note for team members"
                    className="mt-2 w-full min-h-[96px] p-3 rounded-md bg-gray-900 border border-gray-800 text-sm text-gray-200 resize-vertical"
                  />
                </div>
              </div>

              {/* Optional comment field (kept hidden in original — you can enable) */}
              {/* <div>
                <label className="text-gray-300 text-sm font-medium">Comment / Context (Optional)</label>
                <textarea value={note.comment} onChange={(e) => setNote(prev => ({ ...prev, comment: e.target.value }))} className="mt-2 w-full p-3 rounded-md bg-gray-900 border border-gray-800 text-sm text-gray-200" />
              </div> */}

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setNote({ techteamtouser: "", techteamtomember: "", comment: "" })}
                  className="px-4 py-2 rounded-md bg-gray-800 border border-gray-700 text-sm text-gray-200"
                >Clear</button>

                <button
                  onClick={sendNote}
                  disabled={sending}
                  className={`px-5 py-2 rounded-md font-extrabold ${sending ? 'bg-amber-300 text-black' : 'bg-orange-400 text-black'} text-sm`}
                >
                  {sending ? 'Sending…' : 'Add Note'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen image modal */}
      {showImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85">
          <button onClick={() => setShowImage(false)} className="absolute top-6 right-6 bg-red-600 text-white px-3 py-2 rounded-md font-semibold">✕</button>
          <img
            src={t.image ? (t.image.startsWith("data:image") ? t.image : `${API_BASE}/images/${t.image}`) : undefined}
            alt="Ticket"
            className="max-w-[92%] max-h-[92%] rounded-lg"
          />
        </div>
      )}

    </div>
  );
}