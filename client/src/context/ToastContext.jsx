import { createContext, useCallback, useContext, useRef, useState } from "react";
import { CheckIcon, CloseIcon } from "../components/icons.jsx";

const ToastContext = createContext(null);

// Short messages in the corner: "Saved", "Could not save". Use it as
// `const toast = useToast(); toast("Saved"); toast("It broke", "error");`
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const toast = useCallback((message, type = "success") => {
    const id = nextId.current++;
    setToasts((current) => [...current.slice(-2), { id, message, type }]);
    setTimeout(
      () => setToasts((current) => current.filter((item) => item.id !== id)),
      type === "error" ? 6000 : 3500,
    );
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-4 z-[80] flex flex-col items-center gap-3 px-4"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className={`menu-pop clay flex max-w-[440px] items-center gap-3 rounded-full py-3 pl-3 pr-6 font-display text-[15px] font-extrabold ${
              item.type === "error" ? "clay-rose" : "clay-mint"
            }`}
          >
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${
                item.type === "error" ? "bg-[#c22a52]" : "bg-[#158355]"
              }`}
            >
              {item.type === "error" ? (
                <CloseIcon className="h-4 w-4" />
              ) : (
                <CheckIcon className="h-4 w-4" />
              )}
            </span>
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
