package no.nav.emottak

import ch.qos.logback.classic.Level
import ch.qos.logback.classic.Logger
import ch.qos.logback.classic.spi.ILoggingEvent
import ch.qos.logback.core.read.ListAppender
import com.auth0.jwk.JwkProviderBuilder
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule
import com.fasterxml.jackson.module.kotlin.registerKotlinModule
import io.kotest.core.spec.style.DescribeSpec
import io.kotest.matchers.collections.shouldContain
import io.kotest.matchers.shouldBe
import io.kotest.matchers.shouldNotBe
import io.kotest.matchers.string.shouldContain
import io.kotest.matchers.string.shouldNotContain
import io.kotest.matchers.types.shouldBeInstanceOf
import io.ktor.client.HttpClient
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.plugins.HttpRequestTimeoutException
import io.ktor.client.request.get
import io.ktor.client.request.header
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.client.statement.bodyAsText
import io.ktor.client.statement.readRawBytes
import io.ktor.http.ContentType
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.TextContent
import io.ktor.http.contentType
import io.ktor.http.fullPath
import io.ktor.http.headersOf
import io.ktor.serialization.jackson.jackson
import io.ktor.serialization.kotlinx.json.json
import io.ktor.server.application.install
import io.ktor.server.auth.authenticate
import io.ktor.server.plugins.contentnegotiation.ContentNegotiation
import io.ktor.server.routing.route
import io.ktor.server.routing.routing
import io.ktor.server.testing.ApplicationTestBuilder
import io.ktor.server.testing.testApplication
import io.ktor.utils.io.InternalAPI
import io.mockk.clearMocks
import io.mockk.coEvery
import io.mockk.coVerify
import io.mockk.mockk
import io.mockk.slot
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json
import no.nav.emottak.application.api.LENIENT_JSON_PARSER
import no.nav.emottak.application.api.ebmsAsyncUrl
import no.nav.emottak.application.api.hentAbonnementListe
import no.nav.emottak.application.api.hentCPAListe
import no.nav.emottak.application.api.hentConversationStatusEbms
import no.nav.emottak.application.api.hentCpa
import no.nav.emottak.application.api.hentFeilstatistikk
import no.nav.emottak.application.api.hentHendelser
import no.nav.emottak.application.api.hentHendelserEbms
import no.nav.emottak.application.api.hentLogg
import no.nav.emottak.application.api.hentLoggEbms
import no.nav.emottak.application.api.hentMeldinger
import no.nav.emottak.application.api.hentMeldingerEbms
import no.nav.emottak.application.api.hentPartnerListe
import no.nav.emottak.application.api.hentRetryMeldinger
import no.nav.emottak.application.api.hentRollerServicesAction
import no.nav.emottak.application.api.stoppRetryMeldinger
import no.nav.emottak.application.setupAuth
import no.nav.emottak.model.CpaListe
import no.nav.emottak.model.MessageLogData
import no.nav.emottak.model.Page
import no.nav.emottak.model.PartnerCpaListe
import no.nav.emottak.model.PartnerCpaListeData
import no.nav.emottak.model.PartnerListe
import no.nav.emottak.model.PartnerListeData
import no.nav.emottak.model.RetryMessageData
import no.nav.emottak.model.dto.EventDto
import no.nav.emottak.model.dto.FindByUuidRequestDto
import no.nav.emottak.model.dto.toMottakIdInfo
import no.nav.emottak.services.MessageQueryService
import no.nav.emottak.services.RetryConsumerDisabledException
import no.nav.emottak.services.RetryMessageReadException
import no.nav.emottak.services.RetryQueueKafkaReaderService
import no.nav.emottak.services.RetryReadTimeoutException
import org.apache.kafka.common.errors.TimeoutException
import java.io.IOException
import java.nio.file.Paths
import kotlin.uuid.Uuid

@InternalAPI
class MeldingerApiSpek :
    DescribeSpec(
        {
            lateinit var messageQueryService: MessageQueryService
            lateinit var mockHttpClient: HttpClient
            lateinit var mockKafkaService: RetryQueueKafkaReaderService

            beforeSpec {
                messageQueryService = mockk()
                mockKafkaService = mockk()

                val msgList = getMessages()
                coEvery {
                    messageQueryService.meldinger(any(), any(), any(), any(), any(), any(), any(), any(), any(), any(), any())
                } returns
                    Page(1, msgList.size, "DESC", msgList.size.toLong(), msgList)

                val eventsList = getEvents()
                coEvery {
                    messageQueryService.hendelser(any(), any(), any(), any(), any(), any(), any())
                } returns
                    Page(1, eventsList.size, "DESC", eventsList.size.toLong(), eventsList)

                coEvery { messageQueryService.messagelogg(any()) } returns getMessageLogg()
                coEvery { messageQueryService.messagecpa(any()) } returns getMessageCpa()
                coEvery { messageQueryService.mottakid(any()) } returns getMottakIdInfo()
                coEvery { messageQueryService.feilstatistikk(any(), any()) } returns getFeilStatistikkInfo()
                coEvery { messageQueryService.cpaliste(any()) } returns getCPAListe()
                coEvery { messageQueryService.partnerliste(any()) } returns getCPAListe()
                coEvery { messageQueryService.abonnementListe() } returns getAbonnementListe()

                val restBackendMock =
                    MockEngine { request ->
                        with(request.url.fullPath) {
                            when {
                                contains("filter-values") ->
                                    respond(
                                        content =
                                            """{"roles":
                                            |["Role1","ROLE_2","Role 3"],"services":
                                            |["BehandlerKrav","HarBorgerFrikort","Inntektsforesporsel"],
                                            |"actions":["Acknowledgment","Foresporsel"],"refreshedAt":"2025-11-19T14:12:26.789263Z"}
                                            """.trimMargin(),
                                        status = HttpStatusCode.OK,
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                                contains("message-details/") && contains("/events") ->
                                    respond(
                                        content =
                                            """[
                                            |{"eventDate":"2025-11-19T15:11:59.667195+01:00[Europe/Oslo]","eventDescription":"Melding mottatt via HTTP","eventId":"5","eventData":"","eventStatus":"Informasjon"},
                                            |{"eventDate":"2025-11-19T15:11:59.698177+01:00[Europe/Oslo]","eventDescription":"Melding validert mot CPA","eventId":"37","eventData":"","eventStatus":"Informasjon"}]
                                            """.trimMargin(),
                                        status = HttpStatusCode.OK,
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                                contains("message-details/bulk") -> {
                                    request.method shouldBe HttpMethod.Post
                                    val request =
                                        Json.decodeFromString<FindByUuidRequestDto>(
                                            request.body.shouldBeInstanceOf<TextContent>().text,
                                        )
                                    respond(
                                        content =
                                            Json.encodeToString(
                                                getBulkMessageDetails(request.ids),
                                            ),
                                        status = HttpStatusCode.OK,
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                                }
                                contains("message-details/") ->
                                    respond(
                                        content =
                                            """[{"receivedDate":"2025-11-19T15:11:59.646898+01:00[Europe/Oslo]",
                                            |"readableId":"IN.2511191511.UNKN.123",
                                            |"requestId":"2af3496a-8d33-4af0-ab3e-fa1da4cd193e",
                                            |"role":"Utleverer",
                                            |"service":"HarBorgerEgenandelFritak",
                                            |"action":"EgenandelForesporsel",
                                            |"referenceParameter":"123",
                                            |"senderName":"Unknown",
                                            |"cpaId":"nav:qass:123",
                                            |"status":"Meldingen er ferdigbehandlet",
                                            |"conversationId":"1",
                                            |"messageId":"2"}]
                                            """.trimMargin(),
                                        status = HttpStatusCode.OK,
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                                contains("message-details?") ->
                                    respond(
                                        content = """{"page":1,"size":10,"sort":"DESC","totalElements":0,"content":[],"totalPages":1}""",
                                        status = HttpStatusCode.OK,
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                                contains("events?") -> {
                                    var c = "[]"
                                    var a = 0
                                    if (request.url.fullPath.contains("&status=")) {
                                        val status =
                                            request.url.fullPath
                                                .split("&status=")[1]
                                                .split("&")[0]
                                        if (status != "") {
                                            a = 1
                                            c = "[" +
                                                "{\"eventDate\":\"2026-11-09T13:22:59.943350+01:00[Europe/Oslo]\"," +
                                                "\"description\":\"Melding lest fra kø\"," +
                                                "\"status\":\"$status\"," +
                                                "\"eventData\":\"\"," +
                                                "\"requestId\":\"a79bf82a-a197-497b-baf4-241e14a8aeee\"," +
                                                "\"readableId\":\"OUT.2606171341.NAVM.a8aeee\"," +
                                                "\"role\":\"Sykmelder\"," +
                                                "\"service\":\"Sykmelding\"," +
                                                "\"action\":\"Svar\"," +
                                                "\"referenceParameter\":null," +
                                                "\"senderName\":\"NAV\"}" +
                                                "]"
                                        }
                                    }
                                    respond(
                                        content = """{"page":1,"size":10,"sort":"DESC","totalElements":$a,"content":$c,"totalPages":1}""",
                                        status = HttpStatusCode.OK,
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                                }
                                contains("cpa/timestamps/last_used") ->
                                    respond(
                                        // Returned timestamps are in UTC:
                                        content =
                                            """{"nav:qass:25695":null,
                                            |"nav:qass:25696":"2025-11-24T07:30:48Z",
                                            |"nav:qass:30358":"2025-11-21T23:57:20Z",
                                            |"nav:autotest:1160":null}
                                            """.trimMargin(),
                                        status = HttpStatusCode.OK,
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                                contains("conversation-status") ->
                                    respond(
                                        content =
                                            """{"page":1,"size":3,"sort":"ASC","totalElements":3,"content":[
                                                |{"createdAt":"2025-04-30T12:59:49+02:00[Europe/Oslo]","readableIdList":"IN.2504301259.UNKN.4947c3","service":"another-service","cpaId":"test-cpa-id","statusAt":"2025-04-30T12:59:50+02:00[Europe/Oslo]","latestStatus":"Ferdigbehandlet"},
                                                |{"createdAt":"2025-04-30T12:56:47+02:00[Europe/Oslo]","readableIdList":"OUT.2504301256.NAVM.23532f","service":"test-service","cpaId":"another-cpa-id","statusAt":"2025-04-30T12:56:47+02:00[Europe/Oslo]","latestStatus":"Informasjon"},
                                                |{"createdAt":"2025-04-30T12:52:45+02:00[Europe/Oslo]","readableIdList":"IN.2504301252.UNKN.c885f9,IN.2504301254.UNKN.13b2cd,OUT.2504301258.NAVM.ec27e9","service":"test-service","cpaId":"test-cpa-id","statusAt":"2025-04-30T12:58:49+02:00[Europe/Oslo]","latestStatus":"Feil"}]
                                                |,"totalPages":1}
                                            """.trimMargin(),
                                        status = HttpStatusCode.OK,
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                                contains("/api/retry/skip") ->
                                    respond(
                                        status = HttpStatusCode.OK,
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                        content =
                                            if (request.method == HttpMethod.Get) {
                                                "[]"
                                            } else {
                                                """{"invalidRequestIds":[],"alreadySkippingIds":[]}"""
                                            },
                                    )
                                else ->
                                    respond(
                                        content = """{ "status":"bad_request" }""",
                                        status = HttpStatusCode.BadRequest,
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                            }
                        }
                    }
                mockHttpClient =
                    HttpClient(restBackendMock) {
                        install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                    }
            }

            beforeEach {
                clearMocks(mockKafkaService)
            }

            describe("Authentication tests") {

                it("Should return 401 Unauthorized (messageQueryService)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        with(client.get("/v1/hentmeldinger")) {
                            this.status shouldBe HttpStatusCode.Unauthorized
                        }
                    }
                }

                it("Should return 401 Unauthorized (mockHttpClient GET)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        with(client.get("/v1/hentmeldingerebms")) {
                            this.status shouldBe HttpStatusCode.Unauthorized
                        }
                    }
                }

                it("Should return 401 Unauthorized (mockHttpClient POST)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        with(client.post("/v1/stoppretrymeldinger")) {
                            this.status shouldBe HttpStatusCode.Unauthorized
                        }
                    }
                }

                it("Should return 401 Unauthorized (mockKafkaService)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        with(client.get("/v1/hentretrymeldinger?retning=in")) {
                            this.status shouldBe HttpStatusCode.Unauthorized
                            coVerify(exactly = 0) { mockKafkaService.hentRetryMeldinger(any()) }
                        }
                    }
                }

                it("Should return 200 OK (hentmeldinger)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentmeldinger?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10")
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 200 OK (hentmeldingerebms)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentmeldingerebms?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10")
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 200 OK (henthendelser)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/henthendelser?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10")
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 200 OK (henthendelserebms)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/henthendelserebms?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10")
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 200 OK (hentlogg)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentlogg?mottakId=123456789012345678901")
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 200 OK (hentloggebms - readableId)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentloggebms?id=IN.2511191511.UNKN.123")
                        response.status shouldBe HttpStatusCode.OK

                        val msg = Json.decodeFromString<MessageLogData>(String(response.readRawBytes()))
                        msg.meldingsdetaljer shouldNotBe null
                        msg.meldingsdetaljer!!.mottakId shouldBe "IN.2511191511.UNKN.123"
                        msg.meldingsdetaljer.messageId shouldBe "2"
                        msg.meldingsdetaljer.requestId shouldBe "2af3496a-8d33-4af0-ab3e-fa1da4cd193e"
                        msg.meldingslogg.size shouldBe 2
                        msg.meldingslogg[0].hendelsesbeskrivelse shouldBe "Melding mottatt via HTTP"
                        msg.meldingslogg[1].hendelsesbeskrivelse shouldBe "Melding validert mot CPA"
                    }
                }

                it("Should return 200 OK (hentloggebms - requestId)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentloggebms?id=2af3496a-8d33-4af0-ab3e-fa1da4cd193e")
                        response.status shouldBe HttpStatusCode.OK

                        val msg = Json.decodeFromString<MessageLogData>(String(response.readRawBytes()))
                        msg.meldingsdetaljer shouldNotBe null
                        msg.meldingsdetaljer!!.mottakId shouldBe "IN.2511191511.UNKN.123"
                        msg.meldingsdetaljer.messageId shouldBe "2"
                        msg.meldingsdetaljer.requestId shouldBe "2af3496a-8d33-4af0-ab3e-fa1da4cd193e"
                        msg.meldingslogg.size shouldBe 2
                        msg.meldingslogg[0].hendelsesbeskrivelse shouldBe "Melding mottatt via HTTP"
                        msg.meldingslogg[1].hendelsesbeskrivelse shouldBe "Melding validert mot CPA"
                    }
                }

                it("Should return 200 OK (hentcpa)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentcpa?cpaid=nav:qass:30823")
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 401 Unauthorized when appId not allowed") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentmeldinger", "5", "1")
                        response.status shouldBe HttpStatusCode.Unauthorized
                    }
                }

                it("Should return 200 OK (hentfeilstatistikk)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentfeilstatistikk?fromDate=01-10-2021 10:10:10&toDate=03-10-2021 11:10:10")
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 206 Partial Content (hentcpaliste) when ebms fails to deliver lastused-timestamps") {
                    val newRestBackendMock =
                        MockEngine { _ ->
                            respond(
                                content =
                                    """{"error": "Something went wrong"}""",
                                status = HttpStatusCode.InternalServerError,
                                headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                            ).also {
                                log.info("Simulerte feil fra CPA-INFO: 'cpa/timestamps/last_used'")
                            }
                        }
                    val anotherMockHttpClient = HttpClient(newRestBackendMock) {}
                    withTestApplicationForApi(messageQueryService, anotherMockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentcpaliste")
                        response.status shouldBe HttpStatusCode.PartialContent
                        val partnerCpaListeData = LENIENT_JSON_PARSER.decodeFromString<PartnerCpaListeData>(response.bodyAsText())
                        partnerCpaListeData.totalNumberOfEntries shouldBe 432
                        partnerCpaListeData.partnerCpaListe shouldContain
                            PartnerCpaListe(
                                partnerName = "partnerName1",
                                partnerSubjectDN = "partner1",
                                partnerID = "partnerId1",
                                herID = "herId1",
                                orgNummer = "orgNr1",
                                cpaID = "nav:qass:25695",
                                navCppID = "navCppId1",
                                partnerCppID = "adminbruker",
                                partnerEndpoint = "partnerEndpoint1",
                                komSystem = "komSystem1",
                                lastUsed = "2025-11-25 07:30:48",
                                lastUsedEbms = null,
                            )
                        partnerCpaListeData.partnerCpaListe shouldContain
                            PartnerCpaListe(
                                partnerName = "partnerName2",
                                partnerSubjectDN = "partner2",
                                partnerID = "partnerId2",
                                herID = "herId2",
                                orgNummer = "orgNr2",
                                cpaID = "nav:qass:30358",
                                navCppID = "navCppId2",
                                partnerCppID = "adminbruker",
                                partnerEndpoint = "partnerEndpoint2",
                                komSystem = "komSystem2",
                                lastUsed = "2025-11-22 22:57:20",
                                lastUsedEbms = null,
                            )
                    }
                }

                it("Should return 200 OK (hentcpaliste)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentcpaliste?searchColmn=")
                        response.status shouldBe HttpStatusCode.OK

                        val partnerCpaListeData = LENIENT_JSON_PARSER.decodeFromString<PartnerCpaListeData>(response.bodyAsText())
                        partnerCpaListeData.totalNumberOfEntries shouldBe 432
                        partnerCpaListeData.partnerCpaListe shouldContain
                            PartnerCpaListe(
                                partnerName = "partnerName1",
                                partnerSubjectDN = "partner1",
                                partnerID = "partnerId1",
                                herID = "herId1",
                                orgNummer = "orgNr1",
                                cpaID = "nav:qass:25695",
                                navCppID = "navCppId1",
                                partnerCppID = "adminbruker",
                                partnerEndpoint = "partnerEndpoint1",
                                komSystem = "komSystem1",
                                lastUsed = "2025-11-25 07:30:48",
                                lastUsedEbms = null,
                            )
                        partnerCpaListeData.partnerCpaListe shouldContain
                            PartnerCpaListe(
                                partnerName = "partnerName2",
                                partnerSubjectDN = "partner2",
                                partnerID = "partnerId2",
                                herID = "herId2",
                                orgNummer = "orgNr2",
                                cpaID = "nav:qass:30358",
                                navCppID = "navCppId2",
                                partnerCppID = "adminbruker",
                                partnerEndpoint = "partnerEndpoint2",
                                komSystem = "komSystem2",
                                lastUsed = "2025-11-22 22:57:20",
                                lastUsedEbms = "2025-11-22 00:57:20",
                            )
                    }
                }

                it("Should return 200 OK (hentPartnerListe)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentpartnerliste?searchColmn=")
                        response.status shouldBe HttpStatusCode.OK

                        val partnerListeData = LENIENT_JSON_PARSER.decodeFromString<PartnerListeData>(response.bodyAsText())
                        partnerListeData.totalNumberOfEntries shouldBe 432
                        partnerListeData.partnerListe.size shouldBe 2

                        partnerListeData.partnerListe shouldContain
                            PartnerListe(
                                partnerName = "partnerName1",
                                partnerID = "partnerId1",
                                herID = "herId1",
                                orgNummer = "orgNr1",
                                komSystem = "komSystem1",
                                cpaListe =
                                    listOf(
                                        CpaListe(
                                            partnerSubjectDN = "partner1",
                                            cpaID = "nav:qass:25695",
                                            navCppID = "navCppId1",
                                            partnerCppID = "adminbruker",
                                            partnerEndpoint = "partnerEndpoint1",
                                            lastUsed = "2025-11-25 07:30:48",
                                            lastUsedEbms = null,
                                        ),
                                    ),
                            )

                        partnerListeData.partnerListe shouldContain
                            PartnerListe(
                                partnerName = "partnerName2",
                                partnerID = "partnerId2",
                                herID = "herId2",
                                orgNummer = "orgNr2",
                                komSystem = "komSystem2",
                                cpaListe =
                                    listOf(
                                        CpaListe(
                                            partnerSubjectDN = "partner2",
                                            cpaID = "nav:qass:30358",
                                            navCppID = "navCppId2",
                                            partnerCppID = "adminbruker",
                                            partnerEndpoint = "partnerEndpoint2",
                                            lastUsed = "2025-11-22 22:57:20",
                                            lastUsedEbms = "2025-11-22 00:57:20",
                                        ),
                                    ),
                            )
                    }
                }

                it("Should return 200 OK (hentconversationstatusebms)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentconversationstatusebms")
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 200 OK (hentabonnementliste)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response = client.getWithAuth("/v1/hentabonnementliste")
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 200 OK (hentretrymeldinger)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns RetryMessageData(emptyList())
                        val response = client.getWithAuth("/v1/hentretrymeldinger?retning=out")
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 200 OK (stoppretrymeldinger)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.postWithAuth(
                                "/v1/stoppretrymeldinger",
                                payload = """["80433e19-c747-41cb-a597-044ff1fc3662"]""",
                            )
                        response.status shouldBe HttpStatusCode.OK
                    }
                }
            }

            describe("Pagination tests") {

                it("Should return 400 BAD REQUEST for page less than 1") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=01-10-2021 10:10:10&toDate=03-10-2021 11:10:10&page=0&size=50",
                            )
                        response.status shouldBe HttpStatusCode.BadRequest
                    }
                }

                it("Should return 400 BAD REQUEST for non-numeric page") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=01-10-2021 10:10:10&toDate=03-10-2021 11:10:10&page=zero&size=50",
                            )
                        response.status shouldBe HttpStatusCode.BadRequest
                    }
                }

                it("Should return 400 BAD REQUEST for size less than 1") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=01-10-2021 10:10:10&toDate=03-10-2021 11:10:10&page=1&size=0",
                            )
                        response.status shouldBe HttpStatusCode.BadRequest
                    }
                }

                it("Should return 400 BAD REQUEST for size greater than 1000") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=01-10-2021 10:10:10&toDate=03-10-2021 11:10:10&page=1&size=1001",
                            )
                        response.status shouldBe HttpStatusCode.BadRequest
                    }
                }

                it("Should return 400 BAD REQUEST for non-numeric size") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=01-10-2021 10:10:10&toDate=03-10-2021 11:10:10&page=1&size=BIG",
                            )
                        response.status shouldBe HttpStatusCode.BadRequest
                    }
                }

                it("Should return 200 OK for OK page and size given") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=01-10-2021 10:10:10&toDate=03-10-2021 11:10:10&page=10&size=1000",
                            )
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 400 BAD REQUEST for bad sort order") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=01-10-2021 10:10:10&toDate=03-10-2021 11:10:10&sort=UPWARDS",
                            )
                        response.status shouldBe HttpStatusCode.BadRequest
                    }
                }

                it("Should return 200 OK for OK sort order") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=01-10-2021 10:10:10&toDate=03-10-2021 11:10:10&sort=ASC",
                            )
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("Should return 200 OK for blank page, size and sort") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=01-10-2021 10:10:10&toDate=03-10-2021 11:10:10&page=&size=&sort=",
                            )
                        response.status shouldBe HttpStatusCode.OK
                    }
                }
            }

            describe("Validate requests parameters") {

                it("henthendelserebms: Should filter on status Informasjon") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/henthendelserebms?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10&status=Meldingen%20er%20under%20behandling",
                            )
                        response.status shouldBe HttpStatusCode.OK
                        val page = LENIENT_JSON_PARSER.decodeFromString<Page<EventDto>>(response.bodyAsText())
                        page.totalElements shouldBe 1
                        page.content[0].status shouldBe "Informasjon"
                    }
                }

                it("henthendelserebms: Should filter on status Feil") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/henthendelserebms?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10&status=Meldingen%20feilet%20under%20behandling",
                            )
                        response.status shouldBe HttpStatusCode.OK
                        val page = LENIENT_JSON_PARSER.decodeFromString<Page<EventDto>>(response.bodyAsText())
                        page.totalElements shouldBe 1
                        page.content[0].status shouldBe "Feil"
                    }
                }

                it("henthendelserebms: Should filter on status Ferdigbehandlet") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/henthendelserebms?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10&status=Meldingen%20er%20ferdigbehandlet",
                            )
                        response.status shouldBe HttpStatusCode.OK
                        val page = LENIENT_JSON_PARSER.decodeFromString<Page<EventDto>>(response.bodyAsText())
                        page.totalElements shouldBe 1
                        page.content[0].status shouldBe "Ferdigbehandlet"
                    }
                }

                it("henthendelserebms: Should ignore empty status filter") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/henthendelserebms?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10&status=",
                            )
                        response.status shouldBe HttpStatusCode.OK
                        val page = LENIENT_JSON_PARSER.decodeFromString<Page<EventDto>>(response.bodyAsText())
                        page.totalElements shouldBe 0
                    }
                }

                it("henthendelserebms: Status with spaces is fine") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/henthendelserebms?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10&status=Meldingen er under behandling",
                            )
                        response.status shouldBe HttpStatusCode.OK
                        val page = LENIENT_JSON_PARSER.decodeFromString<Page<EventDto>>(response.bodyAsText())
                        page.totalElements shouldBe 1
                        page.content[0].status shouldBe "Informasjon"
                    }
                }

                it("henthendelserebms: Status with plus is fine") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/henthendelserebms?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10&status=Meldingen+er+under+behandling",
                            )
                        response.status shouldBe HttpStatusCode.OK
                        val page = LENIENT_JSON_PARSER.decodeFromString<Page<EventDto>>(response.bodyAsText())
                        page.totalElements shouldBe 1
                        page.content[0].status shouldBe "Informasjon"
                    }
                }

                it("hentmeldinger: Should accept valid status (info)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10&status=info",
                            )
                        response.status shouldBe HttpStatusCode.OK
                    }
                }

                it("hentmeldinger: Should return BadRequest at invalid status (informasjon)") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val response =
                            client.getWithAuth(
                                "/v1/hentmeldinger?fromDate=02-10-2021 10:10:10&toDate=03-10-2021 10:30:10&status=informasjon",
                            )
                        response.status shouldBe HttpStatusCode.BadRequest
                    }
                }
            }

            describe("Retry-queue reader tests") {

                it("returns retry messages and accumulated warnings") {
                    val data = getRetryMessages(listOf("ABC")).copy(warning = "There are more messages.")
                    val mockHttpClient =
                        HttpClient(
                            MockEngine {
                                respond(
                                    content =
                                        if (it.method == HttpMethod.Get) {
                                            """["ABC"]"""
                                        } else {
                                            """{"content":{},"invalidIds":["ABC"]}""" // 1 ID'er var ugyldige.
                                        },
                                    status = HttpStatusCode.OK,
                                    headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                )
                            },
                        ) {
                            install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                        }
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns data

                        val response = client.getWithAuth("/v1/hentretrymeldinger?retning=in")

                        response.status shouldBe HttpStatusCode.OK
                        val retryMessageData = Json.decodeFromString<RetryMessageData>(response.bodyAsText())
                        retryMessageData shouldNotBe null
                        retryMessageData.retryMessages shouldBe data.retryMessages.map { it.copy(skipRequested = true) }
                        retryMessageData.warning shouldBe
                            "${data.warning}\n1 ID'er var ugyldige.\nMangler meldingsdetaljer for 1 retry-meldinger."
                    }
                }

                it("returns error status when kafka lookup fails") {
                    val failures =
                        listOf(
                            RetryConsumerDisabledException() to HttpStatusCode.ServiceUnavailable,
                            RetryReadTimeoutException() to HttpStatusCode.GatewayTimeout,
                            RetryMessageReadException("Retry record has no key") to HttpStatusCode.BadGateway,
                            TimeoutException("Broker details must not be exposed") to HttpStatusCode.ServiceUnavailable,
                        )
                    for ((failure, status) in failures) {
                        coEvery { mockKafkaService.hentRetryMeldinger(any()) } throws failure
                        withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                            val response = client.getWithAuth("/v1/hentretrymeldinger?retning=in")
                            response.status shouldBe status
                            response.bodyAsText().contains("Broker details") shouldBe false
                            if (failure is RetryMessageReadException) {
                                response.bodyAsText() shouldContain "Retry record has no key"
                            }
                        }
                    }
                }

                it("should not fail when bulk data request fails, but return warning instead") {
                    val failures =
                        listOf(
                            HttpRequestTimeoutException("Secret URL", 123) to "Tidsavbrudd ved henting av meldingsdetaljer.",
                            IOException("Secret IO-error") to "Kunne ikke hente meldingsdetaljer fra emottak-event-manager.",
                            SerializationException("Secret Serialization-error") to
                                "emottak-event-manager returnerte ugyldig JSON (SerializationException).",
                        )
                    val data = getRetryMessages(listOf(Uuid.random().toString(), Uuid.random().toString()))
                    val skippingId = data.retryMessages.first().requestId
                    val logger = log.shouldBeInstanceOf<Logger>()
                    val originalAdditivity = logger.isAdditive
                    val appender = ListAppender<ILoggingEvent>().apply { start() }
                    logger.addAppender(appender)
                    logger.isAdditive = false
                    try {
                        for ((failure, failureMessage) in failures) {
                            appender.list.clear()
                            coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns data
                            val mockHttpClient =
                                HttpClient(
                                    MockEngine { request ->
                                        if (request.method == HttpMethod.Get) {
                                            request.url.fullPath shouldBe "/api/retry/skip"
                                            respond(
                                                content = Json.encodeToString(listOf(skippingId)),
                                                headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                            )
                                        } else {
                                            throw failure
                                        }
                                    },
                                ) {
                                    install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                                }
                            withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                                val response = client.getWithAuth("/v1/hentretrymeldinger?retning=in")
                                response.status shouldBe HttpStatusCode.OK
                                val retryMessageData = Json.decodeFromString<RetryMessageData>(response.bodyAsText())
                                retryMessageData shouldNotBe null
                                retryMessageData.retryMessages shouldBe
                                    data.retryMessages.map { it.copy(skipRequested = it.requestId == skippingId) }
                                retryMessageData.warning shouldBe failureMessage
                                retryMessageData.warning shouldNotContain "Secret"
                            }
                            val loggedFailure = appender.list.single { it.formattedMessage == failureMessage }
                            loggedFailure.level shouldBe if (failure is HttpRequestTimeoutException) Level.WARN else Level.ERROR
                            loggedFailure.throwableProxy?.className shouldBe failure.javaClass.name
                        }
                    } finally {
                        logger.isAdditive = originalAdditivity
                        logger.detachAppender(appender)
                        appender.stop()
                    }
                }

                it("should merge kafka and REST data, and have no warnings") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val data = getRetryMessages()
                        coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns data

                        val response = client.getWithAuth("/v1/hentretrymeldinger?retning=in")

                        response.status shouldBe HttpStatusCode.OK
                        val retryMessageData = Json.decodeFromString<RetryMessageData>(response.bodyAsText())
                        retryMessageData shouldNotBe null
                        retryMessageData.warning shouldBe null
                        retryMessageData.retryMessages.single().skipRequested shouldBe false
                        retryMessageData.retryMessages.size shouldBe data.retryMessages.size
                        retryMessageData.retryMessages[0].message shouldNotBe null
                        val id = retryMessageData.retryMessages[0].requestId
                        retryMessageData.retryMessages[0].message shouldBe createReadableIdDto(id, "IN.1").toMottakIdInfo()
                    }
                }

                it("should return messages with skipRequested=false when the skip lookup fails or returns an empty list") {
                    val ids = listOf(Uuid.random().toString(), Uuid.random().toString())
                    val data = getRetryMessages(ids)
                    val skipResponses =
                        listOf(
                            HttpStatusCode.OK to "[]",
                            HttpStatusCode.ServiceUnavailable to "Unavailable",
                            HttpStatusCode.OK to "invalid-json",
                            HttpStatusCode.OK to """{"unexpected":"object"}""",
                        )
                    for ((skipStatus, skipBody) in skipResponses) {
                        var skipCalls = 0
                        var metadataCalls = 0
                        HttpClient(
                            MockEngine { request ->
                                when (request.method) {
                                    HttpMethod.Get -> {
                                        request.url.fullPath shouldBe "/api/retry/skip"
                                        skipCalls++
                                        respond(
                                            content = skipBody,
                                            status = skipStatus,
                                            headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                        )
                                    }
                                    HttpMethod.Post -> {
                                        request.url.fullPath shouldBe "/message-details/bulk"
                                        metadataCalls++
                                        respond(
                                            content = Json.encodeToString(getBulkMessageDetails(ids)),
                                            headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                        )
                                    }
                                    else -> error("Unexpected request: ${request.method}")
                                }
                            },
                        ) {
                            install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                        }.use { httpClient ->
                            withTestApplicationForApi(messageQueryService, httpClient, mockKafkaService) {
                                coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns data

                                val response = client.getWithAuth("/v1/hentretrymeldinger?retning=out")

                                response.status shouldBe HttpStatusCode.OK
                                val result = Json.decodeFromString<RetryMessageData>(response.bodyAsText())
                                result.warning shouldBe null
                                result.retryMessages.size shouldBe ids.size
                                result.retryMessages[0].skipRequested shouldBe false
                                result.retryMessages[1].skipRequested shouldBe false
                                result.retryMessages[0].message shouldNotBe null
                                result.retryMessages[1].message shouldNotBe null
                                skipCalls shouldBe 1
                                metadataCalls shouldBe 1
                            }
                        }
                    }
                }

                it("preserves skipRequested when the metadata request returns an HTTP error") {
                    val data = getRetryMessages(listOf(Uuid.random().toString(), Uuid.random().toString()))
                    val skippingId = data.retryMessages.first().requestId
                    HttpClient(
                        MockEngine { request ->
                            when (request.method) {
                                HttpMethod.Get ->
                                    respond(
                                        content = Json.encodeToString(listOf(skippingId)),
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                                HttpMethod.Post -> respond(content = "Unavailable", status = HttpStatusCode.ServiceUnavailable)
                                else -> error("Unexpected request: ${request.method}")
                            }
                        },
                    ) {
                        install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                    }.use { httpClient ->
                        withTestApplicationForApi(messageQueryService, httpClient, mockKafkaService) {
                            coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns data

                            val response = client.getWithAuth("/v1/hentretrymeldinger?retning=in")

                            response.status shouldBe HttpStatusCode.OK
                            val result = Json.decodeFromString<RetryMessageData>(response.bodyAsText())
                            result.retryMessages[0].skipRequested shouldBe true
                            result.retryMessages[1].skipRequested shouldBe false
                            result.warning shouldBe "Feilet med å hente data fra emottak-event-manager: HTTP 503 Service Unavailable."
                        }
                    }
                }

                it("should warn (not fail) if response from emottak-event-manager is invalid") {
                    val data = getRetryMessages()
                    var emottakEventManagerCalls = 0
                    val restBackendMock =
                        MockEngine {
                            if (it.method == HttpMethod.Post) emottakEventManagerCalls++
                            respond(
                                content =
                                    if (it.method == HttpMethod.Get) {
                                        Json.encodeToString(data.retryMessages.map { it.requestId })
                                    } else {
                                        """{"content":{},"invalidIds":[],"something":"invalid"}"""
                                    },
                                status = HttpStatusCode.OK,
                                headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                            )
                        }
                    mockHttpClient =
                        HttpClient(restBackendMock) {
                            install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                        }
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns data

                        val response = client.getWithAuth("/v1/hentretrymeldinger?retning=in")

                        coVerify(exactly = 1) { mockKafkaService.hentRetryMeldinger(any()) }
                        emottakEventManagerCalls shouldBe 1
                        response.status shouldBe HttpStatusCode.OK
                        val retryMessageData = Json.decodeFromString<RetryMessageData>(response.bodyAsText())
                        retryMessageData shouldNotBe null
                        retryMessageData.retryMessages shouldBe data.retryMessages.map { it.copy(skipRequested = true) }
                        retryMessageData.warning shouldNotBe null
                        retryMessageData.warning shouldBe "emottak-event-manager returnerte ugyldig JSON (JsonDecodingException)."
                    }
                }

                it("should preserve messages order as returned from kafka") {
                    val data =
                        getRetryMessages(
                            listOf(
                                Uuid.random().toString(),
                                Uuid.random().toString(),
                                Uuid.random().toString(),
                            ),
                        )
                    var emottakEventManagerCalls = 0
                    val mockHttpClient =
                        HttpClient(
                            MockEngine {
                                if (it.method == HttpMethod.Get) {
                                    return@MockEngine respond(
                                        content = Json.encodeToString(listOf(data.retryMessages.first().requestId)),
                                        headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                    )
                                }
                                emottakEventManagerCalls++
                                val request = Json.decodeFromString<FindByUuidRequestDto>(it.body.shouldBeInstanceOf<TextContent>().text)
                                respond(
                                    content =
                                        Json.encodeToString(
                                            getBulkMessageDetails(request.ids.reversed()),
                                        ),
                                    status = HttpStatusCode.OK,
                                    headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                                )
                            },
                        ) {
                            install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                        }
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns data

                        val response = client.getWithAuth("/v1/hentretrymeldinger?retning=in")

                        coVerify(exactly = 1) { mockKafkaService.hentRetryMeldinger(any()) }
                        emottakEventManagerCalls shouldBe 1
                        response.status shouldBe HttpStatusCode.OK
                        val retryMessageData = Json.decodeFromString<RetryMessageData>(response.bodyAsText())
                        retryMessageData shouldNotBe null
                        retryMessageData.warning shouldBe null
                        retryMessageData.retryMessages.size shouldBe 3
                        retryMessageData.retryMessages[0].requestId shouldBe data.retryMessages[0].requestId
                        retryMessageData.retryMessages[0].message shouldNotBe null
                        retryMessageData.retryMessages[0].message!!.mottakId shouldBe "IN.3"
                        retryMessageData.retryMessages[0].skipRequested shouldBe true
                        retryMessageData.retryMessages[1].requestId shouldBe data.retryMessages[1].requestId
                        retryMessageData.retryMessages[1].message shouldNotBe null
                        retryMessageData.retryMessages[1].message!!.mottakId shouldBe "IN.2"
                        retryMessageData.retryMessages[1].skipRequested shouldBe false
                        retryMessageData.retryMessages[2].requestId shouldBe data.retryMessages[2].requestId
                        retryMessageData.retryMessages[2].message shouldNotBe null
                        retryMessageData.retryMessages[2].message!!.mottakId shouldBe "IN.1"
                        retryMessageData.retryMessages[2].skipRequested shouldBe false
                    }
                }

                it("should not call emottak-event-manager when there is no messages on retry") {
                    var emottakEventManagerCalls = 0
                    val restBackendMock =
                        MockEngine {
                            emottakEventManagerCalls++
                            respond(
                                content = Json.encodeToString(getBulkMessageDetails()),
                                status = HttpStatusCode.OK,
                                headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                            )
                        }
                    mockHttpClient =
                        HttpClient(restBackendMock) {
                            install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                        }
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns RetryMessageData(emptyList())
                        val response = client.getWithAuth("/v1/hentretrymeldinger?retning=out")
                        response.status shouldBe HttpStatusCode.OK
                        coVerify(exactly = 1) { mockKafkaService.hentRetryMeldinger(any()) }
                        emottakEventManagerCalls shouldBe 0
                    }
                }

                it("should not fail if retning is unknown or invalid") {
                    val directions = listOf("opp", "{}", "[]", "null")
                    val data = getRetryMessages()
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        for (retning in directions) {
                            coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns data
                            val response = client.getWithAuth("/v1/hentretrymeldinger?retning=$retning")
                            response.status shouldBe HttpStatusCode.OK
                            val mottattRetning = slot<String>()
                            coVerify(exactly = 1) { mockKafkaService.hentRetryMeldinger(capture(mottattRetning)) }
                            mottattRetning.captured shouldBe retning
                            clearMocks(mockKafkaService)
                        }
                    }
                }

                it("should not fail if retning is missing") {
                    withTestApplicationForApi(messageQueryService, mockHttpClient, mockKafkaService) {
                        val data = getRetryMessages()
                        coEvery { mockKafkaService.hentRetryMeldinger(any()) } returns data
                        val response = client.getWithAuth("/v1/hentretrymeldinger")
                        response.status shouldBe HttpStatusCode.OK
                        val mottattRetning = slot<String>()
                        coVerify(exactly = 1) { mockKafkaService.hentRetryMeldinger(capture(mottattRetning)) }
                        mottattRetning.captured shouldBe ""
                    }
                }
            }

            describe("Stop retry messages tests") {

                it("should posts requestIDs as JSON and preserves partial success response") {
                    val requestIds = listOf("80433e19-c747-41cb-a597-044ff1fc3662", "invalid-id")
                    val responseBody =
                        """{"invalidRequestIds":["invalid-id"],"alreadySkippingIds":["80433e19-c747-41cb-a597-044ff1fc3662"]}"""
                    var requests = 0
                    HttpClient(
                        MockEngine { request ->
                            requests++
                            request.method shouldBe HttpMethod.Post
                            request.url.toString() shouldBe "$ebmsAsyncUrl/api/retry/skip"
                            request.body.contentType?.withoutParameters() shouldBe ContentType.Application.Json
                            val body = request.body.shouldBeInstanceOf<TextContent>().text
                            Json.decodeFromString<List<String>>(body) shouldBe requestIds
                            respond(
                                responseBody,
                                headers = headersOf(HttpHeaders.ContentType, ContentType.Application.Json.toString()),
                            )
                        },
                    ) {
                        install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                    }.use { upstream ->
                        withTestApplicationForApi(messageQueryService, upstream, mockKafkaService) {
                            val response = client.postWithAuth("/v1/stoppretrymeldinger", payload = Json.encodeToString(requestIds))

                            response.status shouldBe HttpStatusCode.OK
                            response.contentType()?.withoutParameters() shouldBe ContentType.Application.Json
                            response.bodyAsText() shouldBe responseBody
                            requests shouldBe 1
                        }
                    }
                }

                it("should reject empty or malformed requests without calling ebms-async") {
                    HttpClient(MockEngine { error("Invalid input must not call ebms-async") }).use { upstream ->
                        withTestApplicationForApi(messageQueryService, upstream, mockKafkaService) {
                            for (body in listOf("", "[]", "null", "{}", """{"requestIds":["id"]}""", "[123]", "[null]", "[\"id\"")) {
                                val response = client.postWithAuth("/v1/stoppretrymeldinger", payload = body)
                                response.status shouldBe HttpStatusCode.BadRequest
                            }
                        }
                    }
                }

                it("should preserve upstream error statuses and body") {
                    val statuses =
                        listOf(
                            HttpStatusCode.BadRequest,
                            HttpStatusCode.Unauthorized,
                            HttpStatusCode.Forbidden,
                            HttpStatusCode.ServiceUnavailable,
                            HttpStatusCode.InternalServerError,
                        )
                    var requests = 0
                    HttpClient(
                        MockEngine {
                            val status = statuses[requests++]
                            respond(
                                "Upstream error ${status.value}",
                                status = status,
                                headers = headersOf(HttpHeaders.ContentType, ContentType.Text.Plain.toString()),
                            )
                        },
                    ) {
                        expectSuccess = true
                        install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                    }.use { upstream ->
                        withTestApplicationForApi(messageQueryService, upstream, mockKafkaService) {
                            for (status in statuses) {
                                val response =
                                    client.postWithAuth(
                                        "/v1/stoppretrymeldinger",
                                        payload = """["80433e19-c747-41cb-a597-044ff1fc3662"]""",
                                    )

                                response.status shouldBe status
                                response.bodyAsText() shouldBe "Upstream error ${status.value}"
                            }
                            requests shouldBe statuses.size
                        }
                    }
                }

                it("should return gateway errors without retrying or exposing exception details") {
                    val failures =
                        listOf(
                            Triple(
                                HttpRequestTimeoutException("Secret URL", 123),
                                HttpStatusCode.GatewayTimeout,
                                "Tidsavbrudd ved kall mot ebms-async.",
                            ),
                            Triple(
                                IOException("Secret connection details"),
                                HttpStatusCode.BadGateway,
                                "Kunne ikke kontakte ebms-async for å stoppe rekjøring.",
                            ),
                        )
                    for ((failure, status, responseBody) in failures) {
                        var requests = 0
                        HttpClient(
                            MockEngine {
                                requests++
                                throw failure
                            },
                        ) {
                            install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) { json() }
                        }.use { upstream ->
                            withTestApplicationForApi(messageQueryService, upstream, mockKafkaService) {
                                val response =
                                    client.postWithAuth(
                                        "/v1/stoppretrymeldinger",
                                        payload = """["80433e19-c747-41cb-a597-044ff1fc3662"]""",
                                    )

                                response.status shouldBe status
                                response.bodyAsText() shouldBe responseBody
                                requests shouldBe 1
                            }
                        }
                    }
                }
            }
        },
    )

@OptIn(InternalAPI::class)
private fun <T> withTestApplicationForApi(
    messageQueryService: MessageQueryService,
    mockHttpClient: HttpClient,
    mockKafkaService: RetryQueueKafkaReaderService,
    testBlock: suspend ApplicationTestBuilder.() -> T,
) = testApplication {
    application({
        install(ContentNegotiation) {
            jackson {
                registerModule(JavaTimeModule())
                registerKotlinModule()
            }
        }
        val path = "src/test/resources/jwkset.json"
        val uri = Paths.get(path).toUri().toURL()
        val jwkProvider = JwkProviderBuilder(uri).build()
        setupAuth("clientId", jwkProvider, "https://sts.issuer.net/myid")
        routing {
            authenticate("jwt") {
                route("/v1") {
                    hentMeldinger(messageQueryService)
                    hentMeldingerEbms(mockHttpClient)
                    hentHendelser(messageQueryService)
                    hentHendelserEbms(mockHttpClient)
                    hentLogg(messageQueryService)
                    hentLoggEbms(mockHttpClient)
                    hentCpa(messageQueryService)
                    hentFeilstatistikk(messageQueryService)
                    hentRollerServicesAction(mockHttpClient)
                    hentCPAListe(messageQueryService, mockHttpClient)
                    hentPartnerListe(messageQueryService, mockHttpClient)
                    hentAbonnementListe(messageQueryService)
                    hentConversationStatusEbms(mockHttpClient)
                    hentRetryMeldinger(mockKafkaService, mockHttpClient, mockHttpClient)
                    stoppRetryMeldinger(mockHttpClient)
                }
            }
        }
    })
    testBlock()
}

suspend fun HttpClient.getWithAuth(
    url: String,
    consumerClientId: String = "frontend",
    audience: String = "clientId",
): io.ktor.client.statement.HttpResponse =
    this.get(url) {
        header(HttpHeaders.Authorization, "Bearer ${generateJWT(consumerClientId, audience)}")
    }

suspend fun HttpClient.postWithAuth(
    url: String,
    consumerClientId: String = "frontend",
    audience: String = "clientId",
    payload: String? = null,
): io.ktor.client.statement.HttpResponse =
    this.post(url) {
        header(HttpHeaders.Authorization, "Bearer ${generateJWT(consumerClientId, audience)}")
        if (payload != null) {
            setBody(payload)
        }
        contentType(ContentType.Application.Json)
    }
