// --- Pre-Development Checklist Data Model ---
const initialData = [
  // --- Tier: LOCAL MODEL ---
  {
    id: "model_local",
    title: "LOCAL MODEL (skip if unused)",
    color: "var(--tier-ai-layer)",
    colorDark: "var(--tier-ai-layer-dark)",
    items: [
      {
        id: "hardware_capability",
        title: "Hardware capability",
        description: "Establish your machine's hard limits before choosing a model.",
        requirements: [
          {
            id: "hw-1",
            text: "VRAM or RAM",
            popupText: "The amount of memory in gigabytes dictates the maximum parameter size of the LLM you can load and use. VRAM or unified memory is preferred because standard system RAM will have vastly slower generation speed (token/s). Offloading techniques that allow sharing VRAM and RAM exist, but they are not recommended for AI-assisted development.",
            completed: false
          },
          {
            id: "hw-2",
            text: "Disk space",
            popupText: "Ensure you have sufficient storage space. Model weights are large files, often requiring multiple gigabytes.",
            completed: false
          },
          {
            id: "hw-3",
            text: "Token generation speed",
            popupText: "Token generation speed (tokens/s) should meet your needs. Larger models generate text more slowly. VRAM is usually fast enough; unified memory is slower but workable; standard RAM is the slowest of the three.",
            completed: false
          },
          {
            id: "hw-4",
            text: "Simultaneous users",
            popupText: "The model is loaded once and if it is shared across multiple users, each user served at the same time will have their own context, and each context takes its own memory. So the more concurrent users, the more memory you need to reserve on top of the model itself.",
            completed: false
          }
        ],
        details: {
          why: "Running a local model requires significant computational power. Several factors affect the size and speed of the model your specific hardware can support."
        }
      },
      {
        id: "model_footprint",
        title: "Model footprint",
        description: "Ensure the model fits your hardware memory and is fast enough for your use case.",
        requirements: [
          {
            id: "mf-1",
            text: "Parameter size",
            popupText: "Open-source models announce their size in billions of parameters. Such as 7B, 32B, 70B etc. Cloud models often do not tell their parameter count. Parameter count is the model's size. Generally, the bigger the model the more capable it is, though this is a tendency, not a guarantee. Bigger model also needs more memory to load and is slower to use. Pick one designed for your task, such as a coding-oriented model, at the highest parameter count you can fit in memory. The linked tool estimates what size your hardware can run.",
            resource: { name: "VRAM Calculator Tool", url: "https://apxml.com/tools/vram-calculator" },
            completed: false
          },
          { id: "mf-2", text: "Quantization level", popupText: "Quantization packages the model's weights at lower precision (e.g. 8-bit, 4-bit). Fewer bits means less memory and faster generation, at some cost to quality. Going below 4-bit (Q4) degrades quality sharply and is rarely worth it; for restricted hardware, Q4 is widely considered the best balance of quality and size (as of June 2026).", completed: false },
          { id: "mf-3", text: "MoE or dense model", popupText: "Mixture-of-Experts (MoE) models activate only part of their total size when used, so they run faster than their size suggests, but all parameters must still fit in memory. Dense models use all parameters every time. For the same total size, a dense model is usually smarter, but an MoE can be the better pick when you need inference speed. You can recognize MoE models often from their name. Qwen-27B would be dense model with 27 billion parameters, Qwen-27B-A3B would be a model where only 3 billion parameters are activated when it is used.", completed: false },
          {
            id: "mf-4", text: "Memory headroom (KV cache)", popupText: `Model weights aren't the only thing occupying memory. As the model runs, every token of context (your prompt, the code, the model's output, and history) is stored in the KV cache. KV cache is basically the data the model keeps so it doesn't recompute past tokens each step. This cache lives in the same memory as the model and grows with context length and the number of simultaneous users. If you load a model that nearly fills memory, the model will crash the moment the context grows, because there's no room left for the cache.

  To size this, here is an attempt to get you a feel for how much your context costs in tokens: Code tokenizes heavier than prose, symbols, indentation, function names split into multiple tokens. As a very rough estimate: every 1,000 lines of code is about 10,000 tokens, but this can vary widely and this number should only be used to gain understanding of the scale of the KV cache in relation to codebase size.

  Important: that figure covers only the code. It does not include your prompt, the model's reasoning while it works, its written output, or, in agentic setups, re-read files or tool results that pile up over a session. For AI-assisted coding this matters a lot: a codebase plus an agent's activity fills context fast, so the KV cache can rival the model in size. The model has a maximum context window, and that is discussed in its own checkpoint.

  The takeaway: don't fill memory with weights alone. Estimate your context (~10K tokens per 1,000 lines of code, plus generous headroom for everything else), and reserve memory for the KV cache on top of the weights. Longer context and more users need more headroom.`, completed: false
          },
          {
            id: "mf-5",
            text: "Speed headroom (tokens/s)",
            popupText: `Tokens/s is set mainly by the model: its size, quantization, dense-vs-MoE, and your hardware. That's the single biggest lever, so the first thing to get right is choosing a model that's actually fast enough on your hardware.

  What counts as fast enough is entirely your call: an interactive session where you wait on every reply needs more speed than a job you set running and walk away from, and serving several users against a deadline is stricter still. Benchmark it against your real use case and make sure the speed is comfortable, not just barely acceptable.

  Two things lower it from there: serving multiple developers at once, and very long context. Neither rescues a model that's too slow to start with. If you need more speed: pick a smaller or more quantized model, or an MoE, which runs at its faster active-parameter speed.`,
            completed: false
          }
        ],
        details: {
          why: "A model's footprint decides three things: how capable it is, whether it fits in your memory, and how fast it generates tokens. Bigger models are smarter but slower and need more memory. So as general rule: Pick the largest model your hardware can handle, while leaving headroom on top: the context grows as you use it, and your other programs need memory too."
        }
      },
      {
        id: "model_capability_local",
        title: "Model capability",
        description: "Match the model's capabilities to your project's needs.",
        requirements: [
          {
            id: "mcl-1",
            text: "File format support",
            popupText: "If your workflow involves the model reading files like PDF, DOCX, or images, check it supports them. Many models handle plain text and code only; others accept richer formats directly or need them converted first.",
            completed: false
          },
          {
            id: "mcl-2",
            text: "Multimodality",
            popupText: "If the model needs to understand more than text (images such as screenshots, diagrams, or UI mockups, plus audio or video), confirm it is multimodal. Most coding models are text-only, so this narrows your options.",
            completed: false
          },
          {
            id: "mcl-3",
            text: "Context window maximum size",
            popupText: `The context window is the maximum amount of text (prompt, code, history, output) the model can hold at once. Two things to know: it is a hard ceiling, but the environment around the model can manage it, so it does not "stop" at the limit, and it usually drops the oldest tokens to make room for more.

  More importantly, usable capability degrades before the limit: as the window fills, models get worse at reliably recalling and using information buried in the context. The drop-off is gradual and varies a lot by model, so treat the advertised maximum as an upper bound, not a size you can safely fill to the brim.

  The practical habit is to manage session length rather than fight this: when a session has grown long and answers start drifting, begin a fresh one and carry over only what matters (the relevant files and a short summary of where you are). This is why context management is important.`,
            completed: false
          },
          {
            id: "mcl-4",
            text: "Thinking mode",
            popupText: "Decide whether you want a model with a thinking/reasoning mode. These models work through a problem before answering, which improves accuracy on complex tasks (debugging, multi-step logic) at the cost of slower responses and more tokens spent. For simple or latency-sensitive work, it can be overkill, but for AI-assisted development I recommend it over not having it as more complex tasks benefit greatly from it.",
            completed: false
          },
          {
            id: "mcl-5",
            text: "Tool / function calling",
            popupText: `Either a model supports structured tool/function calling or it doesn't, so it is worth confirming before you commit to a model. Without this capability the model is not trained to output the structured text that lets the surrounding environment recognize a request to use a tool or call a function, and act on it.

  The quality of this tool calling varies from model to model, so if you plan to run an agentic workflow or sub-agents, it is worth making sure your model is good at it.

  Where the line sits is simple: the model only writes the request, while the environment around it actually runs the tool and returns the result. The exact split of who handles what can get blurry in practice, but for choosing a model, the thing that matters is the quality of its function calling.`,
            completed: false
          }
        ],
        details: {
          why: "A model that runs on your hardware still has to be able to do the job. These checks match the model's actual capabilities (file handling, modality, context, reasoning, and tool use) to what your project demands, so you don't pick a model that fits in memory but can't do the work."
        }
      },
      {
        id: "model_characteristics_local",
        title: "Model characteristics",
        description: "Match the model's character to how you'll work with it.",
        requirements: [
          { id: "mch-1", text: "Intelligence level", popupText: "Benchmarks are the practical way to gauge a model's intelligence, and for development you want coding-relevant benchmarks. Treat them as a tier indicator rather than a guarantee: scores can be inflated, and a strong score doesn't always translate to your specific work. Use them to narrow the field, then confirm on your own tasks.", completed: false },
          { id: "mch-2", text: "Answering behavior", popupText: "Benchmarks tell you whether a model can do something, not how it does it. Does it write code in a style you like? Does it explain at the length you want, or bury you in comments and bullet points? Does it follow your formatting instructions, or drift back to its own habits? None of this shows up in a score, and it's hard to know without trying the model on real tasks. If a model is capable but constantly answers in a way that grates, that friction adds up. There is no action that you can take here without being familiar with models other than for you to know that if you selected a model that gives you these type of difficulties, it might be worth trying similar model, but from different provider.", completed: false },
          { id: "mch-3", text: "Chat template format", popupText: "Every model is trained with a specific chat template: the format and special tokens that mark system, user, and assistant turns. This matters two ways. First, the right template has to be applied when the model is served. Usually that is automatic, but a mismatch will result in problems, even to the point that the model does not work. Second, the template defines what interaction structures the model supports: how system instructions are handled and how turns are framed. These differ between models, so if you intend to work with a model in a particular way, confirm its template accommodates that before you commit rather than discovering it mid-project.", completed: false },
          { id: "mch-4", text: "Guardrails", popupText: "Guardrails are a model's trained tendency to refuse certain requests. As guardrails cut across everything you do, a model may decline to write code it judges could be misused. For most work this never comes up and you can ignore it. But if your field touches sensitive areas, such as biology, chemistry, or cybersecurity, a model with strict guardrails may refuse legitimate tasks. In those cases it is worth confirming the model will actually work on what you need before you commit. This is trained into the model itself, so it varies between models and is separate from any filtering your tools or provider add on top.", completed: false }
        ],
        details: {
          why: "Two models with similar benchmark scores can feel completely different to work with. Benchmarks tell you roughly how capable a model is, but not how it behaves: how it formats answers, how it writes code, when it refuses. This card covers the traits you only notice by using a model, the ones that decide whether it actually fits how you work."
        }
      },
      {
        id: "model_inference",
        title: "Model inference",
        description: "Set up how the model is served to your tools.",
        requirements: [
          {
            id: "mi-1",
            text: "Inference engine",
            popupText: `The inference engine is your choice of software to run the model, and the right one depends on your hardware and how you intend to run it. The main split: vLLM is optimized for GPU (VRAM) and unified memory; it can be more involved to set up but is fast and built for serving. For running on CPU and system RAM, the standard route is a model in GGUF format run through llama.cpp. As a rule of thumb: vLLM for VRAM or unified memory, llama.cpp for CPU and RAM.

  Worth knowing: many models on Hugging Face (where most open models are hosted) ship with a recommended Docker setup or ready-made serving command for an inference engine. Using that is often the easiest path, since it skips most of the manual parameter and environment setup you would otherwise have to get right yourself.`,
            completed: false
          },
          { id: "mi-2", text: "Constrained (guided) decoding capability", popupText: "Constrained (guided) decoding is a feature of the inference engine, not the model. It forces the model's output to follow a required structure (such as valid JSON or a specific schema) by allowing only tokens that fit that structure at each step, making malformed output impossible rather than merely unlikely. This is separate from the model's own tool/function-calling ability: the model decides what to produce, while guided decoding guarantees the shape of it. If your workflow depends on reliably structured output (for tool calls, automated parsing, or anything a program consumes), check that your inference engine supports this. Not all of them do, and support varies.", completed: false },
          { id: "mi-3", text: "API endpoint (OpenAI-compatible)", popupText: "Your development tool needs a way to reach the model you are serving. The de facto standard is an OpenAI-compatible API endpoint: most inference engines can expose one, and most development tools expect to talk to one. Matching this format is what lets your tools connect to your locally-served model as if it were any other provider, so confirm your inference engine exposes an OpenAI-compatible endpoint and that your tool can point at it.", completed: false },
          { id: "mi-4", text: "Test run", popupText: "Before committing to development, do a test run: serve the model through your chosen engine and confirm the things you actually need work end to end. Check that it loads and responds, that the endpoint is reachable from your tool, and that the specific capabilities you picked this model for (tool calling, structured output, context length, speed) hold up in practice.", completed: false }
        ],
        details: {
          why: "A model on its own is just a file of weights sitting in memory; you cannot talk to it directly. The inference engine is the software that actually runs the model: it loads the weights, processes your input, and generates output, usually exposing an API your tools can connect to. "
        }
      }
    ]
  },
  // --- Tier: CLOUD MODEL ---
  {
    id: "model_cloud",
    title: "CLOUD MODEL (skip if unused)",
    color: "var(--tier-regulation)",
    colorDark: "var(--tier-regulation-dark)",
    items: [
      {
        id: "model_capability_cloud",
        title: "Model capability",
        description: "Match the model's capabilities to your project's needs.",
        requirements: [
          {
            id: "mcc-1",
            text: "File format support",
            popupText: "If your workflow involves the model reading files like PDF, DOCX, or images, check it supports them. Capabilities vary between providers and between models. Generally cloud-served frontier models are very capable, but there can be differences in what the model can output, so confirm your use case.",
            completed: false
          },
          {
            id: "mcc-2",
            text: "Multimodality",
            popupText: "If the model needs to understand more than text (images such as screenshots, diagrams, or UI mockups, plus audio or video), confirm it is multimodal. Not every model a provider offers handles every modality, so check the specific model you intend to use.",
            completed: false
          },
          {
            id: "mcc-3",
            text: "Context window maximum size",
            popupText: `The context window is the maximum amount of text (prompt, code, history, output) the model can hold at once. Two things to know: it is a hard ceiling, but the environment around the model manages it, so you do not have to worry about it abruptly stopping at the limit, it usually drops the oldest tokens to make room for more.

More importantly, usable capability degrades before the limit: as the window fills, models get worse at reliably recalling and using information buried in the context. The drop-off is gradual and varies a lot by model, so treat the advertised maximum as an upper bound, not a size you can safely fill to the brim.

The practical habit is to manage session length rather than fight this: when a session has grown long and answers start drifting, begin a fresh one and carry over only what matters (the relevant files and a short summary of where you are). This is why context management is important, and this applies for both local and cloud models.`,
            completed: false
          },
          {
            id: "mcc-4",
            text: "Thinking mode",
            popupText: "Decide whether you want a model with a thinking/reasoning mode. These models work through a problem before answering, which improves accuracy on complex tasks (debugging, multi-step logic) at the cost of slower responses and more tokens spent. For simple or latency-sensitive work, it can be overkill, but for AI-assisted development I recommend it over not having it as more complex tasks benefit greatly from it. Note that with cloud models, the extra tokens a thinking mode spends are usually billed, so it also affects cost.",
            completed: false
          },
          {
            id: "mcc-5",
            text: "Tool / function calling",
            popupText: `Tool/function calling is what lets the model request the use of a tool (running code, reading files, searching) rather than only producing text. It is essential for any agentic workflow.

With cloud models this is exposed through the provider's API, and the major frontier models are generally strong at it, so the check is twofold: confirm the provider's API supports tool calling in the form your tooling expects in case you need that capability, and confirm the specific model you choose is good at it, since quality still varies.`,
            completed: false
          },
          {
            id: "mcc-6",
            text: "Structured output (schema)",
            popupText: `Structured output makes a model's response follow a required structure, such as JSON or a schema you supply, so a program can consume it reliably. The feature has no common name or shape across cloud providers, which makes it awkward to confirm. The suggested approach: first check whether your provider documents that it can guarantee the schema. If that is unclear, test the capability yourself. Be aware of the limit of testing, though: no number of passing tests can prove the structure is truly enforced rather than merely very accurate. A guarantee is a property of the provider's implementation, not something you can confirm by observation alone.`,
            completed: false
          }
        ],
        details: {
          why: "A model from a provider still has to be able to do the job. These checks match the model's actual capabilities (file handling, modality, context, reasoning, tool use, and structured output) to what your project demands, so you don't commit to a model that falls short of what your work requires."
        }
      },
      {
        id: "model_characteristics_cloud",
        title: "Model characteristics",
        description: "Match the model's character to how you'll work with it.",
        requirements: [
          { id: "mchc-1", text: "Intelligence level", popupText: "Frontier models sit very close together on coding ability, and the lead changes between releases. A temporary edge in some benchmark is not a good basis for selection. Choose your cloud model and provider on the other factors instead, such as what is included with the subscription or the price per token.", completed: false },
          { id: "mchc-2", text: "Answering behavior", popupText: "Benchmarks tell you whether a model can do something, not how it does it, and the how often matters more day to day. Does it write code in a style you like? Does it explain at the length you want, or bury you in comments? Does it follow your formatting instructions, or drift back to its own habits? None of this shows up in a score, and you only find it by using the model on real tasks. If a model is capable but its style consistently grates, that friction adds up. The practical action: switch to a comparable model from another provider, which on cloud is usually just a configuration change.", completed: false },
          { id: "mchc-3", text: "Guardrails", popupText: "Guardrails are a model's trained tendency to refuse certain requests. As guardrails cut across everything you do, a model may decline to write code it judges could be misused. For most work this never comes up and you can ignore it. But if your field touches sensitive areas, such as biology, chemistry, or cybersecurity, a model with strict guardrails may refuse legitimate tasks. In those cases it is worth confirming the model will actually work on what you need before you commit. This is trained into the model itself, so it varies between models and is separate from any filtering your tools or provider add on top.", completed: false }
        ],
        details: {
          why: "Two models with similar benchmark scores can feel completely different to work with. Benchmarks tell you roughly how capable a model is, but not how it behaves: how it formats answers, how it writes code, when it refuses. This card covers the traits you only notice by using a model, the ones that decide whether it actually fits how you work."
        }
      },
      {
        id: "provider_access",
        title: "Provider access",
        description: "Establish how you access the model, the cost of using it and additional benefits.",
        requirements: [
          {
            id: "pa-1",
            text: "Access: subscription or API key",
            popupText: `There are two ways to access the frontier cloud models, and they carry different risk. A subscription is a flat, predictable monthly cost and usually bundles a ready-made coding tool (such as Claude Code or Codex) you can start with immediately. An API key gives you direct, flexible integration into your own tooling, but bills per token, so your spending is open-ended by default. The key is simply what authorizes your tool to reach the model and run inference.

If you are new to using LLMs or unsure whether you even need an API key, the lower-risk start is a subscription: known cost, and a working tool from day one. Move to an API key when the project grows or genuinely needs direct integration. Starting on an API key is perfectly fine if you already know you need it, just go in aware that usage-based billing has no built-in ceiling.`,
            completed: false
          },
          {
            id: "pa-2",
            text: "Subscription / plan tier",
            popupText: `Plan tiers mainly gate rate limits: how many requests or how many tokens you can use in a given window before being throttled. They can also gate which models you can reach, and concurrency, the number of requests you can run in parallel, where higher or team plans typically add more. Specifics differ by provider, and pricing and limits can shift, so lean toward a provider you are already familiar with, so the barrier to entry stays low as you have plenty of other things to learn. You can start with access alone, even on tight limits, and upgrade later. This is a reversible choice, so optimise for getting going rather than getting it perfect.`,
            completed: false
          },
          {
            id: "pa-3",
            text: "Provider / platform",
            popupText: `"Which provider" is really several separate choices, not one. The same model can often be reached through different routes, and those routes differ on more than price. It helps to look at five independent axes and decide where you want to sit on each. Please remember that you can run models on-premises on your local hardware, but this row and card discusses reaching models through a service.

**Who runs the model.** Where the model actually runs, and therefore where your data goes. You might use the model maker directly, reach it through a large cloud platform under your existing account and compliance, go through a specialized host that serves open source models, use an aggregator that puts many models behind one endpoint, or run it yourself on rented hardware. Each adds or removes parties from the path your code and data travel.

**How you pay.** Billing is not one shape. Per-token is the common default, often with discounts for cached or batched requests. Some routes bill by task or session quotas instead, which has become common for agentic and coding use where raw token counts are unpredictable. Others offer a flat monthly rate, usually for open source models and bounded by how many requests run at once rather than by tokens.

**How you reach it.** Either through a raw API you wire into your own tooling, or bundled inside a coding tool that brokers the model for you. The bundled route is the lowest setup effort and the least control; the raw API is the reverse.

**Which models you can reach.** Routes differ in their menu. A first-party source serves only its own models; an aggregator or large platform may offer a broad multi-maker catalogue; a specialized host may carry only open source models.

**Depth of service.** How much a route lets you do beyond plain inference. At the thin end, it is tokens in and tokens out, nothing more. At the thick end, a route may let you fine-tune or distill your own smaller, cheaper custom model, deploy it as your own endpoint, and add monitoring, evaluation, and compliance tooling around it, plus whatever extras a subscription bundles. If your work needs more than calling a model as-is, this axis decides whether a route can support it.

These axes are independent: a route is a point on each, not a single label. Weigh them against what actually matters for your project, with data handling and jurisdiction first if you work somewhere with rules about where data may go, then institutional approval, setup effort, and how many parties sit in the path.

This is the shape of the landscape, not a directory. Specific providers, platforms, and prices change, so treat these as the categories that exist and confirm the current specifics when you choose.`,
            completed: false
          },
          {
            id: "pa-4",
            text: "Token cost",
            popupText: `If you use an API key, cost is driven by tokens, and two things catch people out. First, input and output tokens are usually priced separately, with output the more expensive. Second, AI-assisted coding consumes tokens far faster than the size of your code suggests: re-read files, tool calls, and thinking all bill, so a single agentic session can run through many times the tokens a naive estimate would predict. Treat the headline price per million tokens as a floor, not your expected spend, and assume agentic use multiplies it.`,
            completed: false
          },
          {
            id: "pa-5",
            text: "Token budget cap",
            popupText: `A runaway agentic loop can spend money quickly, so a ceiling is worth having. First check whether your provider offers a hard cap or only soft alerts. If only alerts, and the provider exposes your usage data, building your own guardrail is worth the work: a script that watches usage and stops the job at your limit. For usage-based access, treat this as basic insurance.`,
            completed: false
          },
          {
            id: "pa-6",
            text: "Additional subscription benefits",
            popupText: `If a provider's plan bundles other tools you would genuinely use (image generation, a Cowork-style assistant, design or music tools), that bundle is a real and legitimate factor in your choice. The core coding capability has to fit first, but once two options are comparable on that, included tools can be the deciding difference, and they can also consolidate your secondary needs under one subscription instead of several. Weigh what each plan includes, not just what it costs.`,
            completed: false
          }
        ],
        details: {
          why: "Frontier models sit close together on capability, so the real decision is usually not which model, but how you access it and what that costs. The access path and the intangibles around it matter more here than raw capability."
        }
      }
    ]
  },
  // --- Tier: PROJECT SETUP ---
  {
    id: "tooling",
    title: "PROJECT SETUP",
    color: "var(--tier-tooling)",
    colorDark: "var(--tier-tooling-dark)",
    items: [
      {
        id: "tooling_regulation",
        title: "Regulation",
        description: "Legal and corporate compliance checks before you start.",
        requirements: [
          {
            id: "tr-1",
            text: "EU AI Act tier check",
            popupText: "The EU AI Act sorts AI systems into four risk tiers, with obligations increasing as risk rises: minimal, limited, high, and unacceptable (the last being prohibited outright). What applies to you depends on which tier your work falls into. Identify your tier, check the obligations that come with it, and act accordingly. The linked source lays out the tiers in plain terms.",
            resource: { name: "EU AI Act: high-level summary", url: "https://artificialintelligenceact.eu/high-level-summary/" },
            completed: false
          },
          {
            id: "tr-2",
            text: "Company regulations",
            popupText: "Your employer or institution likely has its own rules on AI use: which tools are allowed and how data needs to be handled, etc. Confirm you comply with these before you start, because internal policy can restrict things the law itself permits.",
            completed: false
          },
          {
            id: "tr-3",
            text: "Licenses",
            popupText: "Track the licenses of what you use, both the model and the components in your project. Models and inference engines carry licenses too. Separately, the libraries and dependencies you pull into your development environment each carry their own license terms, and staying compliant means keeping track of them as the project grows. This is ordinary software-licensing diligence, but AI-assisted work makes it easy to accumulate dependencies quickly and might introduce licenses where you do not expect there to be any, so it is worth a deliberate check.",
            completed: false
          }
        ],
        details: {
          why: "To make sure you are on solid legal and policy ground before you start: regulation that may apply to what you build, your organization's own rules, and the licenses on the model, tools, and code you use."
        }
      },
      {
        id: "tooling_context",
        title: "Instructions",
        description: "Project rules and definitions the AI reads.",
        requirements: [
          {
            id: "tc-1",
            text: "Project rules (AGENTS.md / CLAUDE.md)",
            popupText: "These files hold the standing instructions the AI reads at the start of every session: your project rules, conventions, and the fixed facts it always needs. The filename is tool-specific. Confirm which filename your tool reads. The model loads these as guidance and generally follows them, most reliably when the instructions are clear and specific.",
            resource: { name: "AGENTS.md", url: "https://agents.md" },
            completed: false
          },
          {
            id: "tc-2",
            text: "Project definitions (SKILL.md)",
            popupText: `CRITICAL: This is where your architecture, design documents, requirements, and other defining documents belong. This guide has not listed project documents as separate steps because it is intended that they reach the model one way or another. A SKILL.md file is one way to do that.

A skill is a folder containing a SKILL.md file, and it loads in three stages of progressive disclosure. Discovery: at startup the AI sees only the skill's name and a one-line description, enough to know it exists and when it applies. Activation: when a task matches, the AI reads the summary at the top of SKILL.md and decides whether the skill is relevant. Execution: if it is, the AI reads the full file and loads any deeper referenced files it needs. This keeps the context window lean, so you can keep many skills available and only load detail for the one in use. Skills started as an Anthropic format and are now an open standard, though adoption still varies (June 2026).`,
            resource: { name: "Agent Skills specification", url: "https://agentskills.io" },
            completed: false
          },
          {
            id: "tc-3",
            text: "Secret protection",
            popupText: `Keep secrets out of reach. API keys, tokens, and credentials should live in files (such as a .env) that are listed in .gitignore, so the secrets never reach version control. This is basic hygiene, independent of any AI concern, and the first thing to get right.

The AI-specific risk is separate: an assistant can read files that .gitignore does not hide from it, so a secret can still land in its context and be sent to a provider. Exclusion files address this: .aiexclude (Gemini), .aiignore (JetBrains), .cursorignore (Cursor), and others tell the assistant what to leave unread. Critical information is that exclusion is non-deterministic: it steers what the model reads but does not hard-block it, so a model can still reach excluded content. Also, support for these is fragmented, so confirm which filename your tool honors. Please remember: for anything that must never be exposed, keep it out of the project entirely rather than trusting exclusion to hold.`,
            resource: { name: "Example: .aiexclude (Google)", url: "https://developers.google.com/gemini-code-assist/docs/create-aiexclude-file" },
            completed: false
          },
          {
            id: "tc-4",
            text: "Codebase access",
            popupText: "Make sure the model can actually reach the parts of the codebase you want it to work on. If the code you care about is not reaching the model, it cannot help with it. So check how your toolchain feeds code to the model, test that the parts you want are getting through, and once they are, you are good to go.",
            completed: false
          },
          {
            id: "tc-5",
            text: "Prompt engineering",
            popupText: `How you phrase a request changes the output, and prompt engineering is a skill worth developing. As a general rule, a bad prompt produces bad output. A paragraph or two will not cover this well, so the linked guide handles it in full.

Also consider that prompting is closely tied to context management. What you include, how much you give at once, and what you leave out all shape what fills the context window.`,
            resource: { name: "Prompt Engineering Guide", url: "https://www.promptingguide.ai" },
            completed: false
          },
          {
            id: "tc-6",
            text: "Context rot management",
            popupText: `Over a long session, context fills with material that is no longer true, and the model keeps treating it as current. For example: you fork your project to try a feature, build it across many lines of code with the model's help, then decide against it and delete the fork. You move on, but that work is still in the model's context window, so as it reasons it keeps encountering that deleted code, and its answers suffer for it. That is called context rot.

The simplest fix is to manage session length. When answers start drifting, or you have finished a chunk of work, start a fresh session and carry over only what still matters: the relevant files and a short summary of where you are (this is also part of why skills are useful).`,
            completed: false
          }
        ],
        details: {
          why: "This card covers what the AI reads before and during work: the rules it follows, the definitions it draws on, what stays hidden from it, what code it can see, and how that input stays clean over time. One point applies throughout: support for these mechanisms varies by tool. Filenames and behaviors differ, so for each one, check that your specific tool or model honors it."
        }
      },
      {
        id: "tooling_tools",
        title: "Tools",
        description: "IDE, plugins, and servers wired to the AI.",
        requirements: [
          {
            id: "tt-1",
            text: "IDE integration",
            popupText: `Decide how the AI is wired into your workflow. There are a few common forms:

- A plugin or extension added to an IDE you already use, keeping your existing editor and adding AI alongside it.
- A dedicated AI-first editor, where the assistant is built into the core of the tool rather than bolted on.
- A terminal or CLI agent, which runs from the command line instead of inside a graphical editor (note that running a terminal inside an IDE is also possible).

Each places the AI at a different depth in your work, from a side panel you call on, to an agent that drives the whole session. Pick the form that matches how you want to work, because it shapes everything else on this card and it also defines how hands on you are with the code.`,
            completed: false
          },
          {
            id: "tt-2",
            text: "Environment control",
            popupText: `This is about what the AI can actually execute in your environment, and where. When an agent runs a command, you want to know two things: whether it asked you first, and what environment it ran in.

The first is usually configurable. Most agentic tools let you set how much autonomy the agent has over the terminal, from pausing for your approval on every command, through an allow/deny list of permitted commands, up to running freely. Start strict and loosen as you build trust; this is your main control over how much the agent can do on its own.

The second is harder and often under-documented. When the agent runs a command, such as installing a dependency, it is not always clear which environment it affects: your system root, a project virtual environment, or something isolated. This can be genuinely very difficult to confirm, and the documentation does not always spell it out. It matters because a tool managing your Python environment with uv, for example, behaves very differently depending on whether the agent's command lands in the right environment or somewhere else. Before you let an agent install or run things, attempt to confirm where those actions actually take effect, and structure your environment (for instance with uv) so that what the agent does stays contained where you expect. The main action here is that you, as a developer, are aware where and how things happen.`,
            completed: false
          },
          {
            id: "tt-3",
            text: "Plugins / extensions",
            popupText: `Plugins and extensions add capabilities to your AI tool. Their most direct use is connecting a model: an extension can be the single point through which a model is served into your editor. But they enable more than one shape of setup. You can run hybrid arrangements, such as a local model served through one plugin while a cloud model comes from elsewhere, mixing sources within the same workflow.

It is also worth knowing that plugins and extensions are not only about serving models. There is a wide range of other useful tooling available through the same mechanism. The point here is simply to be aware that this layer exists and gives you these options; what you add through it is up to your project's needs.`,
            completed: false
          },
          {
            id: "tt-4",
            text: "MCP servers",
            popupText: `MCP (Model Context Protocol) is one way to give your model access to external systems. It is a standardized way to let your model access and use outside resources.

What it connects to is open-ended. It can expose tools (actions the model can take), but also resources, meaning your own documents and data can be provided this way instead of, for example, as skills. A common and practical case: services with an API. If your development needs to reach an external service, a terminal source, a test system, or a database, an MCP server is one way to connect that resource to your AI. Setting one up is comparatively easy for the benefit it provides, so when your work needs an external resource the model should be able to use, MCP is worth reaching for. Please note that setting up MCP can also become difficult for non-MCP reasons, such as the API surface being very restricted.`,
            resource: { name: "Model Context Protocol", url: "https://modelcontextprotocol.io" },
            completed: false
          }
        ],
        details: {
          why: "This card is about the environment around the model and your development environment. Including: the editor you work in, what that environment lets the model do, what you add to it, and what external systems it can reach."
        }
      },
      {
        id: "tooling_validation",
        title: "Done & standards",
        description: "What 'finished' means and what style to follow.",
        requirements: [
          {
            id: "tv-1",
            text: "Definition of done",
            popupText: `People can often infer when something is done from its requirements: given a spec, you know when it is satisfied, and better still if you have written down what done looks like. The AI cannot be trusted to reliably define when something is done to it, as models tend to be helpful and try to improve everything, even when that would clearly degrade the code. It is helpful to define "done" as an explicit target, otherwise it has no stopping condition it can check itself against, and you end up in endless iteration.

So state your completion criteria directly and without ambiguity: what "finished" actually means for a task. Make it concrete instead of a judgement call. That might be tests passing, edge cases handled, documentation updated, error handling in place, and no debugging leftovers, whatever your bar is. This gives the AI a target to work toward and a point at which it can call the work complete, on your terms rather than its own.`,
            completed: false
          },
          {
            id: "tv-2",
            text: "Coding standards (style / language)",
            popupText: `The same logic applies to style. Left unprompted, the AI writes in its own default conventions, and they drift between sessions, so a codebase built this way can end up looking like it was written by several different people. State your conventions explicitly: language choices, naming, formatting, preferred patterns or libraries, and anything to avoid. This keeps the output consistent and aligned with your existing code. Where possible, back the standards with mechanical enforcement (linters, formatters) so compliance does not depend on the model getting it right every time.

These instructions can live in AGENTS.md / CLAUDE.md, and that is the recommended place for them.`,
            completed: false
          }
        ],
        details: {
          why: `In AI-assisted development, the model does not share the implicit understanding a human brings, so it benefits from having context made explicit. Giving it that extra definition helps it understand and derive good work.`
        }
      },
      {
        id: "tooling_verification",
        title: "Verification",
        description: "How AI output is tested and reviewed.",
        requirements: [
          {
            id: "tve-1",
            text: "Testing practices",
            popupText: `The ordinary advice is "write tests." With AI there is a twist worth surfacing: the AI will also write the tests, and that is both the opportunity and the danger.

The opportunity is speed: it generates test coverage quickly. The danger is that when the same AI writes both the code and the tests, the tests can carry the same misunderstanding as the code. It tends to test that the code does what it thinks it should, rather than what you actually need, and at the far end it can write tests shaped to pass the code it just produced. That is the AI marking its own homework, and a green test suite built that way tells you less than it appears to.

So tests are most useful as a way to verify behavior independent of how the code looks, kept anchored to your requirements and definition of done rather than to the code the AI just wrote. There are many ways to approach testing, from test-driven development to writing tests by hand. What this guide suggests is to have a plan for how you do it, look at where that plan is weak, and avoid having the same model author both the implementation and the tests that judge it.`,
            completed: false
          },
          {
            id: "tve-2",
            text: "Code review",
            popupText: `The ordinary advice is "review the code." With AI, the burden tends to be higher and a little different. Volume goes up, since the AI produces a lot quickly, and the failures worth watching for are the confident-wrong ones: code that is clean, plausible, and still incorrect. AI output often looks right more reliably than it is right, which is what makes review worth real attention rather than a quick scan.

Two points on the practice itself:

- Review and acceptance stays with you. The AI's fluency does not transfer competence to you or accountability to the AI.
- The AI can assist review, though it doesn't replace it. It works well as a first pass over its own or other code, with the same "marking its own homework" caveat from testing. It is a helpful filter that surfaces things to look at, rather than the final word, and it won't always surface everything.

Two points that are genuinely unsettled right now:

- How much review is enough is an open question. Whether AI-written code can responsibly ship without a human reading it line by line is actively debated, with no settled answer. A reasonable answer shifts with the stakes: a self-contained personal project that handles no data sits very differently from code that ships to users or carries an organization's name.
- The judgement is yours. There isn't a clean recommendation to give here, and it would be misleading to offer one.

Underneath all of it sits one point that isn't debated: you own the code you publish, and the consequences of it come with that, whatever review depth you choose.`,
            completed: false
          }
        ],
        details: {
          why: `AI output looks trustworthy more reliably than it is trustworthy: it is fluent, confident, and well-formatted whether or not it is correct. That gap between looking right and being right is what this card is about. Testing and review are how you confirm the output actually meets the bar you set, rather than taking its appearance on faith, and they keep an accountable human in the loop on work an AI can otherwise produce faster than it is checked.`
        }
      }
    ]
  }
];

// --- Constants ---
const STORAGE_KEY = "predevChecklistState";

// --- Application State ---
let currentChecklistState = [];

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
  loadState();
  renderGrid();
  setupEventListeners();
});

// --- Text Formatting ---

/**
 * Safely renders popupText as HTML with bold support.
 * Escapes HTML entities first to prevent XSS, then converts
 * markdown-style **bold** markers to <strong> tags.
 * @param {string} text - Raw popupText string from the data model.
 * @returns {string} Sanitized HTML string safe for innerHTML.
 */
function formatPopupText(text) {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

// --- State Loading & Saving ---

/**
 * Loads checklist state from localStorage, falling back to the
 * initial data model if no saved state exists or parsing fails.
 */
function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        currentChecklistState = JSON.parse(saved);
        syncDataStructure();
      } catch (e) {
        console.error("Error parsing localStorage progress. Resetting state.", e);
        currentChecklistState = JSON.parse(JSON.stringify(initialData));
      }
    } else {
      currentChecklistState = JSON.parse(JSON.stringify(initialData));
    }
  } catch (e) {
    console.warn("localStorage is not accessible (e.g. file:// origin or sandbox). Using in-memory state instead.", e);
    currentChecklistState = JSON.parse(JSON.stringify(initialData));
  }
}

/**
 * Reconciles saved state with the current initialData structure.
 * Adds new tiers/items/requirements that were added to initialData,
 * removes ones that were deleted, and updates text content while
 * preserving the user's completion progress.
 */
function syncDataStructure() {
  initialData.forEach((initialTier, tIndex) => {
    const stateTier = currentChecklistState.find(t => t.id === initialTier.id);
    if (!stateTier) {
      currentChecklistState.splice(tIndex, 0, JSON.parse(JSON.stringify(initialTier)));
      return;
    }

    stateTier.title = initialTier.title;
    stateTier.color = initialTier.color;
    stateTier.colorDark = initialTier.colorDark;

    initialTier.items.forEach((initialItem) => {
      let stateItem = stateTier.items.find(item => item.id === initialItem.id);
      if (!stateItem) {
        stateTier.items.push(JSON.parse(JSON.stringify(initialItem)));
        return;
      }

      stateItem.description = initialItem.description;
      stateItem.details = initialItem.details;
      stateItem.title = initialItem.title;

      initialItem.requirements.forEach(initialReq => {
        const stateReq = stateItem.requirements.find(req => req.id === initialReq.id);
        if (!stateReq) {
          stateItem.requirements.push({ ...initialReq });
        } else {
          stateReq.text = initialReq.text;
          stateReq.popupText = initialReq.popupText;
          stateReq.resource = initialReq.resource;
        }
      });

      stateItem.requirements = stateItem.requirements.filter(stateReq =>
        initialItem.requirements.some(initialReq => initialReq.id === stateReq.id)
      );
    });

    stateTier.items = stateTier.items.filter(stateItem =>
      initialTier.items.some(initialItem => initialItem.id === stateItem.id)
    );

    // Sort items to match original chronological order
    stateTier.items.sort((a, b) => {
      return initialTier.items.findIndex(item => item.id === a.id) - initialTier.items.findIndex(item => item.id === b.id);
    });
  });

  currentChecklistState = currentChecklistState.filter(stateTier =>
    initialData.some(initialTier => initialTier.id === stateTier.id)
  );

  currentChecklistState.sort((a, b) => {
    return initialData.findIndex(t => t.id === a.id) - initialData.findIndex(t => t.id === b.id);
  });
}

/** Persists current checklist state to localStorage. */
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentChecklistState));
  } catch (e) {
    console.warn("Unable to save state to localStorage:", e);
  }
}

// --- Render Engine ---

/** Builds the entire checklist UI from currentChecklistState into the DOM. */
function renderGrid() {
  const gridContainer = document.getElementById("tier-grid");
  gridContainer.innerHTML = "";

  currentChecklistState.forEach(tier => {
    // Row Wrapper Container
    const rowWrapper = document.createElement("div");
    rowWrapper.className = "tier-row-wrapper";
    rowWrapper.setAttribute("data-tier", tier.id);

    // Row label (Left column)
    const labelCol = document.createElement("div");
    labelCol.className = "tier-label-col";
    labelCol.style.background = `linear-gradient(135deg, ${tier.color} 0%, ${tier.colorDark} 100%)`;

    const labelTitle = document.createElement("span");
    labelTitle.className = "tier-label-title";
    labelTitle.textContent = tier.title;

    const progressBadge = document.createElement("span");
    progressBadge.className = "tier-progress-badge";
    progressBadge.id = `progress-text-${tier.id}`;

    labelCol.appendChild(labelTitle);
    labelCol.appendChild(progressBadge);
    rowWrapper.appendChild(labelCol);

    // Items list container (Right column)
    const itemsCol = document.createElement("div");
    itemsCol.className = "tier-items-col";

    tier.items.forEach(item => {
      const isItemCompleted = checkItemCompletion(item);

      // Collapsible card
      const card = document.createElement("div");
      card.className = `checklist-card ${isItemCompleted ? 'completed' : ''}`;
      card.setAttribute("data-item-id", item.id);

      // Card Header
      const cardHeader = document.createElement("div");
      cardHeader.className = "card-header";
      cardHeader.style.background = `linear-gradient(135deg, ${tier.color} 0%, ${tier.colorDark} 100%)`;

      const titleRow = document.createElement("div");
      titleRow.className = "card-title-row";

      // Card Header Status Icon / Progress Ring
      const statusIcon = document.createElement("div");
      statusIcon.className = "card-status-ring-container";
      statusIcon.id = `status-icon-${item.id}`;
      updateCardProgressRing(item, statusIcon);

      const h3 = document.createElement("h3");
      h3.textContent = item.title;

      const rightActions = document.createElement("div");
      rightActions.className = "right-actions";

      const infoBtn = document.createElement("button");
      infoBtn.className = "info-btn";
      infoBtn.title = "View detailed explanation, examples and template prompts";
      infoBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        <span class="info-btn-text">INFO</span>
      `;
      infoBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openLearnMoreModal(item);
      });

      titleRow.appendChild(statusIcon);
      titleRow.appendChild(h3);
      rightActions.appendChild(infoBtn);
      titleRow.appendChild(rightActions);
      cardHeader.appendChild(titleRow);

      const p = document.createElement("p");
      p.className = "card-description";
      p.textContent = item.description;
      cardHeader.appendChild(p);

      // Card Body
      const cardBody = document.createElement("div");
      cardBody.className = "card-body";

      const ul = document.createElement("ul");
      ul.className = "card-checklist";

      item.requirements.forEach(req => {
        const li = document.createElement("li");
        li.className = `card-checklist-item ${req.completed ? 'checked' : ''}`;
        li.setAttribute("data-req-id", req.id);

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "card-checkbox";
        checkbox.checked = req.completed;
        checkbox.id = `cb-${req.id}`;

        const label = document.createElement("label");
        label.className = "card-checkbox-label";
        label.setAttribute("for", `cb-${req.id}`);
        label.textContent = req.text;

        checkbox.addEventListener("change", (e) => {
          toggleRequirement(tier.id, item.id, req.id, e.target.checked);
        });

        li.addEventListener("click", (e) => {
          e.stopPropagation();
        });

        li.appendChild(checkbox);
        li.appendChild(label);
        ul.appendChild(li);
      });

      cardBody.appendChild(ul);
      card.appendChild(cardHeader);
      card.appendChild(cardBody);
      itemsCol.appendChild(card);

      // Stop clicks in card body from collapsing
      cardBody.addEventListener("click", (e) => {
        e.stopPropagation();
      });

      // Accordion trigger on header click
      cardHeader.addEventListener("click", () => {
        const isExpanding = !card.classList.contains("expanded");

        // Collapse all cards first
        document.querySelectorAll(".checklist-card").forEach(c => {
          c.classList.remove("expanded");
        });

        // Remove expansion state from all row wrappers
        document.querySelectorAll(".tier-row-wrapper").forEach(r => {
          r.classList.remove("has-expanded");
        });

        const gridContainer = document.getElementById("tier-grid");

        if (isExpanding) {
          card.classList.add("expanded");
          rowWrapper.classList.add("has-expanded");
          gridContainer.classList.add("any-expanded");
        } else {
          gridContainer.classList.remove("any-expanded");
        }

        // Update the Expand/Collapse All toggle button state
        checkExpandAllState();
      });
    });

    rowWrapper.appendChild(itemsCol);
    gridContainer.appendChild(rowWrapper);

    updateRowProgressLabel(tier.id);
  });
}

// --- Completion Calculations ---
function checkItemCompletion(item) {
  return item.requirements.every(req => req.completed);
}

function getCompletedItemsInTierCount(tierId) {
  const tier = currentChecklistState.find(t => t.id === tierId);
  if (!tier) return 0;
  return tier.items.filter(item => checkItemCompletion(item)).length;
}

function updateRowProgressLabel(tierId) {
  const tier = currentChecklistState.find(t => t.id === tierId);
  const total = tier.items.length;
  const completed = getCompletedItemsInTierCount(tierId);
  const progressText = document.getElementById(`progress-text-${tierId}`);
  const rowWrapper = document.querySelector(`.tier-row-wrapper[data-tier="${tierId}"]`);

  if (progressText) {
    if (completed === total) {
      progressText.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
      progressText.classList.add("completed");
      if (rowWrapper) rowWrapper.classList.add("tier-completed");
    } else {
      progressText.innerHTML = "";
      progressText.classList.remove("completed");
      if (rowWrapper) rowWrapper.classList.remove("tier-completed");
    }
  }
}

function updateCardProgressRing(item, container) {
  if (!container) return;
  const total = item.requirements.length;
  const completed = item.requirements.filter(r => r.completed).length;

  if (completed === total) {
    container.classList.add("completed");
    container.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#05070a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
    `;
  } else {
    container.classList.remove("completed");
    const strokeDasharray = 37.7; // Circumference of the SVG circle: 2 * π * r(6) ≈ 37.7
    const strokeDashoffset = strokeDasharray - (completed / total) * strokeDasharray;
    container.innerHTML = `
      <svg class="progress-ring" width="16" height="16">
        <circle class="progress-ring-bg" stroke="rgba(5, 7, 10, 0.08)" stroke-width="2" fill="transparent" r="6" cx="8" cy="8"/>
        <circle class="progress-ring-fill" stroke="#05070a" stroke-dasharray="${strokeDasharray}" stroke-dashoffset="${strokeDashoffset}" stroke-width="2" stroke-linecap="round" fill="transparent" r="6" cx="8" cy="8"/>
      </svg>
    `;
  }
}

// --- Toggle Checklist Checkboxes ---
/**
 * Toggles a single requirement's completed state and updates all
 * affected UI elements (checkbox, card, progress ring, row label).
 * @param {string} tierId - ID of the parent tier.
 * @param {string} itemId - ID of the parent card/item.
 * @param {string} reqId  - ID of the requirement being toggled.
 * @param {boolean} isCompleted - New completion state.
 */
function toggleRequirement(tierId, itemId, reqId, isCompleted) {
  const tier = currentChecklistState.find(t => t.id === tierId);
  const item = tier.items.find(i => i.id === itemId);
  const req = item.requirements.find(r => r.id === reqId);

  req.completed = isCompleted;
  saveState();

  const checkboxElement = document.getElementById(`cb-${reqId}`);
  const liElement = checkboxElement.parentElement;
  if (isCompleted) {
    liElement.classList.add("checked");
  } else {
    liElement.classList.remove("checked");
  }

  const isItemCompleted = checkItemCompletion(item);
  const cardElement = document.querySelector(`.checklist-card[data-item-id="${itemId}"]`);
  const statusIcon = document.getElementById(`status-icon-${itemId}`);

  if (cardElement) {
    if (isItemCompleted) {
      cardElement.classList.add("completed");
    } else {
      cardElement.classList.remove("completed");
    }
  }

  updateCardProgressRing(item, statusIcon);

  updateRowProgressLabel(tierId);
}

// --- Learn More / Modal Popups ---

/**
 * Opens the detail modal for a checklist card, showing its "why"
 * explanation and all requirement descriptions with optional resource links.
 * @param {Object} item - A card object from the checklist state.
 */
function openLearnMoreModal(item) {
  const modal = document.getElementById("info-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalExplanation = document.getElementById("modal-explanation");
  const modalSections = document.getElementById("modal-sections");

  modalTitle.textContent = item.title;
  modalExplanation.textContent = item.details.why;

  // Render each requirement as a headed section
  modalSections.innerHTML = "";
  item.requirements.forEach(req => {
    const section = document.createElement("div");
    section.className = "modal-section";

    const heading = document.createElement("h3");
    heading.textContent = req.text;
    section.appendChild(heading);

    // The explanation text is now co-located with the requirement for better maintainability.
    // If loading from old localStorage where popupText didn't exist yet, fallback to placeholder.
    const detailText = req.popupText || "text here";
    const p = document.createElement("p");
    p.innerHTML = formatPopupText(detailText);
    section.appendChild(p);

    if (req.resource && req.resource.url && req.resource.name) {
      const link = document.createElement("a");
      link.className = "resource-link";
      link.href = req.resource.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = req.resource.name;

      // Add external link icon
      const icon = document.createElement("span");
      icon.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`;
      link.appendChild(icon);

      section.appendChild(link);
    }

    modalSections.appendChild(section);
  });

  modal.style.display = "flex";
}

function closeLearnMoreModal() {
  const modal = document.getElementById("info-modal");
  modal.style.display = "none";
}

// --- Event Listeners Setup ---
function setupEventListeners() {
  document.getElementById("close-modal-btn").addEventListener("click", closeLearnMoreModal);

  document.getElementById("info-modal").addEventListener("click", (e) => {
    if (e.target.id === "info-modal") {
      closeLearnMoreModal();
    }
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (confirm("Are you sure you want to reset all checklist progress? This cannot be undone.")) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        console.warn("Unable to clear localStorage:", e);
      }
      const gridContainer = document.getElementById("tier-grid");
      if (gridContainer) gridContainer.classList.remove("any-expanded");
      loadState();
      renderGrid();
    }
  });


  // Guide / How to Use Modal handlers
  const guideBtn = document.getElementById("guide-btn");
  const guideModal = document.getElementById("guide-modal");
  const closeGuideBtn = document.getElementById("close-guide-modal-btn");

  if (guideBtn && guideModal) {
    guideBtn.addEventListener("click", () => {
      guideModal.style.display = "flex";
    });
  }

  if (closeGuideBtn && guideModal) {
    closeGuideBtn.addEventListener("click", () => {
      guideModal.style.display = "none";
    });
  }

  if (guideModal) {
    guideModal.addEventListener("click", (e) => {
      if (e.target.id === "guide-modal") {
        guideModal.style.display = "none";
      }
    });
  }

  // Toggle Expand/Collapse All button handler
  const toggleExpandBtn = document.getElementById("toggle-expand-btn");
  if (toggleExpandBtn) {
    toggleExpandBtn.addEventListener("click", toggleExpandAll);
  }

  // Toggle Subtitles button handler
  const toggleSubtitlesBtn = document.getElementById("toggle-subtitles-btn");
  if (toggleSubtitlesBtn) {
    toggleSubtitlesBtn.addEventListener("click", toggleSubtitles);
  }
}

// --- Toggle Expand/Collapse All System ---
function toggleExpandAll() {
  const allCards = document.querySelectorAll(".checklist-card");
  const expandedCards = document.querySelectorAll(".checklist-card.expanded");
  const gridContainer = document.getElementById("tier-grid");
  const allRowWrappers = document.querySelectorAll(".tier-row-wrapper");

  const shouldExpand = expandedCards.length < allCards.length;

  allCards.forEach(card => {
    if (shouldExpand) {
      card.classList.add("expanded");
    } else {
      card.classList.remove("expanded");
    }
  });

  allRowWrappers.forEach(row => {
    if (shouldExpand) {
      row.classList.add("has-expanded");
    } else {
      row.classList.remove("has-expanded");
    }
  });

  if (shouldExpand) {
    gridContainer.classList.add("any-expanded");
  } else {
    gridContainer.classList.remove("any-expanded");
  }

  updateToggleExpandButton(shouldExpand);
}

function updateToggleExpandButton(isAllExpanded) {
  const btnText = document.getElementById("toggle-expand-text");
  const btnIcon = document.getElementById("toggle-expand-icon");

  if (!btnText || !btnIcon) return;

  if (isAllExpanded) {
    btnText.textContent = "Collapse All";
    btnIcon.innerHTML = `<path d="m7 20 5-5 5 5M7 4l5 5 5-5"/>`;
  } else {
    btnText.textContent = "Expand All";
    btnIcon.innerHTML = `<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>`;
  }
}

function checkExpandAllState() {
  const allCards = document.querySelectorAll(".checklist-card");
  const expandedCards = document.querySelectorAll(".checklist-card.expanded");
  const isAllExpanded = allCards.length > 0 && expandedCards.length === allCards.length;
  updateToggleExpandButton(isAllExpanded);
}

// --- Toggle Subtitles System ---
function toggleSubtitles() {
  const gridContainer = document.getElementById("tier-grid");
  const isCollapsed = gridContainer.classList.toggle("subtitles-collapsed");

  const btnText = document.getElementById("toggle-subtitles-text");
  const btnIcon = document.getElementById("toggle-subtitles-icon");
  if (btnText && btnIcon) {
    if (isCollapsed) {
      btnText.textContent = "Show Subtitles";
      btnIcon.innerHTML = `<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>`;
    } else {
      btnText.textContent = "Collapse Subtitles";
      btnIcon.innerHTML = `<path d="M4 14h16v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6z"/><path d="M4 10h16"/><path d="M10 2v8"/><path d="M14 2v8"/>`;
    }
  }
}
