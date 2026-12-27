# Runtime Systems

The runtime module separates a language specification from one runtime implementation.

## Topics

- Runtime initialization and program startup
- Runtime libraries and allocation
- Garbage collection, exceptions, and stack management
- Thread management and runtime scheduling
- Dynamic loading, reflection, and runtime type information
- Foreign function interfaces and native extensions
- Runtime security boundaries

## Comparisons

The module compares the C runtime, C++ runtime, Java runtime, Go runtime, Python runtime, JavaScript runtime, and .NET runtime at a teaching level. It states that a specification does not require every internal detail of one vendor runtime.

## What happens

Startup loads the program and initializes runtime services. User code runs. An uncaught exception may print a trace and end the process, depending on the runtime and host. Shutdown releases runtime resources.

## Limits

This app does not start a JVM, CPython, Node.js, or the CLR. Runtime claims on the Sources section stay tied to the cited documentation.
