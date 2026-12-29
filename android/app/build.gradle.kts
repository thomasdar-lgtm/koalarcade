plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Pour l'essai automatique sur téléphone virtuel : -Pabi=x86_64 -Paccueil=http://localhost:8000/
val abi = (findProperty("abi") as String?) ?: "arm64-v8a"
val accueil = (findProperty("accueil") as String?) ?: "https://thomasdar-lgtm.github.io/koalarcade/"

val synchro = (findProperty("synchro") as String?) ?: "https://koalarcade-a7a0a-default-rtdb.europe-west1.firebasedatabase.app"

android {
    namespace = "com.koala.arcade"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.koala.arcade"
        minSdk = 26
        targetSdk = 34
        versionCode = 17
        versionName = "1.11.0"
        ndk { abiFilters += abi }
        buildConfigField("String", "ACCUEIL", "\"$accueil\"")
        buildConfigField("String", "SYNCHRO", "\"$synchro\"")
        manifestPlaceholders["clair"] = accueil.startsWith("http:").toString()
    }

    signingConfigs {
        create("release") {
            storeFile = file("koalarcade.jks")
            storePassword = "koalarcade"
            keyAlias = "koalarcade"
            keyPassword = "koalarcade"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions { jvmTarget = "17" }
    buildFeatures { buildConfig = true }
    packaging {
        jniLibs {
            useLegacyPackaging = true // moteurs compressés dans l'APK, lus depuis leur dossier une fois installés
            keepDebugSymbols += "**/*_libretro_android.so"
        }
    }
    testOptions { unitTests.isReturnDefaultValues = true; unitTests.all { it.testLogging { showStandardStreams = true; exceptionFormat = org.gradle.api.tasks.testing.logging.TestExceptionFormat.FULL } } }
    lint { checkReleaseBuilds = false }
}

dependencies {
    implementation("com.github.Swordfish90:LibretroDroid:0.13.2")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
}
