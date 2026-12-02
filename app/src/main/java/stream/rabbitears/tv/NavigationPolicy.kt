package stream.rabbitears.tv

import java.net.URI

object NavigationPolicy {
    const val HOME = "https://rabbit-ears.stream/"
    fun ownedPage(raw: String): Boolean = try {
        val uri = URI(raw)
        uri.scheme == "https" && uri.host?.lowercase() in setOf("rabbit-ears.stream", "www.rabbit-ears.stream") &&
            uri.rawUserInfo == null && (uri.port == -1 || uri.port == 443) && uri.path in setOf("", "/", "/index.html")
    } catch (_: Exception) { false }
    fun secureResource(raw: String): Boolean = try {
        val uri = URI(raw)
        uri.scheme == "https" && uri.host != null && uri.rawUserInfo == null
    } catch (_: Exception) { false }
}
