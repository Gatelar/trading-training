import { Config } from "@remotion/cli/config";

// Chrome déjà installé sur la machine : évite le téléchargement de Chrome Headless Shell.
Config.setBrowserExecutable("C:/Program Files/Google/Chrome/Application/chrome.exe");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(16);
Config.setPixelFormat("yuv420p");
