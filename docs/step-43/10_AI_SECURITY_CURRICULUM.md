# 10 AI Security Curriculum

Date: 2026-12-27

## Existing coverage reused

`CYB-19` and `LES-130` already teach LLM application security. Step 41 already has safety labs for prompts, tools, and RAG. Step 43 extends those materials and does not create a second AI course.

## Current standard

Verified on 2026-12-27:

- Official resource page: `https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/`, dated August 3, 2026
- Official source repository: `https://github.com/GenAI-Security-Project/GenAI-LLM-Top10`, current release 2026, published August 4, 2026
- Archive page `https://genai.owasp.org/llm-top-10/` still shows the 2025 list

The 2026 list used in the app is:

1. LLM01 Prompt Injection
2. LLM02 Sensitive Information Disclosure
3. LLM03 Excessive Agency
4. LLM04 Supply Chain
5. LLM05 Data and Model Poisoning
6. LLM06 Unbounded Consumption
7. LLM07 Misinformation
8. LLM08 Hidden Context Exposure
9. LLM09 Vector and Embedding Weaknesses
10. LLM10 Improper Output Handling

`CYB-19`, the glossary, `cyb-lab-30`, diagrams, the AI guardrail project, `sec-0016`, and the Security route AI review now use this list. The 2025 list is previous.

## Step 43 additions

The cloud and AI review flags missing separation of untrusted data, tenant-filtered retrieval, tool allowlists, output validation, and token budgets. Studio project `stu-secure-rag` and hypothetical case `ecs-secure-rag-hypothetical` extend the same controls. `sec-0035` covers RAG tenant filters and tool allowlists.

## Limits

No live model, vector database, or agent runtime is used. The examples are defensive teaching checks. They do not demonstrate attack payloads.
