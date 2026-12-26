# 04 Technical Discussions

- Date: 2026-12-26

## Intended design

Discussions are long-form technical threads about lessons, concepts, decisions, project challenges, debugging, architecture, and resources. A thread has a title, body, topic, optional lesson or project reference, replies, limited editing, reporting, moderation, and an optional helpful-answer mark.

The goal is reusable engineering knowledge, not a short-post stream.

## Current implementation

Live discussions are blocked in the SPA because there is no shared identity or database.

The isolated repository supports create, reply, read, helpful-reply marking, lock, duplicate rejection, and blocked script patterns. A reply notifies the author inside the test repository only.

The Collab hub does not show invented threads.
