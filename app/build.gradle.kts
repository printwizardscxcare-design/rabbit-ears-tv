plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android {
 namespace="stream.rabbitears.tv"
 compileSdk=36
 defaultConfig { applicationId="stream.rabbitears.tv"; minSdk=23; targetSdk=36; versionCode=1; versionName="0.1.0-beta.1" }
 buildFeatures { buildConfig=true }
 flavorDimensions+="platform"
 productFlavors {
  create("androidtv") { dimension="platform"; manifestPlaceholders["leanbackRequired"]="true"; buildConfigField("String","DISTRIBUTION","\"Android TV / Google TV\"") }
  create("fireos") { dimension="platform"; manifestPlaceholders["leanbackRequired"]="false"; buildConfigField("String","DISTRIBUTION","\"Fire TV · Fire OS\"") }
 }
 val store=providers.environmentVariable("TV_UPLOAD_STORE_FILE")
 val storePassword=providers.environmentVariable("TV_UPLOAD_STORE_PASSWORD")
 val alias=providers.environmentVariable("TV_UPLOAD_KEY_ALIAS")
 val keyPassword=providers.environmentVariable("TV_UPLOAD_KEY_PASSWORD")
 if(gradle.startParameter.taskNames.any { it.contains("Release",true) }) require(listOf(store,storePassword,alias,keyPassword).all { it.isPresent }) { "Release builds require all TV_UPLOAD_* signing variables. Never release with a debug key." }
 signingConfigs { create("upload") { if(store.isPresent) { storeFile=file(store.get());this.storePassword=storePassword.orNull;keyAlias=alias.orNull;this.keyPassword=keyPassword.orNull } } }
 buildTypes { release { signingConfig=signingConfigs.getByName("upload");isMinifyEnabled=false } }
 compileOptions { sourceCompatibility=JavaVersion.VERSION_17;targetCompatibility=JavaVersion.VERSION_17 }
 lint { abortOnError=true }
}
kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }
dependencies { implementation("androidx.activity:activity:1.10.1"); testImplementation("junit:junit:4.13.2") }
