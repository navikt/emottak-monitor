import {Table} from "@navikt/ds-react";
import NavFrontendSpinner from "nav-frontend-spinner";
import React from "react";
import { Link, useLocation } from "react-router-dom";
import RowWithContent from "../components/RowWithContent";
import tableStyles from "../styles/Table.module.scss";
import clsx from "clsx";
import {
    ConversationStatusDto,
    ConversationStatusSearchParams,
    useConversationStatusSearch
} from "../hooks/useConversationStatusSearch";
import ConversationStatusFilterForm, {STATUS_OPTIONS} from "../components/ConversationStatusFilter";
import ok from "../images/ok.gif";
import info from "../images/info.gif";
import err from "../images/error.gif";
import {formatDatetime} from "../util";
import useFilter from "../hooks/useFilter";
import useTableSorting from "../hooks/useTableSorting";

const ConversationStatusTable = () => {
    const location = useLocation();

    const defaultFilters: ConversationStatusSearchParams = {
        statuses: STATUS_OPTIONS[1], // "Feil" default valgt
        cpaIdPattern: "",
        service: "",
        action: "",
        currentPage: 1,
        pageSize: 25,
        sortOrder: "DESC"
    };
    const { data, loading, error, params, setParams, triggerSearch, goToPage } = useConversationStatusSearch(defaultFilters);
    const messages = data?.content ?? [];
    const totalCount = data?.totalElements ?? 0;

    const handleSearch = (newParams: ConversationStatusSearchParams) => {
        setParams(newParams);
        triggerSearch(newParams);
    };

    const { filteredItems: filteredEvents } = useFilter(
        messages ?? [],
        ["createdAt", "readableIdList", "service", "action", "cpaId", "statusAt", "errorDescription"]
    );

    const {
        items: filteredAndSortedCovers,
        requestSort,
    } = useTableSorting(filteredEvents);


    const headers: { key: keyof ConversationStatusDto; name: string }[] = [
        { key: "latestStatus", name: "" },
        { key: "createdAt", name: "Mottatt" },
        { key: "readableIdList", name: "Mottak-id" },
        { key: "service", name: "Service" },
        { key: "action", name: "action" },
        { key: "cpaId", name: "CPA-id" },
        { key: "statusAt", name: "Statusdato" },
        { key: "errorDescription", name: "Beskrivelse" },
    ];

    const showSpinner = loading;
    const showErrorMessage = !loading && error?.message;
    const showNoDataMessage =
        !loading && !error?.message && messages?.length === 0;
    const showData = !loading && !error?.message && !!messages?.length;


    return (
        <>
            <ConversationStatusFilterForm onSearch={handleSearch} currentParams={params} totalCount={totalCount} />
            <Table className={tableStyles.table}>
                <Table.Header className={tableStyles.tableHeader}>
                    <Table.Row>
                        {headers.map(({key, name}) => (
                            <Table.HeaderCell
                            key={key}
                            onClick={() => requestSort(key)}
                            >{name}</Table.HeaderCell>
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
                    {showNoDataMessage && <RowWithContent colSpan={headers.length}>Ingen conversations funnet!</RowWithContent>}
                    {showData &&
                        filteredAndSortedCovers.map((message, index) => {
                            return (
                                <Table.Row
                                    key={message.cpaId + index}
                                    className={clsx({[tableStyles.coloredRow]: index % 2})}
                                >
                                    <Table.DataCell>
                                        {
                                            (message.latestStatus === "Ferdigbehandlet") ? (
                                                <img src={ok} alt="ok" />
                                            ) : (message.latestStatus === "Informasjon") ? (
                                                <img src={info} alt="info" />
                                            ) : (message.latestStatus === "warning") ? (
                                                <>⚠️</>
                                            ) : (message.latestStatus === "Feil") ? (
                                                <img src={err} alt="error" />
                                            ) : ""
                                        }
                                    </Table.DataCell>
                                    <Table.DataCell className="tabell__td--sortert">
                                        {formatDatetime(message.createdAt)}
                                    </Table.DataCell>
                                    <Table.DataCell>
                                        {message.readableIdList.split(",").map((readableId, idx, arr) => (
                                            <React.Fragment key={readableId}>
                                                <Link
                                                    key={readableId}
                                                    to={`/loggebms/${readableId}`}
                                                    state={{backgroundLocation: location}}
                                                >{readableId}</Link>
                                                {idx < arr.length - 1 && ', '}
                                            </React.Fragment>
                                        ))}
                                    </Table.DataCell>
                                    <Table.DataCell>{message.service}</Table.DataCell>
                                    <Table.DataCell>{message.action}</Table.DataCell>
                                    <Table.DataCell>
                                        <Link
                                            key={message.cpaId}
                                            to={`/cpa/${message.cpaId}`}
                                            state={{backgroundLocation: location}}
                                        >{message.cpaId}</Link>
                                    </Table.DataCell>
                                    <Table.DataCell>
                                        {message.statusAt.substring(0, 23)}
                                    </Table.DataCell>
                                    <Table.DataCell>{message.errorDescription}</Table.DataCell>
                                </Table.Row>
                            );
                        })}
                </Table.Body>
            </Table>
        </>
    );
}
export default ConversationStatusTable;