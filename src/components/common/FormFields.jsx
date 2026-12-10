import { forwardRef, useId } from 'react';
import styles from './FormFields.module.css';

export const Input = forwardRef(function Input(
  { label, helperText, error, required, suffix, className = '', id, ...props },
  ref
) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label htmlFor={fieldId} className={styles.label}>
          {label}
          {required && <span className={styles.required} aria-hidden="true"> *</span>}
        </label>
      )}
      <div className={styles.inputWrapper}>
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${fieldId}-err` : helperText ? `${fieldId}-help` : undefined}
          className={`${styles.control} ${error ? styles.hasError : ''} ${suffix ? styles.withSuffix : ''}`}
          {...props}
        />
        {suffix && <div className={styles.suffix}>{suffix}</div>}
      </div>
      {error ? (
        <p id={`${fieldId}-err`} className={styles.errorText} role="alert">
          {error}
        </p>
      ) : (
        helperText && (
          <p id={`${fieldId}-help`} className={styles.helperText}>
            {helperText}
          </p>
        )
      )}
    </div>
  );
});

export const Select = forwardRef(function Select(
  { label, helperText, error, required, options = [], placeholder, className = '', id, children, ...props },
  ref
) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label htmlFor={fieldId} className={styles.label}>
          {label}
          {required && <span className={styles.required} aria-hidden="true"> *</span>}
        </label>
      )}
      <select
        ref={ref}
        id={fieldId}
        aria-invalid={Boolean(error)}
        className={`${styles.control} ${styles.select} ${error ? styles.hasError : ''}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) =>
          typeof opt === 'string' ? (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ) : (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          )
        )}
        {children}
      </select>
      {error ? (
        <p className={styles.errorText} role="alert">
          {error}
        </p>
      ) : (
        helperText && <p className={styles.helperText}>{helperText}</p>
      )}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, helperText, error, required, rows = 3, className = '', id, ...props },
  ref
) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label htmlFor={fieldId} className={styles.label}>
          {label}
          {required && <span className={styles.required} aria-hidden="true"> *</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`${styles.control} ${styles.textarea} ${error ? styles.hasError : ''}`}
        {...props}
      />
      {error ? (
        <p className={styles.errorText} role="alert">
          {error}
        </p>
      ) : (
        helperText && <p className={styles.helperText}>{helperText}</p>
      )}
    </div>
  );
});
