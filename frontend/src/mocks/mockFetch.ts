import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

console.log("This is the Mock calling...");
if (process.env.NODE_ENV === 'development') {
    console.log("Mock is initializing in development environment...");
    const mock = new MockAdapter(axios, { delayResponse: 500 }); // optional delay
    console.log("Mock initialized...");

    // Mocke kall til v1/hentmeldinger?:
    mock.onGet(/\/v1\/hentmeldinger\?/).reply((config) => {
        console.log("Mocker hentmeldinger:", config.url);
        const payload = {
            "page": 1,
            "size": 10,
            "sort": "DESC",
            "totalElements": 238,
            "content": [
                {
                    "datomottat": "2026-06-17 13:52:49.880759",
                    "mottakid": "2606171352lege27403.1",
                    "conversationId": "convers 1",
                    "role": "Saksbehandler",
                    "service": "Sykmelding",
                    "action": "Svar",
                    "referanse": "2606171352navm27410",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:114434",
                    "antall": 7,
                    "status": "ok"
                },
                {
                    "datomottat": "2026-06-17 13:52:49.876352",
                    "mottakid": "2606171352navm27471",
                    "conversationId": "convers 1",
                    "role": "Saksbehandler",
                    "service": "Sykmelding",
                    "action": "Svar",
                    "referanse": "2606171352navm27471",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:120166",
                    "antall": 7,
                    "status": "ok"
                },
                {
                    "datomottat": "2026-06-17 13:52:47.869049",
                    "mottakid": "2606171352navm27409",
                    "conversationId": "convers 2",
                    "role": "Saksbehandler",
                    "service": "Sykmelding",
                    "action": "Svar",
                    "referanse": "2606171352navm27409",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:120465",
                    "antall": 7,
                    "status": "error"
                },
                {
                    "datomottat": "2026-06-17 13:52:47.847066",
                    "mottakid": "2606171352navm27348",
                    "conversationId": "convers 2",
                    "role": "Saksbehandler",
                    "service": "ForesporselFraSaksbehandler",
                    "action": "Bekreftelse",
                    "referanse": "2606171352navm27348",
                    "avsender": "NAVmottak",
                    "cpaid": "959469326_889640782_011",
                    "antall": 7,
                    "status": "info"
                },
                {
                    "datomottat": "2026-06-17 13:52:47.660944",
                    "mottakid": "2606171352navm27408",
                    "conversationId": "convers 2",
                    "role": "KontrollUtbetaler",
                    "service": "BehandlerKrav",
                    "action": "Svarmelding",
                    "referanse": "c94735ca-ba56-4c80-9403-5382923fabfc",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:108550",
                    "antall": 6,
                    "status": "ok"
                },
                {
                    "datomottat": "2026-06-17 13:52:47.244564",
                    "mottakid": "2606171352navm27347",
                    "conversationId": "convers 3",
                    "role": "Saksbehandler",
                    "service": "Sykmelding",
                    "action": "Svar",
                    "referanse": "2606171352navm27347",
                    "avsender": "NAVmottak",
                    "cpaid": "912206165_889640782_011",
                    "antall": 7,
                    "status": "info"
                },
                {
                    "datomottat": "2026-06-17 13:52:46.588353",
                    "mottakid": "2606171352dent27355.1",
                    "conversationId": "unik 1",
                    "role": "KontrollUtbetaler",
                    "service": "BehandlerKrav",
                    "action": "Svarmelding",
                    "referanse": "b9321748-bd31-4a9a-98a9-6340f1e7dad6",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:105732",
                    "antall": 7,
                    "status": "warning"
                },
                {
                    "datomottat": "2026-06-17 13:52:46.113456",
                    "mottakid": "2606171352navm27346",
                    "conversationId": "convers 2",
                    "role": "Saksbehandler",
                    "service": "Sykmelding",
                    "action": "Svar",
                    "referanse": "2606171352navm27346",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:110964",
                    "antall": 7,
                    "status": "info"
                },
                {
                    "datomottat": "2026-06-17 13:52:46.098998",
                    "mottakid": "2606171352hels27406.1",
                    "conversationId": "convers 3",
                    "role": "Frikortregister",
                    "service": "HarBorgerFrikortMengde",
                    "action": "Svar",
                    "referanse": "2606171352hels27406.1",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:108469",
                    "antall": 6,
                    "status": "info"
                },
                {
                    "datomottat": "2026-06-17 13:52:45.954395",
                    "mottakid": "2606171352navm27345",
                    "conversationId": "convers 3",
                    "role": "Behandler",
                    "service": "HarBorgerFrikortMengde",
                    "action": "EgenandelForesporsel",
                    "referanse": "1",
                    "avsender": "HELSE STAVANGER HF,  ( 983974678 )",
                    "cpaid": "nav:108469",
                    "antall": 5,
                    "status": "error"
                },
                {
                    "datomottat": "2026-06-17 13:52:50.588353",
                    "mottakid": "2606171352dent22222.1",
                    "conversationId": "unik 2",
                    "role": "KontrollUtbetaler",
                    "service": "BehandlerKrav",
                    "action": "Svarmelding",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:105732",
                    "antall": 7,
                    "status": "ok"
                },
                {
                    "datomottat": "2026-06-17 13:52:51.588353",
                    "mottakid": "2606171352dent33333.1",
                    "conversationId": "unik 3",
                    "role": "KontrollUtbetaler",
                    "service": "BehandlerKrav",
                    "action": "Svarmelding",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:105732",
                    "antall": 7,
                    "status": "ok"
                },
                {
                    "datomottat": "2026-06-17 13:52:52.588353",
                    "mottakid": "2606171352dent44444.1",
                    "conversationId": "unik 4",
                    "role": "KontrollUtbetaler",
                    "service": "BehandlerKrav",
                    "action": "Svarmelding",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:105732",
                    "antall": 7,
                    "status": "info"
                },
                {
                    "datomottat": "2026-06-17 13:52:53.588353",
                    "mottakid": "2606171352dent55555.1",
                    "conversationId": "unik 5",
                    "role": "KontrollUtbetaler",
                    "service": "BehandlerKrav",
                    "action": "Svarmelding",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:105732",
                    "antall": 7,
                    "status": "error"
                },
                {
                    "datomottat": "2026-06-17 13:52:54.588353",
                    "mottakid": "2606171352dent66666.1",
                    "conversationId": "unik 6",
                    "role": "KontrollUtbetaler",
                    "service": "BehandlerKrav",
                    "action": "Svarmelding",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:105732",
                    "antall": 7,
                    "status": "ok"
                },
                {
                    "datomottat": "2026-06-17 13:52:55.588353",
                    "mottakid": "2606171352dent77777.1",
                    "conversationId": "unik 7",
                    "role": "KontrollUtbetaler",
                    "service": "BehandlerKrav",
                    "action": "Svarmelding",
                    "avsender": "NAVmottak",
                    "cpaid": "nav:105732",
                    "antall": 7,
                    "status": "info"
                }
            ],
            "totalPages": 24
        };
        return [200, payload];
    });

    // Mocke kall til v1/hentcpa?:
    mock.onGet(/\/v1\/hentcpa\?/).reply((config) => {
        console.log("Mocker hentcpa:", config.url);
        const payload = [
            {
                "partnerid": "12345",
                "navn": "MIN KOMMUNE, Pleie og Omsorg",
                "partnerherid": "54321",
                "partnerorgnummer": "987654321"
            }
        ];
        return [200, payload];
    });

    // Mocke kall til v1/hentrollerservicesaction?:
    mock.onGet(/\/v1\/hentrollerservicesaction/).reply((config) => {
        console.log("Mocker hentrollerservicesaction:", config.url);
        const payload = {
            roles: ["Behandler","Fastlege","Fastlegeregister","Fordringshaver","Frikortregister","INNTEKTSFORESPORSELsender","KODEVERKREQUESTsender","KontrollUtbetaler","Lege","Nav","Not applicable","POMsender","Saksbehandler","Sykmelder","Utleverer","Ytelsesutbetaler"],
            services: ["BehandlerKrav","DialogmoteInnkalling","ForesporselFraSaksbehandler","HarBorgerEgenandelFritak","HarBorgerFrikort","HarBorgerFrikortMengde","HenvendelseFraLege","Inntektsforesporsel","Legemelding","OppgjorsKontroll","PasientlisteForesporsel","S-DIALOG_AVVIK","S-DIALOG_FORESPORSEL","S-EGENANDELMENGDEFORESPORSEL","S-EGENANDELSVAR","S-FOM","S-INNTEKTSFORESPORSEL","S-KODEVERKREQUEST","S-POM","Sykmelding","Trekkopplysning","urn:oasis:names:tc:ebxml-msg:service"],
            actions: ["APPREC","Acknowledgment", "Bekreftelse", "DIALOG_AVVIK","EGENANDELMENGDEFORESPORSEL","EgenandelForesporsel","FOM","Foresporsel","ForesporselSvar","HentPasientliste","Henvendelse","INNTEKTSFORESPORSEL","Innmelding","InntektInformasjon","KODEVERKREQUEST","Kvittering","Legeerklaring","MessageError","MoteRespons","OppgjorsMelding","Oppgjorskrav","POM","Registrering","StartAbonnement","Svar","Svarmelding"],
            refreshedAt:"2026-03-03T11:18:02.444978Z"
        };
        return [200, payload];
    });

    // Mocke kall til v1/hentmeldingerebms?map& (for AssociatedMessages.tsx):
    mock.onGet(/\/v1\/hentmeldingerebms\?map&/).reply((config) => {
        console.log("Mocker hentmeldingerebms (for AssociatedMessages.tsx):", config.url);
        const payload = {
            "page":1,
            "size":10,
            "sort":"DESC",
            "totalElements":2,
            "content":[
                {
                    "datomottat":"2026-06-17T13:35:36.128614+02:00[Europe/Oslo]",
                    "mottakid":"IN.2606171330.rakk.b927d7",
                    "role":"Not applicable",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "referanse":"Unknown",
                    "avsender":"RAKKESTAD KOMMUNE, Pleie og Omsorg",
                    "cpaid":"nav:32510",
                    "antall":64,
                    "status":"info"
                }, {
                    "datomottat":"2026-06-17T13:35:32.651346+02:00[Europe/Oslo]",
                    "mottakid":"OUT.2606171335.NAVM.58df2a",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "referanse":"Unknown",
                    "avsender":"Nav Mottak",
                    "cpaid":"nav:85298",
                    "antall":64,
                    "status":"ok"
                }, {
                    "datomottat":"2026-06-17T13:35:30.123123+02:00[Europe/Oslo]",
                    "mottakid":"IN.2606171330.NAVM.b927d7",
                    "role":"Not applicable",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "referanse":"Unknown",
                    "avsender":"RAKKESTAD KOMMUNE, Pleie og Omsorg",
                    "cpaid":"nav:32510",
                    "antall":64,
                    "status":"info"
                }
            ],
            "totalPages":1
        };
        return [200, payload];
    });

    // Mocke kall til v1/hentmeldingerebms?:
    mock.onGet(/\/v1\/hentmeldingerebms\?/).reply((config) => {
        console.log("Mocker hentmeldingerebms:", config.url);
        const payload = {
            "page":1,
            "size":10,
            "sort":"DESC",
            "totalElements":4,
            "content":[
                {
                    "receivedDate":"2026-06-17T13:35:36.128614+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171330.rakk.b927d7",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-1",
                    "referenceParameter":"Unknown",
                    "senderName":"RAKKESTAD KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:32510",
                    "count":64,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-06-17T13:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171330.orkl.8aa6db",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-2",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:85298",
                    "count":64,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-06-17T13:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171333.orkl.8aa6db",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-2",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:85298",
                    "count":64,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-06-17T13:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171336.orkl.8aa6db",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-2",
                    "referenceParameter":"011090",
                    "senderName":"STENSKJÆR KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:85298",
                    "count":64,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.8aa6dd",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-3",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.8aa6dc",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-3",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.8aa6d1",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-3",
                    "referenceParameter":"091287",
                    "senderName":"ORKLAND KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.8aa6dd",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-31",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.8aa6dc",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-31",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.8aa6dd",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-31",
                    "referenceParameter":"011166",
                    "senderName":"BERGEN KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.8aa6dd",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-32",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.8aa6dc",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-32",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.8add6dd",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-32",
                    "referenceParameter":"300277",
                    "senderName":"DRAMMEN KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.8aa6dd",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-4",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.8aa6dc",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-4",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.1bb6da",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-4",
                    "referenceParameter":"111299",
                    "senderName":"ORKLAND KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.8aa6dd",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-5",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.8aa6dc",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-5",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.3aa6dc",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-5",
                    "referenceParameter":"310862",
                    "senderName":"TROMSO KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.8aa6dd",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-6",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.8aa6dc",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-6",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.80a6bb",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-6",
                    "referenceParameter":"081063",
                    "senderName":"ORKLAND KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.8aa6dd",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-7",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.8aa6dc",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-7",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.8aa0ca",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-7",
                    "referenceParameter":"101069",
                    "senderName":"ORKLAND KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.8aa6dd",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-8",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.8aa6dc",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-8",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.8abc4da",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-8",
                    "referenceParameter":"111261",
                    "senderName":"TRONDHEIM KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-02T11:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2607111121.orkl.7bdd1a",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-9",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-07-02T11:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2607111121.orkl.7bdd10",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-9",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-07-02T11:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2607111121.orkl.7bdd1d",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-9",
                    "referenceParameter":"111270",
                    "senderName":"ORKLAND KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:23499",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-02-01T12:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.4e34ca",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-10",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:67543",
                    "count":61,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-02-01T12:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.4e34cc",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-10",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:67543",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-02-01T12:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.4e34cb",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-10",
                    "referenceParameter":"110262",
                    "senderName":"Oslo KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:67543",
                    "count":61,
                    "status":"Meldingen feilet under behandling"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.6ygtr2",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-11",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:12654",
                    "count":61,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.6ygtrw",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-11",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:12654",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-07-18T11:35:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.6ygtrs",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-11",
                    "referenceParameter":"211261",
                    "senderName":"SKI KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:12654",
                    "count":61,
                    "status":"Meldingen er ferdigbehandlet"
                }, {
                    "receivedDate":"2026-07-10T11:11:32.841167+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171321.orkl.3erw12",
                    "role":"Ytelsesutbetaler",
                    "service":"urn:oasis:names:tc:ebxml-msg:service",
                    "action":"Acknowledgment",
                    "conversationId":"nye-emottak-id-conversation-12",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:43499",
                    "count":61,
                    "status":"Meldingen er under behandling"
                }, {
                    "receivedDate":"2026-07-10T11:11:32.651346+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171322.orkl.3erw12",
                    "role":"Ytelsesutbetaler",
                    "service":"Inntektsforesporsel",
                    "action":"InntektInformasjon",
                    "conversationId":"nye-emottak-id-conversation-12",
                    "referenceParameter":"Unknown",
                    "senderName":"Nav Mottak",
                    "cpaId":"nav:43499",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }, {
                    "receivedDate":"2026-07-10T11:11:32.428185+02:00[Europe/Oslo]",
                    "readableId":"IN.2606171323.orkl.3erw12",
                    "role":"Fordringshaver",
                    "service":"Inntektsforesporsel",
                    "action":"Foresporsel",
                    "conversationId":"nye-emottak-id-conversation-12",
                    "referenceParameter":"311040",
                    "senderName":"ORKLAND KOMMUNE, Pleie og Omsorg",
                    "cpaId":"nav:43499",
                    "count":61,
                    "status":"Advarsel under behandling av meldingen"
                }
            ],
            "totalPages":1
        };
        return [200, payload];
    });

    // Mocke kall til v1/henthendelser?:
    mock.onGet(/\/v1\/henthendelser\?/).reply((config) => {
        console.log("Mocker henthendelser:", config.url);
        const payload = {
            "page": 1,
            "size": 10,
            "sort": "DESC",
            "totalElements": 1490,
            "content": [
                {
                    "hendelsedato": "2026-06-17 13:43:59.998581",
                    "hendelsedeskr": "Melding feilet",
                    "tillegsinfo": "[a01wavl00008.adeo.no] Melding feilet under behandling",
                    "mottakid": "2606171343navm25101",
                    "role": "Frikortregister",
                    "service": "HarBorgerFrikortMengde",
                    "action": "Svar",
                    "referanse": "2606171343rdbe25193.1",
                    "avsender": "NAVmottak",
                    "statuslevel": "error"
                },
                {
                    "hendelsedato": "2026-06-17 13:43:59.992901",
                    "hendelsedeskr": "Transport kvittering mottatt",
                    "tillegsinfo": "[a01wavl00008.adeo.no] null",
                    "mottakid": "2606171343navm25101",
                    "role": "Frikortregister",
                    "service": "HarBorgerFrikortMengde",
                    "action": "Svar",
                    "referanse": "2606171343rdbe25193.1",
                    "avsender": "NAVmottak",
                    "statuslevel": "info"
                },
                {
                    "hendelsedato": "2026-06-17 13:43:59.98543",
                    "hendelsedeskr": "Melding lagt på kø",
                    "tillegsinfo": "[a01wavl00008.adeo.no] Meldingen 2606171343heia25367.1 (ebMessageId:8206e807-0285-460a-8839-53def71fd003) er lagt på kø QA.P414.IU03_EBXML_INNPOST",
                    "mottakid": "2606171343heia25367.1",
                    "role": "Behandler",
                    "service": "HarBorgerFrikortMengde",
                    "action": "EgenandelForesporsel",
                    "referanse": "1",
                    "avsender": "HEIANE LEGESENTER AS,  ( 915118305 )",
                    "statuslevel": "warning"
                },
                {
                    "hendelsedato": "2026-06-17 13:43:59.975155",
                    "hendelsedeskr": "Melding hentet fra e-post",
                    "tillegsinfo": "[a01wavl00008.adeo.no] EBXML-Info: MessageId: 8206e807-0285-460a-8839-53def71fd003\nFrom Party: Value: [99103] Type: [HER]\nFrom Role: Behandler\nTo Party: Value: [79768] Type: [HER]\nTo Role: Frikortregister\nService: Value: [HarBorgerFrikortMengde] Type: [string]\nAction: EgenandelForesporsel\nTpaId: nav:112036\nConversationId: 05d7e208-952d-4848-8bb2-5e3ac73a3437\nTimestamp: Wed Jun 17 13:43:52 CEST 2026\nRefToMessageId: null\nSecurity Profile: SignedDataAndAcks\nAllowed Security Profiles: SignedDataAndAcks; \nReliability Mode: OnceAndOnlyOnce\nAllowed Reliability Modes: OnceAndOnlyOnce; \nPayload1: \nType: application/pkcs7-mime; smime-type=enveloped-data\nContent-Length: Unknown\n\n",
                    "mottakid": "2606171343heia25367.1",
                    "role": "Behandler",
                    "service": "HarBorgerFrikortMengde",
                    "action": "EgenandelForesporsel",
                    "referanse": "1",
                    "avsender": "HEIANE LEGESENTER AS,  ( 915118305 )",
                    "statuslevel": "info"
                },
                {
                    "hendelsedato": "2026-06-17 13:43:59.952546",
                    "hendelsedeskr": "Melding ferdig behandlet",
                    "tillegsinfo": "[a01wavl00008.adeo.no] Melding ble behandlet uten feil",
                    "mottakid": "2606171343navm25182",
                    "role": "Frikortregister",
                    "service": "HarBorgerFrikortMengde",
                    "action": "Svar",
                    "referanse": "2606171343rdbe25181.1",
                    "avsender": "NAVmottak",
                    "statuslevel": "info"
                },
                {
                    "hendelsedato": "2026-06-17 13:43:59.947538",
                    "hendelsedeskr": "Transport kvittering mottatt",
                    "tillegsinfo": "[a01wavl00008.adeo.no] null",
                    "mottakid": "2606171343navm25182",
                    "role": "Frikortregister",
                    "service": "HarBorgerFrikortMengde",
                    "action": "Svar",
                    "referanse": "2606171343rdbe25181.1",
                    "avsender": "NAVmottak",
                    "statuslevel": "info"
                },
                {
                    "hendelsedato": "2026-06-17 13:43:59.939374",
                    "hendelsedeskr": "Melding ferdig behandlet",
                    "tillegsinfo": "[a01wavl00008.adeo.no] Melding ble behandlet uten feil",
                    "mottakid": "2606171343navm25099",
                    "role": "Frikortregister",
                    "service": "HarBorgerFrikortMengde",
                    "action": "Svar",
                    "referanse": "2606171343rdbe25187.1",
                    "avsender": "NAVmottak",
                    "statuslevel": "info"
                },
                {
                    "hendelsedato": "2026-06-17 13:43:59.934633",
                    "hendelsedeskr": "Transport kvittering mottatt",
                    "tillegsinfo": "[a01wavl00008.adeo.no] null",
                    "mottakid": "2606171343navm25099",
                    "role": "Frikortregister",
                    "service": "HarBorgerFrikortMengde",
                    "action": "Svar",
                    "referanse": "2606171343rdbe25187.1",
                    "avsender": "NAVmottak",
                    "statuslevel": "info"
                },
                {
                    "hendelsedato": "2026-06-17 13:43:59.927684",
                    "hendelsedeskr": "Melding ferdig behandlet",
                    "tillegsinfo": "[a01wavl00008.adeo.no] Melding ble behandlet uten feil",
                    "mottakid": "2606171343navm25192",
                    "role": "Frikortregister",
                    "service": "HarBorgerFrikortMengde",
                    "action": "Svar",
                    "referanse": "2606171343rdbe25186.1",
                    "avsender": "NAVmottak",
                    "statuslevel": "info"
                },
                {
                    "hendelsedato": "2026-06-17 13:43:59.92365",
                    "hendelsedeskr": "Transport kvittering mottatt",
                    "tillegsinfo": "[a01wavl00008.adeo.no] null",
                    "mottakid": "2606171343navm25192",
                    "role": "Frikortregister",
                    "service": "HarBorgerFrikortMengde",
                    "action": "Svar",
                    "referanse": "2606171343rdbe25186.1",
                    "avsender": "NAVmottak",
                    "statuslevel": "ok"
                }
            ],
            "totalPages": 149
        };
        return [200, payload];
    });

    // Mocke kall til v1/henthendelserebms?:
    mock.onGet(/\/v1\/henthendelserebms\?/).reply((config) => {
        const url = new URL(config.url ?? '', window.location.origin);
        console.log("Mocker henthendelserebms:", url);
        const status = url.searchParams.get('status') ?? '';
        var content = [
            {
                "eventDate": "2026-06-17T13:41:55.656540+02:00[Europe/Oslo]",
                "description": "Melding mottatt via SMTP",
                "eventData": "{\"senderAddress\":\"fra@edi.nhn.no\",\"receiverAddress\":\"til@nav.no\"}",
                "requestId": "a79bf82a-a197-497b-baf4-241e14a8aeee",
                "readableId": "OUT.2606171341.NAVM.a8aeee",
                "status": "Informasjon",
                "role": "Ytelsesutbetaler",
                "service": "urn:oasis:names:tc:ebxml-msg:service",
                "action": "Acknowledgment",
                "referenceParameter": null,
                "senderName": "NAV"
            }, {
                "eventDate": "2026-06-17T13:41:55.646544+02:00[Europe/Oslo]",
                "description": "Melding lagt på kø",
                "eventData": "{\"queue_name\":\"team-emottak.smtp.out.ebxml.payload\"}",
                "requestId": "2a8b3ab2-ef26-48cb-8924-f02a2a87b15d",
                "readableId": "OUT.2606171341.NAVM.87b15d",
                "status": "Informasjon",
                "role": "Ytelsesutbetaler",
                "service": "urn:oasis:names:tc:ebxml-msg:service",
                "action": "Acknowledgment",
                "referenceParameter": null,
                "senderName": "NAV"
            }, {
                "eventDate": "2026-06-17T13:41:55.645838+02:00[Europe/Oslo]",
                "description": "Melding lest fra kø",
                "eventData": "{\"queue_name\":\"team-emottak.smtp.out.ebxml.payload\"}",
                "requestId": "230fa6e8-1c70-4730-b57b-66ed9b513340",
                "readableId": "OUT.2606171341.NAVM.513340",
                "status": "Informasjon",
                "role": "Ytelsesutbetaler",
                "service": "urn:oasis:names:tc:ebxml-msg:service",
                "action": "Acknowledgment",
                "referenceParameter": null,
                "senderName": "NAV"
            }, {
                "eventDate": "2026-06-17T13:41:55.592714+02:00[Europe/Oslo]",
                "description": "Melding validert mot CPA",
                "eventData": "{\"sender_name\":\"NAV\"}",
                "requestId": "7fa4d766-24bb-4f9e-af02-97126676b944",
                "readableId": "OUT.2606171341.NAVM.76b944",
                "status": "Informasjon",
                "role": "Ytelsesutbetaler",
                "service": "urn:oasis:names:tc:ebxml-msg:service",
                "action": "Acknowledgment",
                "referenceParameter": null,
                "senderName": "NAV"
            }, {
                "eventDate": "2026-06-17T13:41:55.571979+02:00[Europe/Oslo]",
                "description": "Dekomprimering av melding mislykket",
                "eventData": "{}",
                "requestId": "9a63b17b-444b-4950-b439-932462533a0f",
                "readableId": "OUT.2606171341.NAVM.533a0f",
                "status": "Feil",
                "role": "Ytelsesutbetaler",
                "service": "Inntektsforesporsel",
                "action": "InntektInformasjon",
                "referenceParameter": null,
                "senderName": "NAV"
            }, {
                "eventDate": "2026-06-17T13:41:55.558518+02:00[Europe/Oslo]",
                "description": "Melding rekjøres",
                "eventData": "{}",
                "requestId": "c4c25b2e-3341-40ab-8bc1-b06269530092",
                "readableId": "OUT.2606171341.NAVM.530092",
                "status": "Advarsel",
                "role": "Ytelsesutbetaler",
                "service": "Inntektsforesporsel",
                "action": "InntektInformasjon",
                "referenceParameter": null,
                "senderName": "NAV"
            }, {
                "eventDate": "2026-06-17T13:41:55.558507+02:00[Europe/Oslo]",
                "description": "Payload mottatt via HTTP",
                "eventData": "{}",
                "requestId": "c41ded60-5702-446a-9c37-8983348049d8",
                "readableId": "OUT.2606171341.NAVM.8049d8",
                "status": "Informasjon",
                "role": "Ytelsesutbetaler",
                "service": "Inntektsforesporsel",
                "action": "InntektInformasjon",
                "referenceParameter": null,
                "senderName": "NAV"
            }, {
                "eventDate": "2026-06-17T13:41:55.553693+02:00[Europe/Oslo]",
                "description": "Payload lest fra database",
                "eventData": "{}",
                "requestId": "37b07623-6375-4b72-b818-7a5e5581b89f",
                "readableId": "OUT.2606171341.NAVM.81b89f",
                "status": "Informasjon",
                "role": "Ytelsesutbetaler",
                "service": "Inntektsforesporsel",
                "action": "InntektInformasjon",
                "referenceParameter": null,
                "senderName": "NAV"
            }, {
                "eventDate": "2026-06-17T13:41:55.544584+02:00[Europe/Oslo]",
                "description": "Payload lagret i database",
                "eventData": "{}",
                "requestId": "9237cfef-6ec1-4af5-a212-ed0d8de13d6c",
                "readableId": "OUT.2606171341.NAVM.e13d6c",
                "status": "Informasjon",
                "role": "Ytelsesutbetaler",
                "service": "Inntektsforesporsel",
                "action": "InntektInformasjon",
                "referenceParameter": null,
                "senderName": "NAV"
            }, {
                "eventDate": "2026-06-17T13:41:55.498688+02:00[Europe/Oslo]",
                "description": "Melding sendt via SMTP",
                "eventData": "{}",
                "requestId": "acd1a61d-36f8-4403-9584-22734be6d8a7",
                "readableId": "OUT.2606171341.NAVM.e6d8a7",
                "status": "Ferdigbehandlet",
                "role": "Ytelsesutbetaler",
                "service": "Inntektsforesporsel",
                "action": "InntektInformasjon",
                "referenceParameter": null,
                "senderName": "NAV"
            }
        ];
        if (status != null) {
            const code = getStatusCode(status);
            if (code != "") {
                console.log("Filtrerer på status: '"+code+"'");
                content = content.filter(function (event) {
                    return event.status == code;
                });
            }
        }
        const payload = {
                "page": 1,
                "size": 10,
                "sort": "DESC",
                "totalElements": 332,
                "content": content,
                "totalPages": 34
            }
        ;
        return [200, payload];
    });

    // Mocke kall til v1/hentlogg?:
    mock.onGet(/\/v1\/hentlogg\?/).reply((config) => {
        console.log("Mocker hentlogg:", config.url);
        const meldingsdetaljer = {
            "datoMottatt": "2026-06-17 15:30:42.90712",
            "mottakId": "2606171352navm27408",
            "messageId": "gamle-emottak-id-message",
            "role": "KontrollUtbetaler",
            "service": "BehandlerKrav",
            "action": "Svarmelding",
            "referanse": "b4617abb-40cf-4210-9039-16c5d78a1c84",
            "avsender": "NAVmottak",
            "cpaId": "nav:qass:34961",
            "status": "Ferdigbehandlet",
            "conversationId": "gamle-emottak-id-conversation",
        }
        const hendelser = [
            {
                "hendelsesdato": "2026-06-17 15:30:42.90712",
                "hendelsesbeskrivelse": "Melding mottatt fra intern avsender",
                "hendelsesdetaljer": null,
                "hendelsesid": "155",
                "statuslevel": "info"
            },
            {
                "hendelsesdato": "2026-06-17 15:30:42.937318",
                "hendelsesbeskrivelse": "Melding lagret i juridisk logg",
                "hendelsesdetaljer": "Juridisk ID: 123456",
                "hendelsesid": "136",
                "statuslevel": "info"
            },
            {
                "hendelsesdato": "2026-06-17 15:30:42.943654",
                "hendelsesbeskrivelse": "Melding pakket ut av fellesformat",
                "hendelsesdetaljer": null,
                "hendelsesid": "172",
                "statuslevel": "info"
            },
            {
                "hendelsesdato": "2026-06-17 15:30:42.94729",
                "hendelsesbeskrivelse": "XML-informasjon hentet fra melding",
                "hendelsesdetaljer": "Melding lest OK - lengde: 5678",
                "hendelsesid": "164",
                "statuslevel": "error"
            },
            {
                "hendelsesdato": "2026-06-17 15:30:42.952282",
                "hendelsesbeskrivelse": "Melding kryptert",
                "hendelsesdetaljer": "Sertifikat: ABC 123, CN=Ajhgfdsdfghgfdag f sggae a ae fdafafds, C=jhfdsdfgh, SURNAME=hhgfafgdfs, O=jhgfdafsghdg, TYPE [jdgsgfs] Algoritme: sfdmdslknfdnhnd, Sertifikat: ABC 123, CN=Ajhgfdsghdfg dgdfg gf fddg fdgfdgfdg fdg fdg dfg df fd ggdfghgfdag f sggae a ae fdafafds, C=jhfdsdfgh, SURNAME=hhgfafgdfs, O=jhgfdafsghdg, TYPE [jdgsgfs] Algoritme: sfdmdslknfdnhnd",
                "hendelsesid": "101",
                "statuslevel": "info"
            },
            {
                "hendelsesdato": "2026-06-17 15:30:42.957683",
                "hendelsesbeskrivelse": "Melding lagt på kø",
                "hendelsesdetaljer": "Kønavn: DEV.QA.SOMETHING.MY_QUEUE",
                "hendelsesid": "187",
                "statuslevel": "info"
            },
            {
                "hendelsesdato": "2026-06-17 15:30:42.968198",
                "hendelsesbeskrivelse": "Melding sendt",
                "hendelsesdetaljer": "OK",
                "hendelsesid": "154",
                "statuslevel": "ok"
            }
        ];
        const payload = {
            "meldingsdetaljer": meldingsdetaljer,
            "meldingslogg": hendelser,
            //"warning": "Fikk flere meldinger meldinger tilbake ved oppslag på 2606171352navm27408 (3 stk)!"
            "warning": null
        }
        return [200, payload];
    });

    // Mocke kall til v1/hentloggebms?:
    mock.onGet(/\/v1\/hentloggebms\?/).reply((config) => {
        console.log("Mocker hentloggebms:", config.url);
        const meldingsdetaljer = {
            "datoMottatt": "2026-06-17T15:30:42.90712+02:00[Europe/Oslo]",
            "mottakId": "IN.2606171330.rakk.b927d7",
            "requestId": "931c5b8f-7781-4d18-b924-345fb86ecd52",
            "messageId": "b4617abb-40cf-4210-9039-16c5d78a1c84",
            "role": "Fordringshaver",
            "service": "Inntektsforesporsel",
            "action": "Foresporsel",
            "referanse": null,
            "avsenderparam": "STORARTET USJENERT BJØRN KOMMUNE TEST",
            "cpaId": "nav:qass:38576",
            "status": "Ferdigbehandlet",
            "conversationId": "nye-emottak-id-conversation",
        }
        const hendelser = [
            {
                "hendelsesdato": "2026-06-17T15:01:01.794804+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Melding mottatt via SMTP",
                "hendelsesid": "1",
                "hendelsesdetaljer": "{\"senderAddress\":\"Min Kommune <min_kommune@edi.nhn.no>\",\"receiverAddress\":\"ebms@nav.no\"}",
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:01.961656+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Payload lagret i database",
                "hendelsesid": "9",
                "hendelsesdetaljer": null,
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:01.981198+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Melding lagt på kø",
                "hendelsesid": "15",
                "hendelsesdetaljer": "{\"queue_name\":\"team-emottak.smtp.in.ebxml.payload\"}",
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:01.995638+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Payload lest fra database",
                "hendelsesid": "11",
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:01.996943+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Payload mottatt via HTTP",
                "hendelsesid": "13",
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:02.016677+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Melding lest fra kø",
                "hendelsesid": "17",
                "hendelsesdetaljer": "{\"queue_name\":\"team-emottak.smtp.in.ebxml.payload\"}",
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:02.080434+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Melding validert mot CPA",
                "hendelsesid": "37",
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:02.147888+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Melding lagret i juridisk logg",
                "hendelsesid": "19",
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:02.171729+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Melding dekryptert",
                "hendelsesid": "23",
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:02.193386+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Signatursjekk vellykket",
                "hendelsesid": "29",
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:02.484754+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Feil ved utsending melding til fagsystem",
                "hendelsesid": "34",
                "hendelsesdetaljer": "{\"error_code\":\"Fatal\",\"error_message\":\"Det skjedde en feil\"}",
                "statuslevel": "error"
            }, {
                "hendelsesdato": "2026-06-17T15:01:12.484754+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Forsøker på nytt",
                "hendelsesid": "34",
                "statuslevel": "info"
            }, {
                "hendelsesdato": "2026-06-17T15:01:22.484754+02:00[Europe/Oslo]",
                "hendelsesbeskrivelse": "Melding sendt til fagsystem",
                "hendelsesid": "34",
                "statuslevel": "ok"
            }
        ];
        const payload = {
            "meldingsdetaljer": meldingsdetaljer,
            "meldingslogg": hendelser,
            //"warning": "Fikk flere meldinger meldinger tilbake ved oppslag på IN.2608281218.UNKN.19ee4c (3 stk)!"
            "warning": null
        }
        return [200, payload];
    });

    // Mocke kall til v1/hentconversationstatusebms
    mock.onGet(/\/v1\/hentconversationstatusebms/).reply((config) => {
        const url = new URL(config.url ?? '', window.location.origin);
        const statuses = url.searchParams.get('statuses') ?? '';
        const cpaId = url.searchParams.get('cpaId') ?? '';
        const service = url.searchParams.get('service') ?? '';
        const action = url.searchParams.get('action') ?? '';
        console.log("Mocker hentconversationstatusebms: " + url);
        let content = [];
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "BehandlerKrav".includes(service) && "OppgjorsMelding".includes(action)) {
            content.push({
                "createdAt": "2025-04-30T12:59:49.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2504301259.UNKN.4947c3",
                "service": "BehandlerKrav",
                "action": "OppgjorsMelding",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-04-30T12:59:50.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        if (statuses.includes("Informasjon") && "another-cpa-id".includes(cpaId) && "DialogmoteInnkalling".includes(service) && "Bekreftelse".includes(action)) {
            content.push({
                "createdAt": "2025-04-30T12:56:47.000+02:00[Europe/Oslo]",
                "readableIdList": "OUT.2504301256.NAVM.23532f",
                "service": "DialogmoteInnkalling",
                "action": "Bekreftelse",
                "cpaId": "another-cpa-id",
                "statusAt": "2025-04-30T12:56:47.000+02:00[Europe/Oslo]",
                "latestStatus": "Informasjon"
            })
        }
        if (statuses.includes("Feil") && "test-cpa-id".includes(cpaId) && "ForesporselFraSaksbehandler".includes(service) && "Foresporsel".includes(action)) {
            content.push({
                "createdAt": "2025-04-30T12:52:45.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2504301252.UNKN.c885f9,IN.2504301254.UNKN.13b2cd,OUT.2504301258.NAVM.ec27e9",
                "service": "ForesporselFraSaksbehandler",
                "action": "Foresporsel",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-04-30T12:58:49.000+02:00[Europe/Oslo]",
                "latestStatus": "Feil",
                "errorDescription": "Feil ved lagring melding på kø"
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "BehandlerKrav".includes(service) && "Svarmelding".includes(action)) {
            content.push({
                "createdAt": "2025-04-31T12:59:49.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2504311259.UNKN.4947c4",
                "service": "BehandlerKrav",
                "action": "Svarmelding",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-04-31T12:59:50.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet",
                "errorDescription": null
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "another-cpa-id".includes(cpaId) && "HarBorgerEgenandelFritak".includes(service) && "EgenandelForesporsel".includes(action)) {
            content.push({
                "createdAt": "2025-04-31T12:56:47.000+02:00[Europe/Oslo]",
                "readableIdList": "OUT.2504311256.NAVM.23532f",
                "service": "HarBorgerEgenandelFritak",
                "action": "EgenandelForesporsel",
                "cpaId": "another-cpa-id",
                "statusAt": "2025-04-31T12:56:47.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "HarBorgerFrikort".includes(service) && "EgenandelForesporsel".includes(action)) {
            content.push({
                "createdAt": "2025-04-31T12:52:45.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2504311252.UNKN.c885f9,IN.2504311254.UNKN.13b2cd,OUT.2504311258.NAVM.ec27e9",
                "service": "HarBorgerFrikort",
                "action": "EgenandelForesporsel",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-04-31T12:58:49.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "HarBorgerFrikortMengde".includes(service) && "EgenandelForesporsel".includes(action)) {
            content.push({
                "createdAt": "2025-05-30T12:59:49.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2505301259.UNKN.4947c3",
                "service": "HarBorgerFrikortMengde",
                "action": "EgenandelForesporsel",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-05-30T12:59:50.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        if (statuses.includes("Informasjon") && "another-cpa-id".includes(cpaId) && "HenvendelseFraLege".includes(service) && "Bekreftelse".includes(action)) {
            content.push({
                "createdAt": "2025-05-30T12:56:47.000+02:00[Europe/Oslo]",
                "readableIdList": "OUT.2505301256.NAVM.23532f",
                "service": "HenvendelseFraLege",
                "action": "Bekreftelse",
                "cpaId": "another-cpa-id",
                "statusAt": "2025-05-30T12:56:47.000+02:00[Europe/Oslo]",
                "latestStatus": "Informasjon",
                "errorDescription": null
            })
        }
        if (statuses.includes("Feil") && "test-cpa-id".includes(cpaId) && "Inntektsforesporsel".includes(service) && "InntektInformasjon".includes(action)) {
            content.push({
                "createdAt": "2025-05-30T12:52:45.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2505301252.UNKN.c885f9,IN.2505301254.UNKN.13b2cd,OUT.2505301258.NAVM.ec27e9",
                "service": "Inntektsforesporsel",
                "action": "InntektInformasjon",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-05-30T12:58:49.000+02:00[Europe/Oslo]",
                "latestStatus": "Feil",
                "errorDescription": "Feil ved lesing melding fra kø"
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "Legemelding".includes(service) && "Legeerklaring".includes(action)) {
            content.push({
                "createdAt": "2025-06-30T12:59:49.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2506301259.UNKN.4947c3",
                "service": "Legemelding",
                "action": "Legeerklaring",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-06-30T12:59:50.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        if (statuses.includes("Informasjon") && "another-cpa-id".includes(cpaId) && "OppgjorsKontroll".includes(service) && "Oppgjorskrav".includes(action)) {
            content.push({
                "createdAt": "2025-06-30T12:56:47.000+02:00[Europe/Oslo]",
                "readableIdList": "OUT.2506301256.NAVM.23532f",
                "service": "OppgjorsKontroll",
                "action": "Oppgjorskrav",
                "cpaId": "another-cpa-id",
                "statusAt": "2025-06-30T12:56:47.000+02:00[Europe/Oslo]",
                "latestStatus": "Informasjon",
                "errorDescription": null
            })
        }
        if (statuses.includes("Feil") && "test-cpa-id".includes(cpaId) && "PasientlisteForesporsel".includes(service) && "Pasientliste".includes(action)) {
            content.push({
                "createdAt": "2025-06-30T12:52:45.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2506301252.UNKN.c885f9,IN.2506301254.UNKN.13b2cd,OUT.2506301258.NAVM.ec27e9",
                "service": "PasientlisteForesporsel",
                "action": "Pasientliste",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-06-30T12:58:49.000+02:00[Europe/Oslo]",
                "latestStatus": "Feil",
                "errorDescription": "Validering mot CPA mislykket"
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "BehandlerKrav".includes(service) && "Svarmelding".includes(action)) {
            content.push({
                "createdAt": "2025-04-30T12:59:49.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2504301259.UNKN.4947c3",
                "service": "BehandlerKrav",
                "action": "Svarmelding",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-04-30T12:59:50.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        if (statuses.includes("Informasjon") && "another-cpa-id".includes(cpaId) && "DialogmoteInnkalling".includes(service) && "MoteInnkalling".includes(action)) {
            content.push({
                "createdAt": "2025-04-30T12:56:47.000+02:00[Europe/Oslo]",
                "readableIdList": "OUT.2504301256.NAVM.23532f",
                "service": "DialogmoteInnkalling",
                "action": "MoteInnkalling",
                "cpaId": "another-cpa-id",
                "statusAt": "2025-04-30T12:56:47.000+02:00[Europe/Oslo]",
                "latestStatus": "Informasjon"
            })
        }
        if (statuses.includes("Feil") && "test-cpa-id".includes(cpaId) && "ForesporselFraSaksbehandler".includes(service) && "Foresporsel".includes(action)) {
            content.push({
                "createdAt": "2025-04-30T12:52:45.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2504301252.UNKN.c885f9,IN.2504301254.UNKN.13b2cd,OUT.2504301258.NAVM.ec27e9",
                "service": "ForesporselFraSaksbehandler",
                "action": "Foresporsel",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-04-30T12:58:49.000+02:00[Europe/Oslo]",
                "latestStatus": "Feil",
                "errorDescription": "Feil ved lagring payload i database"
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "BehandlerKrav".includes(service) && "Svarmelding".includes(action)) {
            content.push({
                "createdAt": "2025-04-31T12:59:49.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2504311259.UNKN.4947c4",
                "service": "BehandlerKrav",
                "action": "Svarmelding",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-04-31T12:59:50.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "another-cpa-id".includes(cpaId) && "HarBorgerEgenandelFritak".includes(service) && "Svar".includes(action)) {
            content.push({
                "createdAt": "2025-04-31T12:56:47.000+02:00[Europe/Oslo]",
                "readableIdList": "OUT.2504311256.NAVM.23532f",
                "service": "HarBorgerEgenandelFritak",
                "action": "Svar",
                "cpaId": "another-cpa-id",
                "statusAt": "2025-04-31T12:56:47.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet",
                "errorDescription": null
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "HarBorgerFrikort".includes(service) && "Svar".includes(action)) {
            content.push({
                "createdAt": "2025-04-31T12:52:45.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2504311252.UNKN.c885f9,IN.2504311254.UNKN.13b2cd,OUT.2504311258.NAVM.ec27e9",
                "service": "HarBorgerFrikort",
                "action": "Svar",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-04-31T12:58:49.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet",
                "errorDescription": null
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "HarBorgerFrikortMengde".includes(service) && "Svar".includes(action)) {
            content.push({
                "createdAt": "2025-05-30T12:59:49.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2505301259.UNKN.4947c3",
                "service": "HarBorgerFrikortMengde",
                "action": "Svar",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-05-30T12:59:50.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        if (statuses.includes("Informasjon") && "another-cpa-id".includes(cpaId) && "HenvendelseFraLege".includes(service) && "Henvendelse".includes(action)) {
            content.push({
                "createdAt": "2025-05-30T12:56:47.000+02:00[Europe/Oslo]",
                "readableIdList": "OUT.2505301256.NAVM.23532f",
                "service": "HenvendelseFraLege",
                "action": "Henvendelse",
                "cpaId": "another-cpa-id",
                "statusAt": "2025-05-30T12:56:47.000+02:00[Europe/Oslo]",
                "latestStatus": "Informasjon"
            })
        }
        if (statuses.includes("Feil") && "test-cpa-id".includes(cpaId) && "Inntektsforesporsel".includes(service) && "Foresporsel".includes(action)) {
            content.push({
                "createdAt": "2025-05-30T12:52:45.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2505301252.UNKN.c885f9,IN.2505301254.UNKN.13b2cd,OUT.2505301258.NAVM.ec27e9",
                "service": "Inntektsforesporsel",
                "action": "Foresporsel",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-05-30T12:58:49.000+02:00[Europe/Oslo]",
                "latestStatus": "Feil",
                "errorDescription": "Dekryptering av melding mislykket"
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "Legemelding".includes(service) && "Legeerklaring".includes(action)) {
            content.push({
                "createdAt": "2025-06-30T12:59:49.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2506301259.UNKN.4947c3",
                "service": "Legemelding",
                "action": "Legeerklaring",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-06-30T12:59:50.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        if (statuses.includes("Informasjon") && "another-cpa-id".includes(cpaId) && "OppgjorsKontroll".includes(service) && "Oppgjorskrav".includes(action)) {
            content.push({
                "createdAt": "2025-06-30T12:56:47.000+02:00[Europe/Oslo]",
                "readableIdList": "OUT.2506301256.NAVM.23532f",
                "service": "OppgjorsKontroll",
                "action": "Oppgjorskrav",
                "cpaId": "another-cpa-id",
                "statusAt": "2025-06-30T12:56:47.000+02:00[Europe/Oslo]",
                "latestStatus": "Informasjon"
            })
        }
        if (statuses.includes("Feil") && "test-cpa-id".includes(cpaId) && "PasientlisteForesporsel".includes(service) && "StartAbonnement".includes(action)) {
            content.push({
                "createdAt": "2025-06-30T12:52:45.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2506301252.UNKN.c885f9,IN.2506301254.UNKN.13b2cd,OUT.2506301258.NAVM.ec27e9",
                "service": "PasientlisteForesporsel",
                "action": "StartAbonnement",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-06-30T12:58:49.000+02:00[Europe/Oslo]",
                "latestStatus": "Feil",
                "errorDescription": "Signatursjekk mislykket"
            })
        }
        if (statuses.includes("Ferdigbehandlet") && "test-cpa-id".includes(cpaId) && "BehandlerKrav".includes(service) && "OppgjorsMelding".includes(action)) {
            content.push({
                "createdAt": "2025-04-30T12:59:49.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2504301259.UNKN.4947c3",
                "service": "BehandlerKrav",
                "action": "OppgjorsMelding",
                "cpaId": "test-cpa-id",
                "statusAt": "2025-04-30T12:59:50.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        if (statuses.includes("Informasjon") && "another-cpa-id".includes(cpaId) && "DialogmoteInnkalling".includes(service) && "MoteInnkalling".includes(action)) {
            content.push({
                "createdAt": "2025-04-30T12:56:47.000+02:00[Europe/Oslo]",
                "readableIdList": "OUT.2504301256.NAVM.23532f",
                "service": "DialogmoteInnkalling",
                "action": "MoteInnkalling",
                "cpaId": "another-cpa-id",
                "statusAt": "2025-04-30T12:56:47.000+02:00[Europe/Oslo]",
                "latestStatus": "Informasjon"
            })
        }
        // Page:
        const size = parseInt(url.searchParams.get('size') ?? ""+content.length);
        const page = parseInt(url.searchParams.get('page') ?? "1");
        if (page != 1) {
            content = [];
            content.push({
                "createdAt": "2026-01-01T12:59:49.000+02:00[Europe/Oslo]",
                "readableIdList": "IN.2601011259.UNKN.12345",
                "service": "BehandlerKrav",
                "action": "OppgjorsMelding",
                "cpaId": "ny-side-cpa-id",
                "statusAt": "2026-01-01T12:59:50.000+02:00[Europe/Oslo]",
                "latestStatus": "Ferdigbehandlet"
            })
        }
        let totalElements = content.length + (page-1)*size;
        let totalPages = 1;
        if (content.length > size) {
            const stoppIndex = size * page;
            const startIndex = stoppIndex - size;
            content = content.slice(startIndex, stoppIndex);
            totalPages = 2;
        }
        const payload = {
            "page": page,
            "size": content.length,
            "sort": "ASC",
            "totalElements": totalElements,
            "content": content,
            "totalPages": totalPages
        };
        return [200, payload];
    });

    // Mocke kall til v1/hentcpaliste:
    mock.onGet(/\/v1\/hentcpaliste/).reply((config) => {
        console.log("Mocker hentcpaliste:", config.url);
        let cpaListe = [];
        cpaListe.push({
            partnerName: "Partner1",
            partnerSubjectDN: "Partner 1 - Gågata 2, Oslo",
            partnerID: "11111",
            herID: "12345",
            orgNummer: "123.123.123",
            cpaID: "CPA_ID 1",
            navCppID: "navCppID 1",
            partnerCppID: "partnerCppID 1",
            partnerEndpoint: "http://endpoint.com/1",
            komSystem: "KomSystem",
            lastUsed: "2026-03-03 11:18:02",
            lastUsedEbms: "2026-05-15 00:07:12",
        });
        cpaListe.push({
            partnerName: "Partner2",
            partnerSubjectDN: "Partner 2 - Hagegata 4, Fredrikstad",
            partnerID: "222",
            herID: "23456",
            orgNummer: "222.222.222",
            cpaID: "CPA_ID 2",
            navCppID: "navCppID 2",
            partnerCppID: "partnerCppID 2",
            partnerEndpoint: "https://endpoint.com/2",
            komSystem: "Annet KomSystem",
            lastUsed: null,
            lastUsedEbms: "2026-05-15 00:07:12",
        });
        cpaListe.push({
            partnerName: "Partner3",
            partnerSubjectDN: "Partner 3 - Fiskerigata 1, Molde",
            partnerID: "22222",
            herID: "34567",
            orgNummer: "001.123.123",
            cpaID: "CPA_ID 3",
            navCppID: "navCppID 3",
            partnerCppID: "partnerCppID 3",
            partnerEndpoint: "https://endepunkt.no/3",
            komSystem: "Enda et system",
            lastUsed: "2025-12-12 22:18:02",
            lastUsedEbms: null,
        });
        const payload = {
            partnerCpaListe: cpaListe,
            totalNumberOfEntries: 3,
        };
        return [200, payload];
    });

    // Mocke kall til v1/hentpartnerliste:
    mock.onGet(/\/v1\/hentpartnerliste/).reply((config) => {
        console.log("Mocker hentpartnerliste:", config.url);
        let partnerListe = [];
        partnerListe.push({
            "partnerName": "Apotek ABC",
            "partnerID": "33221",
            "herID": "131313",
            "orgNummer": "919191919",
            "komSystem": "FarmaItIs",
            "cpaListe": [
                {
                    "partnerSubjectDN": "OID.2.5.4.97=NTRNO-919191919, CN=APOTEK ABC, OU=ER:NO-919191919-APOTEK, O=MITT APOTEK AS, C=NO",
                    "cpaID": "nav:65432",
                    "navCppID": "nav:cpp:001",
                    "partnerCppID": "nav.A123456.20260101010101",
                    "partnerEndpoint": "apotek_abc@edi.nhn.no",
                    "lastUsed": "2026-06-17 09:12:12",
                    "lastUsedEbms": "2026-06-17 14:59:16"
                }
            ]
        });
        partnerListe.push({
            "partnerName": "TANNLEGEHUSET",
            "partnerID": "32111",
            "herID": "121212",
            "orgNummer": "993992991",
            "komSystem": "ItsDental",
            "cpaListe": [
                {
                    "partnerSubjectDN": "SERIALNUMBER=993993993, CN=TANNLEGEHUSET, O=TANNLEGEHUSET, C=NO",
                    "cpaID": "nav:11122",
                    "navCppID": "nav:cpp:002",
                    "partnerCppID": "nav.B112233.20250101010101",
                    "partnerEndpoint": "tannlegehuset@edi.nhn.no",
                    "lastUsed": "2026-06-16 15:15:14",
                    "lastUsedEbms": null
                },
                {
                    "partnerSubjectDN": "OID.2.5.4.97=NTRNO-993993993, CN=TANNLEGEHUSET, O=TANNLEGEHUSET, C=NO",
                    "cpaID": "nav:11133",
                    "navCppID": "nav:cpp:003",
                    "partnerCppID": "nav.B112233.20250101010202",
                    "partnerEndpoint": "tannlegehuset@edi.nhn.no",
                    "lastUsed": null,
                    "lastUsedEbms": null
                }
            ]
        });
        partnerListe.push({
            "partnerName": "ET LEGESENTER",
            "partnerID": "32100",
            "herID": "111111",
            "orgNummer": "994995996",
            "komSystem": "DoctorsOffice",
            "cpaListe": []
        });
        const payload = {
            partnerListe: partnerListe,
            totalNumberOfEntries: 3,
        };
        return [200, payload];
    });

    // Mocke kall til v1/hentabonnementliste:
    mock.onGet(/\/v1\/hentabonnementliste/).reply((config) => {
        console.log("Mocker hentabonnementliste:", config.url);
        let abonnementliste = [
            {
                "partnerNavn": "SERIALNUMBER=123456789, CN=Noe AS, O=Noe AS, C=NO",
                "partnerOrgnr": "123456789",
                "partnerHerId": "987654321",
                "endretDato": "2014-11-19 14:13:39",
                "sluttDato": null,
                "tssId": "80000654321",
                "behandlerInfo": {
                    "fornavn": "Fornavn",
                    "etternavn": "Etternavn",
                    "hpr": "",
                    "herId": "12345"
                },
                "partnerId": "11111",
                "abId": 100
            }, {
                "partnerNavn": "HELSEPLATTFORMEN AS TEST",
                "partnerOrgnr": "922922922",
                "partnerHerId": "81818181",
                "endretDato": "2021-01-01 15:16:17",
                "sluttDato": null,
                "tssId": "80000345678",
                "behandlerInfo": {
                    "fornavn": "Olaf",
                    "etternavn": "Med A",
                    "hpr": "9999999",
                    "herId": "8888888"
                },
                "partnerId": "33333",
                "abId": 3000
            }, {
                "partnerNavn": "Partner uten BehandlerInfo",
                "partnerOrgnr": "500000000",
                "partnerHerId": "8000000",
                "endretDato": "2023-05-03 12:13:14",
                "sluttDato": null,
                "tssId": "80000011111",
                "behandlerInfo": null,
                "partnerId": "22222",
                "abId": 201
            }, {
                "partnerNavn": "Partner uten fornavn, med HPR",
                "partnerOrgnr": "500000000",
                "partnerHerId": "8000000",
                "endretDato": "2023-05-03 12:13:14",
                "sluttDato": null,
                "tssId": "80000011111",
                "behandlerInfo": {
                    "fornavn": "",
                    "etternavn": "Sprellman",
                    "hpr": "777",
                    "herId": ""
                },
                "partnerId": "44444",
                "abId": 202
            }
        ];
        const payload = {
            abonnementListe: abonnementliste,
            totalNumberOfEntries: 4,
        };

        return [200, payload];
    });

    // Mocke kall til v1/hentretrymeldinger:
    mock.onGet(/\/v1\/hentretrymeldinger/).reply((config) => {
        console.log("Mocker hentretrymeldinger:", config.url);
        let retryMeldinger = [
            {
                "requestId": "931c5b8f-7781-4d18-b924-345fb86ecd52",
                "timestamp": "1794614601355",
                "senderAddress": "min@epost.no",
                "retryCount": "30",
                "retryReason": "Sertifikat revokert: serienummer <11832151761538980150229132> revokert med reason <CERTIFICATE_HOLD> at <Thu Aug 27 08:41:20 GMT 2026>",
                "retryableAfter": "2026-11-16T18:30:42.90712+02:00[Europe/Oslo]",
                "message": {
                    "datoMottatt": "2026-11-17T18:30:42.90712+02:00[Europe/Oslo]",
                    "mottakId": "IN.2606171330.rakk.b927d7",
                    "requestId": "931c5b8f-7781-4d18-b924-345fb86ecd52",
                    "messageId": "b4617abb-40cf-4210-9039-16c5d78a1c84",
                    "role": "Fordringshaver",
                    "service": "Inntektsforesporsel",
                    "action": "Foresporsel",
                    "refparam": "En referanse",
                    "avsenderparam": "min@epost.no",
                    "cpaId": "nav:qass:38576",
                    "status": null,
                    "conversationId": "nye-emottak-id-conversation",
                }
            }, {
                "requestId": "a79bf82a-a197-497b-baf4-241e14a8aeee",
                "timestamp": "1794624601355",
                "senderAddress": "din@epost.no",
                "retryCount": "2",
                "retryReason": "Role Fordringshaver matcher ikke service Inntektsforesporsel for party SKIEN KOMMUNE, pleie og omsorg",
                "retryableAfter": "2026-11-17T17:30:42.000+02:00[Europe/Oslo]",
                "message": {
                    "datoMottatt": "2026-11-17T15:30:42.90712+02:00[Europe/Oslo]",
                    "mottakId": "OUT.2606171330.NAVM.b927d7",
                    "requestId": "a79bf82a-a197-497b-baf4-241e14a8aeee",
                    "messageId": "2a8b3ab2-ef26-48cb-8924-f02a2a87b15d",
                    "role": "Ytelsesutbetaler",
                    "service": "urn:oasis:names:tc:ebxml-msg:service",
                    "action": "Acknowledgment",
                    "refparam": null,
                    "avsenderparam": "din@epost.no",
                    "cpaId": "nav:qass:38576",
                    "status": null,
                    "conversationId": "nye-emottak-id-conversation",
                }
            }, {
                "requestId": "7fa4d766-24bb-4f9e-af02-97126676b944",
                "timestamp": "1794634601355",
                "senderAddress": "skien@kommune.no",
                "retryCount": "7",
                "retryReason": "Role Fordringshaver matcher ikke service Inntektsforesporsel for party SKIEN KOMMUNE, pleie og omsorg",
                "retryableAfter": "2026-11-17T17:30:42.000+02:00[Europe/Oslo]",
                "message": null
            }
        ];
        const payload = {
            retryMessages: retryMeldinger,
            warning: "Dette er en warning!\nEn ny linje.",
        };

        return [200, payload];
    });
}

function getStatusCode(status: string): string {
    switch (status) {
        case "Meldingen er under behandling": return "Informasjon";
        case "Advarsel under behandling av meldingen": return "Advarsel";
        case "Meldingen feilet under behandling": return "Feil";
        case "Meldingen er ferdigbehandlet": return "Ferdigbehandlet";
        default: return "";
    }
}