plugins { id("com.android.application") }
android {
    namespace = "essai.nuage"; compileSdk = 35
    defaultConfig { applicationId = "essai.nuage"; minSdk = 26; targetSdk = 34; versionCode = 1; versionName = "1" }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    lint { checkReleaseBuilds = false }
}
