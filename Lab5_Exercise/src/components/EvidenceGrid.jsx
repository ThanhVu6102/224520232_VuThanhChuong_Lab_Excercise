import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAppDispatch, useAppState } from "../context/AppProvider.jsx";

const PLAYERS = ["Himass", "TanVuu"];

function EvidenceCard({ data }) {
  return (
    <article className="evidence-card">
      <h3>{data.title}</h3>
      <dl>
        <dt>Player</dt>
        <dd>{data.tag}</dd>
        <dt>Stage</dt>
        <dd>{data.stage}</dd>
        <dt>FPS</dt>
        <dd>{data.fps.toFixed(1)}</dd>
        <dt>Recoil</dt>
        <dd>{data.verticalRecoilDeg.toFixed(1)}°</dd>
        <dt>Endorsements</dt>
        <dd>{data.endorsements}</dd>
      </dl>
    </article>
  );
}

export function EvidenceGrid() {
  const { evidenceList, filterTag, currentPage, pageSize } = useAppState();
  const dispatch = useAppDispatch();

  // Derived during render - zero useEffect, zero copied state.
  const filtered = useMemo(
    () => evidenceList.filter((e) => !filterTag || e.tag === filterTag),
    [evidenceList, filterTag],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(Math.max(1, currentPage), totalPages);
  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  );

  return (
    <section className="evidence-container" aria-labelledby="evidence-title">
      <header className="evidence-toolbar">
        <h2 id="evidence-title">Evidence archive</h2>
        <label>
          Player{" "}
          <select
            value={filterTag}
            onChange={(e) =>
              dispatch({ type: "SET_FILTER", payload: e.target.value })
            }
          >
            <option value="">All players</option>
            {PLAYERS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      </header>

      <div className="grid-layout">
        {paginated.map((item) => (
          <EvidenceCard key={item._id} data={item} />
        ))}
      </div>

      <nav className="pagination" aria-label="Evidence pages">
        <button
          type="button"
          className="icon-btn"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => dispatch({ type: "SET_PAGE", payload: page - 1 })}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <span aria-live="polite">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          className="icon-btn"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => dispatch({ type: "SET_PAGE", payload: page + 1 })}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </nav>
    </section>
  );
}
