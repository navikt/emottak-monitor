import NavFrontendSpinner from "nav-frontend-spinner";
import React, { useEffect } from "react";
import useFetch from "../hooks/useFetch";
import tableStyles from "../styles/Table.module.scss";
import useTableSorting from "../hooks/useTableSorting";
import {Table} from "@navikt/ds-react";

type CpaList = {
    cpaId: string;
};
const CpaAdresseregister = () => {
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
                            <Table.HeaderCell>CpaId</Table.HeaderCell>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {!loading &&
                            items.map((CpaList) => {
                                return (
                                    <Table.Row key={CpaList}>
                                        <Table.DataCell className="tabell__td--sortert">
                                            {CpaList}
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
