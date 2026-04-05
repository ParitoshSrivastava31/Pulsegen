export const VideoFilters = ({ filters, onChange }) => (
  <section className="panel filters-panel">
    <div className="panel-header">
      <div>
        <p className="eyebrow">Filters</p>
        <h2>Refine the library</h2>
      </div>
      <span className="pill">Live results</span>
    </div>
    <div className="filter-grid">
      <label>
        Search
        <input
          name="search"
          value={filters.search}
          onChange={(event) => onChange(event.target.name, event.target.value)}
          placeholder="Search videos"
        />
      </label>
      <label>
        Status
        <select name="status" value={filters.status} onChange={(event) => onChange(event.target.name, event.target.value)}>
          <option value="">All</option>
          <option value="uploaded">Uploaded</option>
          <option value="processing">Processing</option>
          <option value="ready">Ready</option>
        </select>
      </label>
      <label>
        Sensitivity
        <select
          name="sensitivity"
          value={filters.sensitivity}
          onChange={(event) => onChange(event.target.name, event.target.value)}
        >
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="safe">Safe</option>
          <option value="flagged">Flagged</option>
        </select>
      </label>
      <label>
        Visibility
        <select name="visibility" value={filters.visibility} onChange={(event) => onChange(event.target.name, event.target.value)}>
          <option value="">All</option>
          <option value="private">Private</option>
          <option value="organization">Organization</option>
        </select>
      </label>
    </div>
  </section>
);
