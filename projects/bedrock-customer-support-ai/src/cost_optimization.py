"""Token and inference-cost optimization helpers for the Bedrock support app.

Token estimates are explicitly approximate unless a model-specific tokenizer is
provided. Never use estimates as a substitute for provider-side limit validation.
"""
from __future__ import annotations

import re
from typing import Any, Callable

FILLER_PHRASES = (
    "I was wondering if", "I would like to know", "Can you tell me",
    "I'm curious about", "Please provide information on",
    "I need to understand", "Could you explain",
    "I want to learn about", "Please help me understand",
    "I would appreciate it if you could",
)
REPLACEMENTS = {
    "in order to": "to",
    "due to the fact that": "because",
    "at this point in time": "now",
    "a large number of": "many",
    "a majority of": "most",
    "in the event that": "if",
    "with regard to": "about",
}
COMPLEX_TERMS = (
    "architecture", "design a system", "optimize", "compare", "analyze",
    "troubleshoot", "debug", "implement", "develop a", "create a system",
    "best practices", "trade-offs", "performance tuning",
)
MEDIUM_TERMS = (
    "explain", "how to", "difference between", "advantages",
    "disadvantages", "benefits", "limitations", "use cases",
)


def estimate_tokens(text: str, model_type: str = "default",
                    tokenizer: Callable[[str], Any] | None = None) -> int:
    """Use a supplied model-specific tokenizer; otherwise return a rough estimate."""
    if tokenizer is not None:
        encoded = tokenizer(text)
        return len(encoded)
    if not text:
        return 0
    # Character-based fallback is only a planning estimate, not exact tokenization.
    chars_per_token = {"claude": 3.8, "llama": 4.0, "nova": 4.0}.get(
        model_type.lower(), 4.0
    )
    return max(1, (len(text) + int(chars_per_token) - 1) // int(chars_per_token))


def prune_context(conversation_history: list[dict[str, str]],
                  max_tokens: int = 1000,
                  preserve_last_n_turns: int = 2,
                  model_type: str = "default",
                  tokenizer: Callable[[str], Any] | None = None
                  ) -> list[dict[str, str]]:
    """Keep the system instruction and newest turns that fit the token budget."""
    if max_tokens <= 0 or preserve_last_n_turns < 0:
        raise ValueError("max_tokens must be positive and preserve_last_n_turns non-negative")
    if not conversation_history:
        return []
    system = next((m for m in conversation_history if m.get("role") == "system"), None)
    non_system = [m for m in conversation_history if m.get("role") != "system"]
    recent = non_system[-preserve_last_n_turns:] if preserve_last_n_turns else []
    selected: list[dict[str, str]] = []
    used = 0
    if system:
        cost = estimate_tokens(system.get("content", ""), model_type, tokenizer)
        if cost <= max_tokens:
            selected.append(system)
            used += cost
    # Preserve newest turns first, then restore chronological order.
    for turn in reversed(recent):
        cost = estimate_tokens(turn.get("content", ""), model_type, tokenizer)
        if used + cost <= max_tokens:
            selected.append(turn)
        else:
            continue
        used += cost
    selected_ids = {id(item) for item in selected}
    for turn in reversed(non_system[:-len(recent)] if recent else non_system):
        if id(turn) in selected_ids:
            continue
        cost = estimate_tokens(turn.get("content", ""), model_type, tokenizer)
        if used + cost <= max_tokens:
            selected.append(turn)
            used += cost
    system_items = [m for m in selected if m.get("role") == "system"]
    other_items = [m for m in selected if m.get("role") != "system"]
    order = {id(m): i for i, m in enumerate(conversation_history)}
    return system_items + sorted(other_items, key=lambda m: order[id(m)])


def compress_prompt(prompt: str, target_reduction: float = 0.15) -> str:
    """Remove known filler wording only; avoid destructive truncation of meaning."""
    if not 0 <= target_reduction < 1:
        raise ValueError("target_reduction must be in [0, 1)")
    compressed = prompt
    for phrase in FILLER_PHRASES:
        compressed = re.sub(re.escape(phrase), "", compressed, flags=re.IGNORECASE)
    for verbose, concise in REPLACEMENTS.items():
        compressed = re.sub(r"\b" + re.escape(verbose) + r"\b", concise,
                            compressed, flags=re.IGNORECASE)
    compressed = re.sub(r"\s+", " ", compressed).strip()
    # Deliberately do not truncate if the target is missed: preserving meaning wins.
    return compressed


def analyze_query_complexity(query: str) -> str:
    text = query.casefold()
    if any(term in text for term in COMPLEX_TERMS):
        return "complex"
    if any(term in text for term in MEDIUM_TERMS):
        return "medium"
    return "simple"


def calculate_response_limits(query: str, user_tier: str = "standard") -> dict[str, Any]:
    """Bound output length by query complexity and subscription tier."""
    complexity = analyze_query_complexity(query)
    base = {"simple": 180, "medium": 450, "complex": 900}[complexity]
    multipliers = {"basic": 0.8, "standard": 1.0, "premium": 1.5,
                   "enterprise": 2.0}
    max_tokens = int(base * multipliers.get(user_tier.casefold(), 1.0))
    return {
        "complexity": complexity,
        "max_tokens": max(100, min(max_tokens, 1800)),
        "temperature": 0.2 if complexity == "complex" else 0.3,
        "top_p": 0.9,
    }


def select_model_tier(query: str, requested_tier: str = "standard") -> str:
    """Route simple work cheaply while respecting an explicit higher requested tier."""
    complexity_floor = {"simple": "low", "medium": "standard", "complex": "high"}
    rank = {"low": 0, "standard": 1, "high": 2}
    requested = requested_tier.casefold()
    if requested not in rank:
        requested = "standard"
    required = complexity_floor[analyze_query_complexity(query)]
    return max((required, requested), key=rank.get)


def estimate_inference_cost(input_tokens: int, output_tokens: int,
                            input_price_per_1k: float | None,
                            output_price_per_1k: float | None) -> float | None:
    """Return estimated USD cost when current model prices are configured."""
    if input_tokens < 0 or output_tokens < 0:
        raise ValueError("token counts cannot be negative")
    if input_price_per_1k is None or output_price_per_1k is None:
        return None
    if input_price_per_1k < 0 or output_price_per_1k < 0:
        raise ValueError("token prices cannot be negative")
    return (input_tokens / 1000 * input_price_per_1k
            + output_tokens / 1000 * output_price_per_1k)
