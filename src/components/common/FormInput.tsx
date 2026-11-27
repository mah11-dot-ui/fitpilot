import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
  icon?: ReactNode;
  trailing?: ReactNode;
}

type InputProps = FieldProps & InputHTMLAttributes<HTMLInputElement>;

export const FormInput = forwardRef<HTMLInputElement, InputProps>(function FormInput(
  { label, hint, error, icon, trailing, className, id, ...props }, ref,
) {
  return (
    <div className="w-full">
      {label && <label className="label-dark" htmlFor={id}>{label}</label>}
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500">{icon}</span>}
        <input
          ref={ref}
          id={id}
          className={cn('input-dark', icon && 'pl-11', trailing && 'pr-12', error && 'border-error/60 focus:border-error focus:ring-error/20', className)}
          {...props}
        />
        {trailing && <div className="absolute right-2 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {error ? <p className="mt-1.5 text-xs text-error">{error}</p> : hint ? <p className="mt-1.5 text-xs text-gray-500">{hint}</p> : null}
    </div>
  );
});

interface SelectProps extends FieldProps, SelectHTMLAttributes<HTMLSelectElement> {
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
}

export function FormSelect({ label, hint, error, options, placeholder = 'Select an option', className, id, ...props }: SelectProps) {
  return (
    <div className="w-full">
      {label && <label className="label-dark" htmlFor={id}>{label}</label>}
      <select id={id} className={cn('input-dark appearance-none pr-10', error && 'border-error/60', className)} {...props}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error ? <p className="mt-1.5 text-xs text-error">{error}</p> : hint ? <p className="mt-1.5 text-xs text-gray-500">{hint}</p> : null}
    </div>
  );
}

interface TextareaProps extends FieldProps, TextareaHTMLAttributes<HTMLTextAreaElement> {}

export function FormTextarea({ label, hint, error, className, id, ...props }: TextareaProps) {
  return (
    <div className="w-full">
      {label && <label className="label-dark" htmlFor={id}>{label}</label>}
      <textarea id={id} className={cn('input-dark min-h-[100px] resize-y', error && 'border-error/60', className)} {...props} />
      {error ? <p className="mt-1.5 text-xs text-error">{error}</p> : hint ? <p className="mt-1.5 text-xs text-gray-500">{hint}</p> : null}
    </div>
  );
}
