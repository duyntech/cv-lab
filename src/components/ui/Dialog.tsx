"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertTriangle, HelpCircle, PencilLine, X } from "lucide-react";

type Tone = "default" | "danger";

interface ConfirmOptions {
  title: string;
  message?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  tone?: Tone;
}

interface PromptOptions extends ConfirmOptions {
  defaultValue?: string;
  placeholder?: string;
  inputType?: "text" | "password";
  /** Return an error message to block submit, or null if valid. */
  validate?: (value: string) => string | null;
  multiline?: boolean;
}

type DialogState =
  | { kind: "confirm"; opts: ConfirmOptions; resolve: (v: boolean) => void }
  | { kind: "prompt"; opts: PromptOptions; resolve: (v: string | null) => void };

interface DialogApi {
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
  prompt: (opts: PromptOptions) => Promise<string | null>;
}

const DialogContext = createContext<DialogApi | null>(null);

export function useDialog(): DialogApi {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error("useDialog must be used inside <DialogProvider>");
  return ctx;
}

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DialogState | null>(null);

  const confirm = useCallback(
    (opts: ConfirmOptions) =>
      new Promise<boolean>((resolve) => setState({ kind: "confirm", opts, resolve })),
    []
  );
  const prompt = useCallback(
    (opts: PromptOptions) =>
      new Promise<string | null>((resolve) => setState({ kind: "prompt", opts, resolve })),
    []
  );

  function close(result: boolean | string | null) {
    if (!state) return;
    if (state.kind === "confirm") state.resolve(result === true);
    else state.resolve(typeof result === "string" ? result : null);
    setState(null);
  }

  return (
    <DialogContext.Provider value={{ confirm, prompt }}>
      {children}
      {state && <DialogView state={state} onClose={close} />}
    </DialogContext.Provider>
  );
}

function DialogView({
  state,
  onClose,
}: {
  state: DialogState;
  onClose: (result: boolean | string | null) => void;
}) {
  const { opts } = state;
  const isPrompt = state.kind === "prompt";
  const promptOpts = isPrompt ? (opts as PromptOptions) : null;
  const [value, setValue] = useState(promptOpts?.defaultValue ?? "");
  const [err, setErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const danger = opts.tone === "danger";

  useEffect(() => {
    if (isPrompt) {
      inputRef.current?.focus();
      inputRef.current?.select();
    } else {
      confirmRef.current?.focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(isPrompt ? null : false);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!isPrompt) return onClose(true);
    const msg = promptOpts?.validate?.(value) ?? null;
    if (msg) {
      setErr(msg);
      return;
    }
    onClose(value);
  }

  const Icon = danger ? AlertTriangle : isPrompt ? PencilLine : HelpCircle;
  const inputClass =
    "w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500";

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="absolute inset-0 bg-brand-950/45 backdrop-blur-[2px] animate-[fadeIn_.15s_ease-out]"
        onClick={() => onClose(isPrompt ? null : false)}
      />
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dlg-title"
        className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200 p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] animate-[popIn_.18s_ease-out]"
      >
        <button
          type="button"
          onClick={() => onClose(isPrompt ? null : false)}
          aria-label="Đóng"
          className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex gap-3.5">
          <div
            className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${
              danger ? "bg-red-50 text-red-600" : "bg-brand-50 text-brand-600"
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 id="dlg-title" className="text-base font-bold text-slate-900 pr-6">
              {opts.title}
            </h2>
            {opts.message && <div className="mt-1 text-sm text-slate-600">{opts.message}</div>}
          </div>
        </div>

        {isPrompt && (
          <div className="mt-4">
            {promptOpts?.multiline ? (
              <textarea
                ref={inputRef}
                rows={3}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setErr(null);
                }}
                placeholder={promptOpts?.placeholder}
                className={inputClass}
              />
            ) : (
              <input
                ref={inputRef}
                type={promptOpts?.inputType ?? "text"}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setErr(null);
                }}
                placeholder={promptOpts?.placeholder}
                className={inputClass}
              />
            )}
            {err && <p className="mt-1.5 text-xs text-red-600">{err}</p>}
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button
            type="button"
            onClick={() => onClose(isPrompt ? null : false)}
            className="px-4 py-2.5 sm:py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
          >
            {opts.cancelText ?? "Hủy"}
          </button>
          <button
            ref={confirmRef}
            type="submit"
            className={`px-4 py-2.5 sm:py-2 rounded-lg text-white text-sm font-semibold cursor-pointer ${
              danger ? "bg-red-600 hover:bg-red-700" : "bg-brand-600 hover:bg-brand-700"
            }`}
          >
            {opts.confirmText ?? (isPrompt ? "Xác nhận" : "Đồng ý")}
          </button>
        </div>
      </form>
    </div>
  );
}
