import axios from "axios";
import clsx from "clsx";
import NavFrontendSpinner from "nav-frontend-spinner";
import React, { useEffect, useMemo, useState } from "react";
import { Button, Table } from "@navikt/ds-react";
import CustomCheckbox from "../components/CustomCheckbox";
import useFetch from "../hooks/useFetch";
import useTableSorting from "../hooks/useTableSorting";
import {initialToDate, initialTime, formatDatetime, toTimestamp, initialDateXDaysAgo} from "../util";
import RowWithContent from "../components/RowWithContent";
import Filter from "../components/Filter";
import useFilter from "../hooks/useFilter";
import {MottakIdInfo} from "../models/MottakIdInfo";
import Pageinformation from "../components/Pageinformation";
import EkspanderbarLenke from "../components/EkspanderbarLenke";
import {Link, useLocation} from "react-router-dom";
import styles from "../styles/Table.module.scss";
import tableStyles from "../styles/Table.module.scss";
import retryStyles from "../styles/RetryMeldingerEbms.module.scss";
import Ekspanderbartpanel from "nav-frontend-ekspanderbartpanel";

type RetryMessageData = {
  retryMessages: RetryMessage[];
  warning: string | null;
};

type RetryMessage = {
  requestId: string;
  timestamp: string;
  senderAddress: string;
  retryCount: string;
  retryReason: string;
  retryableAfter: string;
  skipRequested: boolean;
  message?: MottakIdInfo;
};

type RetryMessageDisplay = {
  requestId: string;
  timestamp: string;
  senderAddress: string;
  retryCount: number;
  retryReason: string;
  retryableAfter: string;
  skipRequested: boolean;
  datoMottatt?: string;
  mottakId?: string;
  role?: string;
  service?: string;
  action?: string;
  cpaId?: string;
  refparam?: string;
  conversationId?: string;
  messageId?: string;
};

type StopRetryResult =
    | { kind: "success"; response: SkipRetryResponse }
    | { kind: "error"; title: string; message: string };

type SkipRetryResponse = {
  invalidRequestIds: string[];
  alreadySkippingIds: string[];
};

const RetryMeldingerEbms = () => {
  const location = useLocation();

  const [fromDate, setFromDate] = useState(initialDateXDaysAgo(31));
  const [toDate, setToDate] = useState(initialToDate(""));
  const [fromTime, setFromTime] = useState(initialTime(""));
  const [toTime, setToTime] = useState(initialTime(""));
  const [direction, setDirection] = useState("in");

  const [selectedRequestIds, setSelectedRequestIds] = useState<Set<string>>(new Set());
  const [stoppingRetry, setStoppingRetry] = useState(false);
  const [stopRetryResult, setStopRetryResult] = useState<StopRetryResult | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const { fetchState, callRequest } = useFetch<RetryMessageData>(`/v1/hentretrymeldinger?retning=${direction}`);
  const { loading, error, data } = fetchState;
  const retryMessages = data?.retryMessages ?? [];
  const warning = data?.warning ?? "";

  useEffect(() => {
    callRequest();
  }, [callRequest]);

  // Bygg flat visningsstruktur for sortering:
  const retryMessagesFlat = (retryMessages ?? []).reduce<RetryMessageDisplay[]>((acc, retryMessage) => {
    acc.push({
      requestId: retryMessage.requestId,
      timestamp: retryMessage.timestamp,
      senderAddress: retryMessage.senderAddress,
      retryCount: parseInt(retryMessage.retryCount),
      retryReason: retryMessage.retryReason,
      retryableAfter: retryMessage.retryableAfter,
      skipRequested: retryMessage.skipRequested,
      datoMottatt: retryMessage.message?.datoMottatt ?? undefined,
      mottakId: retryMessage.message?.mottakId ?? undefined,
      role: retryMessage.message?.role ?? undefined,
      service: retryMessage.message?.service ?? undefined,
      action: retryMessage.message?.action ?? undefined,
      cpaId: retryMessage.message?.cpaId ?? undefined,
      refparam: retryMessage.message?.refparam ?? undefined,
      conversationId: retryMessage.message?.conversationId ?? undefined,
      messageId: retryMessage.message?.messageId ?? undefined,
    });
    return acc;
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    setSelectedRequestIds(new Set());
  }, [fromDate, fromTime, toDate, toTime]);

  const { filteredItems: filteredMessages, handleFilterChange } = useFilter(
      retryMessagesFlat ?? [],
      ["role", "service", "action"]
  );

  const fromDateTime = fromDate
      ? new Date(`${fromDate}T${fromTime || "00:00:00"}`).getTime()
      : -Infinity;
  const toDateTime = toDate
      ? new Date(`${toDate}T${toTime || "23:59:59.999"}`).getTime()
      : Infinity;

  const dateTimeFilteredMessages = filteredMessages.filter((message) => {
    if (message.datoMottatt === null || message.datoMottatt === undefined) {
      return true;
    }
    // Keep the UTC offset, but remove Java's bracketed zone ID before parsing.
    const receivedAt = new Date(message.datoMottatt.replace(/\[[^\]]+\]$/, "")).getTime();
    return receivedAt >= fromDateTime && receivedAt <= toDateTime;
  });

  const {
    items: filteredAndSortedMessages,
    requestSort,
    sortConfig,
  } = useTableSorting(dateTimeFilteredMessages);

  const getClassNamesFor = (name: keyof RetryMessageDisplay) => {
    if (!sortConfig) {
      return;
    }
    return sortConfig.key === name ? sortConfig.direction : undefined;
  };

  const currentTableData = useMemo(() => {
    const firstPageIndex = (currentPage - 1) * pageSize;
    const lastPageIndex = firstPageIndex + pageSize;
    return filteredAndSortedMessages.slice(firstPageIndex, lastPageIndex);
  }, [currentPage, pageSize, filteredAndSortedMessages]);

  const onPageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = parseInt(e.target.value, 10);
    if (newSize !== pageSize) {
      setCurrentPage(1);
      setPageSize(newSize);
    }
  };

  const toggleMessageSelection = (requestId: string, checked: boolean) => {
    setSelectedRequestIds((previous) => {
      const selected = new Set(previous);
      if (checked) {
        selected.add(requestId);
      } else {
        selected.delete(requestId);
      }
      return selected;
    });
  };

  const stoppRetryMeldinger = async () => {
    if (stoppingRetry || selectedRequestIds.size === 0) return;

    setStoppingRetry(true);
    setStopRetryResult(null);
    try {
      const { data, status } = await axios.post<SkipRetryResponse>(
        "/v1/stoppretrymeldinger",
        Array.from(selectedRequestIds),
        { headers: { "Content-Type": "application/json" } }
      );
      if (
        !data ||
        !Array.isArray(data.invalidRequestIds) ||
        !data.invalidRequestIds.every((id: unknown) => typeof id === "string") ||
        !Array.isArray(data.alreadySkippingIds) ||
        !data.alreadySkippingIds.every((id: unknown) => typeof id === "string")
      ) {
        setStopRetryResult({
          kind: "error",
          title: `HTTP ${status} – Ugyldig svar`,
          message: "Svaret mangler gyldige lister for invalidRequestIds og alreadySkippingIds. Kontroller status før du forsøker igjen.",
        });
        return;
      }
      setStopRetryResult({ kind: "success", response: data });
      setSelectedRequestIds(new Set());
    } catch (requestError) {
      if (axios.isAxiosError(requestError)) {
        const responseData: unknown = requestError.response?.data;
        const message = typeof responseData === "string"
          ? responseData
          : JSON.stringify(responseData, null, 2);
        setStopRetryResult({
          kind: "error",
          title: requestError.response ? `HTTP ${requestError.response.status}` : "Nettverksfeil",
          message: message || requestError.message,
        });
      } else {
        setStopRetryResult({
          kind: "error",
          title: "Feil",
          message: requestError instanceof Error ? requestError.message : "Ukjent feil ved stopp av rekjøring.",
        });
      }
    } finally {
      setStoppingRetry(false);
    }
  };

  const headers: { key: keyof RetryMessageDisplay; name: string }[] = [
    { key: "mottakId", name: "mottakId (requestId)" },
    { key: "timestamp", name: "Timestamp" },
    { key: "senderAddress", name: "Avsender" },
    { key: "retryCount", name: "Retry-count" },
    { key: "retryReason", name: "Årsak" },
    { key: "retryableAfter", name: "Rekjøres etter" },
    { key: "datoMottatt", name: "Payload mottatt" },
    { key: "role", name: "Rolle" },
    { key: "service", name: "Service" },
    { key: "action", name: "Action" },
    { key: "cpaId", name: "Cpa-id" },
    { key: "conversationId", name: "Conversation" },
  ];

  const showSpinner = loading;
  const showErrorMessage = !loading && error?.message;
  const showNoDataMessage = !loading && !error?.message && retryMessagesFlat?.length === 0;
  const showData = !loading && !error?.message && !!retryMessagesFlat?.length;
  const retryStoppedCount = stopRetryResult?.kind === "success" ? [
        stopRetryResult.response.invalidRequestIds.length > 0
          ? `invalidRequestIds: ${stopRetryResult.response.invalidRequestIds.length}` : "",
        stopRetryResult.response.alreadySkippingIds.length > 0
          ? `alreadySkippingIds: ${stopRetryResult.response.alreadySkippingIds.length}` : "",
      ].filter(Boolean).join(", ")
    : "";

  return (
    <>
      <div className={retryStyles.toolbar}>
        <Filter
          fromDate={fromDate}
          fromTime={fromTime}
          toDate={toDate}
          toTime={toTime}
          onFromDateChange={setFromDate}
          onFromTimeChange={setFromTime}
          onToDateChange={setToDate}
          onToTimeChange={setToTime}
          messages={retryMessagesFlat ?? []}
          onFilterChange={(key, value) => {
            handleFilterChange(key, value);
            setSelectedRequestIds(new Set());
            setCurrentPage(1);
          }}
          filterKeys={["service", "action", "role"]}
          onDirectionChange={(value) => {
            setSelectedRequestIds(new Set());
            setCurrentPage(1);
            setDirection(value);
          }}
        />
        <div className={retryStyles.buttonDiv}>
          <Button
            type="button"
            className={retryStyles.skipRetryButton}
            loading={stoppingRetry}
            disabled={stoppingRetry || loading || !!error || selectedRequestIds.size === 0}
            onClick={stoppRetryMeldinger}
          >
            Stopp rekjøring ({selectedRequestIds.size})
          </Button>
          <div className={retryStyles.result} role="status" aria-live="polite" aria-busy={stoppingRetry}>
            {stopRetryResult?.kind === "error" && (
              <Ekspanderbartpanel tittel={stopRetryResult.title} className={retryStyles.ekspanderbartPanel}>
                <pre className={retryStyles.details}>{stopRetryResult.message}</pre>
              </Ekspanderbartpanel>
            )}
            {stopRetryResult?.kind === "success" && (
              retryStoppedCount ? (
                <Ekspanderbartpanel
                  tittel={
                    <>
                      <span className={retryStyles.success}>OK</span>
                      <span className={retryStyles.counts}> ({retryStoppedCount})</span>
                    </>
                  }
                >
                  {(stopRetryResult.response.invalidRequestIds.length > 0 || stopRetryResult.response.alreadySkippingIds.length > 0) && (
                    <div className={retryStyles.hiddenMessage}>
                      {stopRetryResult.response.invalidRequestIds.length > 0 && (
                          <>
                            <b>Ugyldige request-ID-er:</b>
                            <ul className={retryStyles.idList}>
                              {stopRetryResult.response.invalidRequestIds.map((id) => (
                                  <li>{id}</li>
                              ))}
                            </ul>
                          </>
                      )}
                      {stopRetryResult.response.alreadySkippingIds.length > 0 && (
                          <>
                          <b>Allerede registrert for stopp:</b>
                            <ul className={retryStyles.idList}>
                              {stopRetryResult.response.alreadySkippingIds.map((id) => (
                                  <li>{id}</li>
                              ))}
                            </ul>
                          </>
                      )}
                    </div>
                  )}
                </Ekspanderbartpanel>
              ) : <p className={clsx(retryStyles.success, retryStyles.ok)}>OK</p>
            )}
          </div>
        </div>
      </div>
      <Pageinformation
          pageSize={pageSize}
          onPageSizeChange={onPageSizeChange}
          totalCount={retryMessages.length ?? 0}
          filterCount={filteredAndSortedMessages.length ?? 0}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          errorMessage={warning}
      />
      <Table className={styles.table} style={{ width: "100%" }}>
        <Table.Header className={styles.tableHeader}>
          <Table.Row>
            {headers.map(({ key, name }) => (
              <Table.HeaderCell
                key={key}
                onClick={() => requestSort(key)}
                className={getClassNamesFor(key)}
              >
                {name}
              </Table.HeaderCell>
            ))}
            <Table.HeaderCell>Velg</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {showSpinner && (
            <RowWithContent colSpan={headers.length + 1}>
              <NavFrontendSpinner />
            </RowWithContent>
          )}

          {showErrorMessage && <RowWithContent colSpan={headers.length + 1}>{error.message}</RowWithContent>}
          {showNoDataMessage && <RowWithContent colSpan={headers.length + 1}>Ingen meldinger på retry-kø!</RowWithContent>}
          {showData &&
            currentTableData.map((message, index) => {
              return (
                  <Table.Row
                      key={message.requestId}
                      className={clsx({ [tableStyles.coloredRow]: index % 2 })}
                  >
                    <Table.DataCell>
                      {message.mottakId && (
                          <EkspanderbarLenke id={message.requestId} tittel={message.mottakId}>
                            {message.requestId}
                          </EkspanderbarLenke>
                      )}
                      {!message.mottakId && (
                          <>{message.requestId}</>
                      )}
                    </Table.DataCell>
                    <Table.DataCell>{toTimestamp(message.timestamp)}</Table.DataCell>
                    <Table.DataCell>{message.senderAddress}</Table.DataCell>
                    <Table.DataCell>{message.retryCount}</Table.DataCell>
                    <Table.DataCell>{message.retryReason}</Table.DataCell>
                    <Table.DataCell>{formatDatetime(message.retryableAfter)}</Table.DataCell>
                    <Table.DataCell>{formatDatetime(message.datoMottatt)}</Table.DataCell>
                    <Table.DataCell>{message.role}</Table.DataCell>
                    <Table.DataCell>{message.service}</Table.DataCell>
                    <Table.DataCell>{message.action}</Table.DataCell>
                    <Table.DataCell>
                      {message.cpaId && (
                        <Link
                          to={`/cpa/${message.cpaId}`}
                          state={{backgroundLocation: location}}
                        >{message.cpaId}</Link>
                      )}
                    </Table.DataCell>
                    <Table.DataCell>
                      {message.mottakId && (
                        <Link
                          to={`/conversation/${message.conversationId}/readableId/${message.mottakId}`}
                          state={{backgroundLocation: location}}
                        >Tilhørende meldinger</Link>
                      )}
                    </Table.DataCell>
                    <Table.DataCell>
                      {message.skipRequested ? (
                        <span
                          role="img"
                          aria-label="Stopping allerede forespurt"
                          title="Stopping allerede forespurt"
                          className={tableStyles.statusIcon}
                        >
                          🛑
                        </span>
                      ) : (
                        <CustomCheckbox
                          hideLabel
                          checked={selectedRequestIds.has(message.requestId)}
                          disabled={stoppingRetry}
                          classNameCheckbox={retryStyles.checkbox}
                          onChange={(event) => toggleMessageSelection(message.requestId, event.target.checked)}
                        >
                          Velg melding {message.mottakId ?? message.requestId} for stopp av rekjøring
                        </CustomCheckbox>
                      )}
                    </Table.DataCell>
                  </Table.Row>
              );
            })}
        </Table.Body>
      </Table>
    </>
  );
};

export default RetryMeldingerEbms;
