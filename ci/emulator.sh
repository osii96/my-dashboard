#!/usr/bin/env bash
# Starts a clean Android phone in the build machine, installs the app and uses it.
set -x
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules >/dev/null
sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
IMG="system-images;android-35;google_apis;x86_64"
yes | sdkmanager --install emulator platform-tools "$IMG" >/dev/null 2>&1
echo no | avdmanager create avd -n p -k "$IMG" --device "pixel_7" --force
adb start-server >/dev/null 2>&1
emulator -avd p -no-window -gpu swiftshader_indirect -no-audio -no-boot-anim -no-snapshot -camera-back emulated -memory 4096 >/tmp/emu.log 2>&1 &
timeout 300 adb wait-for-device shell 'while [ -z "$(getprop sys.boot_completed)" ]; do sleep 2; done'
adb shell input keyevent 82; adb shell settings put global window_animation_scale 0; adb shell settings put system screen_off_timeout 1800000
adb shell cmd package list packages | grep -i webview; adb shell dumpsys webviewupdate | grep -i "current webview"
mkdir -p /tmp/www && ln -sfn "$PWD/site" /tmp/www/my-dashboard
(cd /tmp/www && python3 -m http.server 8300 >/tmp/www.log 2>&1 &)
adb reverse tcp:8300 tcp:8300
pip install -q websocket-client
timeout 1000 python3 -u ci/test.py; R=$?
adb logcat -d -t 400 '*:E' > out/errors.txt
adb emu kill; adb kill-server
exit $R
