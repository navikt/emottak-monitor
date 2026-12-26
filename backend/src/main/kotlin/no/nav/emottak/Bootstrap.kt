package no.nav.emottak

import com.auth0.jwk.JwkProviderBuilder
import io.ktor.client.HttpClient
import io.ktor.utils.io.InternalAPI
import no.nav.emottak.application.ApplicationServer
import no.nav.emottak.application.ApplicationState
import no.nav.emottak.application.api.getCpaRepoScope
import no.nav.emottak.application.api.getEbmsAsyncScope
import no.nav.emottak.application.api.getEventManagerScope
import no.nav.emottak.application.api.scopedAuthHttpClient
import no.nav.emottak.application.createApplicationEngine
import no.nav.emottak.application.getWellKnown
import no.nav.emottak.configuration.config
import no.nav.emottak.db.Database
import no.nav.emottak.db.VaultSecrets
import no.nav.emottak.services.MessageQueryService
import no.nav.emottak.util.getFileAsString
import org.slf4j.Logger
import org.slf4j.LoggerFactory
import java.net.URL
import java.util.concurrent.TimeUnit

val log: Logger = LoggerFactory.getLogger("no.nav.emottak.emottakMonitor")

@InternalAPI
fun main() {
    val config = config

    val vaultSecrets =
        VaultSecrets(
            databasePassword = getFileAsString("/secrets/emottak-monitor/credentials/password"),
            databaseUsername = getFileAsString("/secrets/emottak-monitor/credentials/username"),
        )

    val wellKnown = getWellKnown(config.application.oidcWellKnownUriUrl.value)
    log.info("WellKnown is ok")
    val jwkProvider =
        JwkProviderBuilder(URL(wellKnown.jwks_uri))
            .cached(10, 24, TimeUnit.HOURS)
            .rateLimited(10, 1, TimeUnit.MINUTES)
            .build()

    val database = Database(config.database, vaultSecrets)
    log.info("Database is ok")
    val messageQueryService = MessageQueryService(database, config.database.prefix.value, config.database.sqlTimeout)
    val eventManagerHttpClient: HttpClient = scopedAuthHttpClient(getEventManagerScope()).invoke()
    val cpaRepoHttpClient: HttpClient = scopedAuthHttpClient(getCpaRepoScope()).invoke()
    val ebmsAsyncHttpClient: HttpClient = scopedAuthHttpClient(getEbmsAsyncScope()).invoke()

    val applicationState = ApplicationState()

    val applicationEngine =
        createApplicationEngine(
            config,
            applicationState,
            jwkProvider,
            wellKnown.issuer,
            messageQueryService,
            eventManagerHttpClient,
            cpaRepoHttpClient,
            ebmsAsyncHttpClient,
        )
    val applicationServer = ApplicationServer(applicationEngine, applicationState)

    applicationServer.start()
}
