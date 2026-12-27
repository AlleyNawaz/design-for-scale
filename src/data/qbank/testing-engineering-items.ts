import type { QBankQuestion } from '@/domain/qbank-schema';

function testingPlQuestion(input: {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  difficulty: QBankQuestion['difficulty'];
  questionType: QBankQuestion['questionType'];
  topic: string;
  subtopic: string;
  lessons: string[];
  direct: string;
  simple: string;
  technical: string;
  example: string;
  interview: string;
}): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject: 'programming-languages',
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Testing vocabulary', 'Published lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      commonMistakes: [
        'Treating a passing teaching check as proof that every defect is gone.',
        'Using a mock or a simulator result as proof of a real production run.',
      ],
      edgeCases: [
        'A timeout, flake, dirty fixture, or engine difference can change the safe next action even when the happy path looked correct.',
      ],
      interviewReadyAnswer: `${input.direct} ${input.interview}`,
      followUps: [
        { question: input.interview, answer: input.direct },
        { question: 'What should stay out of the answer?', answer: 'Do not invent production measurements, claim a simulator ran a real suite, or treat a mock as proof of the real integration.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}

export const TESTING_PL_QUESTIONS: QBankQuestion[] = [
  testingPlQuestion({"id": "pl-0019", "slug": "passing-tests-do-not-prove-no-bugs", "title": "Passing Tests Do Not Prove There Are No Bugs", "prompt": "Why can a software suite pass while a serious defect remains in the program?", "difficulty": "beginner", "questionType": "conceptual", "topic": "Testing fundamentals", "subtopic": "Limits of testing", "lessons": ["LES-018", "LES-053"], "direct": "A passing suite shows that the checked cases behaved as expected. It does not examine every input, state, timing, or environment. A defect outside those cases can still remain.", "simple": "Checking five doors does not prove that every door in a large building is locked. The unchecked doors can still be open.", "technical": "Exhaustive testing is impractical for any non-trivial program because inputs, states, and interleavings grow too quickly. Tests sample behavior. They reduce risk when they target likely and costly failures. They cannot prove the absence of every bug. Coverage can show which lines ran, and a line can run without a useful assertion. A green suite is evidence about the cases that ran, not a certificate that the product is defect-free.", "example": "A clamp test checks 50 and never checks a negative input. The suite stays green while a negative price still ships.", "interview": "What evidence would you still want after a green unit suite?"}),
  testingPlQuestion({"id": "pl-0020", "slug": "verification-versus-validation-testing", "title": "Verification Versus Validation in Testing", "prompt": "How does verification differ from validation when a team tests a registration feature?", "difficulty": "beginner", "questionType": "comparison", "topic": "Testing fundamentals", "subtopic": "Verification and validation", "lessons": ["LES-018", "LES-053"], "direct": "Verification asks whether the product was built to the specification. Validation asks whether the specification solves the user problem. A form can match the written rules and still fail the real user need.", "simple": "Verification checks that the recipe was followed. Validation checks that the meal is the one people wanted.", "technical": "A registration specification may require an email and a password of at least eight characters. Verification tests those rules. Validation asks whether people can actually create an account, recover access, and understand errors. Quality assurance improves the process that produces the software. Quality control inspects the product. Debugging finds the cause of a known failure. Testing looks for unknown failures. Mixing these words hides the question the team is actually answering.", "example": "The form rejects a seven-character password, so verification of that rule passes. Users still cannot recover an account, so validation of the signup journey fails.", "interview": "Give one verification check and one validation check for password reset."}),
  testingPlQuestion({"id": "pl-0021", "slug": "arrange-act-assert-unit-test", "title": "Arrange Act Assert Keeps a Unit Test Readable", "prompt": "Why should a unit test separate Arrange, Act, and Assert instead of mixing setup with the check?", "difficulty": "beginner", "questionType": "technical_explanation", "topic": "Unit testing", "subtopic": "Test structure", "lessons": ["LES-018", "LES-053"], "direct": "Arrange prepares the input and collaborators. Act calls the behavior. Assert compares the actual result with the expected result. The split makes the purpose of the test visible and keeps setup from hiding the check.", "simple": "First set the table, then do the action, then look at the result. If those steps are tangled, a reader cannot tell what failed.", "technical": "A maintainable unit test talks about observable behavior. It does not freeze every private helper call. Isolation keeps the test free of network, disk, and clock surprises. Fixtures create the starting state. Teardown restores shared resources. Assertions should name the expected value. A test that copies the implementation line by line will fail during a harmless refactor and will still miss a wrong public result. Determinism matters: the same code and inputs must produce the same outcome.", "example": "A score test arranges input -1, acts by calling clampScore, and asserts that the result equals 0.", "interview": "What makes a unit test fail for a reason that users would not notice?"}),
  testingPlQuestion({"id": "pl-0022", "slug": "boundary-values-reveal-off-by-one", "title": "Boundary Values Reveal Off-by-One Defects", "prompt": "Why do tests at the edges of an allowed range find defects that middle values miss?", "difficulty": "intermediate", "questionType": "scenario_based", "topic": "Test design", "subtopic": "Boundary value analysis", "lessons": ["LES-053"], "direct": "Many rules are written with a comparison that is easy to get slightly wrong. Values just below, on, and just above the edge exercise that comparison. A middle value can pass even when the edge is wrong.", "simple": "A door that should open at height 8 may still open for a person of height 36. The mistake appears when someone of height 7 or 8 tries the door.", "technical": "Equivalence partitioning groups inputs that should be treated the same. Boundary value analysis then checks the edges of those groups. For a password length of 8 to 64, useful cases include 7, 8, 9, 63, 64, and 65. A rule written as length greater than 8 wrongly rejects 8. A rule written as length greater than or equal to 8 and less than or equal to 64 must still reject 65. Financial thresholds have the same shape. Testing only 50 and 250 can miss a fee that should apply at exactly 100.", "example": "A shipping rule allows a paid cart of at least 10. A suite that only tests 12 still passes if the code becomes total greater than 10.", "interview": "List the password boundary cases for a length rule of 8 to 64."}),
  testingPlQuestion({"id": "pl-0023", "slug": "coverage-is-not-correctness", "title": "Line Coverage Is Not Proof of Correctness", "prompt": "Why does 100 percent line coverage not mean a module is correctly tested?", "difficulty": "intermediate", "questionType": "conceptual", "topic": "Coverage", "subtopic": "Coverage limits", "lessons": ["LES-053"], "direct": "Coverage records what ran. It does not record whether the test checked the result. A suite can execute every line and still miss a wrong comparison, a missing assertion, or an untested path through data.", "simple": "Walking through every room does not prove that you looked in every drawer. Coverage is the walk, not the inspection.", "technical": "Statement coverage asks whether each statement ran. Branch coverage asks whether each decision took both sides. Condition coverage looks at boolean parts. Path coverage grows quickly. Function coverage asks whether each function ran. High line coverage with weak assertions is common. Mutation testing changes the code slightly, such as replacing greater-or-equal with greater-than, and asks whether the tests notice. A surviving mutant is a signal that the assertions are weak. Coverage remains useful for finding untested code. It is a poor quality target by itself.", "example": "A fee function runs every line in a test that never asserts the returned amount. Coverage is complete and the wrong fee still ships.", "interview": "What would you add after seeing high coverage and a surviving mutant?"}),
  testingPlQuestion({"id": "pl-0024", "slug": "mutation-score-tests-the-tests", "title": "Mutation Score Tests the Tests", "prompt": "How does mutation testing show whether a suite can detect a small code change?", "difficulty": "advanced", "questionType": "technical_explanation", "topic": "Mutation testing", "subtopic": "Mutation score", "lessons": ["LES-053"], "direct": "A mutant is a small deliberate change, such as reversing a condition or dropping a validation. If the suite fails, the mutant is killed. If the suite still passes, the mutant survived. Mutation score is killed divided by killed plus survived, usually excluding equivalent mutants.", "simple": "The teacher secretly changes one word in the answer key. If the students still mark the paper correct, their checking is weak.", "technical": "Useful mutants include changing a comparison, removing a null check, changing a return value, or reversing a boolean. The shipping rule total at least 10 is a clear example: a suite that only tests 12 will not kill a change to total greater than 10. Adding the boundary case total 10 kills that mutant. Equivalent mutants produce the same behavior and should not count against the suite. Mutation testing is slower than coverage and gives a stronger signal about assertion quality. It is most valuable on critical rules where a wrong comparison is expensive.", "example": "The weak suite passes after the comparison change. The boundary suite fails and the mutant is killed.", "interview": "Why might a team refuse to run mutation testing on every documentation change?"}),
  testingPlQuestion({"id": "pl-0025", "slug": "property-test-needs-a-seed", "title": "A Property Test Needs a Recorded Seed", "prompt": "Why must a randomized property test record its seed when a case fails?", "difficulty": "advanced", "questionType": "troubleshooting", "topic": "Property testing", "subtopic": "Reproducibility", "lessons": ["LES-053"], "direct": "A generator uses a seed to produce inputs. If the seed is discarded, the same failure may not appear again. Recording the seed, the shrunk input, and the broken invariant makes the failure debuggable.", "simple": "If a shuffled deck produces a bad hand and you throw the shuffle away, you cannot deal the same hand again.", "technical": "Property-based testing checks a rule across many generated inputs. An invariant might say that decode of encode of x equals x, or that a sort remains ordered and keeps the same items. When a case fails, shrinking tries to find a smaller failing input. Fuzz testing feeds unexpected or malformed input to a parser or API. Grammar-based fuzzing builds inputs from a language shape. Differential testing compares two implementations. Without a seed, a random failure becomes a rumor. The counterexample should also become a regression test. A later engineer should be able to replay the same seed and see the same failing input. If the generator also uses wall-clock time or an unrecorded random source, the seed alone is not enough and the failure report must name every source of randomness.", "example": "A sort property fails on a generated array with duplicates. The report stores seed 52 and the shrunk array so the defect can be replayed.", "interview": "What three facts belong in a randomized failure report?"}),
  testingPlQuestion({"id": "pl-0026", "slug": "when-formal-methods-earn-cost", "title": "When Formal Methods Earn Their Cost", "prompt": "When is model checking or a formal specification worth the effort compared with ordinary tests?", "difficulty": "expert", "questionType": "comparison", "topic": "Formal verification", "subtopic": "Practical limits", "lessons": ["LES-053", "LES-092"], "direct": "Formal methods are worth the effort on small critical cores, protocols, and invariants where a missed interleaving is expensive. Ordinary tests remain more practical for forms, pages, and ordinary product features. A proof of a simplified model is not a proof of the production system.", "simple": "A lock on a vault may deserve a careful proof. The color of a help page usually needs a normal check, not a theorem.", "technical": "A specification says what must be true. Preconditions say what must hold before an operation. Postconditions say what must hold after it. An invariant must stay true. Hoare logic reasons with those statements. Model checking explores a finite state space and can find an interleaving that a few unit tests never schedule. Temporal logic can say that a request eventually receives a response. Static analysis inspects code without running it. Symbolic execution explores paths with symbolic inputs. State spaces explode, models can omit the real bug, and a wrong specification can produce a confident wrong proof. Use formal methods where the model is small and the cost of a missed race is high. Map any counterexample back to a regression test.", "example": "A consensus change passes unit tests and still allows two leaders in an untested interleaving. A model of terms and votes finds the counterexample.", "interview": "Name one limit of model checking that a team must state before trusting the result."}),
];

function testingApiQuestion(input: {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  difficulty: QBankQuestion['difficulty'];
  questionType: QBankQuestion['questionType'];
  topic: string;
  subtopic: string;
  lessons: string[];
  direct: string;
  simple: string;
  technical: string;
  example: string;
  interview: string;
}): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject: 'api-design',
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Testing vocabulary', 'Published lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      commonMistakes: [
        'Treating a passing teaching check as proof that every defect is gone.',
        'Using a mock or a simulator result as proof of a real production run.',
      ],
      edgeCases: [
        'A timeout, flake, dirty fixture, or engine difference can change the safe next action even when the happy path looked correct.',
      ],
      interviewReadyAnswer: `${input.direct} ${input.interview}`,
      followUps: [
        { question: input.interview, answer: input.direct },
        { question: 'What should stay out of the answer?', answer: 'Do not invent production measurements, claim a simulator ran a real suite, or treat a mock as proof of the real integration.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}

export const TESTING_API_QUESTIONS: QBankQuestion[] = [
  testingApiQuestion({"id": "api-0011", "slug": "api-test-checks-more-than-status", "title": "An API Test Checks More Than the Status Code", "prompt": "What should an API test check besides HTTP 200?", "difficulty": "beginner", "questionType": "conceptual", "topic": "API testing", "subtopic": "Response validation", "lessons": ["LES-084", "LES-053"], "direct": "An API test should check status, required headers, and the response body. It should also check that invalid input is rejected and that an unauthorized call is denied. Status alone can hide a wrong field or a leaked record.", "simple": "A shop can say the order is done and still hand you the wrong bag. The status is the spoken answer. The body is the bag.", "technical": "Request validation should reject bad input with a 4xx status. Response validation checks required fields and types. Pagination, filtering, and sorting are part of the contract. Authentication and authorization need negative tests. Error handling, timeouts, retries, and idempotency also belong in the suite. A mock server is useful for isolation and does not prove the real provider still matches. Learners must not send requests to arbitrary external URLs or paste real API keys.", "example": "GET /items page 2 returns 200 and an items array. A test that only checks 200 would miss an empty or malformed body.", "interview": "Which body fields would you assert on a payment create response?"}),
  testingApiQuestion({"id": "api-0012", "slug": "idempotent-payment-retry-test", "title": "Test That a Payment Retry Does Not Double Charge", "prompt": "How do you test that a retried payment request does not create a second charge?", "difficulty": "intermediate", "questionType": "scenario_based", "topic": "API testing", "subtopic": "Idempotency", "lessons": ["LES-086", "LES-084"], "direct": "Send the create request with an idempotency key, then send the same key and body again. The second response should return the original payment, not a new charge. A timeout test must reuse the same key.", "simple": "If the shop already stamped receipt 41, asking again with stamp 41 should return receipt 41, not print a second charge.", "technical": "A timeout is an unknown outcome. The first request may have committed even though the client saw silence. Blind retry with a new key creates a second side effect. The server stores the key with the result and returns that result on replay. Tests should cover a valid create, a replay, an invalid amount, a missing key if the API requires one, and a concurrent duplicate submit. A mock gateway is not a real card network. The test still has to prove the local ledger stores one charge per key.", "example": "POST /payments with key k1 returns 201 and id pay-1. The replay returns 200 and the same id pay-1.", "interview": "What should the client do after a payment timeout?"}),
  testingApiQuestion({"id": "api-0013", "slug": "negative-auth-api-tests", "title": "Negative Authentication Tests Belong on Protected Routes", "prompt": "Why is a happy-path login test not enough for a protected API route?", "difficulty": "intermediate", "questionType": "scenario_based", "topic": "API testing", "subtopic": "Authentication", "lessons": ["LES-084", "LES-116"], "direct": "A happy-path login shows that a valid user can enter. It does not show that a missing token, a wrong token, or another user is denied. Protected routes need negative tests that fail closed.", "simple": "Checking that your own key opens your door does not prove that a stranger is kept out.", "technical": "Authentication tests cover missing and invalid credentials. Authorization tests cover cross-user and cross-tenant access. A request to another user record must return 403 or 404, never the other record. Session tests cover expiry and logout. The response must not leak secrets. Exercises stay inside a controlled mock API. Do not probe systems you do not own. Do not claim a system is secure because a lesson described a test. Evidence must come from an actual run.", "example": "GET /secure with no token returns 401. The learner token returns 200. A wrong token returns 403.", "interview": "Design one authorization test for a notes API."}),
  testingApiQuestion({"id": "api-0014", "slug": "contract-test-catches-renamed-field", "title": "A Contract Test Catches a Renamed API Field", "prompt": "How can contract testing catch an incompatible provider change that consumer unit tests miss?", "difficulty": "advanced", "questionType": "scenario_based", "topic": "Contract testing", "subtopic": "Consumer-driven contracts", "lessons": ["LES-084", "LES-053"], "direct": "A consumer contract records the fields the consumer needs. The provider build fails when a required field disappears or changes type. Consumer unit tests that never call the provider cannot see that break.", "simple": "If the kitchen changes the name of a dish on the ticket, the waiter who still looks for the old name cannot serve the table.", "technical": "Integration testing can wire a service to a real test database or a mock server. A mock server helps isolation and can drift from the real provider. Contract testing checks the agreement. Consumer-driven contracts fail the provider when a required field such as total_cents is renamed to amount_cents. The contract should name status, required fields, and error shapes. It should not freeze every optional field. Versioning and a published compatibility rule keep the two teams from surprising each other. The contract should stay small enough to maintain and strict enough to catch a missing required field. Optional decorative fields can change without failing the consumer. Version the contract when a breaking change is intentional and coordinated.", "example": "Checkout expects total_cents. The provider returns amount_cents. The contract test fails before the provider release.", "interview": "What should a payment contract include besides the success status?"}),
  testingApiQuestion({"id": "api-0015", "slug": "pagination-filter-sort-api-tests", "title": "Pagination, Filtering, and Sorting Are Part of the API Contract", "prompt": "Why should API tests cover pagination, filtering, and sorting instead of only the first happy-path page?", "difficulty": "intermediate", "questionType": "technical_explanation", "topic": "API testing", "subtopic": "List endpoints", "lessons": ["LES-084"], "direct": "List endpoints can return the wrong page, ignore a filter, or sort unstably. Those defects are invisible if the test only reads page 1 with no query. Users notice them as missing or duplicated records.", "simple": "Looking only at the first shelf does not prove that the second shelf exists or that the books are in the promised order.", "technical": "A pagination test should request at least two pages and check that items do not repeat or disappear under a stable dataset. A filter test should include a matching value and a non-matching value. A sort test should check order and a documented tie-break. Invalid page sizes should be rejected. Rate limiting and timeout behavior also belong on public list routes. Tests must use controlled fixtures so a dirty database does not change the expected page. External list APIs are out of scope for this course.", "example": "Page 1 and page 2 of /items return different ids. A filter for a missing category returns an empty list, not the full catalog.", "interview": "What fixture problem can make a pagination test flake?"}),
  testingApiQuestion({"id": "api-0016", "slug": "timeout-and-retry-api-behavior", "title": "API Tests Should Cover Timeout and Retry Behavior", "prompt": "What should an API test assert when a dependency times out?", "difficulty": "advanced", "questionType": "troubleshooting", "topic": "API testing", "subtopic": "Timeouts", "lessons": ["LES-084", "LES-086"], "direct": "The test should assert that the caller stops waiting, returns a clear timeout result, and does not create a second side effect on retry. A timeout is an unknown remote outcome, not a definite failure.", "simple": "If the kitchen does not answer, the waiter should not place a second identical order unless the first order is known to have failed.", "technical": "Timeout behavior is part of the contract. The caller needs a bounded wait, a recorded request id, and a safe retry. The test can use a controlled mock that delays past the budget and returns 504. The retry must reuse the idempotency key. Unlimited retries can create a retry storm. The test should also check that the error body does not leak internal secrets. A teaching mock is not a measurement of production latency. The teaching mock can delay past the caller budget and return a timeout status. The test then checks that the local ledger still has one charge after the retry. Production latency numbers must not be copied from this mock.", "example": "GET /items with a 10 ms budget against a slow mock returns 504. A later retry with the same read id does not invent a second write.", "interview": "Why is a timeout not proof that the remote write failed?"}),
  testingApiQuestion({"id": "api-0017", "slug": "mock-server-is-not-the-provider", "title": "A Mock Server Is Not Proof of the Real Provider", "prompt": "When is a mock API useful, and what can it not prove?", "difficulty": "advanced", "questionType": "comparison", "topic": "API testing", "subtopic": "Mock servers", "lessons": ["LES-084", "LES-053"], "direct": "A mock server is useful when the real dependency is slow, costly, or hard to control. It can prove that the client handles a stated response. It cannot prove that the real provider still returns that response.", "simple": "Practicing with a cardboard door can teach the knock. It does not prove that the real door still opens.", "technical": "Mocks, stubs, and fakes keep tests deterministic. Contract tests reduce drift by checking the agreement. A real integration test against a controlled provider or test environment is still needed for wiring, serialization, and auth. Do not mock the thing you are trying to prove. A payment unit test may stub the gateway. A payment integration test still needs a controlled real boundary. This platform blocks arbitrary external URLs so a learning exercise cannot become an unauthorized request. Keep one real integration check for the boundary that the mock replaces. Record which behavior the mock proves and which behavior still needs the provider. A mock that silently accepts every request will make a broken client look healthy.", "example": "The client unit test stubs a 201 payment. The contract test later fails because the real provider renamed a field.", "interview": "When should a team refuse to mock the database in an API test?"}),
  testingApiQuestion({"id": "api-0018", "slug": "rate-limit-and-error-shape-tests", "title": "Rate Limit and Error Shape Tests Protect API Clients", "prompt": "Why should API tests include rate limiting and the error response shape?", "difficulty": "expert", "questionType": "technical_explanation", "topic": "API testing", "subtopic": "Error contracts", "lessons": ["LES-084", "LES-086"], "direct": "Clients need a stable error shape and a predictable limit. If a 429 or 400 body changes without warning, clients retry wrongly or show a blank failure. These cases are part of the contract.", "simple": "If the shop suddenly uses a new word for sold out, the buyer cannot tell whether to wait or leave.", "technical": "A rate-limit test sends requests past the teaching budget and expects a 429 with a documented body. An error-shape test checks that validation failures name the field and do not echo secrets. Authentication failures should fail closed. Timeout and retry tests check that the client honors the limit instead of hammering the route. Tests must not use real production keys. A controlled mock can simulate the limit. The result is evidence about that mock contract, not a claim about a public third-party API. The test should also check that a limited client does not immediately send a burst of retries. Error bodies should stay stable across releases so generated clients do not break on a renamed field. A 400 for invalid input and a 429 for a limit are different failures and need different client handling. Teaching limits in a mock are not a measurement of a public API quota.", "example": "The eleventh request in a teaching window returns 429 and a retry-after hint. The client waits instead of sending ten more requests at once.", "interview": "What client bug appears if a 429 body is ignored?"}),
];

function testingCdQuestion(input: {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  difficulty: QBankQuestion['difficulty'];
  questionType: QBankQuestion['questionType'];
  topic: string;
  subtopic: string;
  lessons: string[];
  direct: string;
  simple: string;
  technical: string;
  example: string;
  interview: string;
}): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject: 'cloud-devops',
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Testing vocabulary', 'Published lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      commonMistakes: [
        'Treating a passing teaching check as proof that every defect is gone.',
        'Using a mock or a simulator result as proof of a real production run.',
      ],
      edgeCases: [
        'A timeout, flake, dirty fixture, or engine difference can change the safe next action even when the happy path looked correct.',
      ],
      interviewReadyAnswer: `${input.direct} ${input.interview}`,
      followUps: [
        { question: input.interview, answer: input.direct },
        { question: 'What should stay out of the answer?', answer: 'Do not invent production measurements, claim a simulator ran a real suite, or treat a mock as proof of the real integration.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}

export const TESTING_CD_QUESTIONS: QBankQuestion[] = [
  testingCdQuestion({"id": "cd-0031", "slug": "pull-request-gate-cheap-checks-first", "title": "A Pull Request Gate Runs Cheap Checks First", "prompt": "How should a team order tests in a pull-request pipeline?", "difficulty": "beginner", "questionType": "conceptual", "topic": "CI testing", "subtopic": "Quality gates", "lessons": ["LES-054", "LES-053"], "direct": "Run cheap, trusted checks first: install, lint, typecheck, and unit tests. Then run a lean integration or smoke set. Keep long load or soak checks outside the fastest gate so ordinary changes stay reviewable.", "simple": "Check that the lights work before you inspect every room in the building. The long inspection can wait for a quieter time.", "technical": "A quality gate fails the change when a required check fails. Parallel jobs shorten wall time and need isolated data. Artifacts keep logs and reports. A green pipeline is useful only if the checks are trusted. Putting every browser test in the fastest gate makes development slow and noisy. Skipping the required payment or migration test makes the gate look fast and miss the costly defect. Release criteria should name the failed gate and the artifact.", "example": "A pull request runs typecheck, unit tests, and one checkout smoke test. A full load test runs nightly.", "interview": "Which tests belong in a pull-request pipeline?"}),
  testingCdQuestion({"id": "cd-0032", "slug": "flaky-test-needs-an-owner", "title": "A Flaky Test Needs an Owner, Not Unlimited Retries", "prompt": "Why is retrying a flaky test until it passes a weak way to keep a pipeline green?", "difficulty": "intermediate", "questionType": "troubleshooting", "topic": "CI testing", "subtopic": "Flaky tests", "lessons": ["LES-053", "LES-054"], "direct": "Unlimited retries hide a real race or a real defect. A flake needs a named cause, an owner, and a fix. Quarantine can remove it from the blocking gate while it is repaired. Retries must stay bounded.", "simple": "If a smoke alarm chirps at random, taping over it does not prove the kitchen is safe.", "technical": "Common flake causes include timing, shared state, races, uncontrolled randomness, unstable selectors, and external dependency failures. Fixed sleeps fail on a slow runner. Shared accounts collide in parallel jobs. A suite that retries five times can look green while a real race still reaches production. The diagnosis should reproduce the flake, name the cause, and add a regression check. Quarantine is temporary. Deleting the test or ignoring the failure is not a fix.", "example": "A checkout test sleeps two seconds. On a slow CI machine the page is not ready. The fix waits for the confirmation heading.", "interview": "Name three causes of a flaky browser test."}),
  testingCdQuestion({"id": "cd-0033", "slug": "test-data-isolation-in-ci", "title": "CI Tests Need Isolated Data", "prompt": "Why do tests that pass alone sometimes fail when the CI suite runs them together?", "difficulty": "intermediate", "questionType": "troubleshooting", "topic": "Test automation", "subtopic": "Test data", "lessons": ["LES-053", "LES-054"], "direct": "Shared leftover data can change the next test. Parallel workers can also collide on the same email or account. Each test needs its own fixture and a cleanup rule.", "simple": "If two cooks share one dirty pan, the second dish tastes like the first. The recipe was fine. The pan was not.", "technical": "A data factory creates a unique user or row per test. Teardown removes leftover records. Seed data must be deterministic. Tests that depend on production data are unsafe and unstable. Order dependence is a smell: a test that passes only after another test ran is not isolated. Parallel execution and sharding shorten wall time only when fixtures do not collide. Contamination also appears in browser suites that reuse one account.", "example": "Test A leaves an order on account learner. Test B expects an empty cart and fails only in the full suite.", "interview": "What does a unique email factory prevent in a parallel suite?"}),
  testingCdQuestion({"id": "cd-0034", "slug": "post-deploy-smoke-and-rollback", "title": "Post-Deploy Smoke Tests and Rollback Validation", "prompt": "What should a team check after deployment, and why is rollback part of testing?", "difficulty": "advanced", "questionType": "scenario_based", "topic": "CI testing", "subtopic": "Release verification", "lessons": ["LES-054", "LES-109"], "direct": "After deployment, a short smoke test checks that the released system can do useful work. Rollback validation checks that a bad release can be reversed and that data remains usable. A green pre-release suite does not prove the new environment is healthy.", "simple": "After moving into a new shop, you still turn on the lights and try the till. You also keep a way back to the old shop if the till fails.", "technical": "Deployment verification can include health checks, one login, and one read of a known record. Smoke tests stay short. A failed smoke test should stop the rollout or start rollback. Database migrations need a compatibility check because rollback of code may not undo a schema change. Artifacts and release notes should name remaining risk. This course does not deploy a real production service. The teaching point is the gate design. A smoke test that only checks process start can miss a broken login or a missing config value. Rollback validation should include one known user journey after the previous version returns. If the migration cannot roll back, the release plan must say so before deploy.", "example": "The new version starts, then login fails because a config value was missing. The smoke test blocks the release and the previous version is restored.", "interview": "Why can a code rollback fail after a destructive migration?"}),
  testingCdQuestion({"id": "cd-0035", "slug": "automation-roi-and-maintenance", "title": "Automation ROI Includes Maintenance Cost", "prompt": "How should a team decide whether a slow browser check belongs on every pull request?", "difficulty": "advanced", "questionType": "comparison", "topic": "Test automation", "subtopic": "Automation strategy", "lessons": ["LES-053", "LES-054"], "direct": "Automate checks that are frequent, stable, and costly to repeat by hand. A slow or flaky browser check may belong on a smaller release gate or a nightly run. The decision includes maintenance cost, flake cost, and the defect the check can catch.", "simple": "A daily lock check is worth doing. Photographing every window every hour may cost more than it saves if the photos keep coming out blurry.", "technical": "A strategy names what to automate and what to leave manual. Framework design includes utilities, configuration, data factories, fixtures, and shared setup. Reports and failure artifacts make a red build diagnosable. Anti-patterns include copy-paste suites, hidden global state, and assertions that ignore the real result. Automation ROI falls when engineers spend more time repairing the framework than using it. A critical checkout journey may still deserve a stable browser test. A footer copy change usually does not. Review flake history before promoting a browser check into the fastest gate. A check that fails for unrelated environment noise trains engineers to ignore red builds. Keep the expensive check, but place it where its cost matches its value.", "example": "Cart totals run as unit tests on every pull request. The full visual suite runs nightly after the fixture data is frozen.", "interview": "When should a team refuse to add another browser test?"}),
  testingCdQuestion({"id": "cd-0036", "slug": "quality-gate-without-slowing-every-change", "title": "Quality Gates Can Catch Defects Without Blocking Every Small Change", "prompt": "How can a quality gate catch important defects without making development unnecessarily slow?", "difficulty": "advanced", "questionType": "architecture", "topic": "CI testing", "subtopic": "Gate design", "lessons": ["LES-054"], "direct": "Put fast trusted checks on every pull request. Put expensive checks on a later gate. Fail closed on the required checks. Keep the required set small enough that engineers trust it and large enough to catch the costly defects.", "simple": "The night watch checks the doors every hour and the roof once a week. Checking the roof every hour would delay every shift.", "technical": "Typical stages are install, lint, typecheck, unit tests, integration tests, build, and a lean smoke set. Security, accessibility, and performance checks can be required for the surfaces they protect. A payment change should require the idempotency test. A long soak test should not block a copy fix. Flakes in the required set destroy trust. Test ownership says who fixes a red suite. The gate should name the failed check and keep the artifact. This repository already runs validators, typecheck, lint, tests, and build. The teaching point is how to design that pattern for a product.", "example": "A payment retry change must pass the duplicate-charge test. A documentation change does not wait for the nightly load run.", "interview": "Name one check that should stay out of the fastest pull-request gate."}),
  testingCdQuestion({"id": "cd-0037", "slug": "shard-parallel-tests-need-isolation", "title": "Sharded Parallel Tests Still Need Isolation", "prompt": "What can go wrong when a suite is split across parallel workers without isolated fixtures?", "difficulty": "expert", "questionType": "troubleshooting", "topic": "Test automation", "subtopic": "Parallel execution", "lessons": ["LES-053", "LES-054"], "direct": "Workers can write the same account, port, or file and make each other fail. Sharding shortens wall time only when each worker has isolated data and the merge of results is complete.", "simple": "Four cashiers can work faster if each has a drawer. If they share one drawer, they collide and the count is wrong.", "technical": "A shard is a slice of the suite run on one worker. Isolation includes unique fixtures, unique ports, and no shared mutable leftover state. Time and randomness must be controlled or tests become flaky under parallel load. Reports must include every shard. A missing shard can look like a green suite. Retrying a shard without fixing isolation hides the collision. Browser contexts isolate sessions. Test data management is part of framework design, not an afterthought. The pipeline should fail if any shard is missing or cancelled. Shared caches and shared clocks can also create cross-worker flakes. A factory that includes the worker id and a unique suffix reduces collisions. After a parallel failure, rerun the single test alone to see whether the defect is isolation or logic.", "example": "Two workers register learner@example.test at the same time. One create fails as a duplicate even though each test is correct alone.", "interview": "What evidence shows that every shard actually ran?"}),
  testingCdQuestion({"id": "cd-0038", "slug": "release-readiness-names-remaining-risk", "title": "Release Readiness Names Remaining Risk", "prompt": "What belongs in a release readiness decision besides a green pipeline?", "difficulty": "expert", "questionType": "scenario_based", "topic": "CI testing", "subtopic": "Release criteria", "lessons": ["LES-054", "LES-111"], "direct": "Release readiness includes required gates, known quarantined flakes, migration risk, rollback ability, and remaining risk. A green pipeline is one input. It is not the whole decision.", "simple": "A clean inspection sticker matters. The driver still asks whether the spare tire is present before a long trip.", "technical": "Required unit, integration, and smoke checks should be green. Security findings on the changed surface should be closed or accepted with an owner. Performance and accessibility checks matter when those risks changed. Known flakes need an owner and a quarantine rule, not unlimited retries. A migration that cannot roll back needs an explicit plan. Post-deploy smoke checks confirm the released environment. The decision record should say what was not tested. Invented measurements do not belong in that record. The readiness note should list the checks that ran, the checks that were deferred, and the owner of each open flake. A missing restore drill or an untested rollback is remaining risk. Do not replace that note with a coverage percentage. The answer for cd-0038 should also name the expected result, the failure the test would catch, and the limit of the teaching model.", "example": "The pipeline is green. The restore drill is overdue. The release waits until a known record can be restored in isolation.", "interview": "Which missing evidence would make you delay a release even if unit tests passed?"}),
];

function testingWbQuestion(input: {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  difficulty: QBankQuestion['difficulty'];
  questionType: QBankQuestion['questionType'];
  topic: string;
  subtopic: string;
  lessons: string[];
  direct: string;
  simple: string;
  technical: string;
  example: string;
  interview: string;
}): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject: 'web-backend',
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Testing vocabulary', 'Published lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      commonMistakes: [
        'Treating a passing teaching check as proof that every defect is gone.',
        'Using a mock or a simulator result as proof of a real production run.',
      ],
      edgeCases: [
        'A timeout, flake, dirty fixture, or engine difference can change the safe next action even when the happy path looked correct.',
      ],
      interviewReadyAnswer: `${input.direct} ${input.interview}`,
      followUps: [
        { question: input.interview, answer: input.direct },
        { question: 'What should stay out of the answer?', answer: 'Do not invent production measurements, claim a simulator ran a real suite, or treat a mock as proof of the real integration.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}

export const TESTING_WB_QUESTIONS: QBankQuestion[] = [
  testingWbQuestion({"id": "wb-0010", "slug": "frontend-tests-user-visible-behavior", "title": "Frontend Tests Should Assert User-Visible Behavior", "prompt": "Why should a frontend test look for visible text and roles instead of a private component state variable?", "difficulty": "beginner", "questionType": "conceptual", "topic": "UI testing", "subtopic": "User-visible behavior", "lessons": ["LES-053", "LES-078"], "direct": "Users see text, roles, and results of actions. A private state variable can change during a refactor even when the screen stays correct. Tests that follow the user story survive those refactors.", "simple": "A diner cares that the soup arrives. The diner does not care which ladle the cook used, as long as the soup is right.", "technical": "Component tests check one widget. Interaction tests type and click. Form tests cover validation messages. Loading, error, and empty states are easy to forget. A network failure should leave a recoverable message. Accessibility, keyboard use, and labels are part of UI quality. This repository uses Testing Library for component tests. A test that asserts setState was called can fail after a rewrite that keeps the same screen. Prefer role and label queries.", "example": "The test clicks Save and expects the text Saved. It does not inspect a private hook value.", "interview": "How would you test a form that must show an error for an invalid email?"}),
  testingWbQuestion({"id": "wb-0011", "slug": "empty-error-loading-ui-states", "title": "UI Tests Need Loading, Error, and Empty States", "prompt": "Why is a happy-path render test not enough for a search screen?", "difficulty": "intermediate", "questionType": "scenario_based", "topic": "UI testing", "subtopic": "State coverage", "lessons": ["LES-053", "LES-078"], "direct": "Users also see loading, empty results, and failed requests. A test that only checks a successful result list misses the states where people get stuck.", "simple": "A shop that looks fine when shelves are full can still confuse people when the shelf is empty or the door is locked.", "technical": "Loading state should show that work is in progress. Empty state should say that no results exist. Error state should say that the request failed and offer a recovery path. Network failure behavior belongs in the suite. Responsive checks matter when layout changes at narrow widths. Visual regression tests need stable data or they flake. Cross-browser checks matter when engines differ. Keep these tests on user-visible outcomes. The recovery path matters because a blank error leaves the user with no next action. Tests should also confirm that a retry after a failed request can succeed.", "example": "A search for a missing title shows No results. A failed request shows Try again, not a blank page.", "interview": "Name three UI states a search box test should cover."}),
  testingWbQuestion({"id": "wb-0012", "slug": "e2e-tests-on-critical-journeys", "title": "End-to-End Tests Belong on Critical Journeys", "prompt": "When should a team refuse to add another end-to-end browser test?", "difficulty": "intermediate", "questionType": "comparison", "topic": "E2E testing", "subtopic": "Journey selection", "lessons": ["LES-053"], "direct": "Refuse when a unit or API test can observe the same rule more cheaply and more stably. Keep end-to-end tests for a few critical journeys such as sign-in and checkout.", "simple": "You do not drive across town to check that a calculator adds two and two. You do drive the full trip when you need to know that the shop can complete a sale.", "technical": "An end-to-end test drives the product the way a user would. It is valuable and expensive. Browser automation needs stable selectors, isolated data, and waits for real conditions. Playwright, Cypress, and Selenium are common tools. This repository does not require installing them. Page Object Model groups page actions. Screenshots, traces, and logs help diagnosis. Hundreds of browser tests for unit-level rules create a slow, flaky suite. The pyramid prefers many unit tests, fewer integration tests, and few end-to-end tests.", "example": "Cart total math stays in unit tests. One browser journey signs in, adds one item, pays once, and sees the order id.", "interview": "What makes an end-to-end test flaky?"}),
  testingWbQuestion({"id": "wb-0013", "slug": "stable-selectors-and-waits", "title": "Stable Selectors and Ready-State Waits Reduce Flakes", "prompt": "Why are role selectors and waits for a ready state better than CSS class selectors and fixed sleeps?", "difficulty": "advanced", "questionType": "technical_explanation", "topic": "E2E testing", "subtopic": "Selectors and waits", "lessons": ["LES-053", "LES-078"], "direct": "Role and label selectors follow what the user can find. Class names change during styling. A fixed sleep is sometimes too short and always wastes time. A wait for the expected state fails only when that state never appears.", "simple": "Waiting until the kettle boils is better than waiting exactly two minutes and hoping.", "technical": "Unstable selectors are a common flake cause. Prefer accessible names. Page objects hide page structure behind user actions. Browser contexts isolate sessions. Authentication setup should not depend on a leftover shared session. Headless mode is useful in CI. Assertions should wait for the expected state. Traces and screenshots help when a wait expires. Parallel runs need isolated accounts. This course explains the tools. It does not claim a live browser farm is running in the platform. When a wait expires, keep the screenshot or trace so the failure can be diagnosed. Shared leftover sessions make parallel browser tests interfere with each other. Prefer one isolated context per test.", "example": "The test clicks the button named Pay and waits for Order confirmed. It does not sleep two seconds after every click.", "interview": "What artifact helps diagnose a failed browser journey?"}),
  testingWbQuestion({"id": "wb-0014", "slug": "visual-regression-needs-stable-data", "title": "Visual Regression Tests Need Stable Data", "prompt": "Why can a visual regression test fail even when the layout code did not change?", "difficulty": "advanced", "questionType": "troubleshooting", "topic": "UI testing", "subtopic": "Visual regression", "lessons": ["LES-053", "LES-078"], "direct": "Screenshots change when data, fonts, animation, or time-dependent text changes. A visual test needs frozen fixtures and a stable viewport, or it reports noise instead of a real layout defect.", "simple": "A photo of a shop window looks different every day if the posters keep changing, even when the window frame is the same.", "technical": "Visual regression compares a current image with a baseline. It is useful for unintended layout or pixel changes. It is a poor only check for a pricing rule. Dynamic content, loading spinners, and random recommendations create false failures. Freeze the data, disable animation where needed, and review diffs. Cross-device checks may need more than one viewport. A screenshot test does not replace accessibility checks for labels and keyboard use. Review visual diffs with a person when the change might be intentional. Freeze fonts and viewport size. A visual suite that nobody reviews becomes a noisy gate that engineers learn to ignore.", "example": "The baseline was captured with three products. The next run shows five random products and the diff looks like a layout break.", "interview": "When is a screenshot test the wrong only check?"}),
  testingWbQuestion({"id": "wb-0015", "slug": "keyboard-and-label-ui-tests", "title": "Keyboard and Label Checks Belong in UI Testing", "prompt": "Which accessibility defects can a mouse-only UI demo miss?", "difficulty": "expert", "questionType": "scenario_based", "topic": "Accessibility testing", "subtopic": "Keyboard and labels", "lessons": ["LES-053", "LES-078"], "direct": "A mouse demo can miss a missing label, weak contrast, a skipped heading, missing alternative text, invisible focus, and a control that keyboard users cannot reach. Those defects can block the workflow.", "simple": "A visitor who uses the stairs never notices that the elevator is broken. A keyboard user is the visitor who needs that path.", "technical": "WCAG gives testable criteria for perceivable, operable, understandable, and robust interfaces. Keyboard-only testing finds traps. Focus must remain visible and move in a sensible order. Semantic HTML and labeled forms help assistive technology. Color contrast for body text needs a measured ratio. Informative images need alternative text. Dynamic updates may need announcements. Automated scans catch some defects and miss others. Manual keyboard checks remain necessary. Include these checks on every user-facing workflow. Include a keyboard path through the whole workflow, not only the first field. Check that error text is not shown by color alone. A scan can help, and a keyboard pass is still required. Screen reader names depend on labels and roles, so a missing label is both an accessibility defect and a weak selector.", "example": "Checkout works with a mouse. The Pay button cannot be reached by keyboard, so some users cannot complete the order.", "interview": "How would you test a modal dialog for keyboard users?"}),
];

function testingSecQuestion(input: {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  difficulty: QBankQuestion['difficulty'];
  questionType: QBankQuestion['questionType'];
  topic: string;
  subtopic: string;
  lessons: string[];
  direct: string;
  simple: string;
  technical: string;
  example: string;
  interview: string;
}): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject: 'security',
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Testing vocabulary', 'Published lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      commonMistakes: [
        'Treating a passing teaching check as proof that every defect is gone.',
        'Using a mock or a simulator result as proof of a real production run.',
      ],
      edgeCases: [
        'A timeout, flake, dirty fixture, or engine difference can change the safe next action even when the happy path looked correct.',
      ],
      interviewReadyAnswer: `${input.direct} ${input.interview}`,
      followUps: [
        { question: input.interview, answer: input.direct },
        { question: 'What should stay out of the answer?', answer: 'Do not invent production measurements, claim a simulator ran a real suite, or treat a mock as proof of the real integration.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}

export const TESTING_SEC_QUESTIONS: QBankQuestion[] = [
  testingSecQuestion({"id": "sec-0037", "slug": "happy-path-login-misses-idor", "title": "A Happy-Path Login Test Misses Cross-User Leaks", "prompt": "Why does logging in as one user fail to prove that another user record is protected?", "difficulty": "beginner", "questionType": "scenario_based", "topic": "Security testing", "subtopic": "Authorization", "lessons": ["LES-116"], "direct": "The happy path shows that the owner can read the record. An insecure direct object reference appears when a second user can change an id and read the first user record. That needs a negative authorization test.", "simple": "Checking that your key opens your locker does not prove that your key cannot open the next locker.", "technical": "Authentication proves who the caller is. Authorization decides what that caller may read or change. Cross-user and cross-tenant tests must fail closed with 403 or 404 and must not return the other record. Session tests cover expiry and logout. Threat models should produce these cases. Exercises stay in a controlled training environment. Do not test unauthorized external systems. Do not claim a system is secure because a lesson described a test.", "example": "User A requests the order that belongs to user B and must receive 403 or 404, never the other order.", "interview": "Design authorization tests for a multi-tenant notes API."}),
  testingSecQuestion({"id": "sec-0038", "slug": "negative-input-and-output-encoding", "title": "Security Tests Include Hostile Input and Safe Output", "prompt": "How do negative input tests help verify injection and XSS defenses?", "difficulty": "intermediate", "questionType": "technical_explanation", "topic": "Security testing", "subtopic": "Input and output", "lessons": ["LES-116"], "direct": "Hostile input tests send unexpected characters and payloads in a controlled app and expect rejection or safe handling. Output encoding tests check that stored text is not executed as script. A happy-path form submit does not exercise those cases.", "simple": "Trying only a normal name does not show what happens when someone types a command into the name box.", "technical": "SQL injection prevention is verified with hostile input against parameterized queries in a training app. XSS checks look at output encoding and content security rules. CSRF tests check that a state-changing request needs the expected token. File upload tests reject unexpected types and paths. Rate limits reduce brute force. Secrets must not appear in responses or logs. Keep practical exercises inside intentionally vulnerable training applications. Do not scan a public site without authorization.", "example": "A search box receives a script tag. The page shows the text and does not run it.", "interview": "What should a file upload test reject?"}),
  testingSecQuestion({"id": "sec-0039", "slug": "session-expiry-and-logout-tests", "title": "Session Tests Cover Expiry and Logout", "prompt": "Why should security tests check session expiry and logout, not only a successful login?", "difficulty": "intermediate", "questionType": "scenario_based", "topic": "Security testing", "subtopic": "Session management", "lessons": ["LES-116"], "direct": "A session that never expires or a logout that leaves the session alive lets a later caller keep using access that should have ended. Those cases need explicit tests.", "simple": "Locking the shop at night matters as much as opening it in the morning.", "technical": "Session management tests cover cookie flags, expiry, logout, and reuse of an old session id. A stolen session after logout is a defect. Tests use controlled accounts and never paste real production secrets. Authentication tests still cover missing and invalid credentials. Authorization tests still cover other users. The evidence must come from an actual run in the training environment. Also check that a logged-out session cannot be revived by replaying the old cookie. Expiry tests should use a controlled clock so the suite does not wait for a real timeout.", "example": "After logout, the old session cookie cannot open the account page.", "interview": "What should happen if an expired session calls a protected route?"}),
  testingSecQuestion({"id": "sec-0040", "slug": "threat-model-driven-security-tests", "title": "Threat Models Should Produce Security Test Cases", "prompt": "How does a threat model turn into concrete security tests?", "difficulty": "advanced", "questionType": "architecture", "topic": "Security testing", "subtopic": "Threat-model tests", "lessons": ["LES-116", "LES-053"], "direct": "A threat model names assets, attackers, and unsafe actions. Each important threat becomes a negative test: deny the action, fail closed, and avoid leaking secrets. A generic scan without those cases can miss the product-specific risk.", "simple": "If you know a thief might try the side window, you test that window. You do not only rattle the front door.", "technical": "Threat-model-driven tests cover authentication, authorization, session handling, input validation, CSRF, injection, file upload, secret exposure, dependency risk, and secure configuration. API security tests include missing tokens and cross-tenant reads. Dependency vulnerability testing checks known bad packages. The test should state the threat it covers. A described test is not a completed assessment. Unauthorized testing of external systems is out of bounds. Rank threats by harm and likelihood, then write the negative test for the highest risks first. Record the expected denial and the evidence that the other record was not returned. A scan that never tries the product-specific threat can still miss the leak.", "example": "The threat model says a tenant must not read another tenant notes. The suite includes that cross-tenant request.", "interview": "Name one threat that a login happy-path test cannot cover."}),
  testingSecQuestion({"id": "sec-0041", "slug": "secret-exposure-and-dependency-checks", "title": "Secret Exposure and Dependency Checks Belong in the Suite", "prompt": "Why should a quality suite check for secret exposure and known vulnerable dependencies?", "difficulty": "advanced", "questionType": "technical_explanation", "topic": "Security testing", "subtopic": "Secrets and dependencies", "lessons": ["LES-116", "LES-054"], "direct": "A leaked key or a known vulnerable package can create a defect even when feature tests pass. The suite should fail when a secret appears in logs or source, and it should report known vulnerable dependencies for review.", "simple": "A shop can sell the right goods and still leave the spare keys on the counter.", "technical": "Secret exposure checks look at logs, error bodies, and committed files. Tests must not print real credentials. Dependency checks use a lockfile and a review process. A teaching auditor in this platform uses a synthetic fixture and does not query a live advisory feed unless that work is actually implemented. Secure configuration tests check that debug modes and default passwords are off. These checks complement, and do not replace, authorization tests. Rotate any test secret that did leak, even in a teaching log. Dependency review should name the package and the reason for the finding. A feature test that prints a token in the assertion output is itself a secret exposure.", "example": "An error response includes a database password. The secret check fails the change even though login still works.", "interview": "What must a test log avoid printing?"}),
  testingSecQuestion({"id": "sec-0042", "slug": "security-test-evidence-must-be-real", "title": "A Security Test Claim Needs an Actual Run", "prompt": "Why is it wrong to say a system was verified secure because a lesson described the test?", "difficulty": "expert", "questionType": "conceptual", "topic": "Security testing", "subtopic": "Evidence", "lessons": ["LES-116"], "direct": "A description is a plan. Verification requires an actual run in a controlled environment, with the unauthorized action denied and the evidence recorded. Claiming a completed assessment without that run is false.", "simple": "Reading the fire drill poster is not the same as walking the exit route.", "technical": "Security testing fundamentals include authentication, authorization, session management, input validation, output encoding, access control, CSRF, XSS, injection prevention, rate limiting, upload validation, secret checks, dependency checks, and secure configuration. Negative tests fail closed. Threat models choose the cases. Evidence includes the request, the denial, and the absence of leaked secrets. This course keeps exercises inside controlled mocks and training apps. It does not authorize testing of external systems. Simulated results must be labeled. The report should name the environment, the unauthorized request, the denial, and the date of the run. A mocked description without that run stays a plan. Teaching results must be labeled as teaching results and must not be copied into a production security claim. The answer for sec-0042 should also name the expected result, the failure the test would catch, and the limit of the teaching model.", "example": "The mock API returns 401 for a missing token during the laboratory run. That run is the evidence for that teaching model.", "interview": "What evidence would you ask for before accepting a security test claim?"}),
];

function testingSreQuestion(input: {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  difficulty: QBankQuestion['difficulty'];
  questionType: QBankQuestion['questionType'];
  topic: string;
  subtopic: string;
  lessons: string[];
  direct: string;
  simple: string;
  technical: string;
  example: string;
  interview: string;
}): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject: 'sre',
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Testing vocabulary', 'Published lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      commonMistakes: [
        'Treating a passing teaching check as proof that every defect is gone.',
        'Using a mock or a simulator result as proof of a real production run.',
      ],
      edgeCases: [
        'A timeout, flake, dirty fixture, or engine difference can change the safe next action even when the happy path looked correct.',
      ],
      interviewReadyAnswer: `${input.direct} ${input.interview}`,
      followUps: [
        { question: input.interview, answer: input.direct },
        { question: 'What should stay out of the answer?', answer: 'Do not invent production measurements, claim a simulator ran a real suite, or treat a mock as proof of the real integration.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}

export const TESTING_SRE_QUESTIONS: QBankQuestion[] = [
  testingSreQuestion({"id": "sre-0027", "slug": "average-latency-hides-tail", "title": "Average Latency Can Hide a Serious Performance Problem", "prompt": "Why is average response time alone a weak performance signal?", "difficulty": "beginner", "questionType": "conceptual", "topic": "Performance testing", "subtopic": "Percentiles", "lessons": ["LES-111"], "direct": "An average can look fine while a few requests wait far too long. Percentiles such as p95 and p99 show the slow tail that users feel. Error rate also belongs in the report.", "simple": "If most diners wait two minutes and a few wait twenty, the average can still sound polite. Those few diners still leave.", "technical": "Performance testing asks whether the system is fast enough under a stated workload. Useful measures include throughput, latency, percentiles, concurrent users, requests per second, and resource use. A warm-up period avoids measuring cold start as steady state. Workload modeling should resemble real use. Fan-out and queues raise tail latency. A teaching load model in this course is simulated and is not a real benchmark. Never present simulated numbers as production measurements.", "example": "Average latency is 40 ms. p99 is 900 ms. Most users are fine and a few users abandon checkout.", "interview": "Which numbers belong in a load test report besides the average?"}),
  testingSreQuestion({"id": "sre-0028", "slug": "load-stress-spike-soak", "title": "Load, Stress, Spike, and Soak Tests Ask Different Questions", "prompt": "How do load, stress, spike, and soak tests differ?", "difficulty": "intermediate", "questionType": "comparison", "topic": "Performance testing", "subtopic": "Test types", "lessons": ["LES-111"], "direct": "Load testing uses expected demand. Stress testing goes past capacity. Spike testing adds a sudden burst. Soak testing runs for a long time to look for leaks and slow degradation. Capacity and scalability tests ask how far the system can grow.", "simple": "Load is a normal busy lunch. Stress is more people than the kitchen can serve. A spike is a sudden rush. Soak is leaving the kitchen running all day.", "technical": "Each type needs a stated workload, environment, and success rule. Stress tests look for the failure mode, not only a latency number. Spike tests look at recovery after the burst. Soak tests look at memory, connections, and queues. Tools such as k6, JMeter, and Locust are common. This course uses a deterministic educational model. Load tests stay inside that controlled environment. Do not load test a shared production system without authorization.", "example": "A soak run stays healthy for ten minutes and then connection use keeps rising. That leak would not appear in a short load test.", "interview": "When is a soak test more useful than a short load test?"}),
  testingSreQuestion({"id": "sre-0029", "slug": "performance-regression-needs-baseline", "title": "Performance Regression Testing Needs a Baseline", "prompt": "How do you tell a real performance regression from ordinary noise?", "difficulty": "advanced", "questionType": "troubleshooting", "topic": "Performance testing", "subtopic": "Regression", "lessons": ["LES-111"], "direct": "Compare the change with a baseline from the same workload and a similar environment. Repeat the run. Look at percentiles and errors, not only one average. A single noisy sample is weak evidence.", "simple": "You cannot say the runner became slower if yesterday was a cool track and today was a muddy hill.", "technical": "Benchmark reliability needs a stable environment, warm-up, and repeated runs. Workload modeling should match the risk. Resource use helps explain a bottleneck. A regression gate can fail when p95 or error rate crosses a stated budget. Teaching numbers in this course are simulated. A real benchmark must name the machine, data, and run count. Do not invent vendor measurements. Keep the fixture data and the concurrency the same across the baseline and the new run. If the environment changed, say so and do not call the difference a code regression. Three similar runs are stronger evidence than one lucky sample. Teaching simulations in this course cannot serve as that baseline.", "example": "After a query change, p95 rises from a stable baseline across three runs on the same fixture. That is a regression signal.", "interview": "Why must a performance report name the workload?"}),
  testingSreQuestion({"id": "sre-0030", "slug": "restore-test-proves-backup", "title": "A Backup Is Unproven Until Restore Is Tested", "prompt": "What does a successful backup job fail to prove if restore is never run?", "difficulty": "intermediate", "questionType": "scenario_based", "topic": "Recovery testing", "subtopic": "Backup and restore", "lessons": ["LES-111", "LES-109"], "direct": "A successful backup job proves that an archive was written. It does not prove that the archive can be restored, decrypted, or used. A restore test loads the backup in isolation and checks a known record.", "simple": "Putting papers in a box does not prove you can find the right paper after the office floods.", "technical": "Recovery testing includes failover, process restart, and disaster recovery validation. Backup restoration must include keys, permissions, and the restore steps. A known record check shows that data survived. Graceful degradation keeps a reduced service available. These drills stay in isolated environments. Do not restore over production as a first test. Step 39 covers SRE operations. This question stays on the test that proves recovery. Include the key, the restore command, and the known record in the drill notes. A restore that starts and then fails halfway is still a failed recovery test.", "example": "Backups succeed every night. The first restore fails because the encryption key was never included in the drill.", "interview": "What known record would you check after a restore?"}),
  testingSreQuestion({"id": "sre-0031", "slug": "circuit-breaker-and-retry-storm-tests", "title": "Circuit Breaker and Retry Storm Tests", "prompt": "How would you test a circuit breaker and a bounded retry policy?", "difficulty": "advanced", "questionType": "technical_explanation", "topic": "Resilience testing", "subtopic": "Breakers and retries", "lessons": ["LES-095", "LES-111"], "direct": "Fail the dependency and assert that the breaker opens after the threshold, stops calling for a time, and probes later. Assert that retries stop at the bound and use backoff. Unlimited retries can create a retry storm.", "simple": "If a door is jammed, you stop pushing for a moment. You do not push harder and harder until the hallway fills with people.", "technical": "Reliability testing includes failover, degradation, resource exhaustion, and long-running stability. Circuit breakers need tests for open, half-open, and close. Retry tests count attempts and check that a timeout does not create unbounded load. Connection leak tests look at pool use after many requests. Memory leak detection belongs in soak tests. These tests stay in controlled environments. Do not exhaust a real production service from this course. Also assert that a successful probe can close the breaker. A breaker that never opens keeps calling a dead dependency. A retry test should record the attempt count and the final user-visible result.", "example": "After five teaching failures the breaker opens. The next call fails fast. Later a probe succeeds and the breaker closes.", "interview": "What happens if every caller retries immediately with no bound?"}),
  testingSreQuestion({"id": "sre-0032", "slug": "resource-exhaustion-and-leak-tests", "title": "Resource Exhaustion and Leak Tests", "prompt": "Why do connection leak and memory leak tests belong in reliability testing?", "difficulty": "expert", "questionType": "technical_explanation", "topic": "Reliability testing", "subtopic": "Resource leaks", "lessons": ["LES-111"], "direct": "A service can pass short functional tests and still exhaust memory or connections over time. Leak tests and soak tests look for that slow failure. Resource exhaustion can turn a small bug into an outage.", "simple": "A dripping tap looks harmless for a minute and floods the floor overnight.", "technical": "Long-running stability tests watch memory, file handles, and pool use. Connection leak tests open and close work and then check that the pool returns to a baseline. Queue growth is another exhaustion signal. These tests need a stable environment and a clear failure threshold. They stay out of the fastest pull-request gate and still belong in release readiness for risky changes. Teaching models must label simulated resource numbers. Do not inject exhaustion into a shared production system. Record the baseline before the run and the value after the run. A leak test that only checks the last request can miss a slow climb. Keep the soak outside the fastest pull-request gate and still require it before a risky release. Simulated resource numbers must stay labeled as simulated. The answer for sre-0032 should also name the expected result, the failure the test would catch, and the limit of the teaching model.", "example": "After one thousand teaching requests the connection pool stays at the baseline. A leak would leave connections checked out.", "interview": "Which resource would you watch during a soak test of an API?"}),
];

function testingDbQuestion(input: {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  difficulty: QBankQuestion['difficulty'];
  questionType: QBankQuestion['questionType'];
  topic: string;
  subtopic: string;
  lessons: string[];
  direct: string;
  simple: string;
  technical: string;
  example: string;
  interview: string;
}): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject: 'dbms-sql',
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Testing vocabulary', 'Published lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      commonMistakes: [
        'Treating a passing teaching check as proof that every defect is gone.',
        'Using a mock or a simulator result as proof of a real production run.',
      ],
      edgeCases: [
        'A timeout, flake, dirty fixture, or engine difference can change the safe next action even when the happy path looked correct.',
      ],
      interviewReadyAnswer: `${input.direct} ${input.interview}`,
      followUps: [
        { question: input.interview, answer: input.direct },
        { question: 'What should stay out of the answer?', answer: 'Do not invent production measurements, claim a simulator ran a real suite, or treat a mock as proof of the real integration.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}

export const TESTING_DB_QUESTIONS: QBankQuestion[] = [
  testingDbQuestion({"id": "db-0021", "slug": "unique-constraint-integration-test", "title": "A Unique Constraint Needs an Integration Test", "prompt": "Why can unit tests with a mocked store miss a missing unique email constraint?", "difficulty": "beginner", "questionType": "scenario_based", "topic": "Database testing", "subtopic": "Constraints", "lessons": ["LES-053", "LES-055"], "direct": "A mock store returns whatever the test prepared. It does not enforce the real unique constraint. An integration test inserts the same email twice against the test database and expects the second write to fail.", "simple": "A cardboard lock can look locked in a play. Only the real door lock proves that two people cannot use the same keyhole.", "technical": "Database unit tests can check mapping code. Integration tests should use the real engine when SQL dialect, isolation, or constraints matter. Constraint tests cover unique, foreign key, and not-null rules. Seed data must be deterministic. Cleanup must not leak rows into the next test. Tests that pass against an in-memory database may still fail against a real engine if the dialect or isolation differs. Do not run destructive tests against a production database.", "example": "Two requests insert learner@example.test. The unique constraint must reject the second write.", "interview": "What should the test assert after the duplicate insert?"}),
  testingDbQuestion({"id": "db-0022", "slug": "transaction-rollback-test", "title": "Transaction Tests Cover Commit and Rollback", "prompt": "How do you test that a failed multi-step write does not leave a partial record?", "difficulty": "intermediate", "questionType": "technical_explanation", "topic": "Database testing", "subtopic": "Transactions", "lessons": ["LES-055", "LES-053"], "direct": "Start a transaction, perform the steps, force a failure, and assert that none of the partial writes remain. A separate test commits a successful path and asserts that all steps remain.", "simple": "If the second stamp on a form fails, the first stamp should not stay on a half-finished official copy.", "technical": "Transaction testing checks commit and rollback. Isolation behavior decides what concurrent transactions can observe. Concurrent update tests look for lost writes. Rollback testing must use the real engine when the teaching question is about that engine. In-memory substitutes can hide isolation differences. After the test, leftover rows should match the intended state. Step 46 teaches the database mechanisms. This question stays on how to test them. Use the same engine that the application uses when the question is about that engine. A mock that never begins a transaction cannot prove rollback.", "example": "An order insert succeeds and the payment insert fails. After rollback, the order row is gone.", "interview": "What leftover state would show that rollback failed?"}),
  testingDbQuestion({"id": "db-0023", "slug": "in-memory-db-hides-engine-differences", "title": "An In-Memory Database Can Hide Engine Differences", "prompt": "Why can a test that passes against an in-memory database still fail against the production engine?", "difficulty": "intermediate", "questionType": "comparison", "topic": "Database testing", "subtopic": "Engine fidelity", "lessons": ["LES-055"], "direct": "Engines differ in SQL dialect, constraint behavior, isolation, types, and concurrency. An in-memory substitute can accept a query or race that the real engine rejects or serializes differently.", "simple": "A toy lock can feel like the real lock until you try the real door.", "technical": "Use a real test database when the risk lives in SQL, constraints, migrations, or isolation. Keep the schema close to production. Do not assume two engines share the same default isolation. Fixture cleanup still matters. The in-memory model can remain useful for fast mapping tests. It is not proof of production database behavior. Label the engine used in the test report. Name the engine in the test report. If the test used a substitute, say which behaviors were not proven. Constraint and isolation questions usually need the real engine.", "example": "A concurrent update test passes in a simplified memory store and loses a write on the real engine.", "interview": "When is an in-memory store enough for a database test?"}),
  testingDbQuestion({"id": "db-0024", "slug": "migration-verification-suite", "title": "Migration Tests Apply the Change and Recheck Queries", "prompt": "What should a database migration verification suite check?", "difficulty": "advanced", "questionType": "technical_explanation", "topic": "Database testing", "subtopic": "Migrations", "lessons": ["LES-109", "LES-055"], "direct": "Apply the migration to a copy of the schema, check that old data remains usable, rerun the queries that the application still needs, and test rollback or a forward fix. A unit suite that never opens the database will miss a dropped column.", "simple": "After moving the filing cabinet, you still open the drawer you use every morning.", "technical": "Migration testing covers schema compatibility, data integrity, and referential integrity. Zero-downtime migrations need a compatibility window where old and new code can both run. Backup and restore testing proves recovery. Seed data should resemble the shape of real rows without using production secrets. LES-109 covers migration blast radius. The test report should name the engine and the queries that were rerun. Include a query from the previous application version when a rolling deploy is planned. Check foreign keys after the change. Keep a copy of the pre-migration schema in the test so the starting point is known.", "example": "A migration drops a column that a report still reads. The migration test runs the report query and fails the change.", "interview": "Why is a code rollback not always enough after a migration?"}),
  testingDbQuestion({"id": "db-0025", "slug": "concurrent-update-isolation-test", "title": "Concurrent Update Tests Check Isolation Behavior", "prompt": "How do you test that two concurrent updates do not silently lose a write?", "difficulty": "advanced", "questionType": "scenario_based", "topic": "Database testing", "subtopic": "Isolation", "lessons": ["LES-055"], "direct": "Start two transactions that read and write the same row, then commit both and inspect the stored value. The expected result depends on the declared isolation rule. The test must name that rule.", "simple": "Two clerks edit the same ledger line. The test asks whether one edit vanished without a warning.", "technical": "Isolation behavior is an engine rule, not a universal law. A teaching model must say which rule it uses. Concurrent tests need deterministic scheduling or a clear conflict result such as a serialization error. Lost updates, dirty reads, and phantom reads are different defects. Cleanup after the race is required. Do not treat one engine default as every database. Step 46 covers the mechanisms. This question stays on the test design. Use two connections, not two sequential statements on one connection. Record whether the engine returned a conflict or a final value. Clean up the row after the race so the next test starts from a known state.", "example": "Two checkouts decrement the same stock row. The test expects either a serialized conflict or a final stock that matches both decrements.", "interview": "Why must the test name the isolation rule?"}),
  testingDbQuestion({"id": "db-0026", "slug": "backup-restore-database-test", "title": "Database Backup and Restore Tests", "prompt": "How do you verify a database backup and restore without using production as the first target?", "difficulty": "expert", "questionType": "scenario_based", "topic": "Database testing", "subtopic": "Backup and restore", "lessons": ["LES-055", "LES-109"], "direct": "Take a backup of a test database, restore it into an isolated environment, and check schema, constraints, and a known record. A backup log that says success is not enough.", "simple": "Copying the ledger is not the proof. Opening the copy and finding yesterday last order is the proof.", "technical": "Backup and restore testing covers the archive, keys, permissions, and the restore steps. Data integrity and referential integrity should hold after restore. Migration verification can use a restored copy. The drill stays off production. Record the engine, the backup method, and the known record. Do not invent recovery times. A failed restore is a release risk even when feature tests are green. Restore into a separate database name so the source copy stays intact. After restore, rerun one constraint test and one known-record read. Record the engine and the backup method. Do not invent a recovery time that was never measured. A failed restore blocks release even when feature tests passed. The answer for db-0026 should also name the expected result, the failure the test would catch, and the limit of the teaching model.", "example": "The restored database contains order-1 and still rejects a duplicate email.", "interview": "Which check proves that constraints survived the restore?"}),
];

function testingDsQuestion(input: {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  difficulty: QBankQuestion['difficulty'];
  questionType: QBankQuestion['questionType'];
  topic: string;
  subtopic: string;
  lessons: string[];
  direct: string;
  simple: string;
  technical: string;
  example: string;
  interview: string;
}): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject: 'distributed-systems',
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Testing vocabulary', 'Published lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      commonMistakes: [
        'Treating a passing teaching check as proof that every defect is gone.',
        'Using a mock or a simulator result as proof of a real production run.',
      ],
      edgeCases: [
        'A timeout, flake, dirty fixture, or engine difference can change the safe next action even when the happy path looked correct.',
      ],
      interviewReadyAnswer: `${input.direct} ${input.interview}`,
      followUps: [
        { question: input.interview, answer: input.direct },
        { question: 'What should stay out of the answer?', answer: 'Do not invent production measurements, claim a simulator ran a real suite, or treat a mock as proof of the real integration.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}

export const TESTING_DS_QUESTIONS: QBankQuestion[] = [
  testingDsQuestion({"id": "ds-0057", "slug": "test-duplicate-message-once", "title": "Test That a Duplicate Message Is Applied Once", "prompt": "How do you test idempotent processing when a broker redelivers a message?", "difficulty": "beginner", "questionType": "scenario_based", "topic": "Distributed testing", "subtopic": "Idempotency", "lessons": ["LES-086", "LES-120"], "direct": "Deliver the same message id twice and assert that the side effect happened once. The consumer must store the id or use another durable dedupe rule. A happy-path single delivery does not prove this.", "simple": "If the same parcel notice arrives twice, the warehouse should ship once, not twice.", "technical": "Distributed tests cover duplication, delay, reordering, loss, node failure, and partitions. A worker can apply a message, crash before ack, and receive the message again. The second delivery must not apply a second side effect. Eventual consistency assertions need a bounded wait. Teaching models in this course are single-process simulations. They are not a real cluster. Step 51 teaches the mechanisms. This question stays on the test.", "example": "Process msg-1 twice. The applied list contains msg-1 once.", "interview": "What should the consumer store before it acknowledges the message?"}),
  testingDsQuestion({"id": "ds-0058", "slug": "timeout-test-unknown-outcome", "title": "A Distributed Timeout Test Treats the Outcome as Unknown", "prompt": "What should a test assert after a remote call times out?", "difficulty": "intermediate", "questionType": "troubleshooting", "topic": "Distributed testing", "subtopic": "Timeouts", "lessons": ["LES-087", "LES-053"], "direct": "The test should assert that the caller records an unknown outcome, does not invent a definite failure, and retries only with the same request id. A later read or stored result resolves the uncertainty.", "simple": "If the other office does not answer, you do not assume the form was thrown away. You check the file before sending a second form.", "technical": "A timeout can mean a lost request, a slow node, or a lost reply after commit. Tests should inject delay and lost acknowledgement in a controlled model. Retry tests check backoff and bounds. Idempotency tests check that the retry does not double-apply. Do not treat a single-process happy path as proof of distributed safety. Chaos experiments need a hypothesis, a blast radius, and an abort rule. Do not inject failures into a real production service from this course.", "example": "The payment call times out. The test queries by request id and finds the original charge.", "interview": "Which three histories can produce the same timeout?"}),
  testingDsQuestion({"id": "ds-0059", "slug": "partition-test-declared-consistency", "title": "A Partition Test Asserts the Declared Consistency Rule", "prompt": "What should a test assert after a network partition?", "difficulty": "advanced", "questionType": "scenario_based", "topic": "Distributed testing", "subtopic": "Partitions", "lessons": ["LES-087", "LES-089"], "direct": "The test should assert the declared behavior: a minority may refuse writes, a stale read may be rejected, or an eventual model may accept a later merge. The assertion must match the declared consistency model.", "simple": "If two rooms lose the phone line, the test asks what each room is allowed to promise while they cannot talk.", "technical": "Partition testing injects a split in a controlled model. Replication and leader election tests check that a minority cannot invent a commit. Consistency tests must not demand linearizability from a system that declared eventual consistency. Recovery tests heal the partition and check the invariant. Fault injection needs a safe environment. Teaching partitions in this platform are simulations. They are not a real network cut. Heal the partition and assert the recovery invariant as well as the during-partition invariant. A test that only checks the happy cluster never asks the partition question. Label the teaching partition as a simulation.", "example": "During a partition the minority rejects a write. After recovery the replicas converge to the committed value.", "interview": "Why is a single happy-path read not enough after a partition?"}),
  testingDsQuestion({"id": "ds-0060", "slug": "retry-storm-distributed-test", "title": "Distributed Retry Tests Bound the Retry Storm", "prompt": "How do you test that retries after a timeout do not create a cascading failure?", "difficulty": "advanced", "questionType": "troubleshooting", "topic": "Distributed testing", "subtopic": "Retries", "lessons": ["LES-095", "LES-087"], "direct": "Inject a timeout, count retry attempts, and assert that the bound, backoff, and jitter keep the retry volume limited. Assert that the caller eventually returns a clear failure instead of retrying forever.", "simple": "If everyone in a queue rings the same busy desk at once, the desk gets worse. The test checks that callers wait and stop.", "technical": "Retry storm testing is a resilience test. Circuit breaker tests check open, half-open, and close. Idempotency tests still apply because a bounded retry can still duplicate a side effect. Load from retries can raise tail latency. The teaching model should record attempts and the final outcome. Step 39 covers operational response. This question stays on the test that proves the bound. Do not create a retry storm against a real production service. Record the attempt count, the delay between attempts, and the final result. A retry that uses a new request id can still double-apply even when the count is bounded. Pair the retry test with the idempotency test.", "example": "A timed-out call retries three times with backoff and then returns a failure. The attempt count never exceeds three.", "interview": "Why can a retry storm make a slow dependency slower?"}),
  testingDsQuestion({"id": "ds-0061", "slug": "chaos-needs-safeguards", "title": "Chaos Testing Needs a Hypothesis and Safeguards", "prompt": "How does controlled fault injection differ from randomly breaking a production system?", "difficulty": "expert", "questionType": "comparison", "topic": "Distributed testing", "subtopic": "Chaos engineering", "lessons": ["LES-087", "LES-095"], "direct": "Controlled fault injection starts with a hypothesis, a bounded blast radius, a safe environment, and an abort rule. Randomly breaking production without those safeguards is not chaos engineering. It is an uncontrolled outage.", "simple": "A fire drill has a time, a floor, and a stop rule. Setting a real fire in the lobby is not a drill.", "technical": "Fault injection can delay messages, drop packets, kill a node, or create a partition in a test environment. The test records the invariant that should hold. Recovery tests restart the node and replay only safe work. Production experiments, if a team ever runs them, need authorization, monitoring, and a kill switch. This course uses controlled educational examples. It does not inject failures into real production services. A teaching simulation must be labeled. Write the hypothesis before the fault is injected. Limit the blast radius to the teaching model or an authorized test environment. Stop the experiment if the invariant fails in an unexpected way. This course does not authorize production failure injection. The answer for ds-0061 should also name the expected result, the failure the test would catch, and the limit of the teaching model.", "example": "The laboratory fails one worker, processes a duplicate, and recovers. No real cluster is contacted.", "interview": "Name three safeguards a fault injection plan needs."}),
  testingDsQuestion({"id": "ds-0062", "slug": "eventual-consistency-bounded-wait", "title": "Eventual Consistency Assertions Need a Bounded Wait", "prompt": "How do you test an eventually consistent read without waiting forever or asserting too early?", "difficulty": "expert", "questionType": "technical_explanation", "topic": "Distributed testing", "subtopic": "Eventual consistency", "lessons": ["LES-089", "LES-088"], "direct": "Write the value, then poll the read side until the declared bound expires. Assert that the value appears within that bound. An immediate read may still be stale and is not automatically a failure if the model allows lag.", "simple": "If a letter is allowed to arrive within two days, you do not declare it lost after two minutes, and you do not wait forever.", "technical": "Eventual consistency assertions need a documented bound and a clear success rule. A test that sleeps once for a fixed time can flake. A test that waits without a bound can hang the suite. Replication lag, partitions, and recovery change the wait. Linearizable reads need a different assertion. Teaching lag numbers are educational assumptions, not production measurements. Step 51 explains replica lag. This question stays on the test assertion. Poll with a short interval and a documented bound. Record the bound in the test name or the report. If the value never appears, fail the test and keep the last observed read. Do not treat a teaching lag number as a production service level. The answer for ds-0062 should also name the expected result, the failure the test would catch, and the limit of the teaching model.", "example": "After a write, the follower read is retried until the bound. The test fails only if the value is still missing when the bound ends.", "interview": "Why can a fixed sleep make an eventual consistency test flake?"}),
];
