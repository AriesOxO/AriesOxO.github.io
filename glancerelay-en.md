---
layout: article
lang: en
title: GlanceRelay – Turn an Android phone into a PC or Mac hardware monitor
description: Track CPU and GPU temperatures, memory, network activity and game FPS on a spare Android phone. Connect locally without a cloud account.
permalink: /projects/glancerelay/en/
chinese_url: /projects/glancerelay/
cover: /assets/images/share/glancerelay.png
show_date: false
sharing: false
comment: false
---

[简体中文](/projects/glancerelay/) · [Download GlanceRelay](https://github.com/AriesOxO/GlanceRelay/releases/latest) · [GitHub](https://github.com/AriesOxO/GlanceRelay)

Keep your game or editor full screen. Place a spare Android phone beside your display to see CPU and GPU temperatures, memory usage and network traffic. GlanceRelay sends readings directly from your computer to your phone. No account is required.

![GlanceRelay Android dashboard showing hardware readings on a phone](/assets/images/share/glancerelay.png)

## Install and pair

1. Download the universal APK for Android 8.0 or later. From the same release, choose a Windows x64 installer or the macOS 13+ package for Apple Silicon or Intel. Mac packages are not notarized. Intel hardware testing is still pending.
2. Connect both devices to the same trusted network. Your computer can use Ethernet. Open the Windows tray or Mac menu bar app and choose the phone pairing option.
3. Scan the QR code with GlanceRelay on your phone. Keep the code private. When the charts start updating, rotate the phone and choose the cards you want.

Without Wi-Fi, try Bluetooth. On Windows you can also connect a data cable, enable USB debugging, authorize your own computer and scan the USB pairing code. Mac USB requires a separate ADB installation and has not been tested on hardware.

## Look back at a frame-time spike

Enable frame tracking from the tray or menu bar. Open the game dashboard on the phone and tap a spike from the last 30 seconds. Compare it with nearby CPU, GPU and memory readings. On Mac, frame data depends on Metal tools and the selected app. A dash means the reading was unavailable.

[Connection help and platform details](https://github.com/AriesOxO/GlanceRelay/blob/main/README.en.md#troubleshooting) · [Report an issue](https://github.com/AriesOxO/GlanceRelay/issues/new/choose)
