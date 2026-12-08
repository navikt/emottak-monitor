import NavFrontendSpinner from "nav-frontend-spinner";
import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import tableStyles from "../styles/Table.module.scss";
import useTableSorting from "../hooks/useTableSorting";
import {Table} from "@navikt/ds-react";

type Cpaid = {
    cpaId: string;
};
const CpaAdresseregister = () => {
    const location = useLocation();
    const { fetchState, callRequest } = useFetch<string[]>(
        `/v1/hentCpaAdrEbms`
    );
    const { loading, error, data } = fetchState;

    useEffect(() => {
            callRequest();
    }, [callRequest]);
    const { items } = useTableSorting(data ?? []);

    return (
        <div>
            <h1>Adresseregisteret</h1>
            { <p>Liste over cpaer</p>}
            {loading && <NavFrontendSpinner />}
            {!loading && error && <p role="alert">{error.message}</p>}
            {!loading && !error && data !== null && (
                <Table className={tableStyles.table}>
                    <Table.Header className={tableStyles.tableHeader}>
                        <Table.Row>
                            <Table.HeaderCell>Indeks</Table.HeaderCell>
                        </Table.Row>
                        <Table.Row>
                            <Table.HeaderCell>CpaId</Table.HeaderCell>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {!loading &&
                            items.map((Cpaid, index) => {
                                return (
                                    <Table.Row key={Cpaid}>
                                        <Table.DataCell className="tabell__td--sortert">
                                            {index}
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
