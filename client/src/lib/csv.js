function cell(value) {
  let text = value === null || value === undefined ? "" : String(value);

  // A name like "=HYPERLINK(...)" would run as a formula when the file is
  // opened in Excel or Sheets. A leading quote makes it plain text.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;

  return `"${text.replace(/"/g, '""')}"`;
}

/** Saves rows as a CSV file. `columns` is [["Heading", row => value], ...]. */
export function downloadCsv(filename, columns, rows) {
  const lines = [
    columns.map(([heading]) => cell(heading)).join(","),
    ...rows.map((row) => columns.map(([, value]) => cell(value(row))).join(",")),
  ];

  // The mark at the start tells Excel the file is UTF-8, so ₹ survives.
  const file = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
