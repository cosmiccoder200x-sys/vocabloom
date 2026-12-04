import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Brand, useLibrary } from "./shared";
import { openPanel, type Intent } from "./repo";
function Popup() {
  const { list, error, due } = useLibrary(),
    [term, setTerm] = useState(""),
    [id, setId] = useState<number>(),
    [problem, setProblem] = useState("");
  useEffect(() => {
    chrome.windows
      .getCurrent()
      .then((w) => setId(w.id))
      .catch((e) => setProblem(String(e)));
  }, []);
  function open(page: Intent["page"]) {
    if (id !== undefined)
      openPanel(id, { page, term: term.trim() })
        .then(() => window.close())
        .catch((e) => setProblem(String(e)));
  }
  return (
    <main className="popup">
      <Brand />
      <h1>Quick capture</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          open("editor");
        }}
      >
        <label>
          Term
          <input
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Enter a technical term"
          />
        </label>
        <button className="primary" disabled={id === undefined}>
          Add term
        </button>
      </form>
      <p>
        On a webpage, select text and choose <b>Save selection to VocaBloom</b>{" "}
        from the context menu.
      </p>
      <div className="actions">
        <button
          disabled={!list || id === undefined}
          onClick={() => open("review")}
        >
          Review {list ? due.length : "…"} due
        </button>
        <button disabled={id === undefined} onClick={() => open("library")}>
          Open library
        </button>
      </div>
      <p role="alert">{problem || error}</p>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Popup />);
