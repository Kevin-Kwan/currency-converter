const names = typeof Intl.DisplayNames === "function"
  ? new Intl.DisplayNames(["en"], { type: "currency" })
  : null;

function Dropdown({ codes, value, labelId, onSelect }) {
  return (
    <select
      aria-labelledby={labelId}
      disabled={codes.length === 0}
      value={value}
      onChange={event => onSelect(event.target.value)}
    >
      {codes.map(code => {
        const name = names?.of(code);
        return <option key={code} value={code}>{name && name !== code ? `${code} : ${name}` : code}</option>;
      })}
    </select>
  );
}

export default Dropdown;
