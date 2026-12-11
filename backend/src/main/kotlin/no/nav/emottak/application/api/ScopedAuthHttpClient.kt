package no.nav.emottak.application.api

import com.nimbusds.jwt.SignedJWT
import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO
import io.ktor.client.plugins.auth.Auth
import io.ktor.client.plugins.auth.providers.BearerTokens
import io.ktor.client.plugins.auth.providers.bearer
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.request.header
import io.ktor.client.request.headers
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.client.statement.bodyAsText
import io.ktor.serialization.kotlinx.json.json
import kotlinx.serialization.json.Json
import no.nav.emottak.log
import no.nav.emottak.utils.environment.getEnvVar
import java.net.InetSocketAddress
import java.net.Proxy
import java.net.URI

const val AZURE_AD_AUTH = "AZURE_AD"
val LENIENT_JSON_PARSER =
    Json {
        isLenient = true
    }

private const val APP_NAME_EVENT_MANAGER = "emottak-event-manager"
private const val APP_SCOPE_EVENT_MANAGER_PROPERTY = "EMOTTAK_EVENT_MANAGER_SCOPE"

private const val APP_NAME_CPA_REPO = "cpa-repo"
private const val APP_SCOPE_CPA_REPO_PROPERTY = "CPA_REPO_SCOPE"

private const val APP_NAME_EBMS_ASYNC = "ebms-async"
private const val APP_SCOPE_EBMS_ASYNC_PROPERTY = "EBMS_ASYNC_SCOPE"

fun getEventManagerScope(): String =
    getEnvVar(
        APP_SCOPE_EVENT_MANAGER_PROPERTY,
        "api://${getEnvVar("NAIS_CLUSTER_NAME", "dev-fss")}.team-emottak.$APP_NAME_EVENT_MANAGER/.default",
    )

fun getCpaRepoScope(): String =
    getEnvVar(
        APP_SCOPE_CPA_REPO_PROPERTY,
        "api://${getEnvVar("NAIS_CLUSTER_NAME", "dev-fss")}.team-emottak.$APP_NAME_CPA_REPO/.default",
    )

fun getEbmsAsyncScope(): String =
    getEnvVar(
        APP_SCOPE_EBMS_ASYNC_PROPERTY,
        "api://${getEnvVar("NAIS_CLUSTER_NAME", "dev-fss")}.team-emottak.$APP_NAME_EBMS_ASYNC/.default",
    )

private fun proxiedHttpClient() =
    HttpClient(CIO) {
        engine {
            val httpProxyUrl = getEnvVar("HTTP_PROXY", "")
            if (httpProxyUrl.isNotBlank()) {
                proxy =
                    Proxy(
                        Proxy.Type.HTTP,
                        InetSocketAddress(URI(httpProxyUrl).toURL().host, URI(httpProxyUrl).toURL().port),
                    )
            }
        }
    }

fun scopedAuthHttpClient(scope: String): () -> HttpClient =
    {
        HttpClient(CIO) {
            expectSuccess = true
            install(ContentNegotiation) {
                json()
            }
            install(Auth) {
                bearer {
                    refreshTokens {
                        proxiedHttpClient()
                            .post(
                                getEnvVar(
                                    "AZURE_OPENID_CONFIG_TOKEN_ENDPOINT",
                                    "http://localhost:3344/$AZURE_AD_AUTH/token",
                                ),
                            ) {
                                headers {
                                    header("Content-Type", "application/x-www-form-urlencoded")
                                }
                                val request =
                                    "client_id=" + getEnvVar("AZURE_APP_CLIENT_ID", "dummyclient") +
                                        "&client_secret=" + getEnvVar("AZURE_APP_CLIENT_SECRET", "dummysecret") +
                                        "&scope=" + scope +
                                        "&grant_type=client_credentials"
                                log.info("Autentiserings server URL: ${getEnvVar("AZURE_OPENID_CONFIG_TOKEN_ENDPOINT")}")
                                setBody(request)
                            }.bodyAsText()
                            .let { tokenResponseString ->
                                SignedJWT.parse(
                                    LENIENT_JSON_PARSER.decodeFromString<Map<String, String>>(
                                        tokenResponseString,
                                    )["access_token"] as String,
                                )
                            }.let { parsedJwt ->
                                BearerTokens(parsedJwt.serialize(), "refresh token is unused")
                            }
                    }
                    sendWithoutRequest {
                        true
                    }
                }
            }
        }
    }
