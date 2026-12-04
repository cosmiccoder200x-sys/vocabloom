import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Brand, useLibrary } from "./shared";
import { Editor } from "./editor";
import {
  backup,
  csv,
  duplicate,
  levels,
  newCard,
  normalize,
  restore,
  reviewInterval,
  schedule,
  type Card,
  type Rating,
} from "./domain";
import { mutate, type Intent } from "./repo";
type Page = "home" | "review" | "library" | "settings" | "editor";
const navPaths = {
  home: "M3 10l9-7 9 7v10h-6v-7H9v7H3z",
  review: "M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1zm0 0v14",
  library: "M3 4h4v16H3zM10 4h4v16h-4zM16 5l4-1 4 15-4 1z",
  settings: "M3 7h6m4 0h8M3 17h10m4 0h4M9 4h4v6H9zM13 14h4v6h-4z",
};
function formatInterval(milliseconds: number) {
  if (milliseconds < 60 * 60 * 1000) {
    const minutes = Math.round(milliseconds / (60 * 1000));
    return minutes + " min";
  }
  const days = Math.round(milliseconds / (24 * 60 * 60 * 1000));
  return days + (days === 1 ? " day" : " days");
}
function download(name: string, data: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Panel() {
  const { list, error, due } = useLibrary(),
    [autoDelete, setAutoDelete] = useState(false),
    [page, go] = useState<Page>("home"),
    [draft, setDraft] = useState(() => newCard()),
    [original, setOriginal] = useState<Card>(),
    [session, setSession] = useState(0),
    [notice, say] = useState(""),
    [revealed, reveal] = useState(""),
    [busy, lock] = useState(false);
  const [q, query] = useState(""),
    [tag, domain] = useState(""),
    [level, difficulty] = useState(""),
    [status, dueStatus] = useState(""),
    [fav, favorites] = useState(false);
  function nav(p: Page) {
    go(p);
    say("");
    reveal("");
  }
  function editor(c = newCard(), old?: Card) {
    setDraft(c);
    setOriginal(old);
    setSession((n) => n + 1);
    nav("editor");
  }
  useEffect(() => {
    void chrome.storage.local
      .get("autoDeleteAfter30Days")
      .then((data) => setAutoDelete(data.autoDeleteAfter30Days === true));
    const changed = (
      changes: Record<string, chrome.storage.StorageChange>,
      area: string,
    ) => {
      if (area === "local" && changes.autoDeleteAfter30Days) {
        setAutoDelete(changes.autoDeleteAfter30Days.newValue === true);
      }
    };
    chrome.storage.onChanged.addListener(changed);
    return () => chrome.storage.onChanged.removeListener(changed);
  }, []);
  useEffect(() => {
    let alive = true,
      key = "",
      seen = "";
    function consume(i?: Intent) {
      if (!alive || !i || i.key === seen) return;
      seen = i.key;
      void navigator.locks.request(key, async () => {
        const stored = await chrome.storage.session.get(key);
        if ((stored[key] as Intent | undefined)?.key === i.key)
          await chrome.storage.session.remove(key);
      });
      if (i.page === "editor") {
        editor({
          ...newCard(i.term, i.capturedAt),
          sourceTitle: i.sourceTitle ?? "",
          sourceUrl: i.sourceUrl ?? "",
        });
      } else nav(i.page);
    }
    function changed(
      changes: Record<string, chrome.storage.StorageChange>,
      area: string,
    ) {
      if (area === "session" && changes[key])
        consume(changes[key].newValue as Intent);
    }
    chrome.storage.onChanged.addListener(changed);
    chrome.windows
      .getCurrent()
      .then(async (w) => {
        key = "intent-" + w.id;
        const data = await chrome.storage.session.get(key);
        if (!seen) consume(data[key] as Intent);
      })
      .catch((e) => say(String(e)));
    return () => {
      alive = false;
      chrome.storage.onChanged.removeListener(changed);
    };
  }, []);
  async function run(fn: () => Promise<unknown>, message: string) {
    lock(true);
    try {
      await fn();
      say(message);
    } catch (e) {
      say(String(e));
    } finally {
      lock(false);
    }
  }
  const current = due[0],
    all = list ?? [],
    visible = all.filter(
      (c) =>
        [
          c.term,
          c.definition,
          c.example,
          c.personalExplanation,
          ...c.tags,
        ].some((v) => normalize(v).includes(normalize(q))) &&
        (!tag || c.tags.includes(tag)) &&
        (!level || c.difficulty === level) &&
        (!fav || c.favorite) &&
        (!status || (status === "Due") === Date.parse(c.dueAt) <= Date.now()),
    );
  function rate(r: Rating) {
    void run(async () => {
      await mutate((cards) => {
        const found = cards.find((c) => c.id === current.id);
        if (
          !found ||
          found.updatedAt !== current.updatedAt ||
          Date.parse(found.dueAt) > Date.now()
        )
          throw Error("This card has already changed.");
        return cards.map((c) =>
          c !== found
            ? c
            : {
                ...c,
                ...schedule(c.box, r, Date.now()),
                updatedAt: new Date().toISOString(),
              },
        );
      });
      reveal("");
    }, "Review saved.");
  }
  const browse = <button onClick={() => nav("library")}>Browse library</button>,
    add = (
      <button className="primary" onClick={() => editor()}>
        Add term
      </button>
    );
  return (
    <main>
      <Brand />
      <nav aria-label="Main navigation">
        {(["home", "review", "library", "settings"] as const).map((p) => (
          <button
            key={p}
            aria-current={page === p ? "page" : undefined}
            onClick={() => nav(p)}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={navPaths[p]} />
            </svg>
            {p[0].toUpperCase() + p.slice(1)}
          </button>
        ))}
      </nav>
      <div role="status">{notice}</div>
      {error ? (
        <aside role="alert">{error}</aside>
      ) : !list ? (
        <p>Loading library…</p>
      ) : (
        <>
          {page === "home" && (
            <>
              <h1>Your vocabulary</h1>
              <section className="hero">
                <span>Ready to review</span>
                <strong>{due.length}</strong>
                <button className="primary" onClick={() => nav("review")}>
                  Start review
                </button>
              </section>
              <div className="metrics">
                <div>
                  <b>{all.length}</b> terms saved
                </div>
                <div>
                  <b>
                    {
                      all.filter(
                        (c) =>
                          c.lastReviewed &&
                          new Date(c.lastReviewed).toDateString() ===
                            new Date().toDateString(),
                      ).length
                    }
                  </b>{" "}
                  reviewed today
                </div>
              </div>
              {add}
            </>
          )}
          {page === "editor" && (
            <Editor
              key={session}
              initial={draft}
              original={original}
              list={all}
              edit={(c) => editor(c, c)}
              done={() => {
                nav("library");
                say("Card saved.");
              }}
            />
          )}
          {page === "review" && (
            <>
              <h1>Recall practice</h1>
              {current ? (
                <div className="review">
                  <small>
                    {due.length} due · Box {current.box}
                  </small>
                  <section className="term-card">
                    <span className="caption">Term</span>
                    <h2>{current.term}</h2>
                    {revealed !== current.id && (
                      <p>How would you explain this term?</p>
                    )}
                  </section>
                  {revealed !== current.id ? (
                    <button
                      className="primary"
                      onClick={() => reveal(current.id)}
                    >
                      Show answer
                    </button>
                  ) : (
                    <>
                      <section className="answer-card">
                        <h3 className="caption">Answer</h3>
                        <p>{current.definition || "No definition saved."}</p>
                        {current.example && (
                          <>
                            <h3 className="caption">Example</h3>
                            <p>{current.example}</p>
                          </>
                        )}
                        {current.personalExplanation && (
                          <>
                            <h3 className="caption">In my own words</h3>
                            <p>{current.personalExplanation}</p>
                          </>
                        )}
                      </section>
                      <div className="ratings">
                        {(["Again", "Good", "Easy"] as const).map((r) => (
                          <button
                            key={r}
                            disabled={busy}
                            onClick={() => rate(r)}
                          >
                            <span>{r}</span>
                            <small>
                              {formatInterval(reviewInterval(current.box, r))}
                            </small>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <section>
                  <h2>All caught up</h2>
                  <p>No cards are due right now.</p>
                  <div className="actions">
                    {browse}
                    {add}
                  </div>
                </section>
              )}
            </>
          )}
          {page === "library" && (
            <>
              <div className="row">
                <h1>Library</h1>
                {add}
              </div>
              <label>
                Search vocabulary
                <input
                  type="search"
                  value={q}
                  onChange={(e) => query(e.target.value)}
                />
              </label>
              <details>
                <summary>Filters</summary>
                {(
                  [
                    [
                      tag,
                      domain,
                      [...new Set(all.flatMap((c) => c.tags))],
                      "Domain",
                    ],
                    [level, difficulty, levels, "Difficulty"],
                    [status, dueStatus, ["Due", "Upcoming"], "Review status"],
                  ] as const
                ).map(([value, set, options, label]) => (
                  <label key={label}>
                    {label}
                    <select
                      aria-label={label}
                      value={value}
                      onChange={(e) => set(e.target.value)}
                    >
                      <option value="">All</option>
                      {options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </label>
                ))}
                <label className="check">
                  <input
                    type="checkbox"
                    checked={fav}
                    onChange={(e) => favorites(e.target.checked)}
                  />
                  Favorites only
                </label>
              </details>
              <p>
                {visible.length} {visible.length === 1 ? "term" : "terms"}
              </p>
              {!visible.length && (
                <p>
                  {all.length
                    ? "No matches. Adjust your search or filters."
                    : "Your library is empty. Add your first term or save a selection."}
                </p>
              )}
              {visible.map((c) => (
                <article key={c.id}>
                  <small>{[c.difficulty, ...c.tags].join(" · ")}</small>
                  <h2>{c.term}</h2>
                  <p>{c.definition}</p>
                  <details>
                    <summary>Card details</summary>
                    <p>{c.example}</p>
                    <p>{c.personalExplanation}</p>
                    <p>
                      {c.sourceTitle} {c.sourceUrl}
                    </p>
                    <p>
                      Box {c.box} · Due {new Date(c.dueAt).toLocaleString()}
                    </p>
                  </details>
                  <div className="actions">
                    <button onClick={() => editor(c, c)}>Edit</button>
                    <button
                      disabled={busy}
                      aria-pressed={c.favorite}
                      onClick={() =>
                        run(
                          () =>
                            mutate((cards) =>
                              cards.map((v) =>
                                v.id === c.id
                                  ? {
                                      ...v,
                                      favorite: !v.favorite,
                                      updatedAt: new Date().toISOString(),
                                    }
                                  : v,
                              ),
                            ),
                          "Favorite updated.",
                        )
                      }
                    >
                      {c.favorite ? "Unfavorite" : "Favorite"}
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => {
                        if (confirm("Delete “" + c.term + "”?"))
                          void run(
                            () =>
                              mutate((cards) =>
                                cards.filter((v) => v.id !== c.id),
                              ),
                            "Card deleted.",
                          );
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </>
          )}
          {page === "settings" && (
            <>
              <h1>Settings</h1>
              <section>
                <h2>Appearance</h2>
                <div className="actions">
                  {["dark", "light"].map((theme) => (
                    <button
                      key={theme}
                      onClick={() =>
                        run(
                          () => chrome.storage.local.set({ theme }),
                          "Theme saved.",
                        )
                      }
                    >
                      {theme === "dark" ? "Dark" : "Light"}
                    </button>
                  ))}
                </div>
              </section>
              <section>
                <h2>Automatic cleanup</h2>
                <p>
                  When enabled, VocaBloom permanently deletes cards 30 days
                  after they were created. Cleanup runs when the extension
                  starts and once a day. Export a JSON backup first if you may
                  want to keep older cards.
                </p>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={autoDelete}
                    disabled={busy}
                    onChange={(event) => {
                      const enabled = event.target.checked;
                      if (
                        enabled &&
                        !confirm(
                          "Cards older than 30 days will be permanently deleted. Export a backup first if you want to keep them. Enable automatic cleanup?",
                        )
                      ) {
                        event.target.checked = false;
                        return;
                      }
                      void run(
                        () =>
                          chrome.storage.local.set({
                            autoDeleteAfter30Days: enabled,
                          }),
                        enabled
                          ? "Automatic cleanup enabled."
                          : "Automatic cleanup disabled.",
                      );
                    }}
                  />
                  Automatically delete cards after 30 days
                </label>
              </section>
              <section>
                <h2>Backups</h2>
                <p>
                  JSON preserves all card and review fields. Import replaces
                  your library after confirmation.
                </p>
                <div className="actions">
                  <button
                    onClick={() =>
                      download(
                        "vocabloom.json",
                        backup(all),
                        "application/json",
                      )
                    }
                  >
                    Export JSON
                  </button>
                  <button
                    onClick={() =>
                      download(
                        "vocabloom.csv",
                        csv(all),
                        "text/csv;charset=utf-8",
                      )
                    }
                  >
                    Export CSV
                  </button>
                </div>
                <label>
                  Import JSON backup
                  <input
                    type="file"
                    accept=".json,application/json"
                    disabled={busy}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f)
                        void run(async () => {
                          const data = restore(await f.text());
                          if (
                            !confirm(
                              "Replace your library with " +
                                data.length +
                                " imported cards?",
                            )
                          )
                            throw Error("Import canceled.");
                          await mutate(() => data);
                        }, "Backup imported.");
                    }}
                  />
                </label>
              </section>
              <section>
                <h2>Sample data</h2>
                <p>Add one labeled example to try a review.</p>
                <button
                  disabled={busy}
                  onClick={() =>
                    run(
                      () =>
                        mutate((cards) => {
                          const c = {
                            ...newCard("Idempotence (sample)"),
                            tags: ["Sample", "APIs"],
                            definition:
                              "Repeating an operation has the same intended effect as performing it once.",
                            example:
                              "Setting a profile name to the same value twice leaves the same name.",
                          };
                          if (duplicate(cards, c.term))
                            throw Error("Sample already exists.");
                          return [...cards, c];
                        }),
                      "Sample added.",
                    )
                  }
                >
                  Add sample card
                </button>
              </section>
            </>
          )}
        </>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Panel />);
