export default function CodeLookupBar({
  code,
  onChange,
  onLookup,
  loading,
}) {
  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      onLookup(code);
    }
  }

  return (
    <div className="form-group">
      <label htmlFor="assignmentCode">Assignment code</label>

      <div className="student-code-row">
        <input
          type="text"
          id="assignmentCode"
          placeholder="e.g. VT-A3K9P2"
          autoComplete="off"
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => {
            if (code.trim()) onLookup(code);
          }}
          onKeyDown={handleKeyDown}
          required
        />

        <button
          type="button"
          className="student-load-btn"
          onClick={() => onLookup(code)}
          disabled={loading || !code.trim()}
        >
          {loading ? 'Loading...' : 'Load Assignment'}
        </button>
      </div>

      <small>Your instructor should provide this code.</small>
    </div>
  );
}
