import React from "react";
import styles from "../styles/Table.module.scss";

type StatusIconProps = {
  statuslevel: string;
};

const StatusIcon = ({ statuslevel }: StatusIconProps) => {
  let emoji: string;
  let label: string;

  switch (statuslevel) {
    case "ok":
    case "Ferdigbehandlet":
    case "Meldingen er ferdigbehandlet":
      emoji = "✅";
      label = "Meldingen er ferdigbehandlet";
      break;
    case "info":
    case "Informasjon":
    case "Meldingen er under behandling":
      emoji = "ℹ️";
      label = "Meldingen er under behandling";
      break;
    case "warning":
    case "Advarsel":
    case "Advarsel under behandling av meldingen":
      emoji = "⚠️";
      label = "Advarsel under behandling av meldingen";
      break;
    case "error":
    case "Feil":
    case "Meldingen feilet under behandling":
      emoji = "❌";
      label = "Meldingen feilet under behandling";
      break;
    default:
      return null;
  }

  return (
    <span role="img" aria-label={label} title={label} className={styles.statusIcon}>
      {emoji}
    </span>
  );
};

export default StatusIcon;
