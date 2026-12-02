package stream.rabbitears.tv
import org.junit.Assert.*
import org.junit.Test
class NavigationPolicyTest {
 @Test fun onlyOwnedPlayerPagesCanNavigate() {
  for(url in listOf("https://rabbit-ears.stream/", "https://rabbit-ears.stream/#ch97", "https://www.rabbit-ears.stream/index.html?tv=1")) assertTrue(url,NavigationPolicy.ownedPage(url))
  for(url in listOf("http://rabbit-ears.stream/", "https://rabbit-ears.stream.evil.test/", "https://rabbit-ears.stream@evil.test/", "https://evil.test@rabbit-ears.stream/", "javascript:alert(1)", "file:///etc/passwd", "https://rabbit-ears.stream:8443/", "https://rabbit-ears.stream/privacy/", "https://discord.com/", "https://rabbit-ears.stream/design-history/")) assertFalse(url,NavigationPolicy.ownedPage(url))
 }
 @Test fun mediaRequiresHttpsWithoutCredentials() { assertTrue(NavigationPolicy.secureResource("https://archive.org/download/item/film.mp4"));assertFalse(NavigationPolicy.secureResource("http://archive.org/file"));assertFalse(NavigationPolicy.secureResource("https://a:b@archive.org/file"));assertFalse(NavigationPolicy.secureResource("file:///sdcard/private")) }
 @Test fun remoteKeysLeaveSystemButtonsAlone() { assertEquals("up",RemoteKeys.action(19));assertEquals("ok",RemoteKeys.action(23));assertEquals("playpause",RemoteKeys.action(85));assertEquals("channelup",RemoteKeys.action(166));assertEquals("digit9",RemoteKeys.action(16));for(code in listOf(3,24,25,164))assertNull(RemoteKeys.action(code)) }
}
