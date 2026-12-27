# Step 54 Android Engineering

## Coverage

The native Android module covers Kotlin null safety, application architecture, Jetpack Compose, traditional Views, Activity and Fragment lifecycle, ViewModel, StateFlow and SharedFlow, coroutines, navigation, Room, DataStore, WorkManager, Retrofit, dependency injection, permissions, the application sandbox, memory, and Android testing tools.

## Coexistence

Compose can sit in a View hierarchy, and a Compose screen can embed an Android View. The module states that both toolkits can live in one app.

## Boundaries

Secrets belong in Android Keystore. WorkManager schedules deferrable work. The OS still decides when background work may run. This route does not run Gradle device tests or an emulator.
