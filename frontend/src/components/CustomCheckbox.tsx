import React, { forwardRef } from "react";
import clsx from "clsx";
import styles from "../styles/CustomCheckbox.module.scss";

type CustomCheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "children"> & {
  children: React.ReactNode;
  hideLabel?: boolean;
  classNameCheckbox?: string;
};

const CustomCheckbox = forwardRef<HTMLInputElement, CustomCheckboxProps>(({
  children,
  hideLabel = false,
  classNameCheckbox,
  className,
  disabled,
  ...inputProps
}, ref) => {
  return (
    <label className={clsx(styles.checkbox, className, { [styles.disabled]: disabled })}>
      <input
        {...inputProps}
        ref={ref}
        type="checkbox"
        disabled={disabled}
        data-custom-checkbox
        className={clsx(styles.input, classNameCheckbox)}
      />
      <span
        aria-hidden="true"
        className={styles.checkmark}
      />
      <span className={hideLabel ? styles.hiddenLabel : styles.label}>{children}</span>
    </label>
  );
});

CustomCheckbox.displayName = "CustomCheckbox";

export default CustomCheckbox;
