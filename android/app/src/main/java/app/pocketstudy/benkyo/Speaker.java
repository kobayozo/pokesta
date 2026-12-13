package app.pocketstudy.benkyo;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import java.util.Locale;
import java.util.Set;

public class Speaker {
    private final TextToSpeech tts;
    private final Handler main = new Handler(Looper.getMainLooper());
    private boolean ready = false;
    private String pendingText;
    private String pendingLang;

    Speaker(Context context) {
        tts = new TextToSpeech(context.getApplicationContext(), status -> {
            ready = status == TextToSpeech.SUCCESS;
            if (ready && pendingText != null) {
                String text = pendingText;
                String lang = pendingLang;
                pendingText = null;
                pendingLang = null;
                speakNow(text, lang);
            }
        });
    }

    @JavascriptInterface
    public void speak(String text, String lang) {
        main.post(() -> {
            if (!ready) {
                pendingText = text;
                pendingLang = lang;
                return;
            }
            speakNow(text, lang);
        });
    }

    @JavascriptInterface
    public void stop() {
        main.post(() -> {
            pendingText = null;
            pendingLang = null;
            if (ready) tts.stop();
        });
    }

    void shutdown() {
        main.post(() -> {
            ready = false;
            tts.stop();
            tts.shutdown();
        });
    }

    private void speakNow(String text, String lang) {
        Locale locale = lang != null && lang.toLowerCase(Locale.US).startsWith("en") ? Locale.US : Locale.JAPAN;
        preferOffline(locale);
        tts.setPitch(1.2f);
        tts.setSpeechRate(0.82f);
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "pokesta");
    }

    private void preferOffline(Locale locale) {
        tts.setLanguage(locale);
        try {
            Set<Voice> voices = tts.getVoices();
            if (voices == null) return;
            Voice best = null;
            for (Voice voice : voices) {
                if (voice.isNetworkConnectionRequired()) continue;
                Locale voiceLocale = voice.getLocale();
                if (voiceLocale == null || !locale.getLanguage().equals(voiceLocale.getLanguage())) continue;
                if (best == null || voice.getQuality() > best.getQuality()) best = voice;
            }
            if (best != null) tts.setVoice(best);
        } catch (RuntimeException ignored) {
            tts.setLanguage(locale);
        }
    }
}
