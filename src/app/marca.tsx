export function Marca() {
  return (
    <span className="marca">
      <span className="marca-selo" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0b2a1b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 21V11" />
          <path d="M12 11c0-4 3-7 8-7 0 5-3 8-8 7Z" />
          <path d="M12 14c0-3-2.5-5.5-7-5.5 0 4 2.5 6 7 5.5Z" />
        </svg>
      </span>
      <span>
        NaFazenda<b>.com</b>
      </span>
    </span>
  );
}
