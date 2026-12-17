import {Button, Table} from "@navikt/ds-react";
import clsx from "clsx";
import NavFrontendSpinner from "nav-frontend-spinner";
import React, {useEffect, useMemo, useState} from "react";
import RowWithContent from "../components/RowWithContent";
import useDebounce from "../hooks/useDebounce";
import useFetch from "../hooks/useFetch";
import useFilter from "../hooks/useFilter";
import useTableSorting from "../hooks/useTableSorting";
import tableStyles from "../styles/Table.module.scss";
import Pageinformation from "../components/Pageinformation";
import {initialFromDate, initialToDate, initialTime, formatDatetime} from "../util";
import {Link, useLocation} from "react-router-dom";
import filterStyles from "../components/Filter.module.scss";
import {Input} from "nav-frontend-skjema";
import PrepopulatedFilter from "../components/PrepopulatedFilter";
import StatusIcon from "../components/StatusIcon";

type MessageDto = {
  action: string;
  count: number;
  senderName: string;
  cpaId: string;
  receivedDate: string;
  conversationId: string;
  referenceParameter: string;
  role: string;
  service: string;
  status: string;
  readableId: string;
};

type PageDto = {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  content: MessageDto[];
};

const MessagesTable = () => {
  const location = useLocation();

  const [fromTimeDraft, setFromTimeDraft] = useState(initialTime(""));
  const [toTimeDraft, setToTimeDraft] = useState(initialTime(""));

  const [fromDate, setFromDate] = useState(initialFromDate(""));
  const [toDate, setToDate] = useState(initialToDate(""));
  const [fromTime, setFromTime] = useState(initialTime(""));
  const [toTime, setToTime] = useState(initialTime(""));

  const [mottakId, setMottakId] = useState("");
  const [cpaId, setCpaId] = useState("");
  const [messageId, setMessageId] = useState("");
  const [role, setRole] = useState("");
  const [service, setService] = useState("");
  const [action, setAction] = useState("");

  // using debounce to not use value until there has been no new changes
  const debouncedFromDate = useDebounce(fromDate, 200);
  const debouncedToDate = useDebounce(toDate, 200);
  const debouncedFromTime = useDebounce(fromTime, 200);
  const debouncedToTime = useDebounce(toTime, 200);
  const debouncedMottakId = useDebounce(mottakId, 1000);
  const debouncedCpaId = useDebounce(cpaId, 1000);
  const debouncedMessageId = useDebounce(messageId, 1000);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  const url = `/v1/hentmeldingerebms?fromDate=${debouncedFromDate}%20${debouncedFromTime}` +
      `&toDate=${debouncedToDate}%20${debouncedToTime}` +
      `&mottakId=${debouncedMottakId}&cpaId=${debouncedCpaId}&messageId=${debouncedMessageId}` +
      `&role=${role}&service=${service}&action=${action}` +
      `&page=${currentPage}&size=${pageSize}&sort=DESC`;

  const { fetchState, callRequest } = useFetch<PageDto>(url);

  const onFromDateChange  = (value: string) => { setCurrentPage(1); setFromDate(value); };
  const onToDateChange    = (value: string) => { setCurrentPage(1); setToDate(value); };
  const onRoleChange      = (value: string) => { setCurrentPage(1); setRole(value); };
  const onServiceChange   = (value: string) => { setCurrentPage(1); setService(value); };
  const onActionChange    = (value: string) => { setCurrentPage(1); setAction(value); };
  const onMottakIdChange  = (value: string) => { setCurrentPage(1); setMottakId(value); };
  const onCpaIdChange     = (value: string) => { setCurrentPage(1); setCpaId(value); };
  const onMessageIdChange = (value: string) => { setCurrentPage(1); setMessageId(value); };
  const commitFromTime    = () => { setCurrentPage(1); setFromTime(fromTimeDraft); };
  const commitToTime      = () => { setCurrentPage(1); setToTime(toTimeDraft); };

  const { loading, error, data } = fetchState;
  const messages = data?.content ?? [];
  const toggleGroup = (key: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const groupedByConversation = useMemo(() => {
        const map = new Map<string, MessageDto[]>();
        for (const msg of messages) {
          const key = msg.conversationId;
          if (!map.has(key)) { map.set(key, []); }
          map.get(key)!.push(msg);
        }
        return Array.from(map.values()).map((group) => {
          const sortedGroup = [...group].sort((a, b) => a.receivedDate.localeCompare(b.receivedDate));
          return { ...sortedGroup[0], groupMessages: sortedGroup };
        });
      }, [messages]
  );

  useEffect(() => {
    callRequest();
  }, [callRequest]);

  useEffect(() => {
    if (!data) return;
    if (data.page !== currentPage) setCurrentPage(data.page);
    if (data.size !== pageSize) setPageSize(data.size);
  }, [data]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedFromDate, debouncedFromTime, debouncedToDate, debouncedToTime, debouncedMottakId, debouncedCpaId, debouncedMessageId, role, service, action]);

  const { filteredItems: filteredMessages, handleFilterChange } = useFilter(
    messages ?? [],
    ["role", "service", "action", "status"]
  );

  const {
    items: filteredAndSortedMessages,
    requestSort,
    sortConfig,
  } = useTableSorting(groupedByConversation);

  const getClassNamesFor = (name: keyof MessageDto) => {
    if (!sortConfig) {
      return;
    }
    return sortConfig.key === name ? sortConfig.direction : undefined;
  };

  const onPageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = parseInt(e.target.value, 10);
    if (newSize !== pageSize) {
      setCurrentPage(1);
      setPageSize(newSize);
    }
  };

  const headers: { key: keyof MessageDto | "collapse"; name: string }[] = [
    { key: "status", name: "" },
    { key: "receivedDate", name: "Mottatt" },
    { key: "collapse", name: "" },
    { key: "readableId", name: "Mottak-id" },
    { key: "role", name: "Role" },
    { key: "service", name: "Service" },
    { key: "action", name: "Action" },
    { key: "referenceParameter", name: "Referanse" },
    { key: "senderName", name: "Avsender" },
    { key: "cpaId", name: "CPA-id" },
  ];

  const showSpinner = loading;
  const showErrorMessage = !loading && error?.message;
  const showNoDataMessage =
    !loading && !error?.message && messages?.length === 0;
  const showData = !loading && !error?.message && !!messages?.length;

  return (
      <>
        <PrepopulatedFilter
            fromDate={debouncedFromDate}
            fromTime={debouncedFromTime}
            toDate={debouncedToDate}
            toTime={debouncedToTime}
            onFromDateChange={onFromDateChange}
            onFromTimeChange={setFromTimeDraft}
            onToDateChange={onToDateChange}
            onToTimeChange={setToTimeDraft}
            onFromTimeBlur={commitFromTime}
            onToTimeBlur={commitToTime}
            messages={messages ?? []}
            onFilterChange={handleFilterChange}
            onRoleChange={onRoleChange}
            onServiceChange={onServiceChange}
            onActionChange={onActionChange}
        />
        <div className={clsx(filterStyles.gridContainer, filterStyles.gridContainerIds)}>
          <div style={{gridArea: "mottakId"}}>
            <Input
                id="mottakId-input"
                label="Mottak-Id"
                className="navds-form-field navds-form-field--small"
                bredde={"XXL"}
                inputClassName={[filterStyles.inputId, "navds-label navds-label--small"].join(' ')}
                onChange={(event) => onMottakIdChange(event.target.value)}
                value={mottakId}
            />
          </div>
          <div style={{gridArea: "cpaId"}}>
            <Input
                id="cpaId-input"
                label="CPA-Id"
                className="navds-form-field navds-form-field--small"
                bredde={"L"}
                inputClassName={[filterStyles.inputId, "navds-label navds-label--small"].join(' ')}
                onChange={(event) => onCpaIdChange(event.target.value)}
                value={cpaId}
            />
          </div>
          <div style={{gridArea: "messageId"}}>
            <Input
                id="messageId-input"
                label="Message-Id"
                className="navds-form-field navds-form-field--small"
                bredde={"XXL"}
                inputClassName={[filterStyles.inputId, "navds-label navds-label--small"].join(' ')}
                onChange={(event) => onMessageIdChange(event.target.value)}
                value={messageId}
            />
          </div>
        </div>
        <Pageinformation
            pageSize={pageSize}
            onPageSizeChange={onPageSizeChange}
            totalCount={data?.totalElements ?? 0}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
        />
        <Table className={tableStyles.table}>
          <Table.Header className={tableStyles.tableHeader}>
            <Table.Row>
              {headers.map(({key, name}) => (
                  <Table.HeaderCell
                      key={key}
                      onClick={() => key !== "collapse" && requestSort(key)}
                      className={key !== "collapse" ? getClassNamesFor(key) : undefined}
                      style={
                        key === "collapse" ? {width: "1px", padding: "0 4px", whiteSpace: "nowrap"} :
                        key === "receivedDate" ? { width: "11.5em"} :
                            undefined
                      }
                  >
                    {name}
                  </Table.HeaderCell>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {showSpinner && (
                <RowWithContent colSpan={headers.length}>
                  <NavFrontendSpinner/>
                </RowWithContent>
            )}
            {showErrorMessage && <RowWithContent colSpan={headers.length}>{error.message}</RowWithContent>}
            {showNoDataMessage && <RowWithContent colSpan={headers.length}>Ingen meldinger funnet !</RowWithContent>}
            {showData &&
                filteredAndSortedMessages.map((message, groupIndex) => {
                  const key = message.conversationId;
                  const isExpanded = expandedGroups.has(key);
                  const expandableMessages:MessageDto[] = message.groupMessages.slice(1);
                  return (
                      <Table.Row
                          key={message.conversationId}
                          className={clsx({[tableStyles.coloredRow]: groupIndex % 2}, tableStyles.cellTextAtTop)}
                      >
                        <Table.DataCell>
                          <StatusIcon statuslevel={message.status} />
                        </Table.DataCell>
                        <Table.DataCell className="tabell__td--sortert">
                          {message.receivedDate.substring(0, 23)}
                        </Table.DataCell>
                        <Table.DataCell style={{width: "1px", padding: "0 1px", whiteSpace: "nowrap"}}>
                          {expandableMessages.length > 0 && (
                              <Button
                                  variant="primary"
                                  size="xsmall"
                                  onClick={() => toggleGroup(key)}
                              >
                                {isExpanded ? "-" : "+"}
                              </Button>
                          )}
                        </Table.DataCell>
                        <Table.DataCell>
                          <Link
                              to={`/logg/${message.readableId}`}
                              state={{backgroundLocation: location}}
                          >{message.readableId}</Link>
                          { isExpanded && (
                              <table className={tableStyles.expandableTable}>
                                <thead>
                                </thead>
                                <tbody>
                                {expandableMessages.map((msg) => (
                                    <tr key={msg.readableId}>
                                      <td>
                                        <StatusIcon statuslevel={msg.status} />
                                      </td>
                                      <td>
                                        <Link
                                            to={`/logg/${msg.readableId}`}
                                            state={{backgroundLocation: location}}
                                        >{msg.readableId}</Link>
                                      </td>
                                      <td>{msg.role}</td>
                                      <td>{msg.service}</td>
                                      <td>{msg.action}</td>
                                    </tr>
                                ))}
                                </tbody>
                              </table>
                          )
                          }
                        </Table.DataCell>
                        <Table.DataCell>{message.role}</Table.DataCell>
                        <Table.DataCell>{message.service}</Table.DataCell>
                        <Table.DataCell>{message.action}</Table.DataCell>
                        <Table.DataCell>{message.referenceParameter}</Table.DataCell>
                        <Table.DataCell>{message.senderName}</Table.DataCell>
                        <Table.DataCell>
                          <Link
                              key={message.cpaId}
                              to={`/cpa/${message.cpaId}`}
                              state={{backgroundLocation: location}}
                          >{message.cpaId}</Link>
                        </Table.DataCell>
                      </Table.Row>
                  );
                })}
          </Table.Body>
        </Table>
      </>
  );
};
export default MessagesTable;
