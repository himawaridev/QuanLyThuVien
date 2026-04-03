"use client";

const labelClass = "block text-xs font-bold text-slate-400 mb-1 uppercase";
const inputClass =
    "w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition placeholder:text-slate-600 text-sm";

export function Input({ label, error, className = "", ...props }) {
    return (
        <div className={`w-full ${className}`}>
            {label && <label className={labelClass}>{label}</label>}
            <input className={inputClass} {...props} />
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
        </div>
    );
}

export function Textarea({ label, error, className = "", ...props }) {
    return (
        <div className={`w-full ${className}`}>
            {label && <label className={labelClass}>{label}</label>}
            <textarea className={inputClass} {...props} />
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
        </div>
    );
}

export function Select({ label, error, options = [], className = "", ...props }) {
    return (
        <div className={`w-full ${className}`}>
            {label && <label className={labelClass}>{label}</label>}
            <select className={inputClass} {...props}>
                {options.map((opt, idx) => (
                    <option key={idx} value={opt.value || opt}>
                        {opt.label || opt}
                    </option>
                ))}
            </select>
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
        </div>
    );
}
