C:\Workspace\temp2\emottak-monitor\backend\src\main\kotlin\no\nav\emottak\application\api\RegistrerMeldingerApi.ktimport NavFrontendSpinner from "nav-frontend-spinner";
import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";

const CpaAdresseregister = () => {
    const { cpalisteadr } = useParams();
    const { fetchState, callRequest } = useFetch<string>(
        `/v1/cpalisteadr`
    );
    const { loading, error, data } = fetchState;

    useEffect(() => {
        if (cpalisteadr) {
            callRequest();
        }
    }, [callRequest, cpalisteadr]);

    return (
        <div>
            <h1>Adresseregisteret</h1>
            {!cpalisteadr && <p role="alert">Mangler CPA-id.</p>}
            {loading && <NavFrontendSpinner />}
            {!loading && error && <p role="alert">{error.message}</p>}
            {!loading && !error && data !== null && (
                <iframe
                    title={`CPA ${cpalisteadr}`}
                    srcDoc={data}
                    sandbox=""
                    style={{ width: "80vw", maxWidth: "100%", height: "70vh", border: 0 }}
                />
            )}
        </div>
    );
};

export default CpaAdresseregister;
