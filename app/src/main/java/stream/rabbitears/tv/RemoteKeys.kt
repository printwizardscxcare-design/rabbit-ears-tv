package stream.rabbitears.tv

/** Android key codes, also emitted by Fire OS remotes. Volume and Home remain system-owned. */
object RemoteKeys {
    fun action(code: Int): String? = when (code) {
        19 -> "up"; 20 -> "down"; 21 -> "left"; 22 -> "right"
        23, 66 -> "ok"; 82, 172 -> "menu"
        85 -> "playpause"; 126 -> "play"; 127, 86 -> "pause"
        89 -> "rewind"; 90 -> "forward"
        92, 166 -> "channelup"; 93, 167 -> "channeldown"
        in 7..16 -> "digit${code - 7}"
        else -> null
    }
}
