import NavFrontendSpinner from "nav-frontend-spinner";
import React, {useEffect, useMemo, useState} from "react";
import { Link, useLocation } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import tableStyles from "../styles/Table.module.scss";
import useTableSorting from "../hooks/useTableSorting";
import Pageinformation from "../components/Pageinformation";
import {Table} from "@navikt/ds-react";

const CpaAdresseregister = () => {
    const location = useLocation();
    const { fetchState, callRequest } = useFetch<string[]>(
        `/v1/hentCpaAdrEbms`
    );
    const { loading, error, data } = fetchState;
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);

    const onPageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newSize = parseInt(e.target.value, 10);
        if (newSize !== pageSize) {
            setCurrentPage(1);
            setPageSize(newSize);
        }
    };

    useEffect(() => {
            callRequest();
    }, [callRequest]);

    const { items } = useTableSorting(data ?? []);
    const currentTableData = useMemo(() => {
        const firstPageIndex = (currentPage - 1) * pageSize;
        const lastPageIndex = firstPageIndex + pageSize;
        return items.slice(firstPageIndex, lastPageIndex);
    }, [currentPage, pageSize, items]);

    return (
        <div>
            <h1>Adresseregisteret</h1>
            { <p>Liste over cpaer</p>}
            <Pageinformation
                pageSize={pageSize}
                onPageSizeChange={onPageSizeChange}
                totalCount={data?.length ?? 0}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
            />
            {loading && <NavFrontendSpinner />}
            {!loading && error && <p role="alert">{error.message}</p>}
            {!loading && !error && data !== null && (
                <Table className={tableStyles.table}>
                    <Table.Header className={tableStyles.tableHeader}>
                        <Table.Row>
                            <Table.HeaderCell>Indeks</Table.HeaderCell>
                            <Table.HeaderCell>CpaId</Table.HeaderCell>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {!loading &&
                            currentTableData.map((Cpaid, index) => {
                                return (
                                    <Table.Row key={Cpaid}>
                                        <Table.DataCell className="tabell__td--sortert">
                                            {index + 1}
                                        </Table.DataCell>
                                        <Table.DataCell className="tabell__td--sortert">
                                            <Link
                                                key={Cpaid}
                                                to={`/cpaxmldetail/${encodeURIComponent(Cpaid)}`}
                                                state={{ backgroundLocation: location }}
                                            >{Cpaid}</Link>
                                        </Table.DataCell>
                                    </Table.Row>
                                );
                            })}
                    </Table.Body>
                </Table>
            )}
        </div>
    );
};
export default CpaAdresseregister;
