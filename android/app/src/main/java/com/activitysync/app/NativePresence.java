package com.activitysync.app;
import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import java.nio.charset.StandardCharsets;
import java.util.Objects;
import java.util.function.Consumer;

/** Native SDK is optional; bridge-only builds never load it. All SDK calls run on main. */
final class NativePresence {
    private static final Handler main = new Handler(Looper.getMainLooper());
    private static boolean initialized;
    private static NativePresence active;
    private static native void init();
    private static native void pump();
    private static native int result();
    private static native void update(byte[] app,long start);
    private static native void clear();
    static boolean initialize(Activity activity) {
        if (!BuildConfig.NATIVE_DISCORD) return false;
        try {
            Class<?> sdk=Class.forName("com.discord.socialsdk.DiscordSocialSdkInit");
            sdk.getMethod("setEngineActivity",Activity.class).invoke(null,activity);
            if (!initialized) { System.loadLibrary("activitysync_native"); init(); initialized=true; }
            return true;
        } catch (ReflectiveOperationException | LinkageError | RuntimeException error) { return false; }
    }
    private final Consumer<String> report;
    private String desired;
    private long start, lastAttempt, lastPoll;
    private boolean running;
    NativePresence(Consumer<String> report) { this.report=report; }
    void start() {
        if(!initialized){report.accept("Discord SDK unavailable");return;}
        if(active!=null)active.stop();
        active=this;running=true;clear();report.accept("No active app");main.post(loop);
    }
    void set(String app) {
        main.post(()->{
            if(!running || active!=this)return;
            if(!Objects.equals(app,desired)){
                desired=app;start=System.currentTimeMillis();lastAttempt=0;
                if(app==null){clear();report.accept("No active app");}
                else{publish();}
            }
        });
    }
    private void publish(){
        if(desired==null)return;
        lastAttempt=SystemClock.elapsedRealtime();
        update(desired.getBytes(StandardCharsets.UTF_8),start);
        report.accept("Sending "+desired+" to Discord…");
    }
    private final Runnable loop=new Runnable(){
        public void run(){
            if(!running||active!=NativePresence.this)return;
            pump();
            long now=SystemClock.elapsedRealtime();
            if(desired!=null&&now-lastPoll>=1000){
                lastPoll=now;
                int r=result();
                if(r==1)report.accept("Discord accepted "+desired);
                else if(r<0)report.accept("Discord rejected activity; check signed-in app");
                else report.accept("Waiting for Discord…");
                if(now-lastAttempt>= (r==1?60000:15000))publish();
            }
            main.postDelayed(this,250);
        }
    };
    void stop(){
        running=false;main.removeCallbacks(loop);
        if(active!=this)return;
        active=null;desired=null;clear();
        // Give the SDK a brief opportunity to process the clear while the process remains alive.
        for(int i=1;i<=8;i++)main.postDelayed(()->{if(active==null)pump();},i*250L);
    }
}
