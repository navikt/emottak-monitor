package no.nav.emottak.application.api

import io.ktor.client.HttpClient
import io.ktor.client.plugins.HttpRequestTimeoutException
import io.ktor.client.plugins.expectSuccess
import io.ktor.client.request.get
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.client.statement.HttpResponse
import io.ktor.client.statement.bodyAsText
import io.ktor.http.ContentType
import io.ktor.http.HttpStatusCode
import io.ktor.http.contentType
import io.ktor.http.encodeURLParameter
import io.ktor.http.isSuccess
import io.ktor.server.request.receiveText
import io.ktor.server.response.respond
import io.ktor.server.response.respondText
import io.ktor.server.routing.Route
import io.ktor.server.routing.RoutingContext
import io.ktor.server.routing.get
import io.ktor.server.routing.post
import io.ktor.server.util.toLocalDateTime
import io.ktor.utils.io.InternalAPI
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.serialization.ExperimentalSerializationApi
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonDecodingException
import no.nav.emottak.configuration.config
import no.nav.emottak.log
import no.nav.emottak.model.CpaListe
import no.nav.emottak.model.MessageLogData
import no.nav.emottak.model.Pageable
import no.nav.emottak.model.PartnerCpaListeData
import no.nav.emottak.model.PartnerListe
import no.nav.emottak.model.PartnerListeData
import no.nav.emottak.model.RetryMessageData
import no.nav.emottak.model.dto.FindByUuidRequestDto
import no.nav.emottak.model.dto.FindByUuidResponseDto
import no.nav.emottak.model.dto.ReadableIdDto
import no.nav.emottak.model.dto.toMessageLogInfoList
import no.nav.emottak.model.dto.toMottakIdInfo
import no.nav.emottak.model.dto.toPageMessageInfo
import no.nav.emottak.services.MessageQueryService
import no.nav.emottak.services.RetryConsumerDisabledException
import no.nav.emottak.services.RetryMessageReadException
import no.nav.emottak.services.RetryQueueKafkaReaderService
import no.nav.emottak.services.RetryReadTimeoutException
import org.apache.kafka.common.KafkaException
import java.io.IOException
import java.text.SimpleDateFormat
import java.time.LocalDateTime
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import kotlin.collections.listOfNotNull
import kotlin.uuid.Uuid

val eventManagerUrl: String = config.backendEndpoints.eventManagerUrl.value
val cpaRepoUrl: String = config.backendEndpoints.cpaRepoUrl.value
val ebmsAsyncUrl: String = config.backendEndpoints.ebmsAsyncUrl.value
val VALID_STATUS_TEXTS = listOf("created", "info", "manual", "warning", "error", "fatal", "ok")

const val MAX_PAGE_SIZE = 1000

// Meldinger (frontend: /meldinger)
@InternalAPI
fun Route.hentMeldinger(meldingService: MessageQueryService): Route =
    get("/hentmeldinger") {
        val (fom, tom) = localDateTimeLocalDateTimePair() ?: return@get
        val mottakId = getQueryParameter("mottakId")
        val cpaId = getQueryParameter("cpaId")
        val messageId = getQueryParameter("messageId")
        val conversationId = getQueryParameter("conversationId")
        val role = getQueryParameter("role")
        val service = getQueryParameter("service")
        val action = getQueryParameter("action")
        val status = getStatusValue("status") ?: return@get
        val page = getURLEncodedQueryParameter("page")
        val size = getURLEncodedQueryParameter("size")
        val sort = getURLEncodedQueryParameter("sort")
        val pageable = getPageable(page, size, sort)
        if (pageable != null) {
            log.info("Kjører dabasespørring for å hente meldinger...")
            val meldinger =
                meldingService.meldinger(fom, tom, mottakId, cpaId, messageId, conversationId, role, service, action, status, pageable)
            log.info("Meldinger antall : ${meldinger.content.size}")
            log.info(
                "Meldingsliste !!!! : $status : ${meldinger.content.firstOrNull()?.status} : ${meldinger.content.firstOrNull()?.datomottat} : ${meldinger.content.firstOrNull()?.mottakid} : ${meldinger.content.firstOrNull()?.cpaid} : ${meldinger.content.firstOrNull()?.conversationId} ",
            )
            call.respond(meldinger)
        }
    }

// Meldinger ebms (frontend: /meldingerebms)
@InternalAPI
fun Route.hentMeldingerEbms(httpClient: HttpClient): Route =
    get("/hentmeldingerebms") {
        val (fom, tom) = localDateTimeLocalDateTimePair() ?: return@get
        val mappingRequired = call.request.queryParameters["map"] != null
        hentMeldingerEbms(httpClient, fom, tom, mappingRequired)
    }

// Hendelser (frontend: /hendelser)
@InternalAPI
fun Route.hentHendelser(meldingService: MessageQueryService): Route =
    get("/henthendelser") {
        val (fom, tom) = localDateTimeLocalDateTimePair() ?: return@get
        val role = getQueryParameter("role")
        val service = getQueryParameter("service")
        val action = getQueryParameter("action")
        val hendelsedeskr = getQueryParameter("hendelsedeskr")
        val page = getURLEncodedQueryParameter("page")
        val size = getURLEncodedQueryParameter("size")
        val sort = getURLEncodedQueryParameter("sort")
        val pageable = getPageable(page, size, sort)
        if (pageable != null) {
            log.info("Kjører dabasespørring for å hente hendelser...")
            val hendelser = meldingService.hendelser(fom, tom, pageable, role, service, action, hendelsedeskr)
            log.info("Hendelser antall : ${hendelser.content.size}")
            call.respond(hendelser)
        }
    }

// Hendelser ebms (frontend: /hendelserebms)
@InternalAPI
fun Route.hentHendelserEbms(httpClient: HttpClient): Route =
    get("/henthendelserebms") {
        val (fom, tom) = localDateTimeLocalDateTimePair() ?: return@get
        val page = getURLEncodedQueryParameter("page")
        val size = getURLEncodedQueryParameter("size")
        val sort = getURLEncodedQueryParameter("sort")
        val role = getURLEncodedQueryParameter("role")
        val service = getURLEncodedQueryParameter("service")
        val action = getURLEncodedQueryParameter("action")
        val status = getStatusDbValueEbms()
        val pageable = getPageable(page, size, sort) // just for validation
        if (pageable != null) {
            log.info(
                "Fom: $fom, Tom: $tom, role: '$role', service: '$service', action: '$action', status: '$status', page: $page, size: $size, sort: $sort",
            )
            val url =
                "$eventManagerUrl/events?fromDate=$fom&toDate=$tom" +
                    "&role=$role&service=$service&action=$action&status=$status&page=$page&size=$size&sort=$sort"
            log.info("Henter hendelser fra events endepunktet til ebms ($url)")
            executeREST(httpClient, url)
        }
    }

// Cpa detaljer ebms (frontend: /cpaxmldetail)
@InternalAPI
fun Route.hentCpaXmlDetailEbms(httpClient: HttpClient): Route =
    get("/cpaxmldetail") {
        val cpaid = call.request.queryParameters["cpaId"]
        if (cpaid.isNullOrBlank()) {
            returnBadRequest("Mangler parameter: cpaId")
            return@get
        }
        log.info("Henter cpa info for $cpaid")
        val response =
            httpClient.get("$cpaRepoUrl/cpa/view") {
                expectSuccess = false
                url {
                    parameters.append("id", cpaid)
                    log.info("Henter CPA i HTML-format ($url)")
                }
            }
        val responseBody = response.bodyAsText()
        call.respondText(responseBody, contentType = ContentType.Text.Html, status = response.status)
    }

@InternalAPI
fun Route.hentCpaAdrEbms(httpClient: HttpClient): Route =
    get("/hentCpaAdrEbms") {
        log.info("Henter cpaliste som ikke blir brukt, i stedet norsk helse nett blir brukt for kommunikasjon.")
        val response =
            httpClient.get("$cpaRepoUrl/cpa/preferredSource/adresseregisteret") {
                expectSuccess = false
                contentType(ContentType.Application.Json)
            }
        val responseBody = response.bodyAsText()
        call.respondText(responseBody, contentType = ContentType.Application.Json, status = response.status)
    }

// Modal: Ved klikk på mottak-id (frontend: /logg)
@InternalAPI
fun Route.hentLogg(meldingService: MessageQueryService): Route =
    get("/hentlogg") {
        val mottakid = call.request.queryParameters["mottakId"]
        if (mottakid.isNullOrEmpty()) {
            returnBadRequest("Mangler parameter: mottakId")
            return@get
        }
        log.info("Henter meldingsdetaljer for $mottakid")
        val meldinger = meldingService.mottakid(mottakid)
        val warnMsg =
            if (meldinger.size != 1) {
                val msg = "Fikk ikke 1 melding tilbake ved oppslag på $mottakid, men ${meldinger.size} stk!"
                log.warn(msg)
                msg
            } else {
                null
            }
        log.info("Henter hendelseslogg for $mottakid")
        val logg = meldingService.messagelogg(mottakid)
        log.info("Antall hendelser for $mottakid: ${logg.size}")
        call.respond(MessageLogData(meldinger.firstOrNull(), logg, warnMsg))
    }

// Modal: Ved klikk på mottak-id for ebms (frontend: /loggebms)
@InternalAPI
fun Route.hentLoggEbms(httpClient: HttpClient): Route =
    get("/hentloggebms") {
        val id = call.request.queryParameters["id"] // Støtter både requestId og readableId
        if (id.isNullOrEmpty()) {
            returnBadRequest("Mangler parameter: id")
            return@get
        }
        var url = "$eventManagerUrl/message-details/$id"
        log.info("Henter meldingsdetaljer fra endepunktet til ebms for id '$id' ($url)")
        val (statusHentMeldingsdetaljer, meldingsdetaljer) = executeREST(httpClient, url, useCallRespond = false)
        url = "$eventManagerUrl/message-details/$id/events"
        log.info("Henter hendelseslogg fra endepunktet til ebms for id '$id' ($url)")
        val (statusHentHendelseslogg, hendelseslogg) = executeREST(httpClient, url, useCallRespond = false)
        val advarsel =
            listOfNotNull(
                statusHentHendelseslogg.toWarnMessage("hendelseslogg"),
                statusHentMeldingsdetaljer.toWarnMessage("meldingsdetaljer"),
            ).takeIf { it.isNotEmpty() }?.joinToString(separator = ", ")
        call.respond(
            MessageLogData(
                meldingsdetaljer = meldingsdetaljer.toMottakIdInfo(),
                meldingslogg = hendelseslogg.toMessageLogInfoList(),
                warning = advarsel,
            ),
        )
    }

// Modal: Ved klikk på CPA-id (frontend: /cpa/...)
@InternalAPI
fun Route.hentCpa(meldingService: MessageQueryService): Route =
    get("/hentcpa") {
        val cpaid = call.request.queryParameters["cpaId"]
        if (cpaid.isNullOrEmpty()) {
            returnBadRequest("Mangler parameter: cpaId")
            return@get
        }
        log.info("Henter cpa info for $cpaid")
        val cpaInfo = meldingService.messagecpa(cpaid)
        log.info("Partner id for $cpaid: ${cpaInfo.size}")
        call.respond(cpaInfo)
    }

// Feilstatistikk (frontend: /feilstatistikk)
@InternalAPI
fun Route.hentFeilstatistikk(meldingService: MessageQueryService): Route =
    get("/hentfeilstatistikk") {
        val (fom, tom) = localDateTimeLocalDateTimePair() ?: return@get
        log.info("Kjører dabasespørring for å hente feil statistikk...")
        val feilStatistikk = meldingService.feilstatistikk(fom, tom)
        log.info("feil statistikk antall : ${feilStatistikk.size}")
        call.respond(feilStatistikk)
    }

// Henting av ulike from_role, service, action for bruk som filter på EBMS-hendelser
@InternalAPI
fun Route.hentRollerServicesAction(httpClient: HttpClient): Route =
    get("/hentrollerservicesaction") {
        val url = "$eventManagerUrl/filter-values"
        log.info("Henter filter-verdier for rolle, service, action ($url)")
        executeREST(httpClient, url)
    }

// Abonnementliste (frontend: /hentabonnementliste)
@InternalAPI
fun Route.hentAbonnementListe(meldingService: MessageQueryService): Route =
    get("/hentabonnementliste") {
        val abonnementInfo = meldingService.abonnementListe()
        call.respond(abonnementInfo)
    }

// Henting av Partner- og CPA-informasjon, med last used fra gamle og nye emottak (frontend: /cpaliste)
@InternalAPI
fun Route.hentCPAListe(
    meldingService: MessageQueryService,
    httpClient: HttpClient,
): Route =
    get("/hentcpaliste") {
        log.info("Kjører dabasespørring for å hente liste over CPA'er...")
        val (status, data) = hentPartnerCpaInformasjon(httpClient, meldingService::cpaliste)
        call.respond(status, data)
    }

// Henting av Partner-informasjon, med last used fra gamle og nye emottak (frontend: /partnerliste)
@InternalAPI
fun Route.hentPartnerListe(
    meldingService: MessageQueryService,
    httpClient: HttpClient,
): Route =
    get("/hentpartnerliste") {
        log.info("Kjører dabasespørring for å hente liste over partnere...")
        val (status, partnerCpaListeData) = hentPartnerCpaInformasjon(httpClient, meldingService::partnerliste)
        call.respond(status, convertToPartnerListeData(partnerCpaListeData))
    }

@InternalAPI
private suspend fun RoutingContext.hentPartnerCpaInformasjon(
    httpClient: HttpClient,
    meldingServiceFunksjon: (searchColmn: String) -> PartnerCpaListeData,
): Pair<HttpStatusCode, PartnerCpaListeData> {
    val searchColmn = getURLEncodedQueryParameter("searchColmn")

    // Nye emottak:
    val responseEbms: Map<String, String?>? = hentSistBruktNyeEmottakUTC(httpClient)

    // Gamle emottak:
    val partnerlisteData: PartnerCpaListeData = meldingServiceFunksjon(searchColmn)
    val cpaliste = partnerlisteData.partnerCpaListe
    log.info("Totalt antall: {}", partnerlisteData.totalNumberOfEntries)
    log.debug("partnerID: {}", cpaliste.firstOrNull()?.partnerID)
    log.debug("cpaId: {}", cpaliste.firstOrNull()?.cpaID)
    log.debug("partnerCppID: {}", cpaliste.firstOrNull()?.partnerCppID)
    log.debug("SubjectDN: {}", cpaliste.firstOrNull()?.partnerSubjectDN)
    log.debug("Endpoint: {}", cpaliste.firstOrNull()?.partnerEndpoint)
    log.debug("LastUsed: {}", cpaliste.firstOrNull()?.lastUsed)

    // Merge av data fra gamle og nye eMottak (forutsetter at nye eMottak IKKE inneholder CPA'er som IKKE finnes i gamle):
    val status = if (responseEbms == null) HttpStatusCode.PartialContent else HttpStatusCode.OK
    return Pair(status, mergeCpaListeData(responseEbms, partnerlisteData))
}

private fun convertToPartnerListeData(partnerCpaListeData: PartnerCpaListeData): PartnerListeData {
    val partnerListe =
        partnerCpaListeData.partnerCpaListe
            .groupBy { it.partnerID }
            .map { (_, entries) ->
                val first = entries.first()
                PartnerListe(
                    partnerName = first.partnerName ?: "",
                    partnerID = first.partnerID ?: "",
                    herID = first.herID ?: "",
                    orgNummer = first.orgNummer ?: "",
                    komSystem = first.komSystem,
                    cpaListe =
                        entries
                            .filter { it.cpaID != null }
                            .map { entry ->
                                CpaListe(
                                    partnerSubjectDN = entry.partnerSubjectDN,
                                    cpaID = entry.cpaID,
                                    navCppID = entry.navCppID,
                                    partnerCppID = entry.partnerCppID,
                                    partnerEndpoint = entry.partnerEndpoint,
                                    lastUsed = entry.lastUsed,
                                    lastUsedEbms = entry.lastUsedEbms,
                                )
                            },
                )
            }
    return PartnerListeData(
        partnerListe = partnerListe,
        totalNumberOfEntries = partnerCpaListeData.totalNumberOfEntries,
    )
}

@InternalAPI
private suspend fun RoutingContext.hentSistBruktNyeEmottakUTC(httpClient: HttpClient): Map<String, String?>? {
    val url = "$cpaRepoUrl/cpa/timestamps/last_used"
    log.info("Henter sist brukt-timestamps fra nye emottak ($url)")
    val (responseCode, responseBody) = executeREST(httpClient, url, useCallRespond = false)
    if (responseCode != HttpStatusCode.OK) {
        log.error("Hente sist brukt fra nye emottak feilet (HTTP $responseCode): $responseBody")
        return null
    }
    return Json
        .decodeFromString<Map<String, String?>>(responseBody)
        .also {
            log.info("Antall CPA sist brukt nye emottak: ${it.size}")
        }
}

private fun mergeCpaListeData(
    responseEbms: Map<String, String?>?,
    partnerCpaListeData: PartnerCpaListeData,
): PartnerCpaListeData {
    val partnerCpaListe = partnerCpaListeData.partnerCpaListe
    val mergedList = partnerCpaListe.toMutableList()
    for (element in mergedList) {
        if (element.cpaID == null) {
            continue
        }
        // TODO: Kan vi risikere at nye eMottak returnerer en CPA-id som ikke finnes i gamle eMottak?
        if (responseEbms != null && element.cpaID in responseEbms.keys && responseEbms[element.cpaID] != null) {
            val lastUsedEbmsStr = convertUtcToLocalString(responseEbms[element.cpaID])
            element.lastUsedEbms = lastUsedEbmsStr
        }
    }
    val mergedPartnerCpaListeData =
        partnerCpaListeData.copy(
            partnerCpaListe = mergedList,
        )
    return mergedPartnerCpaListeData
}

// Conversation-status (frontend: /conversationstatusebms)
@InternalAPI
fun Route.hentConversationStatusEbms(httpClient: HttpClient): Route =
    get("/hentconversationstatusebms") {
        val page = getURLEncodedQueryParameter("page")
        val size = getURLEncodedQueryParameter("size")
        val sort = getURLEncodedQueryParameter("sort")
        val fromDate = getLocalDateTime("fromDate")
        val fom = "fromDate=${fromDate ?: ""}"
        val toDate = getLocalDateTime("toDate")
        val tom = "toDate=${toDate ?: ""}"
        val cpaId = getURLEncodedQueryParameter("cpaId")
        val service = getURLEncodedQueryParameter("service")
        val action = getURLEncodedQueryParameter("action")
        val statuses = getURLEncodedQueryParameter("statuses")
        val pageable = getPageable(page, size, sort) // just for validation
        if (pageable != null) {
            log.info(
                "fromDate : $fromDate, toDate : $toDate, cpaId : $cpaId, service : $service, " +
                    "statuses : $statuses, page : $page, size : $size, sort : $sort",
            )
            val url =
                "$eventManagerUrl/conversation-status?$fom&$tom&cpaId=$cpaId" +
                    "&service=$service&action=$action&statuses=$statuses&page=$page&size=$size&sort=$sort"
            log.info("Henter conversation-statuses for ebms ($url)")
            executeREST(httpClient, url)
        }
    }

// Henting av meldinger som ligger på retry-kø (frontend: /retrymeldinger)
@InternalAPI
fun Route.hentRetryMeldinger(
    service: RetryQueueKafkaReaderService,
    eventManagerHttpClient: HttpClient,
    ebmsAsyncHttpClient: HttpClient,
): Route =
    get("/hentretrymeldinger") {
        val retning = getQueryParameter("retning")
        try {
            log.info("Henter meldinger fra Kafka retry-kø (retning: $retning)...")
            val retryQueueMessages = service.hentRetryMeldinger(retning)
            log.info("Leste {} retry-meldinger; {}", retryQueueMessages.retryMessages.size, retryQueueMessages.warning ?: "")
            log.debug("ID'er: {}", retryQueueMessages.retryMessages.map { it.requestId })
            if (retryQueueMessages.retryMessages.isEmpty()) {
                call.respond(retryQueueMessages)
                return@get
            }
            val skippingRequestIds = getSkippingRequestIds(ebmsAsyncHttpClient)
            val (bulkResponse, error) =
                getMessagesMetadata(
                    eventManagerHttpClient,
                    retryQueueMessages.retryMessages.map { it.requestId }.distinct(),
                )
            call.respond(mergeRetryData(retryQueueMessages, skippingRequestIds, bulkResponse, error))
        } catch (_: RetryConsumerDisabledException) {
            call.respond(HttpStatusCode.ServiceUnavailable, "Retry-visning er ikke aktivert.")
        } catch (e: RetryReadTimeoutException) {
            val message = "Tidsavbrudd ved lesing av retry-meldinger."
            log.warn(message, e)
            call.respond(HttpStatusCode.GatewayTimeout, message)
        } catch (e: RetryMessageReadException) {
            val message = "Kunne ikke lese retry-meldinger: ${e.message}."
            log.error(message)
            call.respond(HttpStatusCode.BadGateway, message)
        } catch (e: KafkaException) {
            val message = "Retry-meldinger er midlertidig utilgjengelige."
            log.error(message, e)
            call.respond(HttpStatusCode.ServiceUnavailable, message)
        }
    }

@InternalAPI
private suspend fun RoutingContext.getSkippingRequestIds(httpClient: HttpClient): List<String> {
    log.info("Henter requestId'er som allerede er markert for skipping...")
    return try {
        val (status, response) = executeREST(httpClient, url = "$ebmsAsyncUrl/api/retry/skip", useCallRespond = false)
        if (status != HttpStatusCode.OK) return listOf()
        Json.decodeFromString<List<String>>(response)
    } catch (_: Exception) {
        currentCoroutineContext().ensureActive()
        listOf()
    }
}

private suspend fun getMessagesMetadata(
    httpClient: HttpClient,
    ids: List<String>,
): Pair<HttpResponse?, String?> {
    var error: String?
    try {
        log.info("Henter meldingsdetaljer for ${ids.size} meldinger...")
        val response =
            httpClient.post("$eventManagerUrl/message-details/bulk") {
                // expectSuccess = false
                contentType(ContentType.Application.Json)
                setBody(FindByUuidRequestDto(ids))
            }
        return Pair(response, null)
    } catch (e: HttpRequestTimeoutException) {
        error = "Tidsavbrudd ved henting av meldingsdetaljer."
        log.warn(error, e)
    } catch (e: IOException) {
        error = "Kunne ikke hente meldingsdetaljer fra emottak-event-manager."
        log.error(error, e)
    } catch (e: SerializationException) {
        error = "emottak-event-manager returnerte ugyldig JSON (SerializationException)."
        log.error(error, e)
    }
    return Pair(null, error)
}

@OptIn(ExperimentalSerializationApi::class)
private suspend fun mergeRetryData(
    retryQueueMessages: RetryMessageData,
    skippingRequestIds: List<String>,
    bulkResponse: HttpResponse?,
    error: String?,
): RetryMessageData {
    val skippingIds = skippingRequestIds.toSet()
    val retryQueueWithSkipStatus =
        retryQueueMessages.copy(
            retryMessages =
                retryQueueMessages.retryMessages.map { retryMessage ->
                    retryMessage.copy(skipRequested = retryMessage.requestId in skippingIds)
                },
        )
    val warnings = mutableListOf<String?>(retryQueueMessages.warning, error)
    if (bulkResponse == null) {
        return retryQueueWithSkipStatus.copy(
            warning = warnings.toNonNullString(),
        )
    }
    if (!bulkResponse.status.isSuccess()) {
        val msg = "Feilet med å hente data fra emottak-event-manager: HTTP ${bulkResponse.status.value} ${bulkResponse.status.description}."
        log.warn(msg)
        warnings.add(msg)
        return retryQueueWithSkipStatus.copy(
            warning = warnings.toNonNullString(),
        )
    }
    val messagesMetadata =
        try {
            Json.decodeFromString<FindByUuidResponseDto<ReadableIdDto>>(bulkResponse.bodyAsText())
        } catch (e: JsonDecodingException) {
            val error = "emottak-event-manager returnerte ugyldig JSON (JsonDecodingException)."
            log.error(error, e)
            warnings.add(error)
            return retryQueueWithSkipStatus.copy(
                warning = warnings.toNonNullString(),
            )
        }
    if (messagesMetadata.invalidIds.isNotEmpty()) {
        val msg = "${messagesMetadata.invalidIds.size} ID'er var ugyldige"
        log.warn("$msg: {}", messagesMetadata.invalidIds)
        warnings.add("$msg.")
    }
    val retryMessages =
        retryQueueWithSkipStatus.retryMessages.map { retryMessage ->
            retryMessage.copy(message = Uuid.parseOrNull(retryMessage.requestId)?.let { messagesMetadata.content[it]?.toMottakIdInfo() })
        }
    val missingCount = retryMessages.count { it.message == null }
    if (missingCount > 0) {
        val msg = "Mangler meldingsdetaljer for $missingCount retry-meldinger."
        log.warn(msg)
        warnings.add(msg)
    }
    return retryQueueWithSkipStatus.copy(
        retryMessages = retryMessages,
        warning = warnings.toNonNullString(),
    )
}

private fun List<String?>.toNonNullString() = this.filterNotNull().takeIf { it.isNotEmpty() }?.joinToString("\n")

// Stoppe rekjøring av utvalgte retry-meldinger:
@InternalAPI
fun Route.stoppRetryMeldinger(httpClient: HttpClient): Route =
    post("/stoppretrymeldinger") {
        val requestIds =
            try {
                Json.decodeFromString<List<String>>(call.receiveText())
            } catch (_: SerializationException) {
                returnBadRequest("Forventer en JSON-liste med request-ID-er.")
                return@post
            }
        if (requestIds.isEmpty()) {
            returnBadRequest("Ingen request-ID-er oppgitt.")
            return@post
        }

        try {
            log.info("Ber ebms-async stoppe rekjøring av {} meldinger...", requestIds.size)
            val response =
                httpClient.post("$ebmsAsyncUrl/api/retry/skip") {
                    expectSuccess = false
                    contentType(ContentType.Application.Json)
                    setBody(requestIds)
                }
            val responseBody = response.bodyAsText()
            log.info("Stopp av rekjøring for {} meldinger returnerte HTTP {}.", requestIds.size, response.status.value)
            call.respondText(responseBody, contentType = response.contentType(), status = response.status)
        } catch (_: HttpRequestTimeoutException) {
            log.warn("Tidsavbrudd ved kall mot ebms-async.")
            call.respond(HttpStatusCode.GatewayTimeout, "Tidsavbrudd ved kall mot ebms-async.")
        } catch (_: IOException) {
            log.error("Kunne ikke kontakte ebms-async for å stoppe rekjøring.")
            call.respond(HttpStatusCode.BadGateway, "Kunne ikke kontakte ebms-async for å stoppe rekjøring.")
        }
    }

private suspend fun RoutingContext.getPageable(
    page: String?,
    size: String?,
    sort: String?,
    defaultSize: Int = 50,
): Pageable? {
    var pageSize = defaultSize
    if (!size.isNullOrEmpty()) {
        if (size.toIntOrNull() == null) {
            returnBadRequest("Page size ($size) must be numeric")
            return null
        }
        if (size.toInt() !in 1..MAX_PAGE_SIZE) {
            returnBadRequest("Page size $size must be between 1 and $MAX_PAGE_SIZE")
            return null
        }
        pageSize = size.toInt()
    }
    var pageNumber = 1
    if (!page.isNullOrEmpty()) {
        if (page.toIntOrNull() == null) {
            returnBadRequest("Page number ($page) must be numeric")
            return null
        }
        if (page.toInt() < 1) {
            returnBadRequest("Page number ($page) must be 1 or more")
            return null
        }
        pageNumber = page.toInt()
    }
    var sortOrder = "DESC"
    if (!sort.isNullOrBlank()) {
        if (!sort.startsWith("ASC", true) && !sort.startsWith("DESC", true)) {
            returnBadRequest("Invalid sort order specification: $sort, must be ASC or DESC")
            return null
        }
        sortOrder = sort
    }
    return Pageable(pageNumber, pageSize, sortOrder)
}

@InternalAPI
private suspend fun RoutingContext.hentMeldingerEbms(
    httpClient: HttpClient,
    fom: LocalDateTime,
    tom: LocalDateTime,
    mappingRequired: Boolean = false,
) {
    val page = getURLEncodedQueryParameter("page")
    val size = getURLEncodedQueryParameter("size")
    val sort = getURLEncodedQueryParameter("sort")
    val mottakId = getURLEncodedQueryParameter("mottakId")
    val cpaId = getURLEncodedQueryParameter("cpaId")
    val messageId = getURLEncodedQueryParameter("messageId")
    val role = getURLEncodedQueryParameter("role")
    val service = getURLEncodedQueryParameter("service")
    val action = getURLEncodedQueryParameter("action")
    val conversationId = getURLEncodedQueryParameter("conversationId")
    val pageable = getPageable(page, size, sort) // just for validation
    if (pageable != null) {
        log.info(
            "Fom : $fom, Tom : $tom, mottakId : $mottakId, cpaId : $cpaId, messageId : $messageId, conversationId : $conversationId, " +
                "role : $role, service : $service, action : $action, page : $page, size : $size, sort : $sort",
        )
        val url =
            "$eventManagerUrl/message-details?fromDate=$fom&toDate=$tom&readableId=$mottakId&cpaId=$cpaId&messageId=$messageId" +
                "&conversationId=$conversationId&role=$role&service=$service&action=$action&page=$page&size=$size&sort=$sort"
        log.info("Henter meldinger fra message-details endepunktet til ebms ($url)")

        if (!mappingRequired) {
            executeREST(httpClient, url)
        } else { // Mapping to MessageInfo required for AssociatedMessages.tsx:
            val (responseCode, responseString) = executeREST(httpClient, url, useCallRespond = false)
            if (responseCode != HttpStatusCode.OK) {
                log.error("hentMeldingerEbms() feilet (HTTP $responseCode): $responseString")
                call.respond(responseCode, responseString)
            }
            call.respond(responseString.toPageMessageInfo())
        }
    }
}

@InternalAPI
private suspend fun RoutingContext.localDateTimeLocalDateTimePair(): Pair<LocalDateTime, LocalDateTime>? {
    val fromDate = getLocalDateTime("fromDate")
    val toDate = getLocalDateTime("toDate")
    if (fromDate == null) {
        returnBadRequest("Mangler parameter: fromDate")
        return null
    }
    if (toDate == null) {
        returnBadRequest("Mangler parameter: toDate")
        return null
    }
    return Pair(fromDate, toDate)
}

@InternalAPI
private fun RoutingContext.getLocalDateTime(param: String): LocalDateTime? {
    val date = call.request.queryParameters[param]
    if (!date.isNullOrEmpty()) {
        return SimpleDateFormat("yyyy-MM-dd HH:mm").parse(date).toLocalDateTime()
    }
    return null
}

private fun RoutingContext.getURLEncodedQueryParameter(paramName: String): String =
    call.request.queryParameters[paramName]
        ?.trim()
        ?.encodeURLParameter(spaceToPlus = false) ?: ""

// Ktor already URL-decodes query parameters, so this returns the raw value as-is.
// Use this (not getURLEncodedQueryParameter) for values used directly in SQL filters,
// since re-encoding them (e.g. ":" -> "%3A" in cpaId values like "nav:105732") breaks matching.
private fun RoutingContext.getQueryParameter(paramName: String): String = call.request.queryParameters[paramName]?.trim() ?: ""

private fun RoutingContext.getStatusDbValueEbms() =
    when (getQueryParameter("status")) {
        "Meldingen er under behandling" -> "Informasjon"
        "Advarsel under behandling av meldingen" -> "Advarsel"
        "Meldingen feilet under behandling" -> "Feil"
        "Meldingen er ferdigbehandlet" -> "Ferdigbehandlet"
        else -> ""
    }

@InternalAPI
private suspend fun RoutingContext.executeREST(
    httpClient: HttpClient,
    url: String,
    useCallRespond: Boolean = true,
): Pair<HttpStatusCode, String> {
    try {
        val response = httpClient.get(url)
        val responseText = response.bodyAsText()
        log.debug("Response tekst: $responseText")

        if (response.status.isSuccess()) {
            log.info("Lengde på responstekst : ${responseText.length}")
            if (useCallRespond) call.respond(responseText) else return Pair(HttpStatusCode.OK, responseText)
        } else {
            log.warn("Fikk uventet statuskode ${response.status.value} tilbake: ${response.status.description}")
            if (useCallRespond) call.respond(response.status, responseText) else return Pair(response.status, responseText)
        }
    } catch (e: Exception) {
        if (e is CancellationException) {
            currentCoroutineContext().ensureActive()
        }
        log.error("Feil ved kall mot $url: ${e.message}", e)
        if (useCallRespond) {
            call.respond(HttpStatusCode.InternalServerError, "Feil ved kall mot $url: ${e.message}")
        } else {
            return Pair(HttpStatusCode.InternalServerError, "Feil ved kall mot $url: ${e.message}")
        }
    }
    return Pair(HttpStatusCode.InternalServerError, "")
}

private suspend fun RoutingContext.returnBadRequest(errorMessage: String) {
    log.error(errorMessage)
    call.respond(HttpStatusCode.BadRequest, errorMessage)
}

internal fun convertUtcToLocalString(utcString: String?): String? {
    if (utcString == null) return null
    return try {
        val utcDateTime = java.time.Instant.parse(utcString)
        val zonedDateTime = utcDateTime.atZone(ZoneId.of("Europe/Oslo"))
        val formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")
        zonedDateTime.format(formatter)
    } catch (e: Exception) {
        log.error("Failed to convert UTC-datetime '$utcString': ${e.message}'")
        utcString
    }
}

private fun HttpStatusCode.toWarnMessage(component: String) =
    if (!this.isSuccess()) {
        "Hent $component returnerte HTTP $value: $description"
    } else {
        null
    }

@InternalAPI
private suspend fun RoutingContext.getStatusValue(paramName: String): String? {
    val status = getQueryParameter(paramName)
    if (status != "" && status !in VALID_STATUS_TEXTS) {
        returnBadRequest("Ugyldig statuskode: $paramName=$status")
        return null
    }
    return status
}
