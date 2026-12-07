package com.myrosebd.rose

import android.app.Notification
import android.content.Context
import android.service.notification.StatusBarNotification
import org.json.JSONArray
import org.json.JSONObject

/**
 * INBOX (owner MD YOUSUF KHAN OK, Dec 7 2026 19:47, mockup rose_business_inbox_mockup). Its own file.
 * Keeps ONLY business messages for the INBOX page: the WhatsApp Business app (the business number) and the
 * Meta Business Suite app (Facebook Page messages). Never personal WhatsApp, personal Messenger or SMS.
 * They wait in a small queue on the phone (max 200) until the ROSE page takes them ("biz_inbox_take") and saves
 * them for the business. Comment / like / post notifications of the Page are skipped (PAGE INBOX has comments).
 */
object BizInbox {
    private const val PREF = "rose_biz_inbox"
    private const val KEY = "queue"
    private val SOURCES = mapOf(
        "com.whatsapp.w4b" to "whatsapp",
        "com.facebook.pages.app" to "messenger",
    )
    private val notMessage = Regex("commented|comment|replied to|reacted|liked|shared|mentioned|tagged|post|reel|review|মন্তব্য|কমেন্ট|লাইক|শেয়ার", RegexOption.IGNORE_CASE)
    private val callWords = Regex("^(calling|ringing|ongoing|incoming|missed) .*call|^calling|^ringing", RegexOption.IGNORE_CASE)

    fun take(ctx: Context, s: StatusBarNotification) {
        val channel = SOURCES[s.packageName] ?: return
        val n = s.notification ?: return
        if (n.flags and Notification.FLAG_GROUP_SUMMARY != 0) return
        if (n.flags and Notification.FLAG_ONGOING_EVENT != 0) return
        if (n.category == Notification.CATEGORY_CALL || n.category == Notification.CATEGORY_MISSED_CALL) return
        val ex = n.extras ?: return
        var who = (ex.getCharSequence(Notification.EXTRA_CONVERSATION_TITLE) ?: ex.getCharSequence(Notification.EXTRA_TITLE))?.toString()?.trim() ?: ""
        var text = ex.getCharSequence(Notification.EXTRA_TEXT)?.toString()?.trim() ?: ""
        val msgs = ex.getParcelableArray(Notification.EXTRA_MESSAGES)
        if (msgs != null && msgs.isNotEmpty()) {
            val last = msgs.last() as? android.os.Bundle
            last?.getCharSequence("text")?.toString()?.trim()?.let { if (it.isNotEmpty()) text = it }
            last?.getCharSequence("sender")?.toString()?.trim()?.let { if (it.isNotEmpty()) who = it }
        }
        if (text.isEmpty() || callWords.containsMatchIn(text)) return
        if (channel == "messenger" && notMessage.containsMatchIn("$who $text")) return
        add(ctx, channel, who.ifEmpty { "Customer" }, text.take(2000), s.postTime)
    }

    @Synchronized
    private fun add(ctx: Context, channel: String, who: String, text: String, time: Long) {
        val p = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE)
        val arr = try { JSONArray(p.getString(KEY, "[]")) } catch (_: Exception) { JSONArray() }
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            if (o.optString("channel") == channel && o.optString("who") == who && o.optString("text") == text) return
        }
        arr.put(JSONObject().put("channel", channel).put("who", who.take(120)).put("text", text).put("time", time))
        val keep = JSONArray()
        val from = maxOf(0, arr.length() - 200)
        for (i in from until arr.length()) keep.put(arr.get(i))
        p.edit().putString(KEY, keep.toString()).apply()
    }

    /** the ROSE page takes the queue (and it is emptied) */
    @Synchronized
    fun takeAll(ctx: Context): String {
        RoseNotifyService.instance?.let { svc -> try { svc.activeNotifications?.forEach { take(ctx, it) } } catch (_: Exception) { } }
        val p = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE)
        val arr = try { JSONArray(p.getString(KEY, "[]")) } catch (_: Exception) { JSONArray() }
        p.edit().putString(KEY, "[]").apply()
        return JSONObject().put("success", true).put("items", arr).toString()
    }
}
