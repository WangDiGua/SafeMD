import * as React from "react";
import { cn } from "../lib/utils";
import { Check, ChevronDown } from "lucide-react";

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
  placeholder?: string;
  className?: string;
}

export function Select({
  value,
  onChange,
  options,
  placeholder = "请选择...",
  className,
}: SelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className={cn("relative", className)} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 bg-white dark:bg-nt-bg border border-nt-border rounded-lg text-sm text-nt-text focus:outline-none focus:ring-2 focus:ring-nt-primary/20 transition-all shadow-sm"
      >
        <span
          className={cn(
            "block truncate",
            !selectedOption && "text-nt-text-muted",
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-nt-text-muted transition-transform",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-nt-bg border border-nt-border rounded-lg shadow-lg overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <ul className="max-h-60 overflow-auto custom-scrollbar py-1">
            {options.map((option) => (
              <li
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "flex items-center justify-between px-3 py-2 text-sm cursor-pointer transition-colors",
                  value === option.value
                    ? "bg-nt-bg-alt text-nt-primary font-medium"
                    : "text-nt-text hover:bg-nt-bg",
                )}
              >
                <span className="block truncate">{option.label}</span>
                {value === option.value && (
                  <Check className="w-4 h-4 text-nt-primary" />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  onClose: () => void;
}

// Add simple toast rendering container in a real app, but for now we'll just export a generic styled notification component
export function Notification({
  title,
  description,
  type = "info",
  onClose,
}: {
  title: string;
  description?: string;
  type?: "success" | "error" | "info";
  onClose?: () => void;
}) {
  return (
    <div className="flex items-start gap-3 p-4 bg-white dark:bg-nt-bg border border-nt-border shadow-lg rounded-xl max-w-sm w-full animate-in slide-in-from-right-5 fade-in duration-300">
      <div
        className={cn(
          "w-2 h-2 mt-1.5 rounded-full shrink-0",
          type === "success"
            ? "bg-green-500"
            : type === "error"
              ? "bg-red-500"
              : "bg-blue-500",
        )}
      />
      <div className="flex-1">
        <h4 className="text-sm font-medium text-nt-text-heading">{title}</h4>
        {description && (
          <p className="text-xs text-nt-text-muted mt-1">{description}</p>
        )}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-nt-text-muted hover:text-nt-text"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

export function ConfirmModal({
  title,
  description,
  onConfirm,
  onCancel,
}: {
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-nt-bg-work rounded-2xl shadow-xl border border-nt-border p-6 max-w-sm w-full animate-in zoom-in-95 duration-200">
        <h3 className="text-lg font-medium text-nt-text-heading mb-2">{title}</h3>
        <p className="text-sm text-nt-text-muted mb-6">{description}</p>
        <div className="flex justify-end gap-3">
          <button 
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-nt-text-muted hover:text-nt-text hover:bg-nt-bg rounded-lg transition-colors"
          >
            取消
          </button>
          <button 
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors shadow-sm shadow-red-500/20"
          >
            确认删除
          </button>
        </div>
      </div>
    </div>
  );
}
