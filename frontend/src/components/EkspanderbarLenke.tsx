import React, { useState } from "react";
import styles from "../styles/EkspanderbarLenke.module.scss";

type EkspanderbarLenkeProps = {
  id: string;
  tittel: string;
  children: React.ReactNode;
};

const EkspanderbarLenke = ({ id, tittel, children }: EkspanderbarLenkeProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <a
        href={`#${id}`}
        className={styles.ekspanderbarLenke_lenkeknapp}
        role="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={(event) => {
          event.preventDefault();
          setOpen((currentlyOpen) => !currentlyOpen);
        }}
        onKeyDown={(event) => {
          if (event.key === " ") {
            event.preventDefault();
            setOpen((currentlyOpen) => !currentlyOpen);
          }
        }}
      >
        {tittel}
      </a>
      <div id={id} hidden={!open} className={styles.ekspanderbarLenke_innhold}>
        {children}
      </div>
    </>
  );
};

export default EkspanderbarLenke;
