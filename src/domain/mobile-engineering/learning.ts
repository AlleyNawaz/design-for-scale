export const MOBILE_JOURNEY = [
  'Name the device constraint the feature must survive',
  'Keep user data usable when the network disappears',
  'Respect lifecycle, permission, and background limits',
  'Ship only after testing, signing, and staged release evidence exist',
] as const;

export const MOBILE_LESSON_LINKS = [
  { id: 'LES-035', title: 'Processes and lifetime' },
  { id: 'LES-044', title: 'Programming paradigms' },
  { id: 'LES-053', title: 'Unit, integration, contract, and end-to-end testing' },
  { id: 'LES-054', title: 'CI/CD basics and semantic versioning' },
  { id: 'LES-067', title: 'Networking foundations' },
  { id: 'LES-072', title: 'HTTP and TLS timing' },
  { id: 'LES-079', title: 'Backend services' },
  { id: 'LES-084', title: 'API design' },
  { id: 'LES-086', title: 'Idempotency and retries' },
  { id: 'LES-087', title: 'Distributed systems foundations' },
  { id: 'LES-089', title: 'Consistency and replication' },
  { id: 'LES-117', title: 'Secrets and network security' },
  { id: 'LES-131', title: 'Modular architecture' },
] as const;

export interface MobileCourseModule {
  id: string;
  title: string;
  objectives: string[];
  prerequisites: string[];
  simple: string;
  technical: string;
  terms: Array<{ term: string; meaning: string }>;
  diagram: string[];
  example: string;
  steps: string[];
  useCase: string;
  code: string;
  mistakes: string[];
  exercise: string;
  assessment: string;
  interview: string;
  reading: string;
  connections: string;
}

function courseModule(input: MobileCourseModule): MobileCourseModule {
  return input;
}

export const MOBILE_COURSE_MODULES: MobileCourseModule[] = [
  courseModule({
    id: 'foundations',
    title: 'Mobile application engineering foundations',
    objectives: [
      'Explain what mobile engineering adds beyond a website.',
      'Choose native or cross-platform work from constraints, not fashion.',
      'Separate a simulator result from a real device result.',
    ],
    prerequisites: ['LES-067', 'LES-079'],
    simple: 'A mobile app runs on a phone the user carries. The network drops, the battery is finite, and the operating system can suspend or kill the process. Engineering the app means designing for those limits.',
    technical: 'Mobile application engineering is the work of shipping a client that remains correct when the process dies, the radio disappears, a permission is denied, and an old binary is still installed. Native iOS uses Swift with SwiftUI or UIKit. Native Android uses Kotlin with Jetpack Compose or Views. Cross-platform tools such as React Native and Flutter share more product code and still call platform APIs through a bridge, module, channel, or plugin. iOS and Android differ in lifecycle, permission prompts, background budgets, signing, and store review. A typical client architecture has a screen, a state holder, a repository, a local store, and a network client. Client-server communication still uses HTTP or a socket, but the client must survive timeout, retry, and offline edits. Hardware limits include CPU, memory, storage, radios, sensors, and thermal throttling. Development environments include Xcode, Android Studio, and the cross-platform toolchains. A simulator or emulator is useful for layout and logic. It is not a measurement of a real phone camera, radio, battery, or OEM quirk. Prefer native work when the product needs deep OS integration, the newest platform APIs, or the tightest frame budget. Prefer cross-platform work when one team must ship similar features on both stores and the shared surface is large. No stack is universally superior.',
    terms: [
      { term: 'Native app', meaning: 'An app built with the platform language and UI toolkit.' },
      { term: 'Cross-platform app', meaning: 'An app that shares code across iOS and Android through a framework.' },
      { term: 'Emulator', meaning: 'A software stand-in for a device. It is not a measurement of a real phone.' },
      { term: 'Client-server', meaning: 'The phone asks a remote service for data or a decision and must tolerate a failed ask.' },
    ],
    diagram: ['User action', 'Mobile UI', 'Local state', 'Network client', 'API'],
    example: 'A notes app that only works while online fails on a train. A notes app that saves locally and syncs later keeps working. The second app still needs a conflict rule when a laptop edits the same note.',
    steps: ['Name the user job.', 'Name the OS and device limits.', 'Choose native or shared code.', 'Plan offline and failure behavior.', 'Decide what a simulator cannot prove.'],
    useCase: 'A team ports a desktop dashboard to a phone and keeps long blocking work on the UI thread. Scrolling stutters and the OS kills the process.',
    code: `type ClientChoice = 'native-ios' | 'native-android' | 'react-native' | 'flutter';
type TargetPlatform = 'ios' | 'android' | 'both';

function chooseClient(target: TargetPlatform, needsNewOsApi: boolean, sharedSurfaceLarge: boolean): ClientChoice {
  if (needsNewOsApi && target === 'ios') return 'native-ios';
  if (needsNewOsApi && target === 'android') return 'native-android';
  if (sharedSurfaceLarge && target === 'both') return 'flutter';
  return target === 'ios' ? 'native-ios' : 'native-android';
}`,
    mistakes: ['Treating a phone as a small laptop.', 'Choosing a framework because it is popular.', 'Testing only on a simulator.', 'Assuming the process stays alive after the user leaves.'],
    exercise: 'Write when you would choose native iOS and when you would choose Flutter for a field-service app that uses the camera, offline forms, and one small team.',
    assessment: 'Why is a simulator result not a device result?',
    interview: 'When is cross-platform development the better engineering choice?',
    reading: 'LES-067 for networks. LES-079 for client-server services. Continue with the lifecycle module before choosing a UI toolkit.',
    connections: 'Continue to the application lifecycle.',
  }),
  courseModule({
    id: 'lifecycle',
    title: 'Mobile application lifecycle',
    objectives: [
      'Trace foreground, background, suspension, and termination.',
      'Restore state after the process dies.',
      'Release sensors and observers when a screen is no longer visible.',
    ],
    prerequisites: ['LES-035'],
    simple: 'A phone app is not always running. The user leaves, a call arrives, or the OS reclaims memory. The app must save what matters and rebuild it later.',
    technical: 'Startup can be cold, when no process exists, or warm, when the process is still alive. Initialization must not assume a previous in-memory session. iOS uses application events and scene events. A scene can become active, inactive, or backgrounded while the process remains. Android uses Activity and, historically, Fragment lifecycles. Rotation can destroy and recreate an Activity. Background execution is limited. Suspension can freeze timers and sockets. Termination drops in-memory state. State restoration reloads persisted drafts, navigation, and session tokens, then rejects work that assumed an open connection. Interruptions include permission dialogs, incoming calls, split-screen, and fold posture changes. Recovery after termination is a cold start that trusts disk, not memory. Lifecycle-aware resource management stops location updates, cameras, database observers, and collectors when the screen is gone. A form draft saved on background survives a later kill. A draft kept only in a view model disappears.',
    terms: [
      { term: 'Cold start', meaning: 'Launch after the process is not running.' },
      { term: 'Warm start', meaning: 'Return while the process is still alive.' },
      { term: 'State restoration', meaning: 'Rebuild the screen from saved data after termination.' },
      { term: 'Scene', meaning: 'One visible iOS UI instance. An app can have more than one scene.' },
    ],
    diagram: ['Not running', 'Foreground', 'Background', 'Suspended', 'Terminated', 'Restored'],
    example: 'A checkout screen saves the cart when the app moves to the background. After a kill, restoration reloads that cart. GPS started for a live trip stops when the trip ends.',
    steps: ['Detect the lifecycle event.', 'Persist user data.', 'Release expensive resources.', 'Restore only from durable state.', 'Refuse to trust an old socket.'],
    useCase: 'A delivery app keeps GPS running after the user leaves the tracking screen and drains the battery.',
    code: `type AppState = 'foreground' | 'background' | 'terminated';

function onBackground(draft: string, store: { save(value: string): void }) {
  store.save(draft);
}

function onRestore(store: { load(): string | null }): string {
  return store.load() ?? '';
}`,
    mistakes: ['Assuming the process stays alive.', 'Saving only on a close button.', 'Leaving sensors running in the background.', 'Restoring a screen from a stale in-memory flag.'],
    exercise: 'List what a checkout screen must save before the app goes to the background, and what it must rebuild after a kill.',
    assessment: 'What is lost when the process is terminated?',
    interview: 'How do you recover an app after the OS kills it?',
    reading: 'LES-035 for process lifetime. This module applies that idea to a phone app and to iOS scenes and Android activities.',
    connections: 'UI engineering depends on lifecycle-aware state.',
  }),
  courseModule({
    id: 'ui',
    title: 'Mobile UI engineering',
    objectives: [
      'Build component-based screens with explicit state.',
      'Keep lists, forms, and navigation maintainable.',
      'Adapt layout for tablets and foldables without blocking the UI thread.',
    ],
    prerequisites: ['LES-076'],
    simple: 'A mobile screen is a small, touch-first interface. Layout must adapt to phones, tablets, and foldables. The UI thread must stay free so taps and scrolls stay responsive.',
    technical: 'Declarative UI describes the screen from state. Imperative UI mutates views directly. SwiftUI and Compose are declarative. UIKit and Android Views are historically imperative and can still host declarative screens. Component-based interfaces split a screen into small views that receive state and emit events. Layout systems include stacks, constraints, and flexible boxes. Navigation is a stack, tabs, or a graph of destinations. Screen transitions should preserve the previous draft. State management decides whether a value is local to one screen or owned above the screens. Forms need validation, keyboard handling, and accessible labels. Lists should render visible rows, not every record. Responsive and adaptive layouts change structure at large widths. Tablets can show list and detail together. Foldables add a hinge and changing window size. Rendering performance depends on cheap bind work and virtualization. The UI thread draws frames and handles input. Network, disk, and image decode belong off that thread.',
    terms: [
      { term: 'Declarative UI', meaning: 'The screen is a function of current state.' },
      { term: 'UI thread', meaning: 'The thread that draws frames and handles input.' },
      { term: 'Lazy list', meaning: 'A list that creates rows as they approach the viewport.' },
      { term: 'Adaptive layout', meaning: 'A layout that changes structure for width, posture, or input mode.' },
    ],
    diagram: ['State', 'Screen', 'Navigation stack', 'Visible rows'],
    example: 'A chat list with ten thousand messages binds visible rows. On a tablet the same inbox shows the list and the open message. A phone shows one pane and a back action.',
    steps: ['Model screen state.', 'Compose small components.', 'Navigate with an explicit stack.', 'Virtualize long lists.', 'Check tablet and foldable widths.'],
    useCase: 'A settings form loses typed text when rotation recreates the screen because the draft lived only in a view.',
    code: `import androidx.compose.foundation.clickable
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

data class InboxState(val rows: List<String>, val draft: String)

@Composable
fun Inbox(state: InboxState, onOpen: (String) -> Unit) {
  LazyColumn {
    items(state.rows) { row ->
      Text(text = row, modifier = Modifier.clickable { onOpen(row) })
    }
  }
}`,
    mistakes: ['Doing network work on the UI thread.', 'Keeping navigation in scattered boolean flags.', 'Ignoring tablet and foldable widths.', 'Inflating every row of a long list at launch.'],
    exercise: 'Split a crowded profile screen into state, list, and form components, then describe the tablet two-pane layout.',
    assessment: 'Why does lazy rendering matter on a phone?',
    interview: 'How do declarative and imperative mobile UI differ?',
    reading: 'LES-076 and LES-078 for interface structure. This module adds touch, lifecycle, and device layout.',
    connections: 'Native iOS and Android modules show the platform toolkits.',
  }),
  courseModule({
    id: 'ios',
    title: 'Native iOS engineering',
    objectives: [
      'Read Swift, SwiftUI, and UIKit examples.',
      'Use Keychain, URLSession, Codable, and structured concurrency correctly.',
      'Explain how SwiftUI and UIKit can coexist.',
    ],
    prerequisites: ['LES-044', 'LES-084'],
    simple: 'iOS apps are usually written in Swift. SwiftUI builds screens from state. UIKit is still present in many products. The two can live in one app.',
    technical: 'Swift uses value types, optionals, protocols, and error throwing. A missing token should be an optional or a thrown error, not a force unwrap. SwiftUI views are lightweight descriptions of the screen. UIKit uses view controllers and imperative view updates. An app can host a SwiftUI view inside a UIHostingController, and a SwiftUI screen can wrap a UIKit view with UIViewRepresentable. Application and scene lifecycle events decide when to save and when to stop work. NavigationStack owns a typed path. Observable state, such as an ObservableObject or the newer Observation model, drives redraws. async/await makes asynchronous code readable. Structured concurrency keeps child tasks tied to a parent lifetime so leaving a screen can cancel the request. URLSession performs HTTP. Codable maps JSON and fails closed when a required field is missing. Core Data and SwiftData persist objects on device. Keychain stores secrets. Local notifications and background tasks have OS limits. Permission prompts must match a real purpose string. ARC frees a class instance when no strong reference remains. A closure that captures self strongly can leak a screen. Instruments profiles CPU, memory, energy, and hangs. iOS architecture usually keeps views thin, puts screen state in an observable model, and hides storage behind a repository. XCTest covers unit tests. XCUITest drives visible labels. This course does not run Xcode.',
    terms: [
      { term: 'SwiftUI', meaning: 'Apple declarative UI framework.' },
      { term: 'ARC', meaning: 'Automatic Reference Counting for class instances.' },
      { term: 'Keychain', meaning: 'iOS storage for secrets such as tokens.' },
      { term: 'NavigationStack', meaning: 'A SwiftUI container that owns a typed navigation path.' },
    ],
    diagram: ['SwiftUI view', 'Observable state', 'URLSession', 'Keychain or SwiftData'],
    example: 'A login screen stores the refresh token in Keychain and keeps only a short-lived access token in memory. A UIKit settings controller hosts a SwiftUI profile form.',
    steps: ['Model the screen state.', 'Load data with URLSession.', 'Decode with Codable.', 'Persist secrets in Keychain.', 'Cancel tasks when the view disappears.'],
    useCase: 'A feed stores an access token in UserDefaults. A backup or debug dump can expose it.',
    code: `import Foundation

struct Note: Codable, Identifiable {
  let id: String
  let title: String
}

enum NoteLoadError: Error {
  case badResponse
}

func loadNotes(from url: URL) async throws -> [Note] {
  let (data, response) = try await URLSession.shared.data(from: url)
  guard let http = response as? HTTPURLResponse, http.statusCode == 200 else {
    throw NoteLoadError.badResponse
  }
  return try JSONDecoder().decode([Note].self, from: data)
}`,
    mistakes: ['Force-unwrapping network results.', 'Storing tokens in UserDefaults.', 'Starting unstructured tasks with no cancellation.', 'Assuming SwiftUI replaced every UIKit screen.'],
    exercise: 'Write a Swift function that decodes a note list, maps a failure to a user-visible error, and stores no token in UserDefaults.',
    assessment: 'Where should an iOS app store a refresh token?',
    interview: 'How can SwiftUI and UIKit coexist in one app?',
    reading: 'Apple platform documentation for SwiftUI, URLSession, Codable, Keychain, and Instruments. This course does not run Xcode.',
    connections: 'Android engineering covers the same jobs with Kotlin.',
  }),
  courseModule({
    id: 'android',
    title: 'Native Android engineering',
    objectives: [
      'Read Kotlin, Compose, and View examples.',
      'Use ViewModel, StateFlow, Room, WorkManager, and the app sandbox.',
      'Explain how Compose and traditional Views can coexist.',
    ],
    prerequisites: ['LES-044', 'LES-084'],
    simple: 'Android apps are usually written in Kotlin. Jetpack Compose builds screens from state. Traditional Views still appear in existing products. The two can coexist.',
    technical: 'Kotlin adds null safety, data classes, and coroutines. An Activity hosts the UI and can be destroyed on rotation. A Fragment is a reusable UI piece with its own lifecycle. A ViewModel survives configuration change and should not hold a view or Activity. StateFlow exposes the latest screen state. SharedFlow can emit one-off events such as a navigation request. Coroutines in viewModelScope cancel when the ViewModel clears. Navigation graphs name destinations. Room stores relational data. DataStore stores preferences and is still a poor place for a refresh token. WorkManager schedules deferrable background work with constraints. Retrofit wraps HTTP. Dependency injection supplies repositories. Runtime permissions gate sensors and personal data. Each app runs in a sandbox with a private data directory. Memory leaks often come from leaked contexts, listeners, or uncancelled collectors. Android testing uses unit tests, Robolectric or instrumented tests, and UI tests such as Espresso or Compose UI tests. Compose can sit in a View hierarchy through ComposeView, and a Compose screen can embed an Android View through AndroidView. This course does not run an emulator.',
    terms: [
      { term: 'ViewModel', meaning: 'A holder for screen state that survives rotation.' },
      { term: 'WorkManager', meaning: 'Android API for deferrable background work.' },
      { term: 'Sandbox', meaning: 'The OS isolation that keeps one app out of another app files.' },
      { term: 'StateFlow', meaning: 'A hot flow that always has a current state value.' },
    ],
    diagram: ['Compose UI', 'ViewModel', 'Repository', 'Room or network'],
    example: 'A task list collects StateFlow in the UI and writes through a repository into Room. A legacy map View stays inside the Compose screen through AndroidView.',
    steps: ['Keep UI state in a ViewModel.', 'Persist with Room.', 'Schedule sync with WorkManager.', 'Request only needed permissions.', 'Stop collectors when the screen leaves.'],
    useCase: 'An Activity starts a network call in onCreate and loses the result after rotation.',
    code: `import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class Note(val id: String, val title: String)

interface NotesRepository {
  fun observeNotes(): kotlinx.coroutines.flow.Flow<List<Note>>
  suspend fun save(note: Note)
}

class NotesViewModel(
  private val repo: NotesRepository,
) : ViewModel() {
  val notes: StateFlow<List<Note>> = repo.observeNotes()
    .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

  fun save(note: Note) {
    viewModelScope.launch { repo.save(note) }
  }
}`,
    mistakes: ['Holding an Activity in a ViewModel.', 'Using a raw thread for every request.', 'Writing secrets to plain SharedPreferences.', 'Treating the sandbox as enough protection for a lost phone.'],
    exercise: 'Describe how Compose and a legacy View can share one screen, and where the refresh token should live.',
    assessment: 'Why should a ViewModel avoid holding a view?',
    interview: 'When would you use WorkManager instead of a coroutine in the UI?',
    reading: 'Android developer documentation for Compose, ViewModel, Room, DataStore, and WorkManager. This course does not run an emulator.',
    connections: 'Cross-platform work reuses these platform rules.',
  }),
  courseModule({
    id: 'cross-platform',
    title: 'Cross-platform mobile development',
    objectives: [
      'Compare React Native, Flutter, and native stacks.',
      'Name the limits of shared code.',
      'Plan native fallbacks for platform-only APIs.',
    ],
    prerequisites: ['LES-076'],
    simple: 'Cross-platform frameworks exist so one team can share product code. They do not remove iOS or Android rules. No stack is universally superior.',
    technical: 'Cross-platform frameworks exist because many products need similar screens on both stores and cannot staff two full native teams. React Native renders native components from JavaScript or TypeScript. Its component architecture maps shared components onto platform views. Native modules and the newer interop layer reach camera, Keychain, and other OS APIs. Flutter draws a widget tree with its own renderer. Dart is the Flutter language. Platform channels and plugins talk to host code. Shared business logic can live in one module while navigation, permissions, secure storage, and store packaging stay platform-aware. Native API access still needs the OS permission flow. Performance trade-offs appear in startup, long lists, animations, and chatty native interop. Dependency management differs: npm or similar for React Native, pub for Flutter, and each still inherits Xcode and Gradle. Compare native iOS, native Android, React Native, and Flutter on team skill, OS integration, frame budget, and how similar the two apps must remain. Choose native when a feature depends on a new OS API or a strict performance budget. Choose shared code when the product surface is similar and native fallbacks are planned.',
    terms: [
      { term: 'Native module', meaning: 'Platform code a cross-platform app can call.' },
      { term: 'Widget tree', meaning: 'The Flutter description of the UI.' },
      { term: 'Platform channel', meaning: 'A message path between Dart and host code.' },
      { term: 'Platform bridge', meaning: 'The React Native path from JavaScript to native code.' },
    ],
    diagram: ['Shared UI or logic', 'Bridge or channel', 'iOS API', 'Android API'],
    example: 'A shared checkout form still needs separate Keychain and Keystore adapters for tokens. A camera editor may stay native until the shared permission path is proven on both stores.',
    steps: ['List shared features.', 'List platform-only features.', 'Choose the stack from those lists.', 'Plan native fallbacks.', 'Keep secrets out of shared plain storage.'],
    useCase: 'A team assumes Flutter plugins cover every sensor and then discovers a missing Android permission path.',
    code: `type Stack = 'native-ios' | 'native-android' | 'react-native' | 'flutter';

function secretStore(stack: Stack): 'keychain' | 'keystore' | 'platform-adapter' {
  if (stack === 'native-ios') return 'keychain';
  if (stack === 'native-android') return 'keystore';
  return 'platform-adapter';
}`,
    mistakes: ['Claiming one framework always wins.', 'Ignoring native build and store rules.', 'Putting secrets in shared plain storage.', 'Assuming a plugin erases OS permission prompts.'],
    exercise: 'Make a comparison table for native iOS, native Android, React Native, and Flutter on UI, APIs, performance, and release tooling.',
    assessment: 'What still stays platform-specific in a cross-platform app?',
    interview: 'When would you refuse a cross-platform rewrite?',
    reading: 'React Native and Flutter architecture docs. This course does not compile those apps.',
    connections: 'Networking and offline modules apply to every stack.',
  }),
  courseModule({
    id: 'networking',
    title: 'Mobile networking and API integration',
    objectives: [
      'Handle tokens, timeouts, retries, and cancellation on a phone.',
      'Explain why mobile networks are less predictable than servers.',
      'Retry writes only with an idempotency contract.',
    ],
    prerequisites: ['LES-072', 'LES-084', 'LES-086'],
    simple: 'A phone radio changes as the user moves. Requests time out, tokens expire, and the same tap can be retried. The client must cancel, back off, and avoid duplicate writes.',
    technical: 'This module builds on networking and API lessons. It does not repeat TCP or HTTP basics. REST and GraphQL both need timeouts, typed errors, and auth headers. WebSockets need reconnect, heartbeat, and catch-up from the last acknowledged id. Access tokens expire. Refresh tokens must live in Keychain or Keystore and rotate according to the server contract. Parallel 401 responses should share one refresh. Screen exit should cancel in-flight reads. Writes that already reached the server still need the API contract. Retry only safe or idempotent operations, with exponential backoff, jitter, and a cap. 400 should not retry. 503 and 429 may retry within a budget. Connectivity callbacks are hints, not proof that a request will succeed. Slow networks need honest progress and a local draft. Deduplicate identical in-flight reads. Large uploads need progress, pause, resume, and a stable object id. The network request lifecycle is start, in flight, success, timeout, cancel, or unauthorized. API versioning matters because store updates lag. Mobile networks are less predictable because the phone moves across cells, Wi-Fi, tunnels, and captive portals.',
    terms: [
      { term: 'Backoff', meaning: 'Waiting longer after each failed retry.' },
      { term: 'Idempotent write', meaning: 'A write that can be repeated without a second side effect.' },
      { term: 'Request cancellation', meaning: 'Stopping work the screen no longer needs.' },
      { term: 'Single-flight refresh', meaning: 'One token refresh runs while other requests wait.' },
    ],
    diagram: ['Screen', 'HTTP client', 'Token store', 'Retry policy', 'API'],
    example: 'A payment tap times out. The client retries with the same idempotency key instead of creating a second charge. A search request is cancelled when the user leaves.',
    steps: ['Attach the access token.', 'Set a timeout.', 'Cancel on leave.', 'Retry only when the contract allows it.', 'Resume large transfers from a saved offset.'],
    useCase: 'A feed retries every failed GET immediately and drains the battery on a weak radio.',
    code: `import kotlinx.coroutines.withTimeout

data class Feed(val items: List<String>)

interface FeedApi {
  suspend fun feed(): Feed
}

suspend fun loadFeed(api: FeedApi): Result<Feed> {
  return try {
    withTimeout(8_000) { Result.success(api.feed()) }
  } catch (error: Exception) {
    Result.failure(error)
  }
}

fun shouldRetry(status: Int, attempt: Int, maxAttempts: Int): Boolean {
  if (attempt >= maxAttempts) return false
  return status == 408 || status == 429 || status >= 500
}`,
    mistakes: ['Retrying a non-idempotent POST blindly.', 'Ignoring token refresh races.', 'Treating a connectivity flag as a successful request.', 'Restarting a large upload from zero after every drop.'],
    exercise: 'Write a retry rule for 503 and a no-retry rule for 400. Then describe how a timed-out payment stays safe.',
    assessment: 'Why should leaving a screen cancel its request?',
    interview: 'How do you refresh an expired mobile access token without logging the user out on every race?',
    reading: 'LES-072, LES-084, and LES-086.',
    connections: 'Offline-first design starts when the request cannot complete.',
  }),
  courseModule({
    id: 'offline',
    title: 'Offline-first mobile architecture',
    objectives: [
      'Design local writes, queues, sync, and conflict handling.',
      'Explain reconnect after an offline edit for notes, expenses, tasks, and messages.',
      'Separate a client simulation from real distributed infrastructure.',
    ],
    prerequisites: ['LES-086', 'LES-087', 'LES-089'],
    simple: 'Offline-first means the app stays useful with no network. The device stores the user action, shows it immediately, and syncs later. Two devices can edit the same record. The app needs a conflict rule.',
    technical: 'Local-first design treats the on-device database as the immediate source for the UI. The UI reads and writes locally. A pending operation queue records work to upload. Synchronization scheduling waits for network, and sometimes for charging or an unmetered link. Conflict detection compares versions, base versions, or vector clocks. Resolution can be last-write, field merge, or manual review. Optimistic updates show the local result before the server acknowledges, and they need a failure path. Eventual consistency means devices converge later, not instantly. Duplicate prevention uses operation ids. Idempotent synchronization and retry-safe writes survive interruption. If sync stops halfway, acknowledged operations stay done and the rest remain queued. Data versioning and cache invalidation keep stale reads visible as stale. Multi-device synchronization is a distributed problem. A teaching laboratory in this course is a client-side model. It is not a real replica set. Notes: an offline edit appears at once. On reconnect the note uploads. If another device changed the same note, the app must not silently drop one edit. Expenses: an amount typed on a plane is stored locally. A later sync must not create a second expense with a new id. Tasks: checking a task offline marks it pending. A last-write of the whole record can erase a title change from another phone. Messages: a message typed in a tunnel stays in an outbox as pending. Retry reuses the same message id. If the user edits data offline and reconnects later, the client uploads the queue, detects conflicts, and only then clears pending status.',
    terms: [
      { term: 'Pending queue', meaning: 'Local operations waiting to upload.' },
      { term: 'Optimistic update', meaning: 'Showing a local change before the server confirms it.' },
      { term: 'Conflict', meaning: 'Two edits that cannot both be applied without a rule.' },
      { term: 'Local-first', meaning: 'The on-device store is the immediate source for the screen.' },
    ],
    diagram: ['UI write', 'Local database', 'Pending queue', 'Sync', 'Conflict rule', 'Remote API'],
    example: 'An expense edited on a plane appears at once. On landing, sync uploads it with the original operation id. If the laptop changed the same amount, the app asks which value to keep.',
    steps: ['Write locally.', 'Enqueue the operation.', 'Show the optimistic result.', 'Sync when allowed.', 'Resolve conflicts explicitly.', 'Clear the queue only after acknowledgement.'],
    useCase: 'A task app uses last-write-wins on the whole record and erases a title change made on another phone.',
    code: `type Op = {
  id: string;
  recordId: string;
  baseVersion: number;
  patch: string;
};

function enqueue(queue: Op[], op: Op): Op[] {
  return queue.some((item) => item.id === op.id) ? queue : [...queue, op];
}`,
    mistakes: ['Blocking the UI until the server answers.', 'Using last-write-wins for every field.', 'Calling a local simulator a production sync cluster.', 'Creating a new operation id on every retry.'],
    exercise: 'Describe the notes, expense, task, and message cases when an offline edit reconnects. Name the conflict rule for each.',
    assessment: 'What happens if sync is interrupted halfway through the queue?',
    interview: 'How do you prevent a retried offline write from creating a duplicate record?',
    reading: 'LES-086 for idempotency. LES-087 and LES-089 for distributed consistency vocabulary.',
    connections: 'Background processing decides when sync may run.',
  }),
  courseModule({
    id: 'background',
    title: 'Mobile background processing and notifications',
    objectives: [
      'Schedule work within OS limits.',
      'Explain push, deep links, and battery-aware execution.',
      'Refuse to claim a real notification was delivered.',
    ],
    prerequisites: ['LES-054', 'LES-117'],
    simple: 'A phone app cannot run whenever it wants. The OS budgets background time to protect battery. Push notifications and deferred jobs are requests, not guarantees.',
    technical: 'Background task scheduling asks the OS for a later run. The system decides when the task may execute. iOS background tasks use APIs such as BGTaskScheduler and still depend on system timing, battery, and usage patterns. Android WorkManager applies constraints such as network, charging, and idle. Push notification architecture has an app server, a device token, and a provider. APNs serves Apple devices. Firebase Cloud Messaging often serves Android and can also reach iOS. This course does not send a real notification and does not integrate a provider account. Notification permission prompts must explain why the alert is useful. Delivery can fail, delay, collapse, or be silenced by the user. Deep links, Universal Links, and Android App Links open a screen from a URL and must validate the target. A custom scheme is easier to hijack than a verified link. Background uploads and downloads need OS transfer APIs so work can continue after the user leaves. Task retries belong to the scheduler, not a tight loop. Battery-aware execution avoids polling. Mobile applications cannot assume unrestricted background execution.',
    terms: [
      { term: 'APNs', meaning: 'Apple Push Notification service.' },
      { term: 'FCM', meaning: 'Firebase Cloud Messaging.' },
      { term: 'Deep link', meaning: 'A URL that opens a specific in-app screen.' },
      { term: 'Universal Link', meaning: 'A verified HTTPS link that can open an iOS app.' },
    ],
    diagram: ['Server event', 'Push provider', 'Device token', 'App', 'Deep link screen'],
    example: 'A chat app schedules a sync when the network returns instead of waking every minute. A notification tap opens a validated message screen. No provider is contacted in this course.',
    steps: ['Ask permission with a reason.', 'Register a device token on the server.', 'Open only validated links.', 'Defer work the OS may refuse.', 'Retry through the scheduler.'],
    useCase: 'A fitness app polls GPS in the background with no user-visible task and is suspended.',
    code: `import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequest
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkerParameters

class SyncWorker(
  context: Context,
  params: WorkerParameters,
) : CoroutineWorker(context, params) {
  override suspend fun doWork(): Result = Result.success()
}

fun syncRequest(): OneTimeWorkRequest {
  val constraints = Constraints.Builder()
    .setRequiredNetworkType(NetworkType.CONNECTED)
    .setRequiresBatteryNotLow(true)
    .build()
  return OneTimeWorkRequestBuilder<SyncWorker>()
    .setConstraints(constraints)
    .build()
}`,
    mistakes: ['Assuming background execution is unrestricted.', 'Claiming a lesson sent a real push.', 'Opening a deep link without validating the path.', 'Polling on a timer instead of declaring constraints.'],
    exercise: 'List constraints a photo upload should declare before background transfer, and name what a deep link must validate.',
    assessment: 'Why can a scheduled task run later than the requested time?',
    interview: 'How do Universal Links differ from a custom URL scheme?',
    reading: 'Platform docs for BGTaskScheduler, WorkManager, APNs, and FCM. No provider account is used here.',
    connections: 'Security covers token storage and link validation.',
  }),
  courseModule({
    id: 'security',
    title: 'Mobile security engineering',
    objectives: [
      'Threat-model a mobile client.',
      'Store secrets safely and keep tests inside authorized bounds.',
      'Keep authorization on the server.',
    ],
    prerequisites: ['LES-117', 'LES-118'],
    simple: 'A phone holds personal data and can be lost, backed up, or inspected. The app sandbox helps. It does not replace careful storage, transport, and permission design.',
    technical: 'Threat modeling names assets, attackers, and entry points, including a lost phone and a malicious link. The sandbox isolates apps. Secure local storage keeps secrets in Keychain or Android Keystore. Biometric authentication unlocks a local key. It does not replace server authentication. Access tokens can stay briefly in memory. Refresh tokens must not live in preferences, logs, or screenshots. Certificate validation is part of TLS. Certificate pinning can stop some intercepts and can also break the app when certificates rotate, so pins need backup pins and a rotation plan. Deep link security treats every incoming URL as untrusted input. Insecure data storage includes plain files and exported databases. Sensitive information in logs is a common leak. Clipboard copies, screenshots, and screen recording can expose balances or personal text. Rooted and jailbroken devices weaken sandbox assumptions. Reverse engineering can recover client strings, so a mobile binary must not hold a server master key. Application integrity checks are signals, not proof. Secure API communication still depends on server authorization. Privacy permissions should be minimal. Dependencies need review. Mobile application security testing stays on apps and devices the learner owns or is authorized to assess. This course never teaches credential theft or access to another person device. Attack scenarios include a token in a debug log, a deep link that skips confirmation, and a backup that copies preferences. Defensive examples keep the token in the vault, redact logs, and require confirmation plus a server decision.',
    terms: [
      { term: 'Keystore', meaning: 'Android storage for cryptographic keys.' },
      { term: 'Pinning', meaning: 'Requiring a known certificate or public key.' },
      { term: 'Sandbox', meaning: 'OS isolation around one app.' },
      { term: 'Threat model', meaning: 'A named list of assets, attackers, and entry points.' },
    ],
    diagram: ['Threat model', 'Sandbox', 'Secure storage', 'TLS', 'Server authorization'],
    example: 'A banking app keeps the refresh token in Keychain, hides the balance in the app switcher, and still authorizes every transfer on the server.',
    steps: ['Name the asset.', 'Store secrets in the platform vault.', 'Validate links and certificates.', 'Keep authorization on the server.', 'Test only authorized apps and devices.'],
    useCase: 'A debug build logs an access token. A shared log archive leaks the session.',
    code: `interface SecureVault {
  fun save(key: String, value: String)
}

fun saveRefreshToken(token: String, vault: SecureVault) {
  vault.save("refresh-token", token)
}

fun logRequest(path: String) {
  println("request path=" + path)
  // never print Authorization or the refresh token
}`,
    mistakes: ['Trusting the client as the authority.', 'Pinning with no rotation plan.', 'Testing a device without permission.', 'Treating biometrics as proof that a transfer is allowed.'],
    exercise: 'Write a threat model for a notes app that syncs personal text. Include lost phone, logs, and deep links.',
    assessment: 'Why is a secret inside the app binary not a secret?',
    interview: 'What are the operational costs of certificate pinning?',
    reading: 'LES-117 and LES-118. Keep exercises defensive.',
    connections: 'Performance and privacy both constrain what the client may do.',
  }),
  courseModule({
    id: 'performance',
    title: 'Mobile performance engineering',
    objectives: [
      'Separate startup, memory, rendering, and battery costs.',
      'Measure with platform tools instead of guesses.',
      'Keep heavy work off the UI thread.',
    ],
    prerequisites: ['LES-097', 'LES-111'],
    simple: 'A phone has less spare CPU, memory, and battery than a server. A slow start, a dropped frame, or a leaked observer is visible to the person holding the device.',
    technical: 'Application startup time includes cold start, with process creation and first frame, and warm start, which reuses a live process. Memory usage rises with decoded images, caches, and leaked screens. CPU utilization matters when work steals time from drawing. Battery consumption rises with radios, GPS, and wakeups. Rendering performance is visible as frame drops. A 60 Hz screen has about 16 ms per frame. UI thread blocking delays taps and scrolls. Image loading should downsample to the displayed size. Image caching avoids repeated decode. List virtualization keeps only nearby rows alive. Network efficiency avoids chatty polling. Database performance needs indexes and bounded queries. Memory leaks keep objects alive after the screen is gone. Resource cleanup removes observers, listeners, and collectors. App size optimization reduces download and update failure. Lazy loading defers unused features. Profiling uses Instruments on iOS and Android profilers. This course does not report invented device timings. Mobile performance differs from server-side performance because the user feels jank immediately, the radio is shared, and the OS may kill the process.',
    terms: [
      { term: 'Jank', meaning: 'Visible stutter from missed frames.' },
      { term: 'Cold start', meaning: 'Launch with no existing process.' },
      { term: 'Leak', meaning: 'Memory kept alive after it is no longer needed.' },
      { term: 'Downsample', meaning: 'Decode an image at the size the screen will show.' },
    ],
    diagram: ['Launch', 'First frame', 'Idle', 'Scroll', 'Background'],
    example: 'A home screen decodes full-size photos on the UI thread. Scrolling drops frames. Downsampling off the UI thread and caching the result restores smooth motion.',
    steps: ['Measure startup.', 'Move heavy work off the UI thread.', 'Cache and downsample images.', 'Release observers.', 'Bound database queries.'],
    useCase: 'A map screen registers a location listener and never removes it.',
    code: `import android.graphics.Bitmap
import android.graphics.BitmapFactory
import kotlin.math.max
import kotlin.math.min

fun decodeForScreen(bytes: ByteArray, targetWidth: Int, targetHeight: Int): Bitmap {
  val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
  BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
  val widthSample = bounds.outWidth / targetWidth.coerceAtLeast(1)
  val heightSample = bounds.outHeight / targetHeight.coerceAtLeast(1)
  val sample = max(1, min(widthSample, heightSample))
  val options = BitmapFactory.Options().apply { inSampleSize = sample }
  return BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
    ?: throw IllegalArgumentException("Image bytes could not be decoded")
}`,
    mistakes: ['Optimizing without a profile.', 'Loading every image at original size.', 'Treating a simulator timing as a device result.', 'Leaving a location listener registered after the screen leaves.'],
    exercise: 'Name three startup costs and one measurement tool for each platform. Then name one battery cost that is not a frame drop.',
    assessment: 'Why is frame budget a mobile concern?',
    interview: 'How does mobile performance differ from server latency work?',
    reading: 'LES-097 and LES-111 for performance vocabulary. Platform profilers stay outside this web app.',
    connections: 'Accessibility and performance both affect whether people can use the app.',
  }),
  courseModule({
    id: 'accessibility',
    title: 'Accessibility and internationalization',
    objectives: [
      'Audit a mobile screen for assistive technology and locale.',
      'Support large text, contrast, and right-to-left layout.',
      'Format dates, times, and numbers for the user locale.',
    ],
    prerequisites: ['LES-078'],
    simple: 'People use phones with screen readers, large text, switch control, and many languages. A pretty screen that ignores those needs is unfinished.',
    technical: 'Screen readers speak the focused control. VoiceOver is the iOS screen reader. TalkBack is the Android screen reader. Controls need semantic labels, roles, and hints. Touch targets should be large enough to tap. Dynamic text sizing must not clip labels or hide the primary action. Color contrast must remain readable. Keyboard and switch navigation need a reachable focus order. Motion reduction should disable nonessential animation. Accessible forms need labels, hints, and error text, not color alone. Localization covers strings, plurals, dates, times, and numbers. Right-to-left layouts mirror navigation and icons that imply direction. Language-specific layout can change line length and button order. An accessibility audit walks one real task, such as signing in, with the screen reader, with large text, and with a second locale.',
    terms: [
      { term: 'VoiceOver', meaning: 'The iOS screen reader.' },
      { term: 'TalkBack', meaning: 'The Android screen reader.' },
      { term: 'RTL', meaning: 'Right-to-left layout for languages such as Arabic.' },
      { term: 'Dynamic type', meaning: 'User-controlled text size that the layout must honor.' },
    ],
    diagram: ['Control', 'Label', 'Focus order', 'Locale format'],
    example: 'A checkout button labeled only with an icon is silent to VoiceOver. Adding the name Pay makes the action usable. A date shown as 03/04 is ambiguous until it is formatted for the locale.',
    steps: ['Label every control.', 'Check target size and contrast.', 'Raise text size.', 'Switch locale and direction.', 'Walk the task with a screen reader.'],
    useCase: 'A date shown as 03/04 is read as March or April depending on locale and was never formatted.',
    code: `import androidx.compose.foundation.layout.sizeIn
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

@Composable
fun PayButton(onPay: () -> Unit) {
  Button(
    onClick = onPay,
    modifier = Modifier
      .semantics { contentDescription = "Pay" }
      .sizeIn(minWidth = 48.dp, minHeight = 48.dp),
  ) {
    Text("Pay")
  }
}`,
    mistakes: ['Using color as the only error signal.', 'Hard-coding English strings.', 'Ignoring RTL mirroring.', 'Clipping large text inside a fixed height.'],
    exercise: 'Audit a login screen for label, target size, text scaling, error announcement, and locale formatting.',
    assessment: 'What does a missing accessibility label hide?',
    interview: 'How would you test a mobile form with TalkBack?',
    reading: 'LES-078 and platform accessibility guides.',
    connections: 'Testing includes accessibility and locale cases.',
  }),
  courseModule({
    id: 'testing',
    title: 'Mobile testing engineering',
    objectives: [
      'Choose unit, UI, device, and failure tests for a mobile app.',
      'Build on Step 52 without repeating general testing theory.',
      'Include offline, permission, and lifecycle cases.',
    ],
    prerequisites: ['LES-053', 'LES-054'],
    simple: 'Mobile tests must cover logic, screens, lifecycle, offline behavior, permissions, and device differences. A passing simulator check is not a release proof.',
    technical: 'Unit tests cover pure rules and view models. UI tests drive visible labels with XCUITest or Compose and Espresso tools. Integration tests cover repository and database seams. Device testing catches OEM and OS differences that emulators miss. Simulator and emulator testing is still useful for fast feedback. Lifecycle testing backgrounds, kills, and restores the app. Offline testing drops the radio and asserts the local write. Network failure testing covers timeout, 503, and a captive portal. Permission testing denies access and checks the fallback. Background execution testing asserts that work was scheduled with constraints, not that the OS ran it at a promised second. Accessibility testing uses labels and focus. Performance testing uses profilers. Cross-device and OS version compatibility need a small device matrix. Flaky mobile tests often wait on animation or shared device state. Test automation belongs in CI for unit and selected UI checks. Release candidate verification includes a staged device pass. This course does not run Xcode, Gradle device farms, or unauthorized devices.',
    terms: [
      { term: 'Instrumented test', meaning: 'An Android test that runs on a device or emulator.' },
      { term: 'XCUITest', meaning: 'Apple UI testing API.' },
      { term: 'Flake', meaning: 'A test that fails without a product change.' },
      { term: 'Device matrix', meaning: 'A chosen set of OS versions and screen sizes.' },
    ],
    diagram: ['Unit', 'UI', 'Device', 'Offline', 'Release candidate'],
    example: 'A sync rule is unit tested. The restore-after-kill path is tested on a device or emulator. A permission denial shows a settings path instead of crashing.',
    steps: ['Test the rule.', 'Test the screen.', 'Test offline and permission denial.', 'Test restore after kill.', 'Test the release candidate on a device.'],
    useCase: 'A UI test sleeps two seconds and flakes on a slow emulator.',
    code: `import XCTest

final class OfflineNoteTests: XCTestCase {
  func testPendingCountAfterOfflineEdit() {
    let store = NoteStore()
    store.setOnline(false)
    store.editNote(id: "note-1", text: "Buy oat milk")
    XCTAssertEqual(store.pendingCount, 1)
    XCTAssertEqual(store.note(id: "note-1")?.text, "Buy oat milk")
  }
}`,
    mistakes: ['Testing only the happy path online.', 'Using fixed sleeps.', 'Claiming a device farm ran when it did not.', 'Treating a scheduled background task as proof that it already ran.'],
    exercise: 'Assign unit, UI, or device coverage to lifecycle, sync, a fee calculation, and a denied camera permission.',
    assessment: 'Why is emulator-only testing incomplete?',
    interview: 'How do you test an offline edit that later conflicts?',
    reading: 'LES-053 and the Step 52 testing route.',
    connections: 'CI and release engineering run these checks before a store build.',
  }),
  courseModule({
    id: 'release',
    title: 'Mobile CI/CD and release engineering',
    objectives: [
      'Separate building an app from publishing it.',
      'Explain signing, beta tracks, staged rollout, and rollback.',
      'Refuse to claim a store upload without evidence.',
    ],
    prerequisites: ['LES-054'],
    simple: 'A successful compile is not a published app. Stores require signing, review, and a release plan. A bad build can be halted if the rollout is staged.',
    technical: 'A mobile build pipeline compiles configurations for debug, staging, and release. Version names and build numbers must increase. Environment configuration must not ship production secrets in a debug flavor by accident. Code signing proves the artifact comes from the expected publisher. iOS signing uses certificates and provisioning profiles. Android signing uses a keystore. Losing the Android signing key is an operational emergency. Build artifacts include IPA and AAB or APK. Release channels include internal, beta, and production. Beta distribution uses TestFlight on Apple and Google Play internal or closed testing on Android. Staged rollouts expose a percentage of users. Release monitoring watches crashes and failed requests by app version. Crash reporting groups stacks. Rollback on mobile often means halting rollout and shipping a hotfix, because users keep the installed binary. Application store review can reject privacy, payment, login, or metadata issues. Building an application produces an artifact. Publishing it requires authorized signing, upload, review, and a release decision. This course does not sign, upload, or submit an app, and it does not access developer accounts.',
    terms: [
      { term: 'Provisioning profile', meaning: 'An Apple file that ties an app id, certificate, and devices or store distribution.' },
      { term: 'Staged rollout', meaning: 'Releasing to a fraction of users first.' },
      { term: 'TestFlight', meaning: 'Apple beta distribution service.' },
      { term: 'AAB', meaning: 'Android App Bundle uploaded for Play distribution.' },
    ],
    diagram: ['Commit', 'Build', 'Sign', 'Beta', 'Staged store release', 'Monitor'],
    example: 'A crash spike at 5 percent rollout stops the release before every user installs the build. A local compile is recorded as a build, not as a publication.',
    steps: ['Build the release flavor.', 'Sign with the authorized identity.', 'Distribute a beta.', 'Stage the store rollout.', 'Watch crashes by version.', 'Halt and hotfix if needed.'],
    useCase: 'A team uploads a debug-signed build and the store rejects it.',
    code: `android {
  defaultConfig {
    applicationId = "com.example.notes"
    versionName = "1.4.0"
    versionCode = 140
  }
  buildTypes {
    release {
      isMinifyEnabled = true
    }
  }
}`,
    mistakes: ['Calling a local build a store release.', 'Losing the Android signing key.', 'Rolling out to 100 percent with no crash watch.', 'Shipping production secrets in a debug configuration.'],
    exercise: 'Write the difference between producing an AAB and publishing it on Play. Then list the halt and hotfix steps after a crash spike.',
    assessment: 'Why is mobile rollback different from a server rollback?',
    interview: 'What belongs in a mobile release checklist?',
    reading: 'LES-054. Apple and Google publish current signing and review rules.',
    connections: 'Observability watches the released build.',
  }),
  courseModule({
    id: 'observability',
    title: 'Mobile observability and product analytics',
    objectives: [
      'Collect crash, performance, and product events without excess personal data.',
      'Compare releases with privacy in mind.',
      'Design events that serve a named decision.',
    ],
    prerequisites: ['LES-110', 'LES-054'],
    simple: 'After release, the team needs to know whether the app crashes, stalls, or fails on the network. Analytics can help product decisions. They must not collect data the product does not need.',
    technical: 'Crash reporting groups stacks by version and OS. Error tracking records handled failures. Performance monitoring watches startup, frames, and slow requests. Network failure telemetry records status and timing, not bodies with secrets. Application health includes crash-free sessions and failed syncs. Session lifecycle ties events to a foreground visit and ends when the app leaves or the process dies. User interaction analytics names events such as checkout_started. Privacy-conscious event collection drops raw identifiers, precise location, and message text unless a documented need exists. Analytics event design starts from the decision the event must support. Funnel analysis shows drop between steps. Retention measurement asks whether users return. Release comparison asks whether the new build is worse than the previous one. Feature flags change behavior without a new binary and need a kill switch. Experimentation needs a stable assignment. Avoid collecting unnecessary personal information. Consent and platform privacy rules still apply. This course does not claim a live crash backend is connected.',
    terms: [
      { term: 'Crash-free sessions', meaning: 'The share of sessions with no crash.' },
      { term: 'Funnel', meaning: 'A sequence of product steps and the drop between them.' },
      { term: 'Feature flag', meaning: 'A remote switch that changes behavior without a new binary.' },
      { term: 'Redaction', meaning: 'Removing secrets and unused personal fields before an event leaves the device.' },
    ],
    diagram: ['App event', 'Local buffer', 'Redaction', 'Collector', 'Release dashboard'],
    example: 'A search event records query length and result count. It does not record the typed query if the product does not need it.',
    steps: ['Name the decision the event serves.', 'Drop unused personal fields.', 'Tag the app version.', 'Compare the new release.', 'Keep a kill switch for flags.'],
    useCase: 'An analytics SDK logs full authorization headers.',
    code: `fun track(event: String, fields: Map<String, String>) {
  // A real collector would send the redacted event. This sketch does not.
  println(event + " " + fields.keys.joinToString())
}

fun trackSyncFailed(reason: String, version: String) {
  track("sync_failed", mapOf("reason" to reason, "version" to version))
  // do not attach the note body, token, or precise location
}`,
    mistakes: ['Collecting every field because storage is cheap.', 'Mixing debug and production streams.', 'Treating a flag as a substitute for a fix.', 'Comparing only a fleet-wide average across versions.'],
    exercise: 'Design three events for an expense app and list fields you will not collect.',
    assessment: 'Why should network telemetry omit request bodies?',
    interview: 'How do you compare crash rates across two app versions?',
    reading: 'LES-110 for observability vocabulary.',
    connections: 'Advanced architecture keeps these signals from leaking across modules.',
  }),
  courseModule({
    id: 'advanced',
    title: 'Advanced mobile engineering',
    objectives: [
      'Structure a large mobile app for long-term change.',
      'Apply repositories, modules, and offline sync at scale.',
      'Record the trade-off of each architectural boundary.',
    ],
    prerequisites: ['LES-131', 'LES-046'],
    simple: 'A growing app needs feature modules, clear data ownership, and a startup path that does not load every screen. Architecture is the set of boundaries that keep later change local.',
    technical: 'Modular mobile architecture groups a user capability into a feature module. Feature-based project structure keeps catalog, checkout, and account from sharing private files. Dependency injection supplies repositories and keeps tests replaceable. Clean architecture for mobile keeps domain rules off UI and vendor SDKs. The repository pattern hides Room, SwiftData, or the network behind one contract. Domain and data layers can be shared across screens. Shared business logic is useful when both stores must apply the same fee or conflict rule. Native interoperability remains for sensors, widgets, and store billing. Large application architecture needs acyclic module dependencies and a public facade. Multi-module builds speed incremental work. App startup optimization defers heavy SDKs until after the first frame. Advanced concurrency cancels work with the screen and serializes token refresh. Offline synchronization at scale needs operation ids, versioning, backoff, and a conflict policy. Mobile application evolution includes local schema migrations and API versions that old clients still understand. Long-term maintainability comes from tests, module rules, and recorded decisions. Prefer the simplest structure that still protects those boundaries. A module for every file is not modularity.',
    terms: [
      { term: 'Feature module', meaning: 'A package that owns one user capability.' },
      { term: 'Repository', meaning: 'A contract that hides storage and network details from the UI.' },
      { term: 'Schema migration', meaning: 'A planned change to the local database shape.' },
      { term: 'Facade', meaning: 'The public API another module may call.' },
    ],
    diagram: ['Feature UI', 'Domain', 'Repository', 'Local store', 'Sync', 'API'],
    example: 'Checkout, catalog, and account become modules. A catalog rename no longer edits payment code. Sync lives behind a repository so the screen does not import the HTTP client.',
    steps: ['Split by feature.', 'Point dependencies inward.', 'Hide storage behind a repository.', 'Migrate local schema.', 'Measure startup after each new SDK.'],
    useCase: 'Every feature imports a god AppManager. A small settings change rebuilds the whole app.',
    code: `import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.Flow

data class Note(val id: String, val title: String)

interface NotesRepository {
  suspend fun save(note: Note)
  fun observeNotes(): Flow<List<Note>>
}

class NotesViewModel(
  private val notes: NotesRepository,
) : ViewModel()`,
    mistakes: ['Creating a module for every file.', 'Letting UI import a vendor SDK.', 'Skipping local schema migration tests.', 'Initializing every SDK before the first frame.'],
    exercise: 'Draw module boundaries for a productivity app with notes, tasks, and sync. Name one dependency that must stay forbidden.',
    assessment: 'What should a mobile repository hide from the screen?',
    interview: 'How do you evolve an offline-first app without breaking installed clients?',
    reading: 'LES-131 and LES-046.',
    connections: 'Use the laboratories, cases, and Studio projects to practice these boundaries.',
  }),
];

export const MOBILE_PATHS = [
  { id: 'path-mobile-foundations', title: 'Mobile Engineering Foundations', lessonIds: ['LES-067', 'LES-079'] },
  { id: 'path-mobile-lifecycle-ui', title: 'Mobile Lifecycle and UI', lessonIds: ['LES-076', 'LES-078'] },
  { id: 'path-ios-engineering', title: 'Native iOS Engineering', lessonIds: ['LES-044', 'LES-084'] },
  { id: 'path-android-engineering', title: 'Native Android Engineering', lessonIds: ['LES-044', 'LES-084'] },
  { id: 'path-cross-platform-mobile', title: 'Cross-Platform Mobile Development', lessonIds: ['LES-076', 'LES-131'] },
  { id: 'path-mobile-networking', title: 'Mobile Networking', lessonIds: ['LES-072', 'LES-084', 'LES-086'] },
  { id: 'path-offline-first-mobile', title: 'Offline-First Mobile Architecture', lessonIds: ['LES-086', 'LES-087', 'LES-089'] },
  { id: 'path-mobile-security-performance', title: 'Mobile Security and Performance', lessonIds: ['LES-117', 'LES-097'] },
  { id: 'path-mobile-testing-release', title: 'Mobile Testing and Release', lessonIds: ['LES-053', 'LES-054'] },
  { id: 'path-mobile-interview', title: 'Mobile Interview Preparation', lessonIds: ['LES-084', 'LES-086', 'LES-117'] },
] as const;
