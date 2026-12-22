import { useRef, useState } from "react";
import { readImageFile } from "../lib/image.js";
import Spinner from "./Spinner.jsx";
import { ImageIcon, PlusIcon } from "./icons.jsx";

/**
 * Drop a file, or click to browse. Shrinks each image and hands back data URLs;
 * the form that uses it decides what to do with them.
 */
export default function ImagePicker({
  onAdd,
  onError,
  preset = "gallery",
  multiple = false,
  label = "Drop an image here",
  hint,
}) {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(0);

  const take = async (fileList) => {
    const files = [...fileList].filter(Boolean);
    if (!files.length) return;

    const picked = multiple ? files : files.slice(0, 1);
    setBusy(picked.length);
    onError?.("");

    const done = [];
    for (const file of picked) {
      try {
        done.push(await readImageFile(file, preset));
      } catch (err) {
        /* One bad file shouldn't drop the other nine. */
        onError?.(err.message);
      }
    }

    setBusy(0);
    if (done.length) onAdd(done);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files);
      }}
      className={`clay-inset flex flex-col items-center rounded-[16px] border-2 border-dashed p-6 text-center transition-colors duration-200 ${
        over ? "border-accent bg-[#dbe6ff]" : "border-[#bccbf3] bg-[#edf2fe]"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        aria-label={label}
        className="hidden"
        onChange={(e) => {
          take(e.target.files);
          e.target.value = ""; // so picking the same file twice still fires
        }}
      />

      <span className="clay-sm clay-white grid h-12 w-12 place-items-center rounded-[12px] text-accent">
        {busy ? <Spinner /> : <ImageIcon className="h-6 w-6" />}
      </span>

      <p className="mt-3 font-display text-[15.5px] font-extrabold">
        {busy ? `Getting ${busy} image${busy > 1 ? "s" : ""} ready` : label}
      </p>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={Boolean(busy)}
        className="btn btn-sm btn-white mt-3"
      >
        <PlusIcon className="h-4 w-4" />
        {multiple ? "Choose files" : "Choose a file"}
      </button>

      {hint && <p className="mt-3 max-w-[340px] text-[13px] leading-relaxed text-subtle">{hint}</p>}
    </div>
  );
}
