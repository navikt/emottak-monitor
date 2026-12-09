import clsx from "clsx";
import filterStyles from "./Filter.module.scss";
import {Input} from "nav-frontend-skjema";
import PrepopulatedSelectFilter, {FIELD} from "./PrepopulatedSelectFilter";
import SelectableDateTimeSelector from "./SelectableDateTimeSelector";
import React, {useState} from "react";
import { initialFromDate, initialToDate, initialTime } from "../util";
import {ConversationStatusSearchParams} from "../hooks/useConversationStatusSearch";
import Pageinformation from "./Pageinformation";

export const STATUS_OPTIONS = ['Informasjon', 'Feil', 'Ferdigbehandlet'];

interface Props {
    onSearch: (p: ConversationStatusSearchParams) => void;
    currentParams: ConversationStatusSearchParams;
    totalCount: number;
}

export default function ConversationStatusFilterForm({ onSearch, currentParams, totalCount }: Props) {

    // Status-checkboxes:
    const [selectedStatuses, setSelectedStatuses] = useState(currentParams.statuses.split(","));
    const handleStatusCheckboxChange = (status: string) => {
        setSelectedStatuses((prev) => {
            if (prev.includes(status)) {
                return prev.filter((s) => s !== status);
            }
            return [...prev, status];
        });
    };

    // Text- and dropdown-inputs:
    const [cpaId, setCpaId] = useState(currentParams.cpaIdPattern);
    const [service, setService] = useState(currentParams.service);
    const [action, setAction] = useState(currentParams.action);
    const onCpaIdChange     = (value: string) => { setCpaId(value); };
    const onServiceChange   = (value: string) => { setService(value); };
    const onActionChange   = (value: string) => { setAction(value); };

    // Date and time-inputs:
    const [showFromField, setShowFromField] = useState(false);
    const [showToField, setShowToField] = useState(false);
    const [fromTimeDraft, setFromTimeDraft] = useState(initialTime(""));
    const [toTimeDraft, setToTimeDraft] = useState(initialTime(""));
    const [fromDate, setFromDate] = useState(initialFromDate(""));
    const [toDate, setToDate] = useState(initialToDate(""));
    const [fromTime, setFromTime] = useState(initialTime(""));
    const [toTime, setToTime] = useState(initialTime(""));
    const onFromDateChange  = (value: string) => { setFromDate(value); };
    const onToDateChange    = (value: string) => { setToDate(value); };
    const commitFromTime    = () => { setFromTime(fromTimeDraft); };
    const commitToTime      = () => { setToTime(toTimeDraft); };

    // Page and sort-inputs:
    const [currentPage, setCurrentPage] = useState(currentParams.currentPage);
    const [pageSize, setPageSize] = useState(currentParams.pageSize);

    const onPageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newSize = parseInt(e.target.value, 10);
        if (newSize !== pageSize) {
            setCurrentPage(1);
            setPageSize(newSize);
            performSearch(1, newSize);
        }
    };

    const onPageChange = (page: number | string) => {
        const newPage = parseInt((""+page), 10);
        if (newPage !== currentPage) {
            setCurrentPage(newPage);
            performSearch(newPage, pageSize);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setCurrentPage(1);
        performSearch(1);
    };

    const performSearch = (currentpage: number = currentPage, pagesize: number = pageSize) => {
        const statuses = selectedStatuses.join(",");
        const searchFilters: ConversationStatusSearchParams = {
            statuses: statuses,
            cpaIdPattern: cpaId,
            service: service,
            action: action,
            fromDate: showFromField ? fromDate : undefined,
            fromTime: showFromField ? fromTime : undefined,
            toDate: showToField ? toDate : undefined,
            toTime: showToField ? toTime : undefined,
            currentPage: currentpage,
            pageSize: pagesize,
            sortOrder: "DESC"
        };
        onSearch(searchFilters);
    }

    return (
        <form onSubmit={handleSubmit}>
            <div className={clsx(filterStyles.gridContainer, filterStyles.gridContainerFieldsetFilters)}>
                <fieldset>
                    <legend>Status:</legend>
                    {STATUS_OPTIONS.map((opt) => (
                        <label key={opt} style={{ display: "block", marginLeft: "0.5rem" }}>
                            <input
                                type="checkbox"
                                checked={selectedStatuses.includes(opt)}
                                onChange={() => handleStatusCheckboxChange(opt)}
                            /> {opt}
                        </label>
                    ))}
                </fieldset>
                <fieldset>
                    <legend>Filter:</legend>
                    <Input
                        id="cpaId-input"
                        style={{
                            gridArea: "rolle",
                        }}
                        label="CPA-id:  "
                        bredde={"L"}
                        inputClassName={[filterStyles.inputId, "navds-label navds-label--small"].join(' ')}
                        onChange={(event) => onCpaIdChange(event.target.value)}
                        value={cpaId}
                    />
                    <PrepopulatedSelectFilter
                        field={FIELD.SERVICE}
                        onFieldChange={onServiceChange}
                    />
                    <PrepopulatedSelectFilter
                        field={FIELD.ACTION}
                        onFieldChange={onActionChange}
                    />
                </fieldset>
                <fieldset>
                    <legend>Dato:</legend>
                    <SelectableDateTimeSelector
                        showFromField={showFromField}
                        showToField={showToField}
                        setShowFromField={setShowFromField}
                        setShowToField={setShowToField}
                        fromDate={fromDate}
                        fromTime={fromTime}
                        toDate={toDate}
                        toTime={toTime}
                        onFromDateChange={onFromDateChange}
                        onFromTimeChange={setFromTimeDraft}
                        onToDateChange={onToDateChange}
                        onToTimeChange={setToTimeDraft}
                        onFromTimeBlur={commitFromTime}
                        onToTimeBlur={commitToTime}
                    />
                </fieldset>
                <div style={{ display: "inline", verticalAlign: "bottom" }}><button type="submit">Send query</button></div>
            </div>
            <Pageinformation
                pageSize={pageSize}
                onPageSizeChange={onPageSizeChange}
                totalCount={totalCount}
                currentPage={currentPage}
                setCurrentPage={onPageChange}
            />
        </form>
    );
}
