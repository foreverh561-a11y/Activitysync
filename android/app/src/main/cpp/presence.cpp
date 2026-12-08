#include <jni.h>
#include <memory>
#include <string>
#include <cstdint>
#define DISCORDPP_IMPLEMENTATION
#include "discordpp.h"

// All calls are serialized on Android's main thread.
namespace {
std::unique_ptr<discordpp::Client> client;
uint64_t generation = 0;
int status = 0;
}
extern "C" JNIEXPORT void JNICALL
Java_com_activitysync_app_NativePresence_init(JNIEnv*,jclass){
    if(!client){client=std::make_unique<discordpp::Client>();client->SetApplicationId(1579798945075302505ULL);}
}
extern "C" JNIEXPORT void JNICALL
Java_com_activitysync_app_NativePresence_pump(JNIEnv*,jclass){if(client)discordpp::RunCallbacks();}
extern "C" JNIEXPORT jint JNICALL
Java_com_activitysync_app_NativePresence_result(JNIEnv*,jclass){return status;}
extern "C" JNIEXPORT void JNICALL
Java_com_activitysync_app_NativePresence_clear(JNIEnv*,jclass){
    ++generation;status=0;if(client)client->ClearRichPresence();
}
extern "C" JNIEXPORT void JNICALL
Java_com_activitysync_app_NativePresence_update(JNIEnv* env,jclass,jbyteArray bytes,jlong start){
    if(!client||!bytes){status=-1;return;}
    const auto n=env->GetArrayLength(bytes);
    std::string name(static_cast<size_t>(n),'\0');
    env->GetByteArrayRegion(bytes,0,n,reinterpret_cast<jbyte*>(name.data()));
    if(env->ExceptionCheck()){status=-1;return;}
    discordpp::Activity activity;
    activity.SetType(discordpp::ActivityTypes::Playing);
    activity.SetDetails("Using "+name);
    activity.SetState("Android");
    activity.SetStatusDisplayType(discordpp::StatusDisplayTypes::Details);
    discordpp::ActivityTimestamps timestamps;
    timestamps.SetStart(static_cast<uint64_t>(start));
    activity.SetTimestamps(timestamps);
    const auto request=++generation;
    status=0;
    client->UpdateRichPresence(std::move(activity),[request](discordpp::ClientResult result){
        if(generation==request)status=result.Successful()?1:-1;
    });
}
