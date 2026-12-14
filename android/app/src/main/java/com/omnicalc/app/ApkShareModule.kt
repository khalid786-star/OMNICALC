package com.omnicalc.app

import android.content.ClipData
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.content.FileProvider
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import java.io.File
import java.util.concurrent.Executors

class ApkShareModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  private val ioExecutor = Executors.newSingleThreadExecutor()

  override fun getName(): String = "ApkShare"

  private fun readInstalledApkMeta(): Triple<String, String, Long> {
    val pkgName = reactContext.packageName
    val pm = reactContext.packageManager
    val pkgInfo = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      pm.getPackageInfo(pkgName, PackageManager.PackageInfoFlags.of(0))
    } else {
      @Suppress("DEPRECATION")
      pm.getPackageInfo(pkgName, 0)
    }
    val versionName = pkgInfo.versionName ?: "1.0.0"
    val versionCode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      pkgInfo.longVersionCode
    } else {
      @Suppress("DEPRECATION")
      pkgInfo.versionCode.toLong()
    }
    return Triple(pkgName, versionName, versionCode)
  }

  @ReactMethod
  fun getApkInfo(promise: Promise) {
    ioExecutor.execute {
      try {
        val (pkgName, versionName, versionCode) = readInstalledApkMeta()
        val isExpoGo = pkgName == "host.exp.exponent"
        val sourcePath = reactContext.applicationInfo?.publicSourceDir
          ?: reactContext.applicationInfo?.sourceDir
        val sourceFile = if (!sourcePath.isNullOrEmpty()) File(sourcePath) else null
        val exists = sourceFile != null && sourceFile.exists() && sourceFile.isFile && sourceFile.length() > 0L

        val result = Arguments.createMap().apply {
          putBoolean("available", exists && !isExpoGo)
          putBoolean("isExpoGo", isExpoGo)
          putBoolean("exists", exists)
          putString("packageName", pkgName)
          putString("versionName", versionName)
          putDouble("versionCode", versionCode.toDouble())
          putString("sourcePath", sourcePath ?: "")
          putDouble("sizeBytes", if (exists && sourceFile != null) sourceFile.length().toDouble() else 0.0)
          putString("fileName", "OMNICALC-v$versionName-release.apk")
        }
        promise.resolve(result)
      } catch (e: Exception) {
        promise.reject("APK_INFO_ERROR", e.message ?: "Failed to inspect installed APK", e)
      }
    }
  }

  @ReactMethod
  fun shareApk(promise: Promise) {
    ioExecutor.execute {
      try {
        val (pkgName, versionName, _) = readInstalledApkMeta()
        if (pkgName == "host.exp.exponent") {
          val map = Arguments.createMap().apply {
            putBoolean("ok", false)
            putString("reason", "expo_go_runtime")
            putString(
              "message",
              "APK sharing requires the standalone installed OMNICALC Android APK rather than Expo Go."
            )
          }
          promise.resolve(map)
          return@execute
        }

        val sourcePath = reactContext.applicationInfo?.publicSourceDir
          ?: reactContext.applicationInfo?.sourceDir
        if (sourcePath.isNullOrEmpty()) {
          val map = Arguments.createMap().apply {
            putBoolean("ok", false)
            putString("reason", "missing_apk")
            putString("message", "No installed OMNICALC APK file path was found on this device.")
          }
          promise.resolve(map)
          return@execute
        }

        val sourceFile = File(sourcePath)
        if (!sourceFile.exists() || !sourceFile.isFile || sourceFile.length() <= 0L) {
          val map = Arguments.createMap().apply {
            putBoolean("ok", false)
            putString("reason", "missing_apk")
            putString("message", "The OMNICALC APK file could not be read from device storage.")
          }
          promise.resolve(map)
          return@execute
        }

        val exportDir = File(reactContext.cacheDir, "shared-apk")
        if (!exportDir.exists()) {
          exportDir.mkdirs()
        }
        val fileName = "OMNICALC-v$versionName-release.apk"
        val destFile = File(exportDir, fileName)

        if (!destFile.exists() || destFile.length() != sourceFile.length()) {
          sourceFile.inputStream().use { input ->
            destFile.outputStream().use { output ->
              input.copyTo(output, bufferSize = 64 * 1024)
            }
          }
        }

        val contentUri = FileProvider.getUriForFile(
          reactContext,
          "$pkgName.fileprovider",
          destFile
        )

        val shareIntent = Intent(Intent.ACTION_SEND).apply {
          type = "application/vnd.android.package-archive"
          putExtra(Intent.EXTRA_STREAM, contentUri)
          putExtra(Intent.EXTRA_SUBJECT, "OMNICALC Android APK (v$versionName)")
          putExtra(
            Intent.EXTRA_TEXT,
            "Install OMNICALC v$versionName (Offline Scientific & Engineering Calculator)."
          )
          clipData = ClipData.newRawUri(fileName, contentUri)
          addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }

        val chooser = Intent.createChooser(shareIntent, "Share OMNICALC APK").apply {
          addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }

        UiThreadUtil.runOnUiThread {
          try {
            val hostActivity = reactContext.currentActivity
            if (hostActivity != null && !hostActivity.isFinishing && !hostActivity.isDestroyed) {
              hostActivity.startActivity(chooser)
            } else {
              chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
              reactContext.startActivity(chooser)
            }
            val okMap = Arguments.createMap().apply {
              putBoolean("ok", true)
              putString("reason", "shared")
              putString("fileName", fileName)
              putString("sourcePath", sourcePath)
              putDouble("sizeBytes", destFile.length().toDouble())
              putString("message", "Opened Android share sheet with $fileName.")
            }
            promise.resolve(okMap)
          } catch (uiErr: Exception) {
            val errMap = Arguments.createMap().apply {
              putBoolean("ok", false)
              putString("reason", "share_failed")
              putString("message", uiErr.message ?: "Unable to launch Android share sheet for the APK.")
            }
            promise.resolve(errMap)
          }
        }
      } catch (e: Exception) {
        val errMap = Arguments.createMap().apply {
          putBoolean("ok", false)
          putString("reason", "share_failed")
          putString("message", e.message ?: "Unable to launch Android share sheet for the APK.")
        }
        promise.resolve(errMap)
      }
    }
  }

  override fun invalidate() {
    ioExecutor.shutdown()
    super.invalidate()
  }
}
